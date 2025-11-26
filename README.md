# POC MICE - APIDAE Query Parser

POC B2B pour région touristique (MICE / Tourisme d'affaires).

## Objectif

Créer un moteur de recherche en langage naturel qui traduit une demande utilisateur en une requête API structurée pour APIDAE.

## Fonctionnalités

- **Extraction NLP** : Analyse de requêtes en langage naturel
- **Format APIDAE** : Génération de JSON structuré pour l'API APIDAE
- **Gestion d'ambiguïtés** : Détection et questions de clarification
- **Interface de test** : Page de démonstration `/b2b/apidae`

## Structure

```
src/
├── app/
│   ├── api/b2b/apidae-query/  # Endpoint API
│   └── b2b/apidae/            # Page de test
├── lib/
│   ├── ai.ts                  # Configuration modèles IA
│   ├── prompt-loader.ts       # Chargement des prompts
│   └── schemas/
│       └── apidae-query.ts    # Schéma Zod APIDAE
└── components/ui/             # Composants UI (shadcn)

prompts/
└── apidae-query-analyser.md   # Prompt IA pour extraction
```

## Installation

```bash
yarn install
```

## Configuration

Créer un fichier `.env.local` :

```env
# OpenAI (optionnel)
OPENAI_API_KEY=your_key_here

# Google Gemini (optionnel)
GOOGLE_GENERATIVE_AI_API_KEY=your_key_here

# Provider par défaut (openai ou gemini)
AI_MODEL_PROVIDER=openai
```

## Développement

```bash
yarn dev
```

Ouvrir [http://localhost:3000/b2b/apidae](http://localhost:3000/b2b/apidae)

## API

### POST `/api/b2b/apidae-query`

**Body :**
```json
{
  "query": "Je cherche un team-building pour 50 personnes avec des activités sportives en Auvergne"
}
```

**Response :**
```json
{
  "query": {
    "type": "team-building",
    "nombre_personnes": 50,
    "activites": ["sport"],
    "localisation": "Auvergne",
    "duree": null
  },
  "needs_clarification": true,
  "clarification_questions": ["Quel type d'activité sportive ? Rafting, Golf, Escalade ?"]
}
```

## Format APIDAE

Le JSON généré respecte le format attendu par l'API APIDAE :

```json
{
  "type": "séminaire" | "team-building" | "congrès" | "incentive" | "autre" | null,
  "nombre_personnes": number | null,
  "activites": ["string"] | null,
  "localisation": "string" | null,
  "duree": number | null
}
```

## Notes

- Ce POC est isolé du code B2C principal
- Réutilise l'infrastructure IA existante (Vercel AI SDK)
- Compatible avec intégration WordPress (API call ou iframe)


