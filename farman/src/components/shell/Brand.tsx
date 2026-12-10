import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

export function BrandMark({ href = "/", className, compact, tone = "default" }: { href?: string; className?: string; compact?: boolean; tone?: "default" | "light" | "navy" }) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-2.5", className)} aria-label="FarMan">
      <span className="relative flex h-11 w-12 items-center justify-center">
        <Image src="/brand/emblem.png" alt="" width={384} height={326} className="h-10 w-auto object-contain transition-transform duration-300 group-hover:-rotate-3" priority />
      </span>
      {!compact && <span className={cn("font-serif text-[1.65rem] font-bold leading-none tracking-tight", tone === "light" ? "text-white" : tone === "navy" ? "text-navy" : "text-navy dark:text-on-surface")}>FarMan</span>}
    </Link>
  );
}
