import { generateObject } from "ai";
import { NextRequest, NextResponse } from "next/server";
import { loadPrompt } from "@/lib/prompt-loader";
import { getAIModel } from "@/lib/ai";
import { ApidaeQuerySchema } from "@/lib/schemas/apidae-query";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query } = body;

    // Validation de la requête
    if (!query || typeof query !== "string") {
      return NextResponse.json(
        { error: "La requête est requise" },
        { status: 400 }
      );
    }

    console.log(
      `[API APIDAE] Processing query: ${query.substring(0, 100)}...`
    );

    // Extraction des données structurées avec IA
    console.log(`[API APIDAE] Running APIDAE query extraction`);
    const result = await generateObject({
      model: getAIModel("flash"),
      schema: ApidaeQuerySchema,
      temperature: 0.5,
      prompt: await loadPrompt("apidae-query-analyser", {
        query,
      }),
    });

    console.log(`[API APIDAE] Query extracted:`, result.object);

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

