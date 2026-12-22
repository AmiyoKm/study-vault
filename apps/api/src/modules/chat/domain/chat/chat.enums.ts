export enum EChatModels {
  FAST = "@cf/zai-org/glm-4.7-flash",
  STRONG = "@cf/openai/gpt-oss-120b",
}
export enum EChatErrors {
  DAILY_LIMIT = "Daily AI limit reached. Resets at 00:00 UTC.",
  FAILED = "Could not get an answer",
  INVALID_REQUEST = "Invalid request",
  SECTION_NOT_FOUND = "The library has no section with this slug and anchor. Get both from search_library.",
  UNKNOWN_URL = "You can open only a URL that web_search returned or that the learner wrote. Use web_search first.",
  SEARCH_LIMIT = "The web search limit is reached. Answer without a web search and say so.",
  SEARCH_FAILED = "The web search failed. Answer without a web search and say so.",
}
