import type { CommandType } from "@/lib/mock/commands";
import type { components, paths } from "./types.gen";

/**
 * Correspondance entre chaque commande FarMan et l'opération du Kernel Yowyob dont elle reprend la forme.
 *
 * C'est le contrat que le serveur simulé suit (PLAN-V2.md, étape 0.2) : même méthode, même chemin, même schéma
 * de corps. Ce qui n'existe pas dans le Kernel est simulé sous /farman-api, avec les mêmes conventions.
 *
 * La compilation vérifie que chaque chemin et chaque schéma Kernel cités existent dans types.gen.ts, et que
 * toutes les commandes sont couvertes. tests/kernel-routes.test.ts vérifie en plus, dans la spécification,
 * que la méthode existe sur le chemin et que le schéma est bien celui du corps attendu.
 */

type HttpMethod = "get" | "post" | "put" | "patch" | "delete";
type KernelPath = keyof paths;
export type KernelSchema = keyof components["schemas"];

/** Méthodes réellement définies sur un chemin du Kernel. */
type MethodsOf<P extends KernelPath> = {
  [M in HttpMethod]: [NonNullable<paths[P][M]>] extends [never] ? never : M;
}[HttpMethod];

export type KernelOperation = {
  [P in KernelPath]: {
    [M in MethodsOf<P>]: {
      target: "kernel";
      method: M;
      path: P;
      /** Schéma du corps de requête, tel que nommé dans la spécification. */
      body?: KernelSchema;
      /** Condition d'emploi quand la commande se traduit par plusieurs opérations. */
      when?: string;
    };
  }[MethodsOf<P>];
}[KernelPath];

export interface FarmanOperation {
  target: "farman";
  method: HttpMethod;
  path: `/farman-api/${string}`;
  when?: string;
}

export type Operation = KernelOperation | FarmanOperation;

/**
 * - `direct`  : le Kernel couvre la commande, formats compatibles.
 * - `partial` : l'opération Kernel existe mais il manque des champs ou un comportement ; `gap` dit lesquels.
 * - `farman`  : rien d'équivalent dans le Kernel ; la commande est simulée sous /farman-api.
 */
export type Coverage = "direct" | "partial" | "farman";

export type CommandRoute =
  | { coverage: "direct"; operations: [Operation, ...Operation[]]; gap?: undefined; note?: string }
  | { coverage: "partial"; operations: [Operation, ...Operation[]]; gap: string; note?: string }
  | { coverage: "farman"; operations: [FarmanOperation, ...FarmanOperation[]]; gap?: undefined; note?: string };

const ORG = "/api/organizations/{organizationId}" as const;

export const COMMAND_ROUTES = {
  // ---- Saisies de terrain : élevage, absent du Kernel -------------------------------------------
  "journal.record": {
    coverage: "farman",
    operations: [{ target: "farman", method: "post", path: "/farman-api/journal-entries" }],
  },
  "health.act": {
    coverage: "partial",
    operations: [
      { target: "farman", method: "post", path: "/farman-api/health-acts", when: "toujours : l'acte et l'échéance soldée" },
      { target: "kernel", method: "post", path: "/api/stock/movements", body: "RecordMovementRequest", when: "consommation du produit vétérinaire (movementType PRODUCTION_ISSUE)" },
    ],
    gap: "L'acte sanitaire et son échéance sont propres à FarMan ; seule la sortie de stock du produit existe dans le Kernel.",
  },
  "loss.declare": {
    coverage: "partial",
    operations: [
      { target: "farman", method: "post", path: "/farman-api/losses", when: "pertes d'animaux, œufs cassés, vol" },
      { target: "kernel", method: "post", path: "/api/stock/movements", body: "RecordMovementRequest", when: "intrant avarié (movementType SCRAP)" },
    ],
    gap: "Le Kernel ne connaît que la mise au rebut d'un article ; les pertes d'animaux et leurs causes sont propres à FarMan.",
  },

  // ---- Lots ----------------------------------------------------------------------------------------
  "batch.install": {
    coverage: "farman",
    operations: [{ target: "farman", method: "post", path: "/farman-api/batches" }],
    note: "Le lot et son lien à la réception suivent /api/product-core/traceability (lots, genealogy) ; l'effectif et le protocole restent à FarMan.",
  },
  "batch.changeState": {
    coverage: "farman",
    operations: [{ target: "farman", method: "post", path: "/farman-api/batches/{batchId}/state" }],
  },
  "batch.reclassify": {
    coverage: "farman",
    operations: [{ target: "farman", method: "post", path: "/farman-api/batches/{batchId}/category" }],
  },
  "batch.completeCost": {
    coverage: "farman",
    operations: [{ target: "farman", method: "put", path: "/farman-api/batches/{batchId}/cost" }],
  },
  "receipt.plan": {
    coverage: "partial",
    operations: [
      { target: "kernel", method: "post", path: "/api/product-core/traceability/lots", body: "LotRequest", when: "premier plan : la réception devient un lot (lotNumber = code, receivedAt)" },
      { target: "farman", method: "put", path: "/farman-api/receipts/{receiptId}/allocation-plan", when: "parts par agence, remplacées tant qu'elles ne sont pas installées" },
    ],
    gap: "Le Kernel trace les lots mais ne connaît pas de plan de répartition entre agences.",
  },
  "batch.transfer": {
    coverage: "farman",
    operations: [{ target: "farman", method: "post", path: "/farman-api/batches/{batchId}/transfer" }],
  },
  "batch.split": {
    coverage: "partial",
    operations: [
      { target: "farman", method: "post", path: "/farman-api/batches/{batchId}/split", when: "sous-lots et mouvements d'effectif" },
      { target: "kernel", method: "post", path: "/api/product-core/traceability/genealogy", body: "GenealogyRequest", when: "un lien par sous-lot (inputLotId = lot d'origine, outputLotId = sous-lot, inputQuantity)" },
    ],
    gap: "GenealogyRequest exige un productionOrderId : FarMan en crée un par mouvement.",
  },
  "batch.merge": {
    coverage: "partial",
    operations: [
      { target: "farman", method: "post", path: "/farman-api/batches/{targetBatchId}/merge", when: "effectifs versés dans le lot cible, lots fusionnés clôturés" },
      { target: "kernel", method: "post", path: "/api/product-core/traceability/genealogy", body: "GenealogyRequest", when: "un lien par lot fusionné" },
    ],
    gap: "GenealogyRequest exige un productionOrderId : FarMan en crée un par mouvement.",
  },
  "batch.exit": {
    coverage: "farman",
    operations: [{ target: "farman", method: "post", path: "/farman-api/batches/{batchId}/exits", when: "abattage ou réforme vers le stock de sortie, mort d'animaux identifiés" }],
  },
  "batch.close": {
    coverage: "farman",
    operations: [{ target: "farman", method: "post", path: "/farman-api/batches/{batchId}/close" }],
  },
  "animal.register": {
    coverage: "farman",
    operations: [{ target: "farman", method: "post", path: "/farman-api/batches/{batchId}/animals" }],
  },
  "batch.farrow": {
    coverage: "partial",
    operations: [
      { target: "farman", method: "post", path: "/farman-api/animals/{animalId}/farrowings", when: "la portée devient un lot de porcelets" },
      { target: "kernel", method: "post", path: "/api/product-core/traceability/genealogy", body: "GenealogyRequest", when: "lien du lot de la truie vers la portée" },
    ],
    gap: "GenealogyRequest exige un productionOrderId : FarMan en crée un par mouvement.",
  },
  "batch.wean": {
    coverage: "partial",
    operations: [
      { target: "farman", method: "post", path: "/farman-api/weanings", when: "une bande à partir d'une ou plusieurs portées" },
      { target: "kernel", method: "post", path: "/api/product-core/traceability/genealogy", body: "GenealogyRequest", when: "un lien par portée" },
    ],
    gap: "GenealogyRequest exige un productionOrderId : FarMan en crée un par mouvement.",
  },

  // ---- Espaces et référentiels ---------------------------------------------------------------------
  "space.save": {
    coverage: "partial",
    operations: [
      { target: "kernel", method: "post", path: `${ORG}/agencies/{agencyId}/physical-spaces`, body: "CreatePhysicalSpaceRequest", when: "création : parentSpaceId, code, name, spaceType, levelNumber, capacity" },
      { target: "farman", method: "patch", path: "/farman-api/physical-spaces/{spaceId}", when: "modification, déplacement dans l'arbre, archivage, état et équipements d'un enclos" },
    ],
    gap: "Le Kernel crée des espaces physiques mais n'expose ni modification, ni déplacement, ni archivage ; l'état (vide sanitaire, hors service), le profil d'élevage et les équipements sont propres à FarMan.",
  },
  "category.save": {
    coverage: "farman",
    operations: [{ target: "farman", method: "post", path: "/farman-api/categories" }],
    note: "Une catégorie est un stade d'un profil d'élevage (profileId).",
  },
  "breed.save": {
    coverage: "farman",
    operations: [{ target: "farman", method: "post", path: "/farman-api/breeds" }],
  },
  "breedingProfile.save": {
    coverage: "farman",
    operations: [{ target: "farman", method: "put", path: "/farman-api/breeding-profiles/{profileId}", when: "nouvelle version du profil (verrou optimiste sur version) ou activation" }],
    note: "Le profil d'élevage (espèce, stades, mesures, protocole, vocabulaire) est propre à FarMan ; chaque version est gardée.",
  },
  "unit.save": {
    coverage: "direct",
    operations: [{ target: "kernel", method: "post", path: "/api/product-core/units", body: "CreateUomRequest" }],
    note: "code, name, dimension et baseFactor (= toBase).",
  },
  "cause.save": {
    coverage: "farman",
    operations: [{ target: "farman", method: "post", path: "/farman-api/loss-causes" }],
  },

  // ---- Organisation et équipe ----------------------------------------------------------------------
  "organization.resubmit": {
    coverage: "partial",
    operations: [{ target: "kernel", method: "patch", path: ORG, body: "UpdateOrganizationRequest" }],
    gap: "Le Kernel met à jour la demande mais n'a pas de transition explicite REJECTED → PENDING ; le serveur simulé la fait et l'inscrit à l'historique.",
  },
  "organization.settings": {
    coverage: "partial",
    operations: [
      { target: "kernel", method: "patch", path: ORG, body: "UpdateOrganizationRequest", when: "nom de l'organisation" },
      { target: "farman", method: "put", path: "/farman-api/organizations/{organizationId}/settings", when: "langue, seuils et horaires d'élevage" },
    ],
    gap: "Les réglages d'élevage (seuils de mortalité, heure limite de saisie) n'ont pas d'équivalent dans le Kernel.",
  },
  "member.invite": {
    coverage: "direct",
    operations: [{ target: "kernel", method: "post", path: "/api/employees/invite", body: "InviteEmployeeRequest" }],
    note: "Le Kernel porte une agence par invitation (agencyId) ; une invitation à plusieurs agences donne une opération par agence.",
  },
  "responsibility.set": {
    coverage: "partial",
    operations: [{ target: "kernel", method: "post", path: `${ORG}/agencies/{agencyId}/operational-responsibilities`, body: "AssignOperationalResponsibilityRequest" }],
    gap: "Le Kernel ne porte pas de date de début (validFrom) ni de fin : l'historique des responsables d'une agence est tenu par le serveur simulé.",
  },
  "agency.save": {
    coverage: "direct",
    operations: [
      { target: "kernel", method: "post", path: `${ORG}/agencies`, body: "CreateAgencyRequest", when: "création" },
      { target: "kernel", method: "patch", path: `${ORG}/agencies/{agencyId}`, body: "UpdateAgencyRequest", when: "modification" },
    ],
    note: "code, name, city, latitude, longitude, phone, whatsapp, isPublic ; le type site / dépôt est propre à FarMan (D10).",
  },
  "agency.suspend": {
    coverage: "direct",
    operations: [{ target: "kernel", method: "post", path: `${ORG}/agencies/{agencyId}/suspend`, body: "GovernanceActionRequest" }],
  },
  "agency.activate": {
    coverage: "direct",
    operations: [{ target: "kernel", method: "post", path: `${ORG}/agencies/{agencyId}/activate`, body: "GovernanceActionRequest" }],
  },
  "agency.close": {
    coverage: "direct",
    operations: [{ target: "kernel", method: "post", path: `${ORG}/agencies/{agencyId}/close`, body: "GovernanceActionRequest" }],
  },
  "staff.save": {
    coverage: "partial",
    operations: [{ target: "kernel", method: "post", path: "/api/v1/payroll/employees", body: "UpsertPayrollEmployeeRequest" }],
    gap: "Le Kernel exige un matricule et des données de paie (catégorie, échelon) que FarMan ne demande pas ; displayName, position et baseSalary suffisent ici.",
  },
  "staff.assign": {
    coverage: "partial",
    operations: [{ target: "kernel", method: "put", path: "/api/v1/payroll/employees/{payrollEmployeeId}", body: "UpsertPayrollEmployeeRequest" }],
    gap: "Le Kernel porte l'agence (agencyId) et la date d'embauche, pas une période d'affectation : la date de fin est simulée.",
  },
  "staffRequest.create": {
    coverage: "farman",
    operations: [{ target: "farman", method: "post", path: "/farman-api/staff-requests" }],
    note: "Même forme qu'une demande Kernel (…/delegation/change-requests) : une demande, puis une décision.",
  },
  "staffRequest.accept": {
    coverage: "farman",
    operations: [{ target: "farman", method: "post", path: "/farman-api/staff-requests/{requestId}/decision", when: "décision « acceptée », avec les personnes affectées" }],
  },
  "staffRequest.reject": {
    coverage: "farman",
    operations: [{ target: "farman", method: "post", path: "/farman-api/staff-requests/{requestId}/decision", when: "décision « refusée », motif obligatoire" }],
  },
  "member.deactivate": {
    coverage: "partial",
    operations: [{ target: "kernel", method: "delete", path: "/api/employees/{membershipId}" }],
    gap: "La suppression Kernel ne prend pas de motif ; FarMan conserve le motif dans son journal d'audit.",
  },

  // ---- Stocks, tiers et ventes ---------------------------------------------------------------------
  "item.save": {
    coverage: "partial",
    operations: [
      { target: "kernel", method: "post", path: "/api/product-core/products", body: "DefineProductRequest", when: "création" },
      { target: "kernel", method: "put", path: "/api/product-core/products/{productId}", body: "UpdateProductRequest", when: "modification" },
    ],
    gap: "Le seuil d'alerte par article n'existe pas dans le produit Kernel ; il reste dans les données FarMan.",
  },
  "supplier.save": {
    coverage: "direct",
    operations: [
      { target: "kernel", method: "post", path: "/api/suppliers", body: "CreateCommercialThirdPartyRequest", when: "création" },
      { target: "kernel", method: "patch", path: "/api/suppliers/{thirdPartyId}", body: "UpdateThirdPartyRequest", when: "modification" },
    ],
  },
  "receipt.create": {
    coverage: "partial",
    operations: [{ target: "kernel", method: "post", path: "/api/stock/receipts", body: "ReceiveFromSupplierRequest" }],
    gap: "Le don (avec son motif) et le lot fabricant ne sont pas prévus par le Kernel ; un don est une réception à coût nul.",
  },
  "chickReceipt.create": {
    coverage: "farman",
    operations: [{ target: "farman", method: "post", path: "/farman-api/animal-receipts" }],
    note: "Devient la réception de lot au niveau de l'organisation, avec plan de répartition (phase 4).",
  },
  "customer.save": {
    coverage: "direct",
    operations: [
      { target: "kernel", method: "post", path: "/api/customers", body: "CreateCommercialThirdPartyRequest", when: "création" },
      { target: "kernel", method: "patch", path: "/api/customers/{thirdPartyId}", body: "UpdateThirdPartyRequest", when: "modification" },
    ],
  },
  "sale.create": {
    coverage: "partial",
    operations: [
      { target: "kernel", method: "post", path: "/api/sales/orders", body: "CreateSalesOrderRequest", when: "toujours : la commande de vente" },
      { target: "farman", method: "post", path: "/farman-api/batches/{batchId}/exits", when: "vente d'animaux prélevés sur un lot" },
    ],
    gap: "Une vente prélevée sur un lot vivant est aussi une sortie de lot, propre à FarMan.",
  },

  // ---- Commun --------------------------------------------------------------------------------------
  "notification.read": {
    coverage: "direct",
    operations: [{ target: "kernel", method: "post", path: "/api/notifications/inbox/{deliveryId}/read", when: "une opération par notification" }],
  },
  "alert.acknowledge": {
    coverage: "farman",
    operations: [{ target: "farman", method: "post", path: "/farman-api/alerts/{alertId}/acknowledge" }],
  },
  "profile.update": {
    coverage: "partial",
    operations: [{ target: "kernel", method: "put", path: "/api/actors/me", body: "BusinessActorRequest" }],
    gap: "La langue préférée et la modification de l'email ne font pas partie du profil d'acteur Kernel.",
  },

  // ---- Plateforme ----------------------------------------------------------------------------------
  "organization.approve": {
    coverage: "direct",
    operations: [{ target: "kernel", method: "post", path: `${ORG}/approve`, body: "GovernanceActionRequest" }],
  },
  "organization.reject": {
    coverage: "direct",
    operations: [{ target: "kernel", method: "post", path: `${ORG}/reject`, body: "GovernanceActionRequest" }],
  },
  "organization.suspend": {
    coverage: "direct",
    operations: [{ target: "kernel", method: "post", path: `${ORG}/suspend`, body: "GovernanceActionRequest" }],
  },
  "organization.reopen": {
    coverage: "direct",
    operations: [{ target: "kernel", method: "post", path: `${ORG}/reopen`, body: "GovernanceActionRequest" }],
  },
  "organization.close": {
    coverage: "direct",
    operations: [{ target: "kernel", method: "post", path: `${ORG}/close`, body: "GovernanceActionRequest" }],
    note: "« Supprimer » dans la console (D8) : fermeture définitive, données archivées.",
  },

  // ---- Public --------------------------------------------------------------------------------------
  "auth.register": {
    coverage: "direct",
    operations: [
      { target: "kernel", method: "post", path: "/api/auth/sign-up", body: "PublicSignUpRequest", when: "compte du business owner" },
      { target: "kernel", method: "post", path: "/api/organizations", body: "CreateOrganizationRequest", when: "demande d'organisation, statut en attente" },
    ],
  },
  "invitation.accept": {
    coverage: "partial",
    operations: [{ target: "kernel", method: "post", path: "/api/employees/invitations/accept", body: "AcceptInvitationRequest" }],
    gap: "L'acceptation Kernel ne prend que le jeton ; nom et mot de passe sont fixés à l'invitation ou au premier accès.",
  },
  "invitation.decline": {
    coverage: "farman",
    operations: [{ target: "farman", method: "post", path: "/farman-api/invitations/decline" }],
    note: "Le Kernel n'expose pas de refus d'invitation.",
  },
  "contact.submit": {
    coverage: "farman",
    operations: [{ target: "farman", method: "post", path: "/farman-api/contact-requests" }],
  },
} satisfies Record<CommandType, CommandRoute>;

export type CommandRoutes = typeof COMMAND_ROUTES;
