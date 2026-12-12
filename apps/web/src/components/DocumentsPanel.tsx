
"use client";

import { useEffect, useState, type ChangeEvent } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

type DocumentItem = {
  id: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  status: "pending" | "processing" | "completed" | "failed";
  created_at: string;
};

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function DocumentsPanel() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadDocuments() {
    try {
      const response = await fetch(`${API_URL}/documents`, {
        credentials: "include",
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Could not load your documents.");
      }

      const data = await response.json();
      setDocuments(data.documents || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDocuments();
  }, []);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setError("");
    setMessage("");

    const file = event.target.files?.[0];

    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (file.type !== "application/pdf") {
      setError("Please select a PDF file.");
      setSelectedFile(null);
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("The maximum file size is 10 MB.");
      setSelectedFile(null);
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  }

  async function handleUpload() {
    if (!selectedFile) {
      setError("Choose a PDF file first.");
      return;
    }

    setUploading(true);
    setError("");
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("document", selectedFile);

      const response = await fetch(`${API_URL}/documents/upload`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Document upload failed.");
      }

      setMessage(
        `Successfully uploaded and indexed ${data.document.filename}.`
      );
      setSelectedFile(null);

      const fileInput = document.getElementById(
        "document-upload"
      ) as HTMLInputElement | null;

      if (fileInput) fileInput.value = "";

      await loadDocuments();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

async function handleReplace(id: string, file: File) {
  const formData = new FormData();
  formData.append("document", file);

  setError("");
  setMessage("");

  try {
    const response = await fetch(
      `${API_URL}/documents/${id}/replace`,
      {
        method: "PUT",
        credentials: "include",
        body: formData,
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Replacement failed.");
    }

    setMessage(`Successfully replaced with ${data.document.filename}.`);
    await loadDocuments();
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Replacement failed."
    );
  }
}

async function handleDelete(id: string, filename: string) {
  const confirmed = window.confirm(
    `Permanently delete "${filename}"? This cannot be undone.`
  );

  if (!confirmed) return;

  setError("");
  setMessage("");

  try {
    const response = await fetch(`${API_URL}/documents/${id}`, {
      method: "DELETE",
      credentials: "include",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Deletion failed.");
    }

    setMessage("Document permanently deleted.");
    await loadDocuments();
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Deletion failed."
    );
  }
}

  return (
    <section id="documents" className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-gray-900">
          My Documents
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Upload PDFs and manage your document library.
        </p>
      </div>

      <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-5">
        <label
          htmlFor="document-upload"
          className="block cursor-pointer text-center"
        >
          <span className="text-sm font-semibold text-indigo-600">
            Choose a PDF file
          </span>
          <span className="mt-1 block text-xs text-gray-500">
            PDF only · Maximum size 10 MB
          </span>
        </label>

        <input
          id="document-upload"
          type="file"
          accept="application/pdf,.pdf"
          onChange={handleFileChange}
          className="mt-3 block w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
        />

        {selectedFile && (
          <div className="mt-3 flex items-center justify-between gap-3 text-sm">
            <span className="truncate text-gray-700">
              {selectedFile.name}
            </span>
            <span className="shrink-0 text-gray-500">
              {formatFileSize(selectedFile.size)}
            </span>
          </div>
        )}

        <button
          onClick={handleUpload}
          disabled={!selectedFile || uploading}
          className="mt-4 w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {uploading ? "Uploading and processing..." : "Upload document"}
        </button>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {message && (
        <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {message}
        </p>
      )}

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-800">
            Uploaded files
          </h3>
          <button
            onClick={loadDocuments}
            className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="py-6 text-center text-sm text-gray-500">
            Loading documents...
          </p>
        ) : documents.length === 0 ? (
          <p className="rounded-lg bg-gray-50 py-8 text-center text-sm text-gray-500">
            No documents uploaded yet.
          </p>
        ) : (
          <div className="divide-y divide-gray-100">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-xs font-bold text-red-600">
                    PDF
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-800">
                      {doc.filename}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {formatFileSize(doc.size_bytes)} ·{" "}
                      {new Date(doc.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
  <span
    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
      doc.status === "completed"
        ? "bg-green-50 text-green-700"
        : doc.status === "failed"
          ? "bg-red-50 text-red-700"
          : "bg-yellow-50 text-yellow-700"
    }`}
  >
    {doc.status}
  </span>

  <label className="cursor-pointer rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50">
    Replace
    <input
      type="file"
      accept="application/pdf,.pdf"
      className="hidden"
      disabled={doc.status !== "completed"}
      onChange={(event) => {
        const file = event.target.files?.[0];

        if (file) {
          if (
            file.type !== "application/pdf" ||
            file.size > 10 * 1024 * 1024
          ) {
            setError("Choose a PDF file smaller than 10 MB.");
          } else {
            handleReplace(doc.id, file);
          }
        }

        event.target.value = "";
      }}
    />
  </label>

  <button
    onClick={() => handleDelete(doc.id, doc.filename)}
    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
  >
    Delete
  </button>
</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
