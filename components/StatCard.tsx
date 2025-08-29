type Props = { label:string; value:string; sub?:string };
export default function StatCard({label, value, sub}:Props){
  return (
    <div className="kpi">
      <h3>{label}</h3>
      <p>{value}</p>
      {sub && <div className="text-xs text-zinc-500 mt-1">{sub}</div>}
    </div>
  );
}
