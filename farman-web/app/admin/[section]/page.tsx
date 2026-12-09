import { SectionPlaceholder } from "@/components/layout/SectionPlaceholder"

export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params
  return <SectionPlaceholder space="admin" slug={section} />
}
