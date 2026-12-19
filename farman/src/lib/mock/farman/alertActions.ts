// Acquittement des alertes (FarMan, /farman-api/alerts).
import { refuse, defineHandlers } from "../core";

export const alertActionsHandlers = defineHandlers({
  "alert.acknowledge": (db, ctx, _r, _o, p) => {
    const a = db.alerts.find((x) => x.id === p.alertId && x.organizationId === ctx.organizationId);
    if (!a) refuse("not_found");
    if (a!.status === "active") a!.status = "acknowledged"; // acknowledgement ≠ resolution
    db.notifications.filter((n) => n.alertId === a!.id && n.userId === ctx.userId).forEach((n) => (n.read = true));
    return { status: "confirmed", entityId: a!.id };
  },
});
