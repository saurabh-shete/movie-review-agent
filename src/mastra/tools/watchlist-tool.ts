// src/tools/watchlist-tool.ts
import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export const watchlistTool = createTool({
  id: "watchlist-tool",
  description: "Manage user watchlist: add, remove, list movies.",
  inputSchema: z.object({
    action: z.enum(["add", "remove", "list"]),
    userId: z.string(),
    movieId: z.number().int().optional(),
  }),
  outputSchema: z.union([
    z.object({ success: z.boolean() }),
    z.object({
      success: z.boolean(),
      items: z.array(
        z.object({
          movieId: z.number().int(),
          addedAt: z.string(),
        })
      ),
    }),
  ]),
  execute: async ({ context }) => {
    const { action, userId, movieId } = context;
    const client = await pool.connect();

    try {
      if (action === "add") {
        if (movieId === undefined) throw new Error("movieId required for add");

        await client.query(
          `
          INSERT INTO user_watchlist (user_id, movie_id, added_at)
          VALUES ($1, $2, NOW())
          ON CONFLICT (user_id, movie_id) DO NOTHING
        `,
          [userId, movieId]
        );

        return { success: true };
      }

      if (action === "remove") {
        if (movieId === undefined) throw new Error("movieId required for remove");

        const res = await client.query(
          `DELETE FROM user_watchlist WHERE user_id = $1 AND movie_id = $2`,
          [userId, movieId]
        );

        return { success: (res?.rowCount || 0) > 0 };
      }

      const res = await client.query(
        `
        SELECT movie_id, added_at
        FROM user_watchlist
        WHERE user_id = $1
        ORDER BY added_at DESC
      `,
        [userId]
      );

      return {
        success: true,
        items: res.rows.map((r: any) => ({
          movieId: Number(r.movie_id),
          addedAt: r.added_at.toISOString(),
        })),
      };
    } finally {
      client.release();
    }
  },
});
