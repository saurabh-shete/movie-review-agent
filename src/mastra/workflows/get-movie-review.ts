import { createStep, createWorkflow } from "@mastra/core/workflows";
import { z } from "zod";
// @ts-ignore
import { RequestContext } from "@mastra/core/di";

// Define schemas for input and outputs
const movieReviewInputSchema = z.object({
  movieTitle: z.string().describe("Title of the movie to review"),
});

const movieReviewOutputSchema = z.object({
  review: z.string().describe("The generated movie review"),
  rating: z.number().describe("Rating out of 10"),
});

// Step 1: Generate Movie Review (Dummy Agent)
const generateMovieReviewStep = createStep({
  id: "generate-movie-review",
  description: "Generates a movie review using AI agent",
  inputSchema: movieReviewInputSchema,
  outputSchema: movieReviewOutputSchema,
  // @ts-ignore-next-line
  execute: async ({ inputData, mastra, requestContext }) => {
    console.log("Executing Step: generate-movie-review");
    const { movieTitle } = inputData;

    // Dummy code for agent - to be replaced later
    const dummyReview = `This is a dummy review for "${movieTitle}". The movie was great with excellent performances and stunning visuals.`;
    const dummyRating = 8.5;

    console.log(
      `Step generate-movie-review: Generated review for "${movieTitle}"`
    );

    return {
      review: dummyReview,
      rating: dummyRating,
    };
  },
});

// Define the movie review workflow
export const movieReviewWorkflow = createWorkflow({
  id: "movie-review-workflow",
  description: "Generates a movie review for a given movie title",
  inputSchema: movieReviewInputSchema,
  outputSchema: movieReviewOutputSchema,
})
  .then(generateMovieReviewStep)
  .commit();
