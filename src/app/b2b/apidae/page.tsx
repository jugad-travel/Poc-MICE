"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Copy, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export default function ApidaeTestPage() {
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [needsClarification, setNeedsClarification] = useState(false);
  const [clarificationDialog, setClarificationDialog] = useState(false);

  const handleSubmit = async () => {
    if (!query.trim()) {
      toast.error("Veuillez saisir une requête");
      return;
    }

    setIsLoading(true);
    setResult(null);
    setNeedsClarification(false);

    try {
      const res = await fetch("/api/b2b/apidae-query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Erreur lors de l'analyse");
      }

      const data = await res.json();
      setResult(data);
      setNeedsClarification(data.needs_clarification || false);

      if (data.needs_clarification) {
        setClarificationDialog(true);
      } else {
        toast.success("Requête analysée avec succès !");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error(
        error instanceof Error ? error.message : "Erreur lors de l'analyse"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const copyJSON = () => {
    if (!result?.query) return;
    navigator.clipboard.writeText(JSON.stringify(result.query, null, 2));
    toast.success("JSON copié dans le presse-papier !");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      handleSubmit();
    }
  };

  return (
    <div className="container max-w-4xl py-12 px-4">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Test APIDAE Query Parser</h1>
        <p className="text-muted-foreground">
          Analysez une requête en langage naturel et obtenez un JSON structuré
          pour l'API APIDAE
        </p>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Requête en langage naturel</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Ex: Je cherche un team-building pour 50 personnes avec des activités sportives en Auvergne"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyPress}
            rows={4}
            className="resize-none"
          />
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Appuyez sur Cmd/Ctrl + Entrée pour analyser
            </p>
            <Button onClick={handleSubmit} disabled={isLoading || !query.trim()}>
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyse en cours...
                </>
              ) : (
                "Analyser"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {needsClarification && result?.clarification_questions && (
        <Alert className="mb-6 border-yellow-500">
          <AlertTriangle className="h-4 w-4 text-yellow-500" />
          <AlertDescription>
            <strong className="text-yellow-700 dark:text-yellow-400">
              Clarification nécessaire :
            </strong>
            <ul className="list-disc ml-6 mt-2 space-y-1">
              {result.clarification_questions.map((q: string, i: number) => (
                <li key={i} className="text-sm">{q}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {result && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>JSON APIDAE</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Format prêt pour l'API APIDAE
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={copyJSON}>
              <Copy className="w-4 h-4 mr-2" />
              Copier JSON
            </Button>
          </CardHeader>
          <CardContent>
            <div className="bg-muted p-4 rounded-lg overflow-auto">
              <pre className="text-sm font-mono">
                {JSON.stringify(result.query, null, 2)}
              </pre>
            </div>
          </CardContent>
        </Card>
      )}

      {result && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Résultat complet</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div>
                <strong>Type :</strong>{" "}
                {result.query.type || (
                  <span className="text-muted-foreground">Non spécifié</span>
                )}
              </div>
              <div>
                <strong>Nombre de personnes :</strong>{" "}
                {result.query.nombre_personnes || (
                  <span className="text-muted-foreground">Non spécifié</span>
                )}
              </div>
              <div>
                <strong>Activités :</strong>{" "}
                {result.query.activites && result.query.activites.length > 0
                  ? result.query.activites.join(", ")
                  : (
                      <span className="text-muted-foreground">
                        Non spécifié
                      </span>
                    )}
              </div>
              <div>
                <strong>Localisation :</strong>{" "}
                {result.query.localisation || (
                  <span className="text-muted-foreground">Non spécifié</span>
                )}
              </div>
              <div>
                <strong>Durée :</strong>{" "}
                {result.query.duree
                  ? `${result.query.duree} jour${result.query.duree > 1 ? "s" : ""}`
                  : (
                      <span className="text-muted-foreground">
                        Non spécifié
                      </span>
                    )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={clarificationDialog} onOpenChange={setClarificationDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clarification nécessaire</DialogTitle>
            <DialogDescription>
              Certaines informations sont ambiguës. Veuillez préciser :
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            {result?.clarification_questions?.map((q: string, i: number) => (
              <Alert key={i}>
                <AlertDescription>{q}</AlertDescription>
              </Alert>
            ))}
          </div>
          <div className="flex justify-end mt-4">
            <Button onClick={() => setClarificationDialog(false)}>
              Compris
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

