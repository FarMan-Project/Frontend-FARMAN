import { defineMessages } from "../core";

export const system = defineMessages(
  {
    notFound: { code: "404", title: "Cette page n’existe pas.", body: "Le lien est peut-être ancien, ou la page a été déplacée. Rien n’a été perdu.", home: "Retour à l’accueil", help: "Aide" },
    error: { code: "500", title: "Un incident nous empêche d’afficher cette page.", body: "Vos saisies déjà enregistrées sur cet appareil sont conservées.", retry: "Réessayer", home: "Retour à l’accueil" },
    offline: {
      title: "Vous êtes hors ligne.",
      body: "Cette page n’a pas été préparée pour une utilisation sans réseau. Les écrans de saisie restent disponibles et vos saisies partent au retour du réseau.",
      pending: "{n} saisie(s) en attente sur cet appareil",
      none: "Aucune saisie en attente.",
      day: "Mes enclos du jour",
      queue: "File de synchronisation",
      retry: "Réessayer",
    },
  },
  {
    notFound: { code: "404", title: "This page does not exist.", body: "The link may be old, or the page has moved. Nothing has been lost.", home: "Back to home", help: "Help" },
    error: { code: "500", title: "An incident prevents us from showing this page.", body: "Entries already saved on this device are kept.", retry: "Try again", home: "Back to home" },
    offline: {
      title: "You are offline.",
      body: "This page was not prepared for offline use. Entry screens remain available and your entries are sent when the network returns.",
      pending: "{n} entry(ies) pending on this device",
      none: "No pending entry.",
      day: "My pens today",
      queue: "Sync queue",
      retry: "Try again",
    },
  },
);
