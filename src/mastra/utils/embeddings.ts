// src/utils/embeddings.ts
import { pipeline, Tensor } from "@xenova/transformers";
let embedder: any = null;

export async function getEmbedding(text: string): Promise<number[]> {
  if (!embedder) {
    embedder = await pipeline("feature-extraction", "Xenova/all-mpnet-base-v2");
  }

  const cleaned = text.replace(/\s+/g, " ").trim();

  const result = await embedder(cleaned);

  if (!(result instanceof Tensor)) {
    console.error("Unexpected embedding output:", result);
    throw new Error("Invalid embedding output");
  }

  const { dims, data } = result; // dims = [1, tokenCount, 768]

  const tokenCount = dims[1];
  const dim = dims[2]; // 768

  const tokens: number[][] = [];
  for (let t = 0; t < tokenCount; t++) {
    const start = t * dim;
    const end = start + dim;
    const slice = Array.from(data.slice(start, end));
    tokens.push(slice);
  }

  const sum = new Array(dim).fill(0);

  for (const tok of tokens) {
    for (let i = 0; i < dim; i++) {
      sum[i] += tok[i];
    }
  }

  const avg = sum.map((s) => s / tokenCount);

  return avg;
}
