# ViralLens — Chat With Your Documents

A full-stack application that allows users to upload documents and ask questions about their content using Retrieval-Augmented Generation (RAG).

## Tech Stack

- Frontend: Next.js, TypeScript, Tailwind CSS
- Backend: Node.js, Express, TypeScript
- AI: To be configured
- Database: To be configured
- Vector storage: To be configured

## Project Structure

```text
ViralLens/
├── apps/
│   ├── web/     # Next.js frontend
│   └── api/     # Express backend
├── .gitignore
├── package.json
└── README.md
```

## Prerequisites

- Node.js 20.9+
- npm

## Getting Started

1. Clone the repository.
2. Install root dependencies:

   npm install

3. Install frontend dependencies:

   cd apps/web
   npm install

4. Install backend dependencies:

   cd ../api
   npm install

5. Create apps/api/.env using apps/api/.env.example.

6. Return to the project root and run:

   npm run dev

Frontend: http://localhost:3000

Backend health check: http://localhost:5000/api/health

## Development Status

Initial frontend and backend infrastructure established.
