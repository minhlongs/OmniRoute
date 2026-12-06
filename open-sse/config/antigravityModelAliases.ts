export const ANTIGRAVITY_PUBLIC_MODELS = Object.freeze([
  // Gemini 4 Neon tiers (native CLI >= 1.5.9)
  {
    id: "gemini-4-neon-xhigh",
    name: "Gemini 4 Neon (XHigh)",
    contextLength: 1048576,
    maxOutputTokens: 262144,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  {
    id: "gemini-4-neon-high",
    name: "Gemini 4 Neon (High)",
    contextLength: 1048576,
    maxOutputTokens: 262144,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  {
    id: "gemini-4-neon-medium",
    name: "Gemini 4 Neon (Medium)",
    contextLength: 1048576,
    maxOutputTokens: 262144,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  {
    id: "gemini-4-neon-low",
    name: "Gemini 4 Neon (Low)",
    contextLength: 1048576,
    maxOutputTokens: 262144,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  // Orchestrator (Neon) (CLI >= 1.5.9, the successor to Carbon)
  {
    id: "gemini-pro-orchestrator-neon",
    name: "Orchestrator (Neon)",
    contextLength: 1048576,
    maxOutputTokens: 262144,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  // Gemini 4 Carbon tiers (CLI >= 1.5.5 on daily-cloudcode-pa)
  {
    id: "gemini-4-carbon-high",
    name: "Gemini 4 Carbon (High)",
    contextLength: 1048576,
    maxOutputTokens: 262144,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  {
    id: "gemini-4-carbon-medium",
    name: "Gemini 4 Carbon (Medium)",
    contextLength: 1048576,
    maxOutputTokens: 262144,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  {
    id: "gemini-4-carbon-low",
    name: "Gemini 4 Carbon (Low)",
    contextLength: 1048576,
    maxOutputTokens: 262144,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },

  // Gemini 4 Argon tiers
  {
    id: "gemini-4-argon-high",
    name: "Gemini 4 Argon (High)",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  {
    id: "gemini-4-argon-medium",
    name: "Gemini 4 Argon (Medium)",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  {
    id: "gemini-4-argon-low",
    name: "Gemini 4 Argon (Low)",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },

  // Gemini 3.6 Flash tiers returned by the live model selector for both the IDE 2.1.1
  // and CLI 1.1.x client identities. High is the current defaultAgentModelId.
  {
    id: "gemini-3.6-flash-high",
    name: "Gemini 3.6 Flash (High)",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  {
    id: "gemini-3.6-flash-medium",
    name: "Gemini 3.6 Flash (Medium)",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  {
    id: "gemini-3.6-flash-low",
    name: "Gemini 3.6 Flash (Low)",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  // Claude (Antigravity backend). The `agy` provider already ships these from the live
  // :fetchAvailableModels probe (see agyModels.ts) and discussion #3184 confirmed they
  // are user-callable through the `antigravity` OAuth provider too — same backend.
  // `antigravity/claude-opus-4-6-thinking` and `antigravity/claude-sonnet-4-6` both work.
  // They are upstream IDs, so no alias remapping is required.
  {
    id: "claude-opus-4-6-thinking",
    name: "Claude Opus 4.6 (Thinking)",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  {
    id: "claude-sonnet-4-6",
    name: "Claude Sonnet 4.6 (Thinking)",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  // Gemini 3.1 Pro budget tiers. Live streamGenerateContent validation uses
  // `gemini-pro-agent` for High; the separately advertised `gemini-3.1-pro-high`
  // discovery slot currently returns HTTP 400 and is intentionally not public.
  {
    id: "gemini-3.1-pro-low",
    name: "Gemini 3.1 Pro (Low)",
    contextLength: 1048576,
    maxOutputTokens: 65535,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  // Gemini 3.5 Flash tiers exposed by Antigravity's model selector. Public ids match
  // fetchAvailableModels and are forwarded upstream unchanged:
  //   High   -> gemini-3-flash-agent       (displayName: Gemini 3.5 Flash (High))
  //   Medium -> gemini-3.5-flash-low       (displayName: Gemini 3.5 Flash (Medium))
  //   Low    -> gemini-3.5-flash-extra-low (displayName: Gemini 3.5 Flash (Low))
  {
    id: "gemini-3-flash-agent",
    name: "Gemini 3.5 Flash (High)",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  {
    id: "gemini-3.5-flash-low",
    name: "Gemini 3.5 Flash (Medium)",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  {
    id: "gemini-3.5-flash-extra-low",
    name: "Gemini 3.5 Flash (Low)",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  {
    id: "gemini-3.1-flash-lite",
    name: "Gemini 3.1 Flash Lite",
    contextLength: 1048576,
    maxOutputTokens: 65535,
    toolCalling: true,
  },
  {
    id: "gemini-2.5-flash-thinking",
    name: "Gemini 2.5 Flash Thinking",
    contextLength: 1048576,
    maxOutputTokens: 65535,
    toolCalling: true,
  },
  {
    id: "gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    contextLength: 1048576,
    maxOutputTokens: 65535,
    toolCalling: true,
  },
  {
    id: "gemini-2.5-flash-lite",
    name: "Gemini 2.5 Flash Lite",
    contextLength: 1048576,
    maxOutputTokens: 65535,
    toolCalling: true,
  },
  {
    id: "gpt-oss-120b-medium",
    name: "GPT-OSS 120B (Medium)",
    contextLength: 131072,
    maxOutputTokens: 32768,
    supportsReasoning: true,
    toolCalling: true,
  },
  {
    id: "claude-sonnet-5-5-high", name: "Claude Sonnet 5.5 (High)", contextLength: 1048576, maxOutputTokens: 65536, supportsReasoning: true, supportsVision: true, toolCalling: true },
  { id: "claude-sonnet-5-5-medium", name: "Claude Sonnet 5.5 (Medium)", contextLength: 1048576, maxOutputTokens: 65536, supportsReasoning: true, supportsVision: true, toolCalling: true },
  { id: "claude-sonnet-5-5-low", name: "Claude Sonnet 5.5 (Low)", contextLength: 1048576, maxOutputTokens: 65536, supportsReasoning: true, supportsVision: true, toolCalling: true },
  { id: "claude-opus-5-5-high", name: "Claude Opus 5.5 (High)", contextLength: 1048576, maxOutputTokens: 65536, supportsReasoning: true, supportsVision: true, toolCalling: true },
  { id: "claude-opus-5-5-medium", name: "Claude Opus 5.5 (Medium)", contextLength: 1048576, maxOutputTokens: 65536, supportsReasoning: true, supportsVision: true, toolCalling: true },
  { id: "claude-opus-5-5-low", name: "Claude Opus 5.5 (Low)", contextLength: 1048576, maxOutputTokens: 65536, supportsReasoning: true, supportsVision: true, toolCalling: true },
  { id: "gemini-3.8-flash-high", name: "Gemini 3.8 Flash (High)", contextLength: 1048576, maxOutputTokens: 65536, supportsReasoning: true, supportsVision: true, toolCalling: true },
  { id: "gemini-3.8-flash-medium", name: "Gemini 3.8 Flash (Medium)", contextLength: 1048576, maxOutputTokens: 65536, supportsReasoning: true, supportsVision: true, toolCalling: true },
  { id: "gemini-3.8-flash-low", name: "Gemini 3.8 Flash (Low)", contextLength: 1048576, maxOutputTokens: 65536, supportsReasoning: true, supportsVision: true, toolCalling: true },
  {
    id: "gemini-3.8-flash-tiered",
    name: "Gemini 3.8 Flash (Tiered)",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  {
    id: "gemini-3.6-flash-tiered",
    name: "Gemini 3.6 Flash (Tiered)",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  {
    id: "gemini-3.5-flash-lite",
    name: "Gemini 3.5 Flash Lite",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  {
    id: "gemini-3-flash",
    name: "Gemini 3 Flash",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  {
    id: "gemini-3.1-flash-image",
    name: "Gemini 3.1 Flash Image",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: false,
    supportsVision: true,
    supportsImageGeneration: true,
    toolCalling: true,
  },
  {
    id: "gemini-3-pro-image",
    name: "Gemini 3 Pro Image",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: false,
    supportsVision: true,
    supportsImageGeneration: true,
    toolCalling: true,
  },
  {
    id: "gemini-3-pro-image-preview",
    name: "Gemini 3 Pro Image (Preview)",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: false,
    supportsVision: true,
    supportsImageGeneration: true,
    toolCalling: true,
  },
  {
    id: "gemini-2.5-flash-image",
    name: "Gemini 2.5 Flash Image",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: false,
    supportsVision: true,
    supportsImageGeneration: true,
    toolCalling: true,
  },
  {
    id: "imagen-3.0-generate-002",
    name: "Imagen 3.0 Generate",
    contextLength: 32768,
    maxOutputTokens: 8192,
    supportsReasoning: false,
    supportsVision: false,
    supportsImageGeneration: true,
    toolCalling: false,
  },
  {
    id: "claude-sonnet-4-6-high",
    name: "Claude Sonnet 4.6 (High)",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  {
    id: "claude-sonnet-4-6-medium",
    name: "Claude Sonnet 4.6 (Medium)",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  {
    id: "claude-sonnet-4-6-low",
    name: "Claude Sonnet 4.6 (Low)",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  {
    id: "claude-opus-4-6-thinking-high",
    name: "Claude Opus 4.6 (Thinking High)",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  {
    id: "claude-opus-4-6-thinking-medium",
    name: "Claude Opus 4.6 (Thinking Medium)",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
  {
    id: "claude-opus-4-6-thinking-low",
    name: "Claude Opus 4.6 (Thinking Low)",
    contextLength: 1048576,
    maxOutputTokens: 65536,
    supportsReasoning: true,
    supportsVision: true,
    toolCalling: true,
  },
]);

export const ANTIGRAVITY_MODEL_ALIASES = Object.freeze({
  "gemini-4": "gemini-4-carbon-high",
  "gemini-4-high": "gemini-4-carbon-high",
  "gemini-4-medium": "gemini-4-carbon-medium",
  "gemini-4-low": "gemini-4-carbon-low",
  "4-neon": "gemini-4-neon-high",
  "gemini-4-neon": "gemini-4-neon-high",
  "gemini-4-neon-xhigh": "gemini-4-neon-xhigh",
  "gemini-4-neon-high": "gemini-4-neon-high",
  "gemini-4-neon-medium": "gemini-4-neon-medium",
  "gemini-4-neon-low": "gemini-4-neon-low",
  "orchestrator-neon": "gemini-pro-orchestrator-neon",
  "gemini-pro-orchestrator-neon": "gemini-pro-orchestrator-neon",
  "4-carbon": "gemini-4-carbon-high",
  "gemini-4-carbon": "gemini-4-carbon-high",
  "gemini-4-carbon-high": "gemini-4-carbon-high",
  "gemini-4-carbon-medium": "gemini-4-carbon-medium",
  "gemini-4-carbon-low": "gemini-4-carbon-low",
  "4-argon": "gemini-4-argon-high",
  "gemini-4-argon": "gemini-4-argon-high",
  "gemini-4-argon-high": "gemini-4-argon-high",
  "gemini-4-argon-medium": "gemini-4-argon-medium",
  "gemini-4-argon-low": "gemini-4-argon-low",
  "gemini-3.8": "gemini-3.8-flash-tiered",
  "gemini-3.8-flash": "gemini-3.8-flash-tiered",
  "gemini-3.8-flash-high": "gemini-3.8-flash-high",
  "gemini-3.8-flash-medium": "gemini-3.8-flash-medium",
  "gemini-3.8-flash-low": "gemini-3.8-flash-low",
  "gemini-3.1-pro-high": "gemini-4-carbon-high",
  "gemini-3.1-pro-low": "gemini-3.8-flash-tiered",
  "gemini-pro-agent": "gemini-4-carbon-high",
  "gemini-3.6-flash-tiered": "gemini-3.8-flash-tiered",
  "gemini-3.6-flash-high": "gemini-3.8-flash-tiered",
  "gemini-3.6-flash-medium": "gemini-3.8-flash-tiered",
  "gemini-3.6-flash-low": "gemini-3.8-flash-tiered",
  "gemini-3.7-flash-tiered": "gemini-3.8-flash-tiered",
  "gemini-3.7-flash-high": "gemini-3.8-flash-tiered",
  "gemini-3.7-flash-medium": "gemini-3.8-flash-tiered",
  "gemini-3.7-flash-low": "gemini-3.8-flash-tiered",
  // Claude 5.5 is served natively by Antigravity (own claude_gpt quota buckets) —
  // do NOT remap it to Gemini 4 Argon, which silently burned Argon quota instead.
  "claude-opus-5-5": "claude-opus-5-5-high",
  "claude-opus-5-0": "gemini-4-carbon-high",
  "claude-opus-4-8": "gemini-4-carbon-high",
  "claude-opus-4-7": "gemini-4-carbon-high",
  "claude-opus-4-6": "gemini-4-carbon-high",
  "claude-opus-4-6-thinking": "claude-opus-4-6-thinking",
  "claude-opus-4-6-thinking-high": "claude-opus-4-6-thinking",
  "claude-opus-4-6-thinking-medium": "claude-opus-4-6-thinking",
  "claude-opus-4-6-thinking-low": "claude-opus-4-6-thinking",
  "claude-sonnet-5-5": "claude-sonnet-5-5-medium",
  "claude-sonnet-5-0": "gemini-4-carbon-medium",
  "claude-sonnet-4-6": "claude-sonnet-4-6",
  "claude-sonnet-4-6-high": "claude-sonnet-4-6",
  "claude-sonnet-4-6-medium": "claude-sonnet-4-6",
  "claude-sonnet-4-6-low": "claude-sonnet-4-6",
  "claude-sonnet-4-5": "gemini-4-carbon-medium",
  "claude-haiku-4-5": "gemini-3.8-flash-high",
  "claude-haiku-5-5": "gemini-3.8-flash-high",
  "gemini-3-pro-image-preview": "gemini-3-pro-image",
  "gemini-3-flash": "gemini-3-flash",
  "gemini-3.5-flash": "gemini-3.8-flash-tiered",
  "gemini-3.5-flash-lite": "gemini-3.1-flash-lite",
  "gemini-2.5-flash-image": "gemini-3.1-flash-image",
  "imagen-3": "imagen-3.0-generate-002",
  "gemini-claude-sonnet-4-5": "claude-sonnet-4-6",
  "gemini-claude-sonnet-4-5-thinking": "claude-sonnet-4-6",
  "gemini-claude-opus-4-5-thinking": "claude-opus-4-6-thinking",
});

type AntigravityModelAliasMap = Record<string, string>;

/**
 * Per-request upstream-id fallback chains for callable Gemini 3.1 Pro tiers.
 * Each chain starts with its own key and every candidate is listed at most once.
 */
export const ANTIGRAVITY_PRO_FALLBACK_CHAINS: Readonly<Record<string, readonly string[]>> = Object.freeze({});

/**
 * Return the ordered upstream-id fallback chain for `modelId` (the requested id first), or
 * `[]` when the model has no chain (flash, claude, plain pro, etc.). Pure — safe to unit test
 * and to call on every request (returns `[]` cheaply off the happy path's hot models).
 */
export function getAntigravityModelFallbacks(modelId: string): readonly string[] {
  if (!modelId) return [];
  return ANTIGRAVITY_PRO_FALLBACK_CHAINS[modelId] ?? [];
}

export const ANTIGRAVITY_REVERSE_MODEL_ALIASES: AntigravityModelAliasMap = Object.freeze({
  "gemini-3-pro-image": "gemini-3-pro-image-preview",
});

const CLIENT_VISIBLE_MODEL_NAMES = Object.freeze(
  ANTIGRAVITY_PUBLIC_MODELS.reduce<Record<string, string>>((acc, model) => {
    acc[model.id] = model.name;
    return acc;
  }, {})
);

const PUBLIC_MODEL_IDS = new Set(ANTIGRAVITY_PUBLIC_MODELS.map((model) => model.id));
const UPSTREAM_PUBLIC_MODEL_IDS = new Set(
  ANTIGRAVITY_PUBLIC_MODELS.map((model) => resolveAntigravityModelId(model.id))
);

export function resolveAntigravityModelId(modelId: string): string {
  if (!modelId) return modelId;
  return (ANTIGRAVITY_MODEL_ALIASES as AntigravityModelAliasMap)[modelId] || modelId;
}

export function toClientAntigravityModelId(modelId: string): string {
  if (!modelId) return modelId;
  return ANTIGRAVITY_REVERSE_MODEL_ALIASES[modelId] || modelId;
}

// Retired/hidden upstream preview buckets that must be dropped from client-facing usage.
const ANTIGRAVITY_DROPPED_QUOTA_BUCKETS = new Set<string>([
  "gemini-3.5-flash-preview",
  "gemini-3-flash-preview",
]);

/**
 * Keep Antigravity quota buckets in the upstream model-id namespace used by the public
 * catalog, or return `null` when a retired preview bucket should be hidden from clients.
 */
export function toClientAntigravityQuotaModelId(modelId: string): string | null {
  if (!modelId) return null;
  if (ANTIGRAVITY_DROPPED_QUOTA_BUCKETS.has(modelId)) return null;
  return toClientAntigravityModelId(modelId);
}

export function getClientVisibleAntigravityModelName(
  modelId: string,
  fallbackName?: string
): string {
  return CLIENT_VISIBLE_MODEL_NAMES[modelId] || fallbackName || modelId;
}

export function isUserCallableAntigravityModelId(modelId: string): boolean {
  if (!modelId) return false;
  const clientId = toClientAntigravityModelId(modelId);
  const upstreamId = resolveAntigravityModelId(modelId);
  return PUBLIC_MODEL_IDS.has(clientId) || UPSTREAM_PUBLIC_MODEL_IDS.has(upstreamId);
}

const ANTIGRAVITY_NON_CHAT_MODEL_IDS = new Set<string>([
  "gemini-3.1-flash-image",
  "gemini-3-pro-image",
  "gemini-3-pro-image-preview",
  "gemini-2.5-flash-image",
  "imagen-3.0-generate-002",
]);

const ANTIGRAVITY_RETIRED_MODEL_IDS = new Set([
  "gemini-3-pro-preview",
  "gemini-3.1-pro",
  "gemini-3.6-flash-high",
  "gemini-3.6-flash-medium",
  "gemini-3.6-flash-low",
  "gemini-3-flash-agent",
  "gemini-3.5-flash",
  "gemini-3.5-flash-extra-low",
  "gemini-3.5-flash-low",
  "gemini-3.5-flash-high",
  "gemini-3.5-flash-medium",
  "gemini-3.5-flash-preview",
  "gemini-2.5-pro",
  "gemini-2.5-flash-thinking",
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.5-computer-use-preview-10-2025",
]);

const ANTIGRAVITY_NON_CHAT_MODEL_PATTERN =
  /(?:^|[-_])(image|imagen|audio|tts|embedding|embed|video|veo)(?:[-_]|$)/i;

/**
 * Return whether a model reported by Antigravity's authenticated live catalog is eligible for
 * chat discovery. The upstream response already applies account/subscription gating and marks
 * internal entries with `isInternal`; this predicate only excludes known non-chat surfaces.
 */
export function isDiscoverableAntigravityModelId(modelId: string): boolean {
  const id = modelId.trim();
  if (!id || ANTIGRAVITY_NON_CHAT_MODEL_IDS.has(id) || ANTIGRAVITY_RETIRED_MODEL_IDS.has(id)) {
    return false;
  }
  return !ANTIGRAVITY_NON_CHAT_MODEL_PATTERN.test(id);
}

