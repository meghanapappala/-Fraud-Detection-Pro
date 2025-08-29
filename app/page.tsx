"use client";
import { useMemo, useState } from "react";
import Topbar from "@/components/Topbar";
import Sidebar from "@/components/Sidebar";
import StatCard from "@/components/StatCard";
import Progress from "@/components/Progress";
import RiskBadge from "@/components/RiskBadge";
import Papa from "papaparse";
import HistoryTable from "@/components/HistoryTable";

type Result = { probability:number; action:"ALLOW"|"CONFIRM_SMS"|"CALL_OWNER"|"AUTO_BLOCK"; actionMessage:string; rationale:string; };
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

export default function Page(){
  const [amount, setAmount] = useState(1200);
  const [timeDelta, setTimeDelta] = useState(300);
  const [merchantRisk, setMerchantRisk] = useState(0.35);
  const [isInternational, setIsInternational] = useState(false);
  const [isNight, setIsNight] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<Row[]>([]);

  async function scoreTx(payload:any){
    const res = await fetch("/api/fraud", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify(payload) });
    const json = await res.json();
    if (!res.ok) throw new Error(json?.error || "Failed to score");
    return json as Result;
  }

  async function onScoreClick(){
    setLoading(true); setError(null); setResult(null);
    try{
      const payload = { amount, timeDelta, merchantRisk, isInternational, isNight };
      const r = await scoreTx(payload);
      setResult(r);
      setHistory(prev => [{
        ts: new Date().toLocaleString(), amount, timeDelta, merchantRisk, isInternational, isNight,
        probability: r.probability, action: r.action
      }, ...prev].slice(0, 200));
    }catch(e:any){ setError(e.message); } finally{ setLoading(false); }
  }

  function handleCSV(files: FileList | null){
    if(!files || !files[0]) return;
    Papa.parse(files[0], {
      header: true, skipEmptyLines: true,
      complete: async (res:any) => {
        const rows = res.data as any[];
        for(const row of rows){
          const payload = {
            amount: Number(row.amount||0),
            timeDelta: Number(row.timeDelta||0),
            merchantRisk: Number(row.merchantRisk||0),
            isInternational: String(row.isInternational||"false").toLowerCase()==="true",
            isNight: String(row.isNight||"false").toLowerCase()==="true",
          };
          try{
            const r = await scoreTx(payload);
            setHistory(prev => [{
              ts: new Date().toLocaleString(),
              amount: payload.amount, timeDelta: payload.timeDelta, merchantRisk: payload.merchantRisk,
              isInternational: payload.isInternational, isNight: payload.isNight,
              probability: r.probability, action: r.action
            }, ...prev].slice(0, 200));
          }catch{}
        }
      }
    });
  }

  const kpi = useMemo(()=>{
    const total = history.length || 1;
    const blocked = history.filter(h=>h.action==='AUTO_BLOCK').length;
    const flagged = history.filter(h=>h.action!=='ALLOW').length;
    const avg = history.reduce((s,h)=>s+h.probability,0)/total;
    return { total: history.length, blocked, flagged, avg };
  }, [history]);

  return (
    <div>
      <Topbar />
      <div className="container grid md:grid-cols-[16rem_1fr] gap-6 py-6">
        <Sidebar />
        <main id="dash">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <StatCard label="Scored (session)" value={String(kpi.total)} />
            <StatCard label="Flagged" value={String(kpi.flagged)} sub={`${((kpi.flagged/(kpi.total||1))*100).toFixed(1)}%`} />
            <StatCard label="Auto-blocked" value={String(kpi.blocked)} sub={`${((kpi.blocked/(kpi.total||1))*100).toFixed(1)}%`} />
            <StatCard label="Avg. Probability" value={`${(kpi.avg*100).toFixed(1)}%`} />
          </div>

          <section id="tx" className="card p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4">Score a Transaction</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-1">Amount (₹)</label>
                <input type="number" className="input mb-3" value={amount} onChange={e=>setAmount(Number(e.target.value))} min={0} />
                <label className="block text-sm mb-1">Seconds since last tx</label>
                <input type="number" className="input mb-3" value={timeDelta} onChange={e=>setTimeDelta(Number(e.target.value))} min={0} />
                <label className="block text-sm mb-1">Merchant risk (0..1)</label>
                <input type="number" step="0.01" className="input mb-4" value={merchantRisk} onChange={e=>setMerchantRisk(Number(e.target.value))} min={0} max={1} />
                <div className="flex items-center gap-3 mb-2">
                  <input id="intl" type="checkbox" checked={isInternational} onChange={e=>setIsInternational(e.target.checked)} />
                  <label htmlFor="intl" className="text-sm">International</label>
                </div>
                <div className="flex items-center gap-3 mb-6">
                  <input id="night" type="checkbox" checked={isNight} onChange={e=>setIsNight(e.target.checked)} />
                  <label htmlFor="night" className="text-sm">Night-time</label>
                </div>
                <button onClick={onScoreClick} disabled={loading} className="btn btn-primary">{loading ? "Scoring…" : "Score Transaction"}</button>
                {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
              </div>

              <div className="card p-4">
                <h3 className="font-semibold mb-2">Result</h3>
                {!result && <p className="text-sm text-zinc-400">Fill details and click "Score Transaction".</p>}
                {result && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-sm text-zinc-400">Fraud probability</div>
                      <div className="text-xl font-semibold">{(result.probability*100).toFixed(2)}%</div>
                    </div>
                    <Progress value={result.probability*100} />
                    <div className="mt-3"><RiskBadge action={result.action} /></div>
                    <div className="mt-3 text-sm text-zinc-300">{result.actionMessage}</div>
                    <div className="mt-4 p-4 bg-zinc-900 rounded-xl border border-zinc-800">
                      <div className="text-xs text-zinc-400 mb-2">LLM rationale</div>
                      <div className="whitespace-pre-wrap text-sm">{result.rationale}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          <section id="batch" className="card p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4">Batch Upload (CSV)</h2>
            <p className="text-sm text-zinc-400 mb-3">Columns: amount, timeDelta, merchantRisk, isInternational, isNight</p>
            <div className="flex items-center gap-3">
              <input type="file" accept=".csv" onChange={e=>handleCSV(e.target.files)} className="text-sm" />
              <a className="underline text-mint text-sm" href="/sample_transactions.csv" download>Download sample CSV</a>
            </div>
          </section>

          <section id="history" className="mb-10">
            <h2 className="text-lg font-semibold mb-3">History (Session)</h2>
            <HistoryTable rows={history} />
          </section>
        </main>
      </div>
    </div>
  );
}
