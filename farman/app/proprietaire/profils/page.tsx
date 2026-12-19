import type { Metadata } from "next";
import { ProfilesView } from "./ProfilesView";

export const metadata: Metadata = { title: "Profils d’élevage" };

export default function Page() {
  return <ProfilesView />;
}
