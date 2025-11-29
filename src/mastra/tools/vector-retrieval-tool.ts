import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { Pool } from "pg";
import { getEmbedding } from "../utils/embeddings";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export const vectorRetrievalTool = createTool({
  id: "vector-retrieval-tool",
  description: "Retrieve top-k semantically similar movie chunks from pgvector.",
  inputSchema: z.object({
    query: z.string(),
    top_k: z.number().int().positive().optional().default(5),
    filters: z.record(z.any()).optional(),
  }),
  outputSchema: z.object({
    results: z.array(
      z.object({
        id: z.string(),
        text: z.string(),
        score: z.number(),
        metadata: z.any(),
      })
    ),
    ids: z.array(z.string()),
  }),

  execute: async ({ context, mastra }) => {
    const { query, top_k = 5, filters } = context;

    const emb = await getEmbedding(query);
    if (emb.length !== 768) throw new Error("Invalid embedding dimension");

    const embLiteral = `[${emb.map(v => Number(v).toFixed(6)).join(",")}]`;

    let sql = `
      SELECT id, text, metadata, (embedding <=> $1::vector) AS distance
      FROM movie_chunks
    `;

    const params: any[] = [embLiteral]; 
    let paramIndex = 2; 

    if (filters && Object.keys(filters).length > 0) {
      const whereClauses: string[] = [];

      for (const [field, value] of Object.entries(filters)) {
        whereClauses.push(`metadata->>'${field}' = $${paramIndex}`);
        params.push(value);
        paramIndex++;
      }

      sql += " WHERE " + whereClauses.join(" AND ");
    }

    sql += ` ORDER BY distance ASC LIMIT ${top_k}`;

    const client = await pool.connect();
    try {
      const res = await client.query(sql, params);
      const results = res.rows.map((r: any) => ({
        id: r.id,
        text: r.text,
        score: Number(r.distance),
        metadata: r.metadata,
      }));
      return {
        results,
        ids: results.map(r => r.id),
      };
    } finally {
      client.release();
    }
  },
});
