"use client"

import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react"
import { cn } from "@/lib/cn"

/**
 * Apparition au défilement, sobre (R10) : une seule fois, fondu + 6 px,
 * 180 ms. Sans IntersectionObserver ou avec « réduire les animations »,
 * le contenu est visible d'emblée.
 */
export function Reveal({
  children,
  delay = 0,
  as: Tag = "div",
  className,
}: {
  children: ReactNode
  /** Décalage en ms, pour un léger effet d'échelonnement (≤ 200 ms conseillé). */
  delay?: number
  as?: ElementType
  className?: string
}) {
  const ref = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") {
      // Pas d'observateur disponible : on affiche directement.
      setVisible(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          io.disconnect()
        }
      },
      { rootMargin: "0px 0px -60px 0px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <Tag
      ref={ref}
      className={cn(visible ? "animate-enter" : "opacity-0", "motion-reduce:opacity-100", className)}
      style={delay ? { animationDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  )
}
