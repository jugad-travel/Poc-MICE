import { generateObject } from "ai";
import { NextRequest, NextResponse } from "next/server";
import { loadPrompt } from "@/lib/prompt-loader";
import { getAIModel } from "@/lib/ai";
import { ApidaeQuerySchema } from "@/lib/schemas/apidae-query";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, previousContext, clarifications } = body;

    console.log("[API APIDAE] Received request:", {
      query: query?.substring(0, 100),
      queryType: typeof query,
      queryLength: query?.length,
      hasPreviousContext: !!previousContext,
      hasClarifications: !!(clarifications && clarifications.length > 0),
    });

    // Validation de la requête
    if (!query || typeof query !== "string") {
      console.error("[API APIDAE] Invalid query:", { query, type: typeof query });
      return NextResponse.json(
        { error: "La requête est requise" },
        { status: 400 }
      );
    }

    console.log(
      `[API APIDAE] Processing query: ${query.substring(0, 100)}...`
    );

    // Construire le contexte complet pour l'IA
    let fullContext = query;
    
    // Si on a des clarifications, construire un contexte enrichi
    if (clarifications && Array.isArray(clarifications) && clarifications.length > 0) {
      // Construire une requête enrichie avec les réponses
      const clarificationsText = clarifications
        .map((c: any) => {
          // Mapper les questions aux champs correspondants pour aider l'IA
          if (c.question.includes("région") || c.question.includes("destination")) {
            return `Localisation: ${c.answer}`;
          } else if (c.question.includes("type d'événement")) {
            return `Type: ${c.answer}`;
          } else if (c.question.includes("personnes")) {
            return `Nombre de personnes: ${c.answer}`;
          } else if (c.question.includes("durée")) {
            return `Durée: ${c.answer}`;
          } else if (c.question.includes("activités") || c.question.includes("activites")) {
            return `Activités: ${c.answer}`;
          }
          return `${c.question}: ${c.answer}`;
        })
        .join(", ");
      
      fullContext = `${query}. ${clarificationsText}`;
    }
    
    // Ajouter le contexte précédent si disponible
    if (previousContext) {
      fullContext += `\n\nContexte précédent extrait:\n${JSON.stringify(previousContext, null, 2)}`;
    }

    // Extraction des données structurées avec IA (Gemini Flash pour rapidité)
    console.log(`[API APIDAE] Running APIDAE query extraction with Gemini`);
    const result = await generateObject({
      model: getAIModel("flash"), // Gemini 2.5 Flash - rapide et efficace pour extraction
      schema: ApidaeQuerySchema,
      temperature: 0.3, // Plus bas pour extraction structurée (plus précis)
      prompt: await loadPrompt("apidae-query-analyser", {
        query: fullContext,
        hasPreviousContext: !!previousContext,
        hasClarifications: !!(clarifications && clarifications.length > 0),
      }),
    });

    console.log(`[API APIDAE] Query extracted:`, result.object);

    // ===== LOGIQUE UNIQUE : Backend = Source de vérité =====
    
    // Définir les informations essentielles requises
    const essentialFields = {
      type: result.object.query.type,
      nombre_personnes: result.object.query.nombre_personnes,
      localisation: result.object.query.localisation,
    };

    // Vérifier si on a toutes les infos essentielles
    const hasAllEssentialInfo = 
      essentialFields.type !== null && 
      essentialFields.nombre_personnes !== null && 
      essentialFields.localisation !== null;

    // Si on a toutes les infos essentielles, on n'a PAS besoin de clarification
    if (hasAllEssentialInfo) {
      console.log("[API APIDAE] All essential info present (type, nombre_personnes, localisation). Setting needs_clarification to false.");
      result.object.needs_clarification = false;
      result.object.clarification_questions = undefined;
    } else {
      // Il manque au moins une info essentielle, on DOIT demander une clarification
      result.object.needs_clarification = true;
      
      // Générer UNE question spécifique basée sur la première info manquante (priorité)
      if (!essentialFields.localisation) {
        result.object.clarification_questions = ["Dans quelle région ou destination souhaitez-vous organiser l'événement ?"];
      } else if (!essentialFields.type) {
        result.object.clarification_questions = ["Quel type d'événement recherchez-vous ? Séminaire, team-building, congrès, incentive ?"];
      } else if (!essentialFields.nombre_personnes) {
        result.object.clarification_questions = ["Pour combien de personnes cet événement est-il prévu ?"];
      } else {
        // Cas de secours (ne devrait pas arriver)
        result.object.clarification_questions = ["Pouvez-vous préciser votre demande ?"];
      }
      
      console.log("[API APIDAE] Missing essential info. needs_clarification=true, question:", result.object.clarification_questions[0]);
    }

    // Retourner le résultat
    return NextResponse.json(result.object);
  } catch (error) {
    console.error("[API APIDAE] Error:", error);

    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";

    return NextResponse.json(
      {
        error: "Erreur lors de l'analyse de la requête",
        details: errorMessage,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}

// CORS support
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}

