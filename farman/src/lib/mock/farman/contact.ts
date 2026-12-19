// Demandes de contact et de démonstration du site public (FarMan, /farman-api/contact-requests).
import { uid } from "../util";
import { refuse, defineHandlers } from "../core";

export const contactHandlers = defineHandlers({
  "contact.submit": (db, _c, _r, _o, p) => {
    if (!p.name.trim() || !p.contact.trim() || !p.message.trim()) refuse("fields_required");
    const id = uid("ctc");
    db.contactRequests.push({ id, ...p, at: new Date().toISOString() });
    return { status: "confirmed", entityId: id };
  },
});
