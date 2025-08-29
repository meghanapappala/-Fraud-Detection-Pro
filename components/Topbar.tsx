export default function Topbar(){
  return (
    <header className="border-b border-zinc-800 bg-gradient-to-r from-[#0F1218] to-[#121726]">
      <div className="container py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-mint" />
          <div>
            <h1 className="font-bold">Fraud Detection Pro</h1>
            <p className="text-xs text-zinc-400 -mt-1">Real‑time risk · Automated actions</p>
          </div>
        </div>
        <div className="text-xs text-zinc-400">Next.js · Ollama</div>
      </div>
    </header>
  );
}
