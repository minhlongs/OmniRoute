import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

process.env.NODE_ENV = "test";

const TEST_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "omniroute-thc-proxy-fc-"));
process.env.DATA_DIR = TEST_DATA_DIR;

const core = await import("../../src/lib/db/core.ts");
const providersDb = await import("../../src/lib/db/providers.ts");
const proxiesDb = await import("../../src/lib/db/proxies.ts");
const settingsDb = await import("../../src/lib/db/settings.ts");
const tokenHealthCheck = await import("../../src/lib/tokenHealthCheck.ts");

const originalFetch = globalThis.fetch;

async function resetStorage() {
  globalThis.fetch = originalFetch;
  delete process.env.PROXY_FAIL_OPEN;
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
  core.resetDbInstance();
  fs.rmSync(TEST_DATA_DIR, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
});

test("resolveHealthCheckProxy returns active account-scoped proxy and fails closed when inactive", async () => {
  const conn = await providersDb.createProviderConnection({
    provider: "agy",
    authType: "oauth",
    name: "AGY Health Proxy",
    accessToken: "ya29.old",
    refreshToken: "1//refresh",
    expiresAt: new Date(Date.now() + 60_000).toISOString(),
    isActive: true,
    testStatus: "active",
  });
  const proxy = await proxiesDb.createProxy({
    name: "Account Proxy",
    type: "http",
    host: "127.0.0.1",
    port: 18211,
  });
  await proxiesDb.assignProxyToScope("account", conn.id, proxy!.id);

  const resolved = await tokenHealthCheck.resolveHealthCheckProxy(conn.id, "agy", {});
  assert.ok(resolved);
  assert.equal(resolved.host, "127.0.0.1");
  assert.equal(Number(resolved.port), 18211);

  await proxiesDb.updateProxy(proxy!.id, { status: "inactive" });
  await assert.rejects(
    () => tokenHealthCheck.resolveHealthCheckProxy(conn.id, "agy", {}),
    /PROXY_ASSIGNED_UNAVAILABLE/
  );
});

test("sweep skips OAuth refresh with zero fetch, keeps account active, and preserves expiredRetryCount", async () => {
  const activeConn = await providersDb.createProviderConnection({
    provider: "agy",
    authType: "oauth",
    name: "AGY Dead Proxy Sweep",
    accessToken: "ya29.old",
    refreshToken: "1//refresh",
    expiresAt: new Date(Date.now() + 60_000).toISOString(),
    isActive: true,
    testStatus: "active",
  });
  const expiredConn = await providersDb.createProviderConnection({
    provider: "agy",
    authType: "oauth",
    name: "AGY Expired Dead Proxy",
    accessToken: "ya29.old2",
    refreshToken: "1//refresh2",
    expiresAt: new Date(Date.now() - 60_000).toISOString(),
    isActive: true,
    testStatus: "expired",
    providerSpecificData: { expiredRetry: { count: 1, at: new Date(Date.now() - 3_600_000).toISOString() } },
  });
  const proxy = await proxiesDb.createProxy({
    name: "Dead Proxy",
    type: "http",
    host: "127.0.0.1",
    port: 18212,
  });
  await proxiesDb.updateProxy(proxy!.id, { status: "inactive" });
  await proxiesDb.assignProxyToScope("account", activeConn.id, proxy!.id);
  await proxiesDb.assignProxyToScope("account", expiredConn.id, proxy!.id);

  let fetchCalls = 0;
  globalThis.fetch = (async () => {
    fetchCalls += 1;
    throw new Error("should not call Google OAuth refresh directly when proxy is dead");
  }) as typeof fetch;

  await tokenHealthCheck.sweep();

  assert.equal(fetchCalls, 0);
  const updatedActive = await providersDb.getProviderConnectionById(activeConn.id);
  assert.ok(updatedActive);
  assert.equal(updatedActive.isActive, true);
  assert.equal(updatedActive.testStatus, "active");
  assert.match(String(updatedActive.lastError || ""), /PROXY_ASSIGNED_UNAVAILABLE/);

  const updatedExpired = await providersDb.getProviderConnectionById(expiredConn.id);
  assert.ok(updatedExpired);
  assert.equal(updatedExpired.isActive, true);
  assert.equal(updatedExpired.testStatus, "expired");
  assert.equal((updatedExpired.providerSpecificData as any)?.expiredRetry?.count, 1);
});

test("sweep skips GitHub Copilot access-token-only path with zero fetch and records proxy backoff", async () => {
  const ghConn = await providersDb.createProviderConnection({
    provider: "github",
    authType: "oauth",
    name: "GitHub Dead Proxy",
    accessToken: "gho_test_secret",
    isActive: true,
    testStatus: "active",
  });
  const proxy = await proxiesDb.createProxy({
    name: "Dead GH Proxy",
    type: "http",
    host: "127.0.0.1",
    port: 18214,
  });
  await proxiesDb.updateProxy(proxy!.id, { status: "inactive" });
  await proxiesDb.assignProxyToScope("account", ghConn.id, proxy!.id);

  let fetchCalls = 0;
  globalThis.fetch = (async () => {
    fetchCalls += 1;
    throw new Error("should not call Copilot refresh directly when proxy is dead");
  }) as typeof fetch;

  await tokenHealthCheck.sweep();

  assert.equal(fetchCalls, 0);
  const updated = await providersDb.getProviderConnectionById(ghConn.id);
  assert.ok(updated);
  assert.equal(updated.isActive, true);
  assert.equal(updated.testStatus, "active");
  assert.match(String(updated.lastError || ""), /PROXY_ASSIGNED_UNAVAILABLE/);
  assert.ok((updated.providerSpecificData as any)?.refreshCircuit?.until);
});

test("resolveHealthCheckProxy honors PROXY_FAIL_OPEN=true and proxy_enabled=0 direct opt-out", async () => {
  const conn = await providersDb.createProviderConnection({
    provider: "agy",
    authType: "oauth",
    name: "AGY Direct Health",
    accessToken: "ya29.old",
    refreshToken: "1//refresh",
    isActive: true,
    testStatus: "active",
  });
  const provProxy = await proxiesDb.createProxy({
    name: "Dead Provider Proxy",
    type: "http",
    host: "127.0.0.1",
    port: 18213,
  });
  await proxiesDb.updateProxy(provProxy!.id, { status: "inactive" });
  await proxiesDb.assignProxyToScope("provider", "agy", provProxy!.id);

  assert.equal(
    await tokenHealthCheck.resolveHealthCheckProxy(conn.id, "agy", { PROXY_FAIL_OPEN: "true" }),
    null
  );

  core.getDbInstance()
    .prepare("UPDATE provider_connections SET proxy_enabled = 0 WHERE id = ?")
    .run(conn.id);

  assert.equal(
    await tokenHealthCheck.resolveHealthCheckProxy(conn.id, "agy", {}),
    null
  );
});
