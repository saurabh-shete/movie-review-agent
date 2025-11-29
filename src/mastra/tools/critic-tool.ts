import { CriticAgent } from "../agents/critic-agent";
import { createTool } from "@mastra/core/tools";
import { z } from "zod";

export const criticTool = createTool({
 id: "critic-tool",
 description: "Generates a balanced critique using the CriticAgent.",
 inputSchema: z.object({
  metadata: z.any(),
  chunks: z.array(z.string()),
 }),
 outputSchema: z.object({
  summary: z.string(),
  positive_points: z.array(z.string()),
  negative_points: z.array(z.string()),
  verdict: z.string(),
 }),
 execute: async ({ context, mastra }) => {
  const { metadata, chunks } = context;

  const result = await CriticAgent.generate([
   {
    role: "user",
    content: JSON.stringify({ metadata, chunks }),
   },
  ]);

  const cleaned = result.text
   .replace(/```json/gi, "")
   .replace(/```/g, "")
   .trim();

  mastra?.getLogger()?.info(`CriticAgent output: ${cleaned}`);
  let json;
  try {
   json = JSON.parse(cleaned);
  } catch (err) {
   json = {
    summary: "CriticAgent failed to produce valid JSON",
    positive_points: [],
    negative_points: [],
    verdict: "Unable to evaluate."
   };
  }
  return json;
 },
});
