export type Env = {
  Bindings: {
    OPENAI_API_KEY: string;
    ASSETS: Fetcher;
  };
};

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type ChatRequest = {
  message: string;
  history?: ChatMessage[];
  /** Width of the visitor's message column, in pixels. */
  width?: number;
};

export type ChatResponse = {
  response: string;
};

export type BlogPostMeta = {
  title: string;
  slug: string;
};
