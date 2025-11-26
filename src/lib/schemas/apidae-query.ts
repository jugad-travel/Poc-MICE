import { z } from "zod";

/**
 * Schéma Zod pour l'extraction de requêtes APIDAE
 * Format attendu par l'API APIDAE
 */
export const ApidaeQuerySchema = z.object({
  query: z.object({
    type: z
      .enum(["séminaire", "team-building", "congrès", "incentive", "autre"])
      .nullable()
      .describe("Type d'événement MICE"),
    nombre_personnes: z
      .number()
      .positive()
      .nullable()
      .describe("Nombre de participants"),
    activites: z
      .array(z.string())
      .nullable()
      .describe("Liste des activités souhaitées"),
    localisation: z
      .string()
      .nullable()
      .describe("Région ou département (ex: Auvergne, Provence)"),
    duree: z
      .number()
      .positive()
      .nullable()
      .describe("Durée en jours"),
  }),
  needs_clarification: z
    .boolean()
    .default(false)
    .describe("Indique si des clarifications sont nécessaires"),
  clarification_questions: z
    .array(z.string())
    .optional()
    .describe("Questions de clarification si ambiguïté détectée. DOIT être fourni si needs_clarification est true."),
});

export type ApidaeQuery = z.infer<typeof ApidaeQuerySchema>;

