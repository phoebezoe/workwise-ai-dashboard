import {
  GatewayError,
  PaymentRequiredError,
  RateLimitError,
  streamResponse,
} from "@lovable.dev/ai-gateway";

export type AiResult = { text: string; error: string | null };

export function friendlyAiError(err: unknown): string {
  if (err instanceof PaymentRequiredError) {
    return "The AI usage allowance for this workspace has run out. Please top up and try again.";
  }
  if (err instanceof RateLimitError) {
    return "The AI is busy right now. Please wait a moment and try again.";
  }
  return "The AI couldn't complete this request. Please try again.";
}

export function logAiError(scope: string, err: unknown) {
  if (err instanceof GatewayError) {
    console.error(`[ai:${scope}]`, JSON.stringify(err.toJSON()));
  } else {
    console.error(`[ai:${scope}]`, err);
  }
}

type JsonFormat = { name: string; schema: Record<string, unknown> };

async function collectText(instructions: string, input: string, format?: JsonFormat): Promise<string> {
  const stream = await streamResponse({
    model: "openai/gpt-6-astra",
    instructions,
    input,
    ...(format
      ? { text: { format: { type: "json_schema" as const, name: format.name, schema: format.schema, strict: true } } }
      : {}),
  });
  let text = "";
  for await (const event of stream) {
    if (event.type === "response.output_text.delta") text += event.delta;
  }
  return text;
}

/** Runs one text generation to completion and returns the final text. */
export async function runText(scope: string, instructions: string, input: string): Promise<AiResult> {
  try {
    const text = await collectText(instructions, input);
    if (!text.trim()) {
      return { text: "", error: "The AI returned an empty answer. Please try again." };
    }
    return { text, error: null };
  } catch (err) {
    logAiError(scope, err);
    return { text: "", error: friendlyAiError(err) };
  }
}

/** Runs one generation that must answer in the given JSON shape; `parse` validates it. */
export async function runJson<T>(
  scope: string,
  instructions: string,
  input: string,
  format: JsonFormat,
  parse: (value: unknown) => T,
): Promise<{ result: T | null; error: string | null }> {
  try {
    const text = await collectText(instructions, input, format);
    return { result: parse(JSON.parse(text)), error: null };
  } catch (err) {
    logAiError(scope, err);
    const error = err instanceof GatewayError ? friendlyAiError(err) : "The AI returned an answer we couldn't read. Please try again.";
    return { result: null, error };
  }
}
