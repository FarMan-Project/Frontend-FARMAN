// Simulated FarMan server (SY-01). Pure functions over a DB object so they are unit-testable.
//
// Les traitements sont rangés par service, comme dans le Kernel Yowyob : src/lib/mock/kernel/ pour ce que le
// Kernel couvre, src/lib/mock/farman/ pour ce qui est propre à l'élevage. La correspondance commande → opération
// Kernel est dans src/lib/kernel/routes.ts. Ce fichier garde le point d'entrée unique, commit().
import type { CommitResult, DB, Role } from "@/lib/domain/types";
import type { Command } from "./commands";
import { PLATFORM_COMMANDS, PUBLIC_COMMANDS, AGENCY_MANAGER_COMMANDS, USER_COMMANDS } from "./commands";
import { evaluateAlerts } from "./alerts";
import { ACCESS_REFUSAL } from "@/lib/domain/organizationLifecycle";
import { hashContent } from "./util";
import { anomaly, membershipOf, refuse, Refusal, resolveAgency, type Ctx, type Envelope, type Handlers } from "./core";
import { authHandlers } from "./kernel/auth";
import { organizationsHandlers } from "./kernel/organizations";
import { employeesHandlers } from "./kernel/employees";
import { physicalSpacesHandlers } from "./kernel/physicalSpaces";
import { productCoreHandlers } from "./kernel/productCore";
import { thirdPartiesHandlers } from "./kernel/thirdParties";
import { stockHandlers } from "./kernel/stock";
import { salesHandlers } from "./kernel/sales";
import { notificationsHandlers } from "./kernel/notifications";
import { actorsHandlers } from "./kernel/actors";
import { agenciesHandlers } from "./kernel/agencies";
import { staffHandlers } from "./kernel/staff";
import { staffRequestsHandlers } from "./farman/staffRequests";
import { journalHandlers } from "./farman/journal";
import { healthHandlers } from "./farman/health";
import { lossesHandlers } from "./farman/losses";
import { batchesHandlers } from "./farman/batches";
import { referentialsHandlers } from "./farman/referentials";
import { profilesHandlers } from "./farman/profiles";
import { movementsHandlers } from "./farman/movements";
import { alertActionsHandlers } from "./farman/alertActions";
import { contactHandlers } from "./farman/contact";

export { applyMovement, createHeadquarters, createProfiles, defaultSettings, defaultUnits, headquartersOf, managersOfAgency, membershipOf, scopeAgencyIds, scopePenIds, setResponsibility } from "./core";
export type { Ctx, Envelope } from "./core";

const handlers: Handlers = {
  ...authHandlers,
  ...organizationsHandlers,
  ...employeesHandlers,
  ...physicalSpacesHandlers,
  ...productCoreHandlers,
  ...thirdPartiesHandlers,
  ...stockHandlers,
  ...salesHandlers,
  ...notificationsHandlers,
  ...actorsHandlers,
  ...agenciesHandlers,
  ...staffHandlers,
  ...staffRequestsHandlers,
  ...journalHandlers,
  ...healthHandlers,
  ...lossesHandlers,
  ...batchesHandlers,
  ...referentialsHandlers,
  ...profilesHandlers,
  ...movementsHandlers,
  ...alertActionsHandlers,
  ...contactHandlers,
};

/** R1: resolve the caller's authority; never trust a client-supplied organization id. */
function authorize(db: DB, ctx: Ctx, type: Command["type"]): Role | null {
  if (PUBLIC_COMMANDS.includes(type)) return null;
  const user = ctx.userId ? db.users.find((u) => u.id === ctx.userId) : undefined;
  if (!user) refuse("unauthenticated");
  if (PLATFORM_COMMANDS.includes(type)) {
    if (user!.platformRole !== "superadmin") refuse("forbidden");
    return null;
  }
  if (user!.platformRole === "superadmin") refuse("forbidden"); // super-admin never touches farming data
  if (USER_COMMANDS.includes(type) && !ctx.organizationId) return null;
  if (!ctx.organizationId) refuse("forbidden");
  const organization = db.organizations.find((f) => f.id === ctx.organizationId);
  if (!organization) refuse("forbidden");
  // Une organisation non active bloque ses membres ; seules restent les commandes personnelles
  // et, après un refus, la nouvelle soumission.
  const blocked = ACCESS_REFUSAL[organization!.status];
  if (blocked && !USER_COMMANDS.includes(type) && !(type === "organization.resubmit" && organization!.status === "rejected")) refuse(blocked);
  const m = membershipOf(db, user!.id, ctx.organizationId!);
  if (!m) refuse("forbidden");
  if (m!.role === "agency_manager" && !AGENCY_MANAGER_COMMANDS.includes(type)) refuse("forbidden");
  return m!.role;
}

/**
 * SY-01 pipeline: authorize (R1) → resolve the agency (X-Agency-Id) → dedupe on (organization, operationId, hash) (R2) →
 * handler re-checks capacity/stock/rights at commit (R5) → persist → acknowledge.
 */
export function commit(db: DB, ctx: Ctx, env: Envelope): CommitResult {
  const hash = hashContent(env.command);
  const scope = ctx.organizationId ?? "platform";
  const prior = db.serverOps.find((o) => o.organizationId === scope && o.operationId === env.operationId);
  if (prior) {
    if (prior.hash === hash) return prior.result;
    return { status: "conflict", message: "operation_id_reused", serverRecordedAt: prior.at };
  }
  let result: CommitResult;
  try {
    const role = authorize(db, ctx, env.command.type);
    const scoped: Ctx = { ...ctx, agencyId: resolveAgency(db, ctx, role) };
    const h = handlers[env.command.type] as unknown as (db: DB, ctx: Ctx, role: Role | null, op: string, p: unknown) => CommitResult;
    result = h(db, scoped, role, env.operationId, env.command.payload);
    if (ctx.organizationId) evaluateAlerts(db, ctx.organizationId);
  } catch (e) {
    if (e instanceof Refusal) {
      result = { status: e.status, message: e.code, serverVersion: e.serverVersion };
      if (e.status === "conflict" && ctx.organizationId) anomaly(db, ctx.organizationId, env.operationId, "conflict", e.code);
    } else throw e;
  }
  // Refusals for auth are not stored so the same op can be retried after login.
  if (result.message !== "unauthenticated") db.serverOps.push({ organizationId: scope, operationId: env.operationId, hash, result, at: new Date().toISOString() });
  return result;
}
