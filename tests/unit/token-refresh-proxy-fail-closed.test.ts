import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const TEST_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "omniroute-token-refresh-proxy-"));
process.env.DATA_DIR = TEST_DATA_DIR;
process.env.API_KEY_SECRET = "test-token-refresh-proxy-secret";

const core = await import("../../src/lib/db/core.ts");
const proxiesDb = await import("../../src/lib/db/proxies.ts");
const providersDb = await import("../../src/lib/db/providers.ts");
const tokenRefresh = await import("../../src/sse/services/tokenRefresh.ts");

async function resetStorage() {
  core.resetDbInstance();
  fs.rmSync(TEST_DATA_DIR, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  fs.mkdirSync(TEST_DATA_DIR, { recursive: true });
}

async function createAgyConnection() {
  return providersDb.createProviderConnection({
    provider: "agy",
    authType: "oauth",
    name: `Agy Test ${Date.now()} ${Math.random()}`,
    email: `agy-${Date.now()}-${Math.random()}@example.test`,
    accessToken: "test-access-token",
    refreshToken: "test-refresh-token",
    expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
  });
}

test.after(async () => {
  core.resetDbInstance();
  fs.rmSync(TEST_DATA_DIR, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
});

test("returns assigned alive account proxy for OAuth token refresh", async () => {
  await resetStorage();
  const conn = await createAgyConnection();
  const proxy = await proxiesDb.createProxy({
    name: "Alive AGY Proxy",
    type: "http",
    host: "127.0.0.1",
    port: 18081,
  });
  await proxiesDb.assignProxyToScope("account", conn.id, proxy!.id);

  const resolved = await tokenRefresh.resolveProxyForCredentials(
    "agy",
    { connectionId: conn.id },
    {}
  );
  assert.ok(resolved);
  assert.equal(resolved.host, "127.0.0.1");
  assert.equal(Number(resolved.port), 18081);
});

test("fails closed on inactive assigned account proxy and refuses direct OAuth fetch", async () => {
  await resetStorage();
  const conn = await createAgyConnection();
  const proxy = await proxiesDb.createProxy({
    name: "Dead AGY Proxy",
    type: "http",
    host: "127.0.0.1",
    port: 18082,
  });
  await proxiesDb.updateProxy(proxy!.id, { status: "inactive" });
  await proxiesDb.assignProxyToScope("account", conn.id, proxy!.id);

  await assert.rejects(
    () => tokenRefresh.resolveProxyForCredentials("agy", { connectionId: conn.id }, {}),
    /PROXY_ASSIGNED_UNAVAILABLE/
  );

  const prevFetch = globalThis.fetch;
  let fetchCalls = 0;
  globalThis.fetch = (async () => {
    fetchCalls += 1;
    throw new Error("should never execute fetch when assigned proxy is dead");
  }) as typeof fetch;

  try {
    await assert.rejects(
      () =>
        tokenRefresh.refreshGoogleToken(
          "refresh-tok",
          "client-id",
          "client-secret",
          "agy",
          { connectionId: conn.id }
        ),
      /PROXY_ASSIGNED_UNAVAILABLE/
    );
    assert.equal(fetchCalls, 0);
  } finally {
    globalThis.fetch = prevFetch;
  }
});

test("honors PROXY_FAIL_OPEN=true when dead assigned proxy opts into direct", async () => {
  await resetStorage();
  const conn = await createAgyConnection();
  const proxy = await proxiesDb.createProxy({
    name: "Dead Opt-In Proxy",
    type: "http",
    host: "127.0.0.1",
    port: 18083,
  });
  await proxiesDb.updateProxy(proxy!.id, { status: "inactive" });
  await proxiesDb.assignProxyToScope("account", conn.id, proxy!.id);

  const resolved = await tokenRefresh.resolveProxyForCredentials(
    "agy",
    { connectionId: conn.id },
    { PROXY_FAIL_OPEN: "true" }
  );
  assert.equal(resolved, null);
});

test("fails closed on dead provider-scoped proxy when connectionId is absent", async () => {
  await resetStorage();
  const proxy = await proxiesDb.createProxy({
    name: "Dead Provider Proxy",
    type: "http",
    host: "127.0.0.1",
    port: 18084,
  });
  await proxiesDb.updateProxy(proxy!.id, { status: "inactive" });
  await proxiesDb.assignProxyToScope("provider", "agy", proxy!.id);

  await assert.rejects(
    () => tokenRefresh.resolveProxyForCredentials("agy", undefined, {}),
    /PROXY_ASSIGNED_UNAVAILABLE/
  );
});

test("allows direct OAuth refresh when no proxy is assigned or proxy_enabled=0", async () => {
  await resetStorage();
  const connNoProxy = await createAgyConnection();
  assert.equal(
    await tokenRefresh.resolveProxyForCredentials("agy", { connectionId: connNoProxy.id }, {}),
    null
  );

  const connOptOut = await createAgyConnection();
  const proxy = await proxiesDb.createProxy({
    name: "Opt-Out Dead Proxy",
    type: "http",
    host: "127.0.0.1",
    port: 18085,
  });
  await proxiesDb.updateProxy(proxy!.id, { status: "inactive" });
  await proxiesDb.assignProxyToScope("account", connOptOut.id, proxy!.id);
  const db = core.getDbInstance();
  db.prepare("UPDATE provider_connections SET proxy_enabled = 0 WHERE id = ?").run(connOptOut.id);

  assert.equal(
    await tokenRefresh.resolveProxyForCredentials("agy", { connectionId: connOptOut.id }, {}),
    null
  );
});

test("proxy_enabled=0 stays direct and never falls through to alive or dead provider/global proxies", async () => {
  await resetStorage();
  const connOptOut = await createAgyConnection();
  const db = core.getDbInstance();
  db.prepare("UPDATE provider_connections SET proxy_enabled = 0 WHERE id = ?").run(connOptOut.id);

  const aliveProv = await proxiesDb.createProxy({
    name: "Alive Provider Proxy",
    type: "http",
    host: "127.0.0.1",
    port: 18086,
  });
  const aliveGlobal = await proxiesDb.createProxy({
    name: "Alive Global Proxy",
    type: "http",
    host: "127.0.0.1",
    port: 18087,
  });
  await proxiesDb.assignProxyToScope("provider", "agy", aliveProv!.id);
  await proxiesDb.assignProxyToScope("global", null, aliveGlobal!.id);

  assert.equal(
    await tokenRefresh.resolveProxyForCredentials("agy", { connectionId: connOptOut.id }, {}),
    null,
    "proxy_enabled=0 must stay direct even when alive provider/global proxies exist"
  );

  await proxiesDb.updateProxy(aliveProv!.id, { status: "inactive" });
  await proxiesDb.updateProxy(aliveGlobal!.id, { status: "inactive" });

  assert.equal(
    await tokenRefresh.resolveProxyForCredentials("agy", { connectionId: connOptOut.id }, {}),
    null,
    "proxy_enabled=0 must stay direct and not fail closed on dead provider/global proxies"
  );
});
