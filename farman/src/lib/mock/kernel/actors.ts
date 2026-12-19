// Profil de l'utilisateur connecté (Kernel /api/actors/me).
import { refuse, defineHandlers } from "../core";

export const actorsHandlers = defineHandlers({
  "profile.update": (db, ctx, _r, _o, p) => {
    const u = db.users.find((x) => x.id === ctx.userId);
    if (!u) refuse("not_found");
    if (!p.name.trim() || !/.+@.+\..+/.test(p.email)) refuse("invalid_profile");
    if (db.users.some((x) => x.id !== u!.id && x.email.toLowerCase() === p.email.toLowerCase())) refuse("email_taken");
    Object.assign(u!, { name: p.name.trim(), email: p.email.trim(), phone: p.phone.trim(), language: p.language });
    return { status: "confirmed", entityId: u!.id };
  },
});
