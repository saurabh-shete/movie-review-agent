# Movie Review Agent Backend

This project is a backend for a movie review and recommendation agent, powered by Mastra, PostgreSQL, and vector search.

## Prerequisites
- Node.js v20+
- PostgreSQL

## Database Setup
1. **Create the database:**
   
   Before running the project, you must create the database if it does not exist:
   
   ```sql
   CREATE DATABASE movie_agent_db;
   ```

2. **Run the required SQL files:**
   
   After creating the database, run the following SQL files in your `movie_agent_db` database:
   
   - `create_table.sql`
   - `insert_embeddings.sql`

   You can do this using a tool like `psql`:
   
   ```sh
   psql -d movie_agent_db -f create_table.sql
   psql -d movie_agent_db -f insert_embeddings.sql
   ```


## Environment Variables

Create a `.env` file in the project root with the following:

```
DATABASE_URL=postgresql://<user>:<password>@localhost:5432/movie_agent_db
GOOGLE_GENERATIVE_AI_API_KEY=your_google_generative_ai_api_key
MODEL=google/gemini-2.0-flash
```
Replace `<user>` and `<password>` with your PostgreSQL credentials, and set your Google Generative AI API key and desired model.

## Install Dependencies

```sh
npm install
```

## Running the Project

```sh
npm run dev
```

The backend should now be running and ready to serve requests.

## Notes
- Make sure your PostgreSQL server is running and accessible.
- The agent uses vector search and may require additional setup for embedding models (see code comments for details).
- For local embeddings, ensure you have the required model files or dependencies installed.

---

Enjoy your movie review agent!