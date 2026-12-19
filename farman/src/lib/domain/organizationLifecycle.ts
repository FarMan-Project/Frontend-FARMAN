import type { OrganizationStatus } from "./types";

/**
 * Cycle de vie d'une organisation (PLAN-V2.md, phase 2).
 *
 * Les statuts reprennent le `governanceStatus` du Kernel (PENDING, ACTIVE, REJECTED, SUSPENDED, CLOSED),
 * et les décisions ses chemins `POST /api/organizations/{id}/approve|reject|suspend|reopen|close`,
 * corps `GovernanceActionRequest { reason }`. `resubmit` est la nouvelle soumission par le business owner
 * après un refus.
 *
 * Cette table est la seule source des transitions : le serveur simulé refuse tout le reste (R5),
 * et la console s'en sert pour désactiver une action impossible en disant pourquoi.
 */
export type OrganizationDecision = "approve" | "reject" | "suspend" | "reopen" | "close";
export type OrganizationAction = OrganizationDecision | "submit" | "resubmit";

export const DECISIONS: readonly OrganizationDecision[] = ["approve", "reject", "suspend", "reopen", "close"];

export const TRANSITIONS: Record<OrganizationDecision | "resubmit", { from: readonly OrganizationStatus[]; to: OrganizationStatus; reasonRequired: boolean }> = {
  approve: { from: ["pending"], to: "active", reasonRequired: false },
  reject: { from: ["pending"], to: "rejected", reasonRequired: true },
  suspend: { from: ["active"], to: "suspended", reasonRequired: true },
  reopen: { from: ["suspended"], to: "active", reasonRequired: true },
  close: { from: ["suspended", "rejected"], to: "closed", reasonRequired: true },
  resubmit: { from: ["rejected"], to: "pending", reasonRequired: false },
};

export const canApply = (action: OrganizationDecision | "resubmit", status: OrganizationStatus) => TRANSITIONS[action].from.includes(status);

/** Ordre d'affichage dans la console : les demandes à traiter d'abord. */
export const STATUS_RANK: Record<OrganizationStatus, number> = { pending: 0, active: 1, suspended: 2, rejected: 3, closed: 4 };

/** Refus renvoyé à un membre selon le statut de son organisation (null : accès normal). */
export const ACCESS_REFUSAL: Record<OrganizationStatus, string | null> = {
  pending: "organization_pending",
  active: null,
  rejected: "organization_rejected",
  suspended: "organization_suspended",
  closed: "organization_closed",
};
