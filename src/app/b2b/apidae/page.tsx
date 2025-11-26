"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Copy, Loader2, Search, Send } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

interface ChatMessage {
  id: string;
  type: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
}

interface ProviderResult {
  id: string;
  name: string;
  location: string;
  image?: string;
  score: number;
}

export default function ApidaeTestPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [allAnswers, setAllAnswers] = useState<Array<{ question: string; answer: string }>>([]);
  const [conversationContext, setConversationContext] = useState<{
    originalQuery: string;
    allAnswers: Array<{ question: string; answer: string }>;
  } | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  // Exemples de requêtes
  const exampleQueries = [
    "Séminaire pour 50 personnes avec rafting",
    "Team-building éco-responsable pour 30 personnes en Auvergne",
    "Congrès 3 jours pour 100 personnes à Lyon",
    "Incentive sportif pour 20 personnes en Provence",
  ];

  // Scroll vers le bas du chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus sur l'input quand une nouvelle question arrive
  useEffect(() => {
    if (messages.length > 0 && messages[messages.length - 1].type === "assistant") {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [messages]);

  const addMessage = (type: "user" | "assistant" | "system", content: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        type,
        content,
        timestamp: new Date(),
      },
    ]);
  };

  const handleInitialSearch = async () => {
    if (!searchQuery.trim()) {
      toast.error("Veuillez saisir une requête");
      return;
    }

    setIsLoading(true);
    setMessages([]);
    setCurrentQuestionIndex(0);
    setAllAnswers([]);
    setCurrentAnswer("");

    // Ajouter la requête utilisateur au chat
    addMessage("user", searchQuery);

    try {
      const res = await fetch("/api/b2b/apidae-query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: searchQuery,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Erreur lors de l'analyse");
      }

      const data = await res.json();
      console.log("[Frontend] API Response:", data);
      setResult(data);

      // Initialiser le contexte de conversation
      setConversationContext({
        originalQuery: searchQuery,
        allAnswers: [],
      });

      // Vérifier la structure des données
      if (!data.query) {
        console.error("[Frontend] Missing 'query' in response:", data);
        addMessage(
          "assistant",
          "Désolé, une erreur s'est produite lors du traitement de votre demande."
        );
        return;
      }

      if (data.needs_clarification && data.clarification_questions?.length > 0) {
        // Ajouter un message d'introduction chaleureux
        addMessage(
          "assistant",
          "Merci pour votre demande. Pour mieux vous aider, j'aurais besoin de quelques précisions."
        );
        // Ajouter la première question
        addMessage("assistant", data.clarification_questions[0]);
        setCurrentQuestionIndex(0);
      } else {
        // Pas de clarification nécessaire
        if (data.query) {
          addMessage(
            "assistant",
            "Parfait, j'ai bien compris votre demande. Voici les résultats correspondants."
          );
          toast.success("Recherche effectuée avec succès !");
        } else {
          addMessage(
            "assistant",
            "Désolé, je n'ai pas pu traiter votre demande correctement. Pouvez-vous reformuler ?"
          );
          console.error("[Frontend] Missing query in response:", data);
        }
      }
    } catch (error) {
      console.error("Error:", error);
      addMessage(
        "assistant",
        "Désolé, une erreur s'est produite. Pouvez-vous reformuler votre demande ?"
      );
      toast.error(
        error instanceof Error ? error.message : "Erreur lors de la recherche"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerSubmit = async () => {
    if (!currentAnswer.trim()) {
      toast.error("Veuillez saisir une réponse");
      return;
    }

    if (!result?.clarification_questions || currentQuestionIndex >= result.clarification_questions.length) {
      return;
    }

    const currentQuestion = result.clarification_questions[currentQuestionIndex];
    
    // Ajouter la réponse de l'utilisateur au chat
    addMessage("user", currentAnswer);

    // Sauvegarder la réponse
    const newAnswer = {
      question: currentQuestion,
      answer: currentAnswer,
    };
    const updatedAnswers = [...allAnswers, newAnswer];
    setAllAnswers(updatedAnswers);

    // Mettre à jour le contexte
    if (conversationContext) {
      setConversationContext({
        ...conversationContext,
        allAnswers: updatedAnswers,
      });
    }

    // Réinitialiser l'input
    setCurrentAnswer("");

    // Vérifier s'il reste des questions
    if (currentQuestionIndex < result.clarification_questions.length - 1) {
      // Il reste des questions, afficher la suivante
      const nextQuestionIndex = currentQuestionIndex + 1;
      setCurrentQuestionIndex(nextQuestionIndex);
      
      // Ajouter un message de transition chaleureux
      addMessage(
        "assistant",
        "Merci pour cette précision. J'ai encore une question pour vous."
      );
      // Ajouter la question suivante
      addMessage("assistant", result.clarification_questions[nextQuestionIndex]);
    } else {
      // Toutes les questions sont répondues, envoyer à l'API
      setIsLoading(true);
      addMessage(
        "assistant",
        "Merci pour ces précisions. Je traite votre demande."
      );

      try {
        const res = await fetch("/api/b2b/apidae-query", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: conversationContext?.originalQuery || searchQuery,
            previousContext: result?.query || null,
            clarifications: updatedAnswers,
          }),
        });

        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || "Erreur lors de l'analyse");
        }

        const data = await res.json();
        console.log("[Frontend] API Response (after clarifications):", data);
        setResult(data);

        // Vérifier la structure des données
        if (!data.query) {
          console.error("[Frontend] Missing 'query' in response:", data);
          addMessage(
            "assistant",
            "Désolé, une erreur s'est produite lors du traitement de votre demande."
          );
          return;
        }

        // Le backend est la source de vérité, on suit simplement sa réponse
        if (data.needs_clarification && data.clarification_questions?.length > 0) {
          // Encore besoin de clarifications
          addMessage(
            "assistant",
            "J'aurais besoin d'une précision supplémentaire."
          );
          addMessage("assistant", data.clarification_questions[0]);
          setCurrentQuestionIndex(0);
        } else {
          // Plus de questions, résultat final
          addMessage(
            "assistant",
            "Parfait, j'ai toutes les informations nécessaires. Voici les résultats correspondants."
          );
          toast.success("Recherche effectuée avec succès !");
        }
      } catch (error) {
        console.error("Error:", error);
        addMessage(
          "assistant",
          "Désolé, une erreur s'est produite. Pouvez-vous réessayer ?"
        );
        toast.error(
          error instanceof Error ? error.message : "Erreur lors de la recherche"
        );
      } finally {
        setIsLoading(false);
      }
    }
  };

  const copyJSON = () => {
    if (!result?.query) return;
    navigator.clipboard.writeText(JSON.stringify(result.query, null, 2));
    toast.success("JSON copié dans le presse-papier !");
  };

  // Résultats simulés (pour le POC)
  const mockResults: ProviderResult[] = result && !result.needs_clarification && result.query
    ? [
        { id: "123", name: "Domaine du Rafting", location: "Ardèche", score: 0.95 },
        { id: "456", name: "Aventure Nature", location: "Auvergne", score: 0.87 },
        { id: "789", name: "Séminaires & Co", location: "Lyon", score: 0.82 },
      ]
    : [];

  // Vérifier si on attend une réponse
  const isWaitingForAnswer =
    result?.needs_clarification &&
    result?.clarification_questions &&
    currentQuestionIndex < result.clarification_questions.length;

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-4xl mx-auto py-8 px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Recherche MICE</h1>
          <p className="text-muted-foreground mb-6">
            Décrivez votre événement en langage naturel
          </p>

          {/* Barre de recherche initiale (affichée seulement si pas de conversation) */}
          {messages.length === 0 && (
            <div className="max-w-2xl mx-auto">
              <div className="flex gap-2 mb-4">
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Décrivez votre événement (ex: séminaire pour 50 personnes avec rafting)"
                  className="text-lg h-12"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !isLoading) {
                      handleInitialSearch();
                    }
                  }}
                />
                <Button
                  onClick={handleInitialSearch}
                  disabled={isLoading || !searchQuery.trim()}
                  size="lg"
                  className="h-12 px-6"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Search className="w-5 h-5" />
                  )}
                </Button>
              </div>

              {/* Exemples de requêtes */}
              <div className="mt-4">
                <p className="text-sm text-muted-foreground mb-2">
                  Exemples de requêtes :
                </p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {exampleQueries.map((example, i) => (
                    <Button
                      key={i}
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSearchQuery(example);
                        handleInitialSearch();
                      }}
                      className="text-xs"
                    >
                      {example}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Zone de chat */}
        {messages.length > 0 && (
          <Card className="mb-6">
            <CardContent className="p-0">
              <div className="h-[500px] overflow-y-auto p-4 space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${
                      message.type === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg px-4 py-2 ${
                        message.type === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted"
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-muted rounded-lg px-4 py-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Input pour répondre aux questions */}
              {isWaitingForAnswer && !isLoading && (
                <div className="border-t p-4">
                  <div className="flex gap-2">
                    <Input
                      ref={inputRef}
                      value={currentAnswer}
                      onChange={(e) => setCurrentAnswer(e.target.value)}
                      placeholder="Votre réponse..."
                      className="flex-1"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey && currentAnswer.trim()) {
                          e.preventDefault();
                          handleAnswerSubmit();
                        }
                      }}
                    />
                    <Button
                      onClick={handleAnswerSubmit}
                      disabled={!currentAnswer.trim() || isLoading}
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Résultats (affichés seulement si pas de clarification en cours) */}
        {result && !result.needs_clarification && result.query && (
          <div className="space-y-6">
            {/* JSON pour debug */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-sm">JSON généré</CardTitle>
                <Button variant="outline" size="sm" onClick={copyJSON}>
                  <Copy className="w-4 h-4 mr-2" />
                  Copier
                </Button>
              </CardHeader>
              <CardContent>
                <pre className="text-xs font-mono bg-muted p-4 rounded overflow-auto max-h-64">
                  {JSON.stringify(result.query, null, 2)}
                </pre>
              </CardContent>
            </Card>

            {/* Résultats simulés */}
            {mockResults.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold mb-4">
                  Résultats ({mockResults.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {mockResults.map((provider) => (
                    <Card key={provider.id} className="overflow-hidden">
                      <div className="aspect-video bg-muted flex items-center justify-center">
                        {provider.image ? (
                          <img
                            src={provider.image}
                            alt={provider.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="text-muted-foreground text-sm">
                            Image non disponible
                          </div>
                        )}
                      </div>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-lg">{provider.name}</h3>
                          <Badge variant="secondary">
                            {Math.round(provider.score * 100)}% match
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                          <span>{provider.location}</span>
                        </div>
                        <Button className="w-full" variant="outline">
                          Voir la fiche
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
