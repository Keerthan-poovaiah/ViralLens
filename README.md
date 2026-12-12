# ViralLens — Chat With Your Documents

ViralLens is a document question-answering application that lets users upload PDF documents and ask questions in natural language. It uses Retrieval-Augmented Generation (RAG) to retrieve relevant document sections and generate answers grounded in those sections.

## Features

- User registration and login.
- Password hashing and cookie-based JWT authentication.
- Private document libraries for individual users.
- PDF upload with a 10 MB file-size limit.
- PDF text extraction and chunking.
- Gemini embeddings and PostgreSQL vector search.
- Context-grounded answers using Gemini.
- Source filename and document-section references.
- Document replacement with version activation.
- Permanent document deletion.

## Tech Stack

| Layer             | Technology                               |
| ----------------- | ---------------------------------------- |
| Frontend          | Next.js, React, TypeScript, Tailwind CSS |
| Backend           | Node.js, Express, TypeScript             |
| Database          | PostgreSQL (Neon)                        |
| Vector search     | pgvector                                 |
| Authentication    | JWT, bcrypt                              |
| PDF extraction    | pdf-parse                                |
| Embeddings        | Gemini Embedding API                     |
| Answer generation | Gemini API                               |

## Getting Started

### Prerequisites

- Node.js
- npm
- PostgreSQL database with the pgvector extension
- Google Gemini API key

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd ViralLens
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure backend environment

Create `apps/api/.env`:

```env
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_long_random_secret
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
CLIENT_URL=http://localhost:3000
```

### 4. Configure frontend environment

Create `apps/web/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 5. Configure the database

Create a PostgreSQL database with the pgvector extension enabled. Run the database schema SQL files included in the repository to create the required tables and vector columns.

### 6. Start the application

From the repository root:

```bash
npm run dev
```

Frontend: http://localhost:3000

Backend: http://localhost:5000

## How It Works

### Document ingestion

1. The authenticated user uploads a PDF.
2. The backend validates and stores the file.
3. PDF text is extracted.
4. Extracted text is divided into overlapping chunks.
5. Gemini generates vector embeddings for the chunks.
6. Chunks and embeddings are stored in PostgreSQL.

### Question answering

1. The user submits a question.
2. The backend generates an embedding for the question.
3. pgvector retrieves the most relevant chunks belonging to that user.
4. Retrieved content is passed to Gemini as context.
5. Gemini generates an answer using the supplied document context.
6. The API returns the answer and source references.

### Document replacement

A replacement document is processed before it becomes active. Once processing succeeds, the new version is activated and the previous version is deactivated. If replacement processing fails, the original remains active.

### Document deletion

The backend removes the stored PDF and deletes its database record. Associated chunks are removed through the database foreign-key cascade.

## Important Design Decisions

- **RAG instead of sending entire documents:** Only relevant retrieved sections are passed to the language model, reducing unnecessary context.
- **PostgreSQL with pgvector:** Keeps application data and vector search in one database.
- **User-scoped retrieval:** Queries filter by authenticated user ID and active, completed documents.
- **Cookie-based authentication:** JWT cookies are HTTP-only so frontend JavaScript cannot directly read the authentication token.
- **Overlapping chunks:** Helps preserve context across chunk boundaries.
- **Safe replacement workflow:** The old version remains active until the new version has been successfully processed.
- **Grounded generation:** The model is instructed to use retrieved excerpts and acknowledge when the answer cannot be found.

## Current Limitations and Trade-offs

- Only PDF uploads are supported.
- The maximum upload size is 10 MB.
- Scanned PDFs requiring OCR are not currently supported.
- Complex tables and layouts may not be extracted perfectly by text-based PDF extraction.
- Source references identify the filename and chunk index, rather than exact page numbers or highlighted passages.
- Retrieval uses vector similarity; retrieval quality depends on the embedding model and chunking strategy.
- The application currently uses a basic chat interface without persistent conversation history.
- Local file storage requires a persistent storage solution when deploying to an environment with ephemeral filesystems.

## Risks and Future Improvements

- Add OCR and better table extraction for scanned and complex PDFs.
- Add page-level citations and display the exact supporting excerpts.
- Introduce stronger retrieval evaluation and relevance thresholds.
- Add rate limiting and stricter upload and resource controls.
- Use persistent object storage for production deployments.
- Add document-processing queues for large files.
- Add automated tests for authentication, isolation, document lifecycle, and RAG behavior.
- Improve observability, logging, and error monitoring.

## Security and Privacy

- Passwords are hashed before storage.
- Authenticated routes require a valid session.
- Document operations are scoped to the authenticated user.
- Retrieval filters by user ID and active document status.
- Secrets are stored in environment variables and should never be committed.
- Retrieved document content is treated as untrusted input by the answer-generation prompt.

## AI Development Notes

AI assistance was used during development for implementation guidance, debugging, and code review. The application architecture, backend workflows, database integration, document processing, and RAG pipeline were implemented and tested as part of this project.

See `AI_USAGE.md` for the development prompt/rules and an example of an AI-generated mistake that was identified and corrected.

## License

This project was created as a take-home assignment.
