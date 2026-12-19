// Effectif calculé (4b.8) et traçabilité des lots (4b.9).
// L'effectif d'un lot est la somme de ses mouvements ; la généalogie relie réceptions et lots
// comme `genealogy` / `trace-forward` / `trace-backward` du Kernel.
import type { DB, HeadcountKind, LotLink } from "./types";

type Ledger = Pick<DB, "headcount">;

export const movementsOf = (db: Ledger, batchId: string) => db.headcount.filter((m) => m.batchId === batchId);

/** Effectif d'un lot : la somme signée de ses mouvements. */
export const headcountOf = (db: Ledger, batchId: string) => movementsOf(db, batchId).reduce((s, m) => s + m.quantity, 0);

/** Chaque terme de l'effectif (entrées positives, sorties négatives), pour l'afficher et le figer à la clôture. */
export function headcountTerms(db: Ledger, batchId: string): Partial<Record<HeadcountKind, number>> {
  const terms: Partial<Record<HeadcountKind, number>> = {};
  for (const m of movementsOf(db, batchId)) terms[m.kind] = (terms[m.kind] ?? 0) + m.quantity;
  return terms;
}

export interface TraceNode {
  type: "receipt" | "batch";
  id: string;
  /** Quantité passée par le lien qui mène à ce nœud (absente pour le point de départ). */
  quantity?: number;
  kind?: LotLink["kind"];
  depth: number;
}

type Links = Pick<DB, "lotLinks">;

/** Remonte d'un lot jusqu'à ses réceptions : parents, grands-parents… (trace-backward). */
export function traceBackward(db: Links, batchId: string): TraceNode[] {
  const out: TraceNode[] = [];
  const seen = new Set<string>([`batch:${batchId}`]);
  const walk = (id: string, depth: number) => {
    for (const l of db.lotLinks.filter((x) => x.outputBatchId === id)) {
      const key = `${l.inputType}:${l.inputId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ type: l.inputType, id: l.inputId, quantity: l.quantity, kind: l.kind, depth });
      if (l.inputType === "batch") walk(l.inputId, depth + 1);
    }
  };
  walk(batchId, 1);
  return out;
}

/** Descend d'une réception ou d'un lot vers toutes ses parts et leurs descendants (trace-forward). */
export function traceForward(db: Links, from: { type: "receipt" | "batch"; id: string }): TraceNode[] {
  const out: TraceNode[] = [];
  const seen = new Set<string>([`${from.type}:${from.id}`]);
  const walk = (type: "receipt" | "batch", id: string, depth: number) => {
    for (const l of db.lotLinks.filter((x) => x.inputType === type && x.inputId === id)) {
      const key = `batch:${l.outputBatchId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ type: "batch", id: l.outputBatchId, quantity: l.quantity, kind: l.kind, depth });
      walk("batch", l.outputBatchId, depth + 1);
    }
  };
  walk(from.type, from.id, 1);
  return out;
}

/** Racines d'un lot : les réceptions d'où il descend (ou lui-même s'il n'a pas de parent). */
export function rootsOf(db: Links, batchId: string): { type: "receipt" | "batch"; id: string }[] {
  const back = traceBackward(db, batchId);
  const receipts = back.filter((n) => n.type === "receipt").map((n) => ({ type: "receipt" as const, id: n.id }));
  if (receipts.length) return receipts;
  const parents = new Set(db.lotLinks.filter((l) => l.inputType === "batch").map((l) => l.outputBatchId));
  const topBatches = back.filter((n) => n.type === "batch" && !parents.has(n.id)).map((n) => ({ type: "batch" as const, id: n.id }));
  return topBatches.length ? topBatches : [{ type: "batch", id: batchId }];
}
