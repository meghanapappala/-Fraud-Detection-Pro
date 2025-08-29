type Row = {
  ts: string;
  amount: number;
  timeDelta: number;
  merchantRisk: number;
  isInternational: boolean;
  isNight: boolean;
  probability: number;
  action: string;
};

export default function HistoryTable({ rows }: { rows: Row[] }) {
  return (
    <div className="card p-4 overflow-x-auto">
      <table className="min-w-[720px] w-full text-sm border-collapse">
        <thead className="bg-zinc-800 text-zinc-300">
          <tr>
            <th className="p-2 text-left">Time</th>
            <th className="p-2">Amount</th>
            <th className="p-2">Δt</th>
            <th className="p-2">Merchant Risk</th>
            <th className="p-2">Intl</th>
            <th className="p-2">Night</th>
            <th className="p-2">Prob</th>
            <th className="p-2">Action</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-zinc-700">
              <td className="p-2">{r.ts}</td>
              <td className="p-2">{r.amount}</td>
              <td className="p-2">{r.timeDelta}</td>
              <td className="p-2">{r.merchantRisk}</td>
              <td className="p-2">{String(r.isInternational)}</td>
              <td className="p-2">{String(r.isNight)}</td>
              <td className="p-2">{(r.probability * 100).toFixed(1)}%</td>
              <td className="p-2">{r.action}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
