-- Migration: Change embedding vector dimension from 3072 (Gemini) to 1024 (Jina AI)
-- This is required because jina-embeddings-v3 produces 1024-dim vectors
-- while gemini-embedding-001 produced 3072-dim vectors.
--
-- WARNING: All existing CodeChunk embeddings are cleared by this migration
-- because they were generated with the old 3072-dim model and are no longer
-- compatible. Re-scan your repositories after deploying this change.

-- Drop the old index that pins the vector dimension
DROP INDEX IF EXISTS "CodeChunk_embedding_idx";

-- Drop the existing embedding column
ALTER TABLE "CodeChunk" DROP COLUMN IF EXISTS "embedding";

-- Add the new 1024-dim embedding column
ALTER TABLE "CodeChunk" ADD COLUMN "embedding" vector(1024);
