# AI Usage — ViralLens

## AI Tools Used

ChatGPT was used as a development assistant throughout the project.

It helped with:

- Breaking the assignment into implementation milestones.
- Understanding and designing the RAG pipeline.
- Generating implementation suggestions for Express, Next.js, and PostgreSQL.
- Debugging TypeScript, database, and API integration issues.
- Reviewing authentication, document processing, and retrieval workflows.
- Preparing project documentation.

The application was implemented and tested through the development process. AI-generated suggestions were reviewed and adapted rather than accepted blindly.

## Development Prompt and Working Rules

The following instructions summarize the development approach used with AI assistance:

> Act as a senior full-stack engineer helping me build ViralLens, a Chat With Your Documents application.
>
> The required stack is Next.js, Tailwind CSS, TypeScript, Express, PostgreSQL, and a custom RAG pipeline.
>
> Follow these rules:
>
> 1. Build the application incrementally, one milestone at a time.
> 2. Explain implementation decisions and why a particular approach is used.
> 3. Provide complete, practical code with exact file paths.
> 4. Preserve the existing project architecture and inspect existing code before suggesting changes.
> 5. Do not invent API response fields, database columns, or endpoint behavior.
> 6. Prioritize authentication, user-level document isolation, and safe document replacement and deletion.
> 7. Keep secrets out of source control.
> 8. Explain errors and debugging steps instead of simply replacing code.
> 9. Test each milestone before moving to the next.
> 10. Be transparent about limitations and unfinished functionality.

## Example of an AI Mistake I Caught

### Problem: Missing user ID during document reindexing

During development, the document reindexing script failed when inserting document chunks into PostgreSQL.

The `document_chunks` table required a `user_id`, but the insertion query in the document-processing service did not include that column.

The initial implementation attempted to insert the document ID, chunk index, content, and embedding without supplying the required user ID.

### How I caught it

I ran the reindexing script and inspected the database error. I compared the table schema with the INSERT query and identified the missing column.

### Correction

I updated the insertion query to include `user_id`:

```sql
INSERT INTO document_chunks
(document_id, user_id, chunk_index, content, embedding)
VALUES ($1, $2, $3, $4, $5::vector)
```

I also updated the corresponding parameter array to pass the authenticated document owner's ID.

I reran the reindexing script and verified that the document's chunks and embeddings were successfully stored.

### What I learned

AI-generated code must be checked against the actual database schema and application behavior. A solution that looks correct in isolation can still fail when integrated with the existing system.

## Human Verification

I manually tested the important application workflows during development, including authentication, PDF upload, document processing, database storage, reindexing, and question answering.

I also checked API responses and database records while debugging integration issues.
