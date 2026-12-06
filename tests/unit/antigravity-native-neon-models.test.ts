import test from "node:test";
import assert from "node:assert/strict";

import { AGY_PUBLIC_MODELS, isUserCallableAgyModelId } from "../../open-sse/config/agyModels.ts";
import {
  ANTIGRAVITY_PUBLIC_MODELS,
  isUserCallableAntigravityModelId,
  resolveAntigravityModelId,
} from "../../open-sse/config/antigravityModelAliases.ts";
import {
  getAntigravityClientProfile,
  requiresAntigravityCliProfile,
} from "../../open-sse/services/antigravityClientProfile.ts";
import { getModelSpec } from "../../src/shared/constants/modelSpecs.ts";

const NATIVE_NEON_TIER_IDS = [
  "gemini-4-neon-xhigh",
  "gemini-4-neon-high",
  "gemini-4-neon-medium",
  "gemini-4-neon-low",
] as const;

const ALL_NATIVE_NEON_IDS = [...NATIVE_NEON_TIER_IDS, "gemini-pro-orchestrator-neon"] as const;

test("AGY_PUBLIC_MODELS and ANTIGRAVITY_PUBLIC_MODELS expose all 5 native Neon models", () => {
  const agyIds = new Set(AGY_PUBLIC_MODELS.map((m) => m.id));
  const antigravityIds = new Set(ANTIGRAVITY_PUBLIC_MODELS.map((m) => m.id));

  for (const id of ALL_NATIVE_NEON_IDS) {
    assert.equal(agyIds.has(id), true, `AGY_PUBLIC_MODELS missing ${id}`);
    assert.equal(antigravityIds.has(id), true, `ANTIGRAVITY_PUBLIC_MODELS missing ${id}`);
    assert.equal(isUserCallableAgyModelId(id), true, `isUserCallableAgyModelId(${id})`);
    assert.equal(
      isUserCallableAntigravityModelId(id),
      true,
      `isUserCallableAntigravityModelId(${id})`
    );
  }
});

test("resolveAntigravityModelId preserves native gemini-4-neon tiers and separates orchestrator-neon", () => {
  for (const id of NATIVE_NEON_TIER_IDS) {
    assert.equal(resolveAntigravityModelId(id), id, `${id} must not be collapsed`);
  }
  assert.equal(resolveAntigravityModelId("4-neon"), "gemini-4-neon-high");
  assert.equal(resolveAntigravityModelId("gemini-4-neon"), "gemini-4-neon-high");
  assert.equal(resolveAntigravityModelId("orchestrator-neon"), "gemini-pro-orchestrator-neon");
  assert.equal(
    resolveAntigravityModelId("gemini-pro-orchestrator-neon"),
    "gemini-pro-orchestrator-neon"
  );
});

test("requiresAntigravityCliProfile forces cli profile for all native Neon models", () => {
  for (const id of [...ALL_NATIVE_NEON_IDS, "4-neon", "orchestrator-neon"]) {
    assert.equal(requiresAntigravityCliProfile(id), true, `expected cli profile for ${id}`);
    assert.equal(requiresAntigravityCliProfile(`agy/${id}`), true, `expected cli for agy/${id}`);
    assert.equal(
      requiresAntigravityCliProfile(`antigravity/${id}`),
      true,
      `expected cli for antigravity/${id}`
    );
  }

  assert.equal(
    getAntigravityClientProfile(
      { providerSpecificData: { clientProfile: "ide" } },
      "gemini-4-neon-xhigh"
    ),
    "cli"
  );
});

test("MODEL_SPECS registers Neon cap and positive minThinkingBudget for all 5 native Neon IDs", () => {
  for (const id of ALL_NATIVE_NEON_IDS) {
    const spec = getModelSpec(id);
    assert.ok(spec, `missing MODEL_SPECS for ${id}`);
    assert.equal(spec.thinkingBudgetCap, 8192);
    assert.ok((spec.minThinkingBudget ?? 0) > 0, `expected positive minThinkingBudget for ${id}`);
  }
});
