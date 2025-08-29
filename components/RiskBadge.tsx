import { clsx } from "clsx";
export default function RiskBadge({ action }: { action: "ALLOW" | "CONFIRM_SMS" | "CALL_OWNER" | "AUTO_BLOCK" | null }){
  if(!action) return null;
  const map:any = {
    "ALLOW": "bg-emerald-500 text-black",
    "CONFIRM_SMS": "bg-amber-400 text-black",
    "CALL_OWNER": "bg-orange-500 text-white",
    "AUTO_BLOCK": "bg-danger text-white"
  };
  const label:any = {
    "ALLOW":"ALLOW",
    "CONFIRM_SMS":"CONFIRM SMS",
    "CALL_OWNER":"CALL OWNER",
    "AUTO_BLOCK":"AUTO BLOCK"
  };
  return <span className={clsx("badge", map[action])}>{label[action]}</span>;
}
