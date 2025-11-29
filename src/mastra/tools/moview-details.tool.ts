// movie-details-tool.ts
import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export const movieDetailsTool = createTool({
  id: "movie-details-tool",
  description:
    "Fetch full canonical metadata and all chunks for a movie using ids.",
  inputSchema: z.object({
    ids: z.array(z.string()),
  }),
  outputSchema: z.array(
    z.object({
      movieId: z.string().nullable(),
      title: z.string().nullable(),
      year: z.number().nullable(),
      genres: z.string().nullable(),
      avg_rating: z.number().nullable(),
      rating_count: z.number().nullable(),
      tags: z.array(z.string()).nullable(),
      chunks: z.array(z.string()),
    })
  ),

  execute: async ({ context, mastra }) => {
    const { ids } = context;
    const client = await pool.connect();
    const results = [];
    try {
      for (const id of ids) {
        const sql = `
          SELECT id, text, metadata
          FROM movie_chunks
          WHERE id = $1
          ORDER BY (metadata->>'chunk_index')::int ASC
        `;
        const res = await client.query(sql, [id]);
        if (res.rows.length === 0) {
          results.push({
            movieId: id,
            title: null,
            year: null,
            genres: null,
            avg_rating: null,
            rating_count: null,
            tags: null,
            chunks: [],
          });
        } else {
          const meta = res.rows[0].metadata || {};
          results.push({
            movieId: id ?? null,
            title: typeof meta.title === "string" ? meta.title : null,
            year: typeof meta.year === "number" ? meta.year : (typeof meta.year === "string" ? Number(meta.year) : null),
            genres: typeof meta.genres === "string" ? meta.genres : null,
            avg_rating: typeof meta.avg_rating === "number" ? meta.avg_rating : (typeof meta.avg_rating === "string" ? Number(meta.avg_rating) : null),
            rating_count: typeof meta.rating_count === "number" ? meta.rating_count : (typeof meta.rating_count === "string" ? Number(meta.rating_count) : null),
            tags: Array.isArray(meta.tags) ? meta.tags.map((t: any) => String(t)) : null,
            chunks: res.rows.map((r) => r.text),
          });
        }
      }
      return results;
    } finally {
      client.release();
    }
  },
});
