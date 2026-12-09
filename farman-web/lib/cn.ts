import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

/**
 * tailwind-merge doit connaître l'échelle typographique FarMan, sinon il
 * confond `text-label-md` (taille) avec `text-primary` (couleur) et en
 * supprime un.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "display-lg",
        "display-lg-mobile",
        "headline-lg",
        "headline-md",
        "headline-sm",
        "title-md",
        "body-lg",
        "body-md",
        "body-sm",
        "label-lg",
        "label-md",
        "label-sm",
        "mono-md",
        "mono-sm",
      ],
      radius: ["btn", "card", "sheet"],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
