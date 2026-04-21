import { getPythFeed, listPythFeeds, type PythFeedInfo } from "../registry/pyth-feeds.js";

interface GetPythFeedIdParams {
  pair: string;
}

interface GetPythFeedIdResult {
  found: boolean;
  pair: string;
  feed?: PythFeedInfo;
  availableFeeds?: string[];
}

export function getPythFeedId(params: GetPythFeedIdParams): GetPythFeedIdResult {
  const feed = getPythFeed(params.pair);
  if (feed) {
    return { found: true, pair: params.pair.toUpperCase(), feed };
  }

  return {
    found: false,
    pair: params.pair,
    availableFeeds: listPythFeeds(),
  };
}
