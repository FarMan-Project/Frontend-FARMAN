// Boîte de réception des notifications (Kernel /api/notifications/inbox).
import { defineHandlers } from "../core";

export const notificationsHandlers = defineHandlers({
  "notification.read": (db, ctx, _r, _o, p) => {
    db.notifications.filter((n) => n.userId === ctx.userId && p.ids.includes(n.id)).forEach((n) => (n.read = true));
    return { status: "confirmed" };
  },
});
