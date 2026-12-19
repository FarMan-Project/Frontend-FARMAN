"use client";

import { useParams } from "next/navigation";
import { ProfileDetail } from "./ProfileDetail";

export default function ProfilePage() {
  const { id } = useParams<{ id: string }>();
  return <ProfileDetail id={id} />;
}
