import fs from "fs/promises";
import path from "path";

export async function loadPrompt(
  name: string,
  variables: Record<string, unknown>
): Promise<string> {
  const promptPath = path.join(process.cwd(), "prompts", `${name}.md`);

  try {
    let template = await fs.readFile(promptPath, "utf-8");

    // Gestion des conditions {{#variable}} ... {{/variable}}
    // Exemple: {{#hasPreviousContext}} ... {{/hasPreviousContext}}
    const conditionRegex = /\{\{#(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g;
    template = template.replace(conditionRegex, (match, varName, content) => {
      const value = variables[varName];
      // Si la variable est truthy, on garde le contenu, sinon on le supprime
      return value ? content : "";
    });

    // Remplacement simple des variables {{variable}}
    for (const [key, value] of Object.entries(variables)) {
      const placeholder = `{{${key}}}`;
      const replacement =
        typeof value === "string" ? value : JSON.stringify(value, null, 2);
      template = template.replace(
        new RegExp(placeholder.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"),
        replacement
      );
    }

    // console.log("template prompt ----------------");
    // console.log(template);
    // console.log("--------------------------------");

    return template;
  } catch (error) {
    console.error(`Failed to load prompt: ${name}`, error);
    throw new Error(`Prompt ${name} not found`);
  }
}
