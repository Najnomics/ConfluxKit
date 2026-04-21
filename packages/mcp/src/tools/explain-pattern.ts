import { getPattern, listPatterns, type PatternInfo } from "../registry/patterns.js";

interface ExplainPatternParams {
  pattern: string;
}

interface ExplainPatternResult {
  found: boolean;
  pattern: string;
  info?: PatternInfo;
  availablePatterns?: string[];
}

export function explainPattern(
  params: ExplainPatternParams
): ExplainPatternResult {
  const info = getPattern(params.pattern);
  if (info) {
    return { found: true, pattern: params.pattern, info };
  }

  // Try normalised key (lowercase, underscores)
  const normalised = params.pattern.toLowerCase().replace(/[\s-]+/g, "_");
  const resolved = getPattern(normalised);
  if (resolved) {
    return { found: true, pattern: normalised, info: resolved };
  }

  return { found: false, pattern: params.pattern, availablePatterns: listPatterns() };
}
