export default function Sidebar(){
  return (
    <aside className="hidden md:block w-64 border-r border-zinc-800 p-4 sticky top-0 h-[calc(100vh-65px)]">
      <nav className="text-sm space-y-2">
        <div className="text-zinc-400">OVERVIEW</div>
        <a className="hover:underline" href="#dash">Dashboard</a>
        <a className="hover:underline" href="#tx">Score Transaction</a>
        <a className="hover:underline" href="#batch">Batch Upload</a>
        <a className="hover:underline" href="#history">History</a>
      </nav>
      <div className="mt-6 text-xs text-zinc-500">Policy: 60% SMS · 80% Call · &gt;80% Block</div>
    </aside>
  );
}
