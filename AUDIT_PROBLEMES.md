# Audit des problèmes - POC APIDAE

## Problèmes identifiés

### 1. Logique contradictoire et dispersée
- Le backend vérifie `hasEssentialInfo` et force `needs_clarification: false`
- Mais ensuite, il y a encore une logique qui peut générer des questions
- Le frontend a aussi sa propre vérification `hasEssentialInfo`
- **Résultat** : Logique dupliquée et incohérente

### 2. Prompt vs Code incohérent
- Le prompt dit : "Si type + nombre_personnes + localisation présents → needs_clarification: false"
- Mais le code backend peut quand même générer des questions
- **Résultat** : L'IA peut retourner `needs_clarification: true` même avec les infos essentielles

### 3. Fallback générique
- Le fallback génère "Pouvez-vous préciser votre demande ?" qui est trop vague
- **Résultat** : Questions non pertinentes

### 4. Gestion des réponses aux clarifications
- Quand l'utilisateur répond, le système reconstruit le contexte
- Mais l'IA peut ne pas bien comprendre qu'elle a maintenant toutes les infos
- **Résultat** : Cycle infini de questions

## Solution proposée

### Principe : Backend = Source unique de vérité

1. **Backend** : Logique claire et unique
   - Vérifier les infos essentielles APRÈS l'extraction IA
   - Si infos essentielles présentes → forcer `needs_clarification: false`
   - Sinon → générer une question spécifique basée sur ce qui manque

2. **Prompt** : Simplifié et cohérent
   - Règle claire : type + nombre_personnes + localisation = suffisant
   - Ne pas demander de clarification si ces 3 infos sont présentes

3. **Frontend** : Simple et réactif
   - Pas de logique métier
   - Juste afficher ce que le backend dit
   - Gérer le flux de conversation proprement


