export type Tx = {
  amount: number;
  timeDelta: number;
  merchantRisk: number;
  isInternational: boolean;
  isNight: boolean;
};
export type Action = "ALLOW" | "CONFIRM_SMS" | "CALL_OWNER" | "AUTO_BLOCK";
export type ScoredTx = { probability:number; action:Action; };

export function score(tx: Tx): ScoredTx {
  const amountScore = Math.min(tx.amount / 5000, 1);
  const timeScore = 1 - Math.tanh(tx.timeDelta / 600);
  const merchScore = Math.min(Math.max(tx.merchantRisk, 0), 1);
  const bumps = (tx.isInternational ? 0.15 : 0) + (tx.isNight ? 0.10 : 0);
  let p = 0.05 + 0.40*amountScore + 0.30*merchScore + 0.15*timeScore + bumps;
  p = Math.max(0, Math.min(p, 1));

  let action: Action = "ALLOW";
  if (p > 0.80) action = "AUTO_BLOCK";       // >80% block
  else if (p >= 0.80) action = "CALL_OWNER";  // exactly 80% call
  else if (p >= 0.60) action = "CONFIRM_SMS"; // 60..79.99 confirm
  return { probability: p, action };
}
