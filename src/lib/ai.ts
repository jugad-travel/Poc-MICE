import { openai } from "@ai-sdk/openai";
import { google } from "@ai-sdk/google";
import type { LanguageModel } from "ai";

// Modèles OpenAI
export const openaiGpt4oMini = openai("gpt-4o-mini");
export const openaiGpt4o = openai("gpt-4o");

// Modèles Google Gemini
export const gemini25Pro = google("gemini-2.5-pro");
export const gemini25Flash = google("gemini-2.5-flash");

/**
 * Type pour les providers de modèles AI
 */
type AIProvider = "openai" | "gemini";

/**
 * Type pour les variantes de modèles
 */
type ModelVariant = "mini" | "flash";

/**
 * Retourne le modèle AI configuré selon les variables d'environnement
 *
 * Variables d'environnement :
 * - AI_MODEL_PROVIDER: "openai" | "gemini" (défaut: "openai")
 *
 * @param variant - Variante optionnelle :
 *   - "mini" : gpt-4o-mini (OpenAI) ou ignoré (Gemini → pro)
 *   - "flash" : gemini-2.5-flash (Gemini) ou ignoré (OpenAI → pro)
 *   - undefined : "pro" par défaut (gpt-4o ou gemini-2.5-pro)
 * @returns Le modèle LanguageModel configuré
 */
export function getAIModel(variant?: ModelVariant): LanguageModel {
  const provider = (process.env.AI_MODEL_PROVIDER || "openai") as AIProvider;

  // Mapping des modèles selon le provider et la variante
  if (provider === "gemini") {
    if (variant === "flash") {
      return gemini25Flash;
    }
    // Par défaut ou variant "mini" (non supporté pour Gemini) → pro
    return gemini25Pro;
  }

  // Provider OpenAI (par défaut)
  if (variant === "mini") {
    return openaiGpt4oMini;
  }
  // Par défaut ou variant "flash" (non supporté pour OpenAI) → pro
  return openaiGpt4o;
}
