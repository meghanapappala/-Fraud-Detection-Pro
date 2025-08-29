export default function Progress({ value }: { value: number }) {
  const w = Math.max(0, Math.min(100, value));
  return (
    <div className="w-full h-3 bg-zinc-800 rounded-full overflow-hidden">
      <div className="h-full bg-mint" style={{ width: `${w}%` }} />
    </div>
  );
}
