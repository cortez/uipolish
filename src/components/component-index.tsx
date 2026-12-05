import type { ComponentMeta } from "@/lib/content";

export type ComponentCategoryId = "general" | "forms" | "overlays" | "feedback" | "navigation" | "data" | "ai";

export type ComponentCategory = {
  id: ComponentCategoryId;
  title: string;
  names: readonly string[];
};

/** Catalog and docs grouping: general UI categories first, with AI interfaces
 *  as one focused category alongside them. Unmapped components default to General. */
export const COMPONENT_CATEGORIES: readonly ComponentCategory[] = [
  {
    id: "general",
    title: "General",
    names: ["animated-size", "button", "icons", "kbd", "text-morph", "theme-toggle"],
  },
  {
    id: "forms",
    title: "Forms",
    names: [
      "checkbox",
      "combobox",
      "date-picker",
      "field",
      "file-upload",
      "radio-group",
      "search-field",
      "segmented-control",
      "select",
      "slider",
      "switch",
      "text-field",
      "textarea",
    ],
  },
  {
    id: "overlays",
    title: "Overlays",
    names: ["command-palette", "dialog", "drawer", "dropdown-menu", "popover", "tooltip"],
  },
  {
    id: "feedback",
    title: "Feedback",
    names: ["alert", "empty-state", "progress", "skeleton", "toast"],
  },
  {
    id: "navigation",
    title: "Navigation",
    names: ["accordion", "breadcrumbs", "pagination", "sidebar", "tabs"],
  },
  {
    id: "data",
    title: "Data",
    names: ["avatar", "badge", "code-block", "data-table", "list", "scroll-area"],
  },
  {
    id: "ai",
    title: "AI interfaces",
    names: [
      "markdown",
      "message-thread",
      "model-picker",
      "prompt-input",
      "reasoning",
      "response-actions",
      "tool-steps",
    ],
  },
] as const;

const CATEGORY_OF = new Map<string, ComponentCategoryId>(
  COMPONENT_CATEGORIES.flatMap((cat) => cat.names.map((name) => [name, cat.id] as const)),
);

const CATEGORY_TITLE = new Map<ComponentCategoryId, string>(
  COMPONENT_CATEGORIES.map((cat) => [cat.id, cat.title]),
);

export function categoryOf(component: ComponentMeta): ComponentCategoryId {
  return CATEGORY_OF.get(component.name) ?? (component.kit === "agent" ? "ai" : "general");
}

export function categoryTitleOf(component: ComponentMeta): string {
  return CATEGORY_TITLE.get(categoryOf(component)) ?? "General";
}

export function sortComponents(components: ComponentMeta[]) {
  return components.filter((c) => !c.primitive).sort((a, b) => a.title.localeCompare(b.title));
}

export function groupComponents(components: ComponentMeta[]): { id: ComponentCategoryId; title: string; items: ComponentMeta[] }[] {
  const buckets = new Map<ComponentCategoryId, ComponentMeta[]>(COMPONENT_CATEGORIES.map((c) => [c.id, []]));
  for (const c of sortComponents(components)) {
    buckets.get(categoryOf(c))!.push(c);
  }
  return COMPONENT_CATEGORIES.map((cat) => ({
    id: cat.id,
    title: cat.title,
    items: buckets.get(cat.id) ?? [],
  })).filter((g) => g.items.length > 0);
}
