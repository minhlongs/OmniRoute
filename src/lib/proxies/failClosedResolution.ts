import { resolveProxyForConnection } from "@/lib/db/settings";
import { hasBlockingProxyAssignment } from "@/lib/db/proxies";

export const PROXY_ASSIGNED_UNAVAILABLE_CODE = "PROXY_ASSIGNED_UNAVAILABLE";

export interface ResolveFailClosedOptions {
  provider?: string;
  apiKeyId?: string | null;
  operation?: string;
  logPrefix?: string;
  env?: { PROXY_FAIL_OPEN?: string };
}

/**
 * Resolve the effective proxy for a connection and fail closed when an assigned
 * proxy is inactive/unreachable (unless PROXY_FAIL_OPEN=true).
 * Explicit per-connection proxy_enabled=0 returns null cleanly via resolveProxyForConnection.
 */
export async function resolveConnectionProxyFailClosed(
  connectionId: string,
  options: ResolveFailClosedOptions = {}
): Promise<Record<string, unknown> | null> {
  const {
    provider,
    apiKeyId,
    operation = "outbound request",
    logPrefix = "[Proxy]",
    env = process.env,
  } = options;
  const failOpen = (env.PROXY_FAIL_OPEN ?? "").trim().toLowerCase() === "true";

  try {
    const resolved = await resolveProxyForConnection(connectionId, apiKeyId, provider);
    const proxy =
      resolved && typeof resolved === "object" && !Array.isArray(resolved) && "proxy" in resolved
        ? ((resolved as { proxy?: unknown }).proxy ?? null)
        : (resolved ?? null);
    if (proxy && typeof proxy === "object" && !Array.isArray(proxy)) {
      return proxy as Record<string, unknown>;
    }
    if (hasBlockingProxyAssignment(connectionId, provider)) {
      if (failOpen) {
        console.warn(
          `${logPrefix} ${provider || "provider"}/${connectionId}: assigned proxy unavailable — PROXY_FAIL_OPEN=true, falling back to DIRECT (${operation})`
        );
        return null;
      }
      throw Object.assign(
        new Error(
          `PROXY_ASSIGNED_UNAVAILABLE: assigned proxy is inactive/unreachable; refusing direct ${operation}`
        ),
        { code: PROXY_ASSIGNED_UNAVAILABLE_CODE }
      );
    }
    return null;
  } catch (err) {
    if (failOpen) {
      console.warn(
        `${logPrefix} ${provider || "provider"}/${connectionId}: proxy resolution failed — PROXY_FAIL_OPEN=true, falling back to DIRECT (${operation}): ${
          err instanceof Error ? err.message : String(err)
        }`
      );
      return null;
    }
    throw err instanceof Error ? err : new Error(String(err));
  }
}
