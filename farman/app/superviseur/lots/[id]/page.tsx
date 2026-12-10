"use client";

import { useParams } from "next/navigation";
import { LotDetail } from "@/components/lots/LotDetail";

export default function SupervisorLotPage() {
  const { id } = useParams<{ id: string }>();
  return <LotDetail batchId={id} base="/superviseur" />;
}
