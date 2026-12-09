import { SectionPlaceholder } from "@/components/layout/SectionPlaceholder"

/** Sections propriétaire pas encore construites ; une route statique les remplace au fil des étapes. */
export default async function OwnerSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params
  return <SectionPlaceholder space="owner" slug={section} />
}
