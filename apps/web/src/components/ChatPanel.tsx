
"use client";

import { useState, type FormEvent } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

type Source = {
  sourceNumber: number;
  filename: string;
  chunkIndex: number;
};

type ChatMessage = {
  id: number;
  question: string;
  answer: string;
  sources: Source[];
};

export default function ChatPanel() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || loading) return;

    if (trimmedQuestion.length > 2000) {
      setError("Your question must be 2000 characters or fewer.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/chat/ask`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: trimmedQuestion,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to generate an answer.");
      }

      const newMessage: ChatMessage = {
        id: Date.now(),
        question: trimmedQuestion,
        answer: data.answer,
        sources: data.sources || [],
      };

      setMessages((previous) => [...previous, newMessage]);
      setQuestion("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="chat" className="flex min-h-[500px] flex-col rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900">
          Chat with your documents
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Ask questions and get answers grounded in your uploaded PDFs.
        </p>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto p-6">
        {messages.length === 0 && (
          <div className="flex min-h-[250px] flex-col items-center justify-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-2xl">
              ✦
            </div>
            <h3 className="text-base font-semibold text-gray-800">
              What would you like to know?
            </h3>
            <p className="mt-2 max-w-sm text-sm text-gray-500">
              Ask a question about your uploaded documents. ViralLens
              will search the relevant sections and generate an answer.
            </p>
          </div>
        )}

        {messages.map((message) => (
          <div key={message.id} className="space-y-4">
            <div className="ml-auto max-w-[90%] rounded-2xl rounded-br-sm bg-indigo-600 p-4 text-sm text-white">
              {message.question}
            </div>

            <div className="max-w-[95%] rounded-2xl rounded-bl-sm bg-gray-50 p-5">
              <p className="whitespace-pre-wrap text-sm leading-7 text-gray-800">
                {message.answer}
              </p>

              {message.sources.length > 0 && (
                <div className="mt-5 border-t border-gray-200 pt-4">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Sources used
                  </p>

                  <div className="space-y-2">
                    {message.sources.map((source) => (
                      <div
                        key={`${source.sourceNumber}-${source.filename}-${source.chunkIndex}`}
                        className="rounded-lg border border-gray-200 bg-white p-3"
                      >
                        <p className="text-xs font-semibold text-indigo-700">
                          [Source {source.sourceNumber}]
                        </p>
                        <p className="mt-1 break-all text-sm font-medium text-gray-800">
                          {source.filename}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          Document section {source.chunkIndex + 1}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
            Searching your documents and generating an answer...
          </div>
        )}
      </div>

      {error && (
        <p className="mx-6 mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="border-t border-gray-100 p-4"
      >
        <div className="flex items-end gap-3">
          <textarea
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Ask something about your documents..."
            maxLength={2000}
            rows={2}
            disabled={loading}
            className="min-h-12 flex-1 resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:bg-gray-50"
          />

          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Thinking..." : "Ask"}
          </button>
        </div>

        <p className="mt-2 text-right text-xs text-gray-400">
          {question.length}/2000 characters
        </p>
      </form>
    </section>
  );
}
