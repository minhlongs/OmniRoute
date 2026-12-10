import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const TEST_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "omniroute-models-proxy-fc-"));
process.env.DATA_DIR = TEST_DATA_DIR;

const core = await import("../../src/lib/db/core.ts");
const providersDb = await import("../../src/lib/db/providers.ts");
const proxiesDb = await import("../../src/lib/db/proxies.ts");
const settingsDb = await import("../../src/lib/db/settings.ts");
const failClosed = await import("../../src/lib/proxies/failClosedResolution.ts");
const proxyFetch = await import("../../open-sse/utils/proxyFetch.ts");
const antigravityVersion = await import("../../open-sse/services/antigravityVersion.ts");
const providerModelsRoute = await import("../../src/app/api/providers/[id]/models/route.ts");

const originalFetch = globalThis.fetch;

async function resetStorage() {
  globalThis.fetch = originalFetch;
  delete process.env.PROXY_FAIL_OPEN;
  antigravityVersion.clearAntigravityVersionCaches();
  core.resetDbInstance();
  fs.rmSync(TEST_DATA_DIR, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  fs.mkdirSync(TEST_DATA_DIR, { recursive: true });
  await settingsDb.updateSettings({ proxyEnabled: true });
}

test.beforeEach(async () => {
  await resetStorage();
});

test.after(async () => {
  globalThis.fetch = originalFetch;
  delete process.env.PROXY_FAIL_OPEN;
  antigravityVersion.clearAntigravityVersionCaches();
  core.resetDbInstance();
  fs.rmSync(TEST_DATA_DIR, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
});

test("models discovery resolves account-scoped proxy with higher precedence than provider-scoped proxy", async () => {
  const conn = await providersDb.createProviderConnection({
    provider: "agy",
    authType: "oauth",
    name: "AGY Account Proxy",
    accessToken: "ya29.test-token",
    projectId: "aicode-consumers",
    isActive: true,
    testStatus: "active",
  });
  const providerProxy = await proxiesDb.createProxy({
    name: "Provider Proxy",
    type: "http",
    host: "127.0.0.1",
    port: 18199,
  });
  const accountProxy = await proxiesDb.createProxy({
    name: "Account Proxy",
    type: "http",
    host: "127.0.0.1",
    port: 18111,
  });
  await proxiesDb.assignProxyToScope("provider", "agy", providerProxy!.id);
  await proxiesDb.assignProxyToScope("account", conn.id, accountProxy!.id);

  const resolved = await failClosed.resolveConnectionProxyFailClosed(conn.id, {
    provider: "agy",
    operation: "model discovery",
  });
  assert.ok(resolved);
  assert.equal(resolved.host, "127.0.0.1");
  assert.equal(Number(resolved.port), 18111);
});

test("models GET runs Antigravity version, loadCodeAssist, and discovery calls inside active account proxy context", async () => {
  const conn = await providersDb.createProviderConnection({
    provider: "agy",
    authType: "oauth",
    name: "AGY Active Account Proxy",
    accessToken: "ya29.test-token",
    projectId: "",
    isActive: true,
    testStatus: "active",
    providerSpecificData: { autoFetchModels: true, clientProfile: "cli" },
  });
  const accountProxy = await proxiesDb.createProxy({
    name: "Active Account Proxy",
    type: "http",
    host: "127.0.0.1",
    port: 18115,
  });
  await proxiesDb.assignProxyToScope("account", conn.id, accountProxy!.id);

  const observed = [];
  globalThis.fetch = (async (input) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    const proxyInfo = proxyFetch.resolveProxyForRequest(url);
    observed.push({ url, proxyUrl: proxyInfo?.proxyUrl ?? null, source: proxyInfo?.source ?? null });
    if (url.includes("loadCodeAssist")) {
      return new Response(JSON.stringify({ cloudaicompanionProject: "aicode-consumers" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    if (url.includes("fetchAvailableModels") || url.includes("v1internal:models")) {
      return new Response(
        JSON.stringify({
          models: {
            "gemini-4-neon-medium": { displayName: "Gemini 4 Neon Medium" },
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    return new Response("1.0.0", { status: 200 });
  }) as typeof fetch;

  const res = await providerModelsRoute.GET(
    new Request(`http://localhost/api/providers/${conn.id}/models?refresh=true`),
    { params: { id: conn.id } }
  );
  assert.equal(res.status, 200);
  const loadAssistCall = observed.find((c) => c.url.includes("loadCodeAssist"));
  assert.ok(loadAssistCall, "expected loadCodeAssist fetch");
  assert.equal(loadAssistCall.proxyUrl, "http://127.0.0.1:18115");

  const versionOrDiscoveryCalls = observed.filter(
    (c) => c.url.includes("fetchAvailableModels") || c.url.includes("googleapis.com") || c.url.includes("run.app") || c.url.includes("github.com")
  );
  assert.ok(versionOrDiscoveryCalls.length > 0);
  for (const call of versionOrDiscoveryCalls) {
    assert.equal(call.proxyUrl, "http://127.0.0.1:18115", `unproxied call leaked: ${call.url}`);
  }
});

test("models GET returns 503 and executes zero fetches when assigned account proxy is inactive", async () => {
  const conn = await providersDb.createProviderConnection({
    provider: "agy",
    authType: "oauth",
    name: "AGY Dead Account Proxy",
    accessToken: "ya29.test-token",
    projectId: "aicode-consumers",
    isActive: true,
    testStatus: "active",
    providerSpecificData: { autoFetchModels: true, clientProfile: "cli" },
  });
  const proxy = await proxiesDb.createProxy({
    name: "Dead Account Proxy",
    type: "http",
    host: "127.0.0.1",
    port: 18112,
  });
  await proxiesDb.updateProxy(proxy!.id, { status: "inactive" });
  await proxiesDb.assignProxyToScope("account", conn.id, proxy!.id);

  let fetchCalls = 0;
  globalThis.fetch = (async () => {
    fetchCalls += 1;
    throw new Error("should not call outbound fetch when assigned proxy is dead");
  }) as typeof fetch;

  const res = await providerModelsRoute.GET(
    new Request(`http://localhost/api/providers/${conn.id}/models`),
    { params: { id: conn.id } }
  );
  assert.equal(res.status, 503);
  const body = await res.json();
  assert.match(String(body?.error?.message || body?.error || ""), /PROXY_ASSIGNED_UNAVAILABLE/);
  assert.equal(fetchCalls, 0);
});

test("models discovery honors PROXY_FAIL_OPEN=true and proxy_enabled=0 direct opt-out", async () => {
  const conn = await providersDb.createProviderConnection({
    provider: "agy",
    authType: "oauth",
    name: "AGY Fail Open",
    accessToken: "ya29.test-token",
    projectId: "aicode-consumers",
    isActive: true,
    testStatus: "active",
  });
  const proxy = await proxiesDb.createProxy({
    name: "Inactive Account Proxy",
    type: "http",
    host: "127.0.0.1",
    port: 18113,
  });
  await proxiesDb.updateProxy(proxy!.id, { status: "inactive" });
  await proxiesDb.assignProxyToScope("account", conn.id, proxy!.id);

  assert.equal(
    await failClosed.resolveConnectionProxyFailClosed(conn.id, {
      provider: "agy",
      env: { PROXY_FAIL_OPEN: "true" },
    }),
    null
  );

  const directConn = await providersDb.createProviderConnection({
    provider: "agy",
    authType: "oauth",
    name: "AGY Direct OptOut",
    accessToken: "ya29.test-token",
    projectId: "aicode-consumers",
    isActive: true,
    testStatus: "active",
  });
  core.getDbInstance()
    .prepare("UPDATE provider_connections SET proxy_enabled = 0 WHERE id = ?")
    .run(directConn.id);
  const aliveProvProxy = await proxiesDb.createProxy({
    name: "Alive Provider Proxy",
    type: "http",
    host: "127.0.0.1",
    port: 18114,
  });
  await proxiesDb.assignProxyToScope("provider", "agy", aliveProvProxy!.id);

  assert.equal(
    await failClosed.resolveConnectionProxyFailClosed(directConn.id, { provider: "agy" }),
    null
  );
});
