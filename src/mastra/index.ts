process.env.TRANSFORMERS_JS_FORCE_DISABLE_WORKERS = "1";
process.env.TRANSFORMERS_DISABLE_LOCAL_MODELS = "1";

import { Mastra } from "@mastra/core/mastra";
import { movieReviewAgent } from "./agents/movie-review-agent";
import { PinoLogger } from "@mastra/loggers";

export const mastra = new Mastra({
  agents: {
    movieReviewAgent,
  },
  logger: new PinoLogger({
    name: "Mastra",
    level: "info",
  }),
  observability: {
    default: {
      enabled: true,
    },
  },
});
