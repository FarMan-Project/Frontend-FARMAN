import { SectionPlaceholder } from "@/components/layout/SectionPlaceholder"

export default async function SupervisorSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params
  return <SectionPlaceholder space="supervisor" slug={section} />
}
