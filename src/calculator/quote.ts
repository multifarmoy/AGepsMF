export type QuoteRequest = {
  id: string;
  name: string;
  email: string;
  phone: string;
  town: string;
  note: string;
  website: string;
  source: "calculator" | "product";
  productSlug?: string;
  calculation: Record<string, unknown>;
  summary: string;
};

export type SubmitQuote = (request: QuoteRequest) => Promise<{ id: string }>;