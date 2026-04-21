import { getTemplate, listTemplates, type ProjectTemplate } from "../registry/templates.js";

interface ScaffoldProjectParams {
  template: string;
  features?: string[];
}

interface ScaffoldProjectResult {
  found: boolean;
  template?: ProjectTemplate;
  features?: string[];
  availableTemplates?: string[];
}

export function scaffoldProject(
  params: ScaffoldProjectParams
): ScaffoldProjectResult {
  const tpl = getTemplate(params.template);
  if (tpl) {
    return { found: true, template: tpl, features: params.features || [] };
  }

  // Try case-insensitive / alias match
  const lower = params.template.toLowerCase().replace(/\s+/g, "-");
  const resolved = getTemplate(lower);
  if (resolved) {
    return { found: true, template: resolved, features: params.features || [] };
  }

  return { found: false, availableTemplates: listTemplates() };
}
