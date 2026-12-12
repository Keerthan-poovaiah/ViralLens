
const navigation = [
  { label: "Dashboard", icon: "⌂", href: "#dashboard", active: true },
  { label: "My Documents", icon: "▤", href: "#documents", active: false },
  { label: "Chat", icon: "◉", href: "#chat", active: false },
];

export default function Home() {
  return (
    <div className="flex min-h-screen bg-[#f7f8fc] text-slate-900">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-[#17182b] text-white md:flex">
        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-7">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500 text-lg font-bold">
            V
          </div>
          <span className="text-xl font-semibold tracking-tight">
            Viral<span className="text-violet-400">Lens</span>
          </span>
        </div>

        <div className="px-5 pt-8">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Workspace
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  item.active
                    ? "bg-violet-500/15 text-violet-300"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-5">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="mb-2 text-sm font-semibold">Your documents, smarter.</div>
            <p className="text-xs leading-5 text-slate-400">
              Upload your files and get answers grounded in their content.
            </p>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-1/3 rounded-full bg-violet-400" />
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Your private workspace
            </p>
          </div>
        </div>
      </aside>

      {/* Main workspace */}
      <main id="dashboard" className="min-w-0 flex-1">
        {/* Header */}
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
          <div>
            <h1 className="text-lg font-semibold">Dashboard</h1>
            <p className="hidden text-xs text-slate-500 sm:block">
              Your personal document workspace
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium">My Workspace</p>
              <p className="text-xs text-slate-500">Personal account</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 font-semibold text-violet-700">
              U
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl space-y-8 p-5 sm:p-8">
          {/* Welcome */}
          <section>
            <p className="mb-2 text-sm font-medium text-violet-600">
              YOUR KNOWLEDGE, CONNECTED
            </p>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome to ViralLens
            </h2>
            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              Upload your documents, ask questions, and find answers faster.
            </p>
          </section>

          {/* Stats */}
          <section className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Total documents</p>
              <p className="mt-3 text-3xl font-bold">—</p>
              <p className="mt-1 text-xs text-slate-400">
                Your uploaded files
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Processed documents</p>
              <p className="mt-3 text-3xl font-bold">—</p>
              <p className="mt-1 text-xs text-slate-400">
                Ready to answer questions
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Workspace status</p>
              <div className="mt-3 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <span className="text-xl font-bold">Ready</span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Your workspace is available
              </p>
            </div>
          </section>

          {/* Documents */}
          <section
            id="documents"
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:p-6">
              <div>
                <h3 className="font-semibold">Your documents</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Manage and explore your uploaded files.
                </p>
              </div>
              <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
                PDF documents
              </span>
            </div>

            <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-3xl text-violet-600">
                ▤
              </div>
              <h4 className="mt-5 font-semibold">Your documents will appear here</h4>
              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                Upload a PDF to get started. Once processed, you can ask
                questions and receive answers from its contents.
              </p>
              <p className="mt-4 text-xs text-slate-400">
                PDF format · Maximum file size 10 MB
              </p>
            </div>
          </section>

          {/* Chat */}
          <section
            id="chat"
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
          >
            <div className="border-b border-slate-100 p-5 sm:p-6">
              <h3 className="font-semibold">Chat with your documents</h3>
              <p className="mt-1 text-sm text-slate-500">
                Ask questions and get answers grounded in your files.
              </p>
            </div>

            <div className="flex min-h-64 flex-col items-center justify-center px-5 py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-violet-50 text-2xl text-violet-600">
                ✦
              </div>
              <h4 className="mt-4 font-semibold">Your next answer is waiting</h4>
              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                Upload and process a document first. Then start a conversation
                and explore your information with AI.
              </p>
            </div>
          </section>

          <footer className="pb-4 text-center text-xs text-slate-400">
            ViralLens · Your documents, understood.
          </footer>
        </div>
      </main>
    </div>
  );
}
