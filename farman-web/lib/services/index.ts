import { mockServices } from "./mock"
import type { Services } from "./types"

/**
 * Point d'entrée unique des services. En phase 2, remplacer `mockServices`
 * par l'implémentation HTTP ; les écrans ne changent pas.
 */
export const services: Services = mockServices

export * from "./types"
