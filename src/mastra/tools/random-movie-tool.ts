import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export const randomMovieTool = createTool({
  id: "random-movie-tool",
  description: "Return a completely random movie from the catalog.",
  inputSchema: z.object({}), 
  outputSchema: z.object({
    id: z.string(),
    text: z.string(),
    metadata: z.any(),
  }),

  execute: async () => {
    const client = await pool.connect();
    try {
      const sql = `
        SELECT id, text, metadata
        FROM movie_chunks
        ORDER BY random()
        LIMIT 1
      `;

      const res = await client.query(sql);

      if (res.rowCount === 0) {
        throw new Error("No movies found in database");
      }

      const row = res.rows[0];

      return {
        id: row.id,
        text: row.text,
        metadata: row.metadata,
      };
    } finally {
      client.release();
    }
  },
});
