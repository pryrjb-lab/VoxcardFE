// ─────────────────────────────────────────────────────────
// colorTemplates.ts
// Central source of truth for Color Template presets.
// Each entry maps exactly to the CustomTheme interface in
// PublicPage.tsx, so a template can be applied by simply
// calling setCustomTheme(template.colors).
// ─────────────────────────────────────────────────────────

export interface TemplateColors {
  bgColor: string;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  cardBorder: string;
  iconBg: string;
  iconColor: string;
  headerBg: string;
  headerText: string;
}

export interface ColorTemplate {
  id: string;
  label: string;
  emoji: string;
  /** Short descriptor shown on hover */
  description: string;
  colors: TemplateColors;
}

export const COLOR_TEMPLATES: ColorTemplate[] = [
  // ── 1. Cool ──────────────────────────────────────────
  {
    id: "cool",
    label: "Cool",
    emoji: "❄️",
    description: "Clean blue-slate tones",
    colors: {
      bgColor: "#f0f4ff",
      textPrimary: "#0f172a",
      textSecondary: "#475569",
      cardBg: "#ffffff",
      cardBorder: "#bfdbfe",
      iconBg: "#dbeafe",
      iconColor: "#2563eb",
      headerBg: "#1e40af",
      headerText: "#ffffff",
    },
  },

  // ── 2. Sweet ─────────────────────────────────────────
  {
    id: "sweet",
    label: "Sweet",
    emoji: "🍭",
    description: "Soft pink & lavender",
    colors: {
      bgColor: "#fdf4ff",
      textPrimary: "#3b0764",
      textSecondary: "#7e22ce",
      cardBg: "#ffffff",
      cardBorder: "#f0abfc",
      iconBg: "#fae8ff",
      iconColor: "#c026d3",
      headerBg: "#581c87",
      headerText: "#ffffff",
    },
  },

  // ── 3. Dark Night ─────────────────────────────────────
  {
    id: "dark",
    label: "Dark Night",
    emoji: "🌙",
    description: "Deep dark, crisp text",
    colors: {
      bgColor: "#0f172a",
      textPrimary: "#f1f5f9",
      textSecondary: "#94a3b8",
      cardBg: "#1e293b",
      cardBorder: "#334155",
      iconBg: "#1e3a5f",
      iconColor: "#60a5fa",
      headerBg: "#020617",
      headerText: "#f1f5f9",
    },
  },

  // ── 4. Forest ─────────────────────────────────────────
  {
    id: "forest",
    label: "Forest",
    emoji: "🌿",
    description: "Natural earthy greens",
    colors: {
      bgColor: "#f0fdf4",
      textPrimary: "#14532d",
      textSecondary: "#4d7c5a",
      cardBg: "#ffffff",
      cardBorder: "#bbf7d0",
      iconBg: "#dcfce7",
      iconColor: "#16a34a",
      headerBg: "#14532d",
      headerText: "#ffffff",
    },
  },

  // ── 5. Ember ──────────────────────────────────────────
  {
    id: "ember",
    label: "Ember",
    emoji: "🔥",
    description: "Warm amber on dark",
    colors: {
      bgColor: "#1c0f05",
      textPrimary: "#fef3c7",
      textSecondary: "#fcd34d",
      cardBg: "#2d1b07",
      cardBorder: "#92400e",
      iconBg: "#3d2009",
      iconColor: "#f59e0b",
      headerBg: "#0c0500",
      headerText: "#fef3c7",
    },
  },

  // ── 6. Ocean ──────────────────────────────────────────
  {
    id: "ocean",
    label: "Ocean",
    emoji: "🌊",
    description: "Teal & cyan professional",
    colors: {
      bgColor: "#f0fdfa",
      textPrimary: "#134e4a",
      textSecondary: "#0f766e",
      cardBg: "#ffffff",
      cardBorder: "#99f6e4",
      iconBg: "#ccfbf1",
      iconColor: "#0d9488",
      headerBg: "#134e4a",
      headerText: "#ffffff",
    },
  },

  // ── 7. Peach ──────────────────────────────────────────
  {
    id: "peach",
    label: "Peach",
    emoji: "🍑",
    description: "Warm cream & blush",
    colors: {
      bgColor: "#fff7ed",
      textPrimary: "#431407",
      textSecondary: "#9a3412",
      cardBg: "#ffffff",
      cardBorder: "#fed7aa",
      iconBg: "#ffedd5",
      iconColor: "#ea580c",
      headerBg: "#431407",
      headerText: "#ffffff",
    },
  },

  // ── 8. Mono ───────────────────────────────────────────
  {
    id: "mono",
    label: "Mono",
    emoji: "⬛",
    description: "Crisp black & white",
    colors: {
      bgColor: "#fafafa",
      textPrimary: "#09090b",
      textSecondary: "#71717a",
      cardBg: "#ffffff",
      cardBorder: "#e4e4e7",
      iconBg: "#f4f4f5",
      iconColor: "#18181b",
      headerBg: "#09090b",
      headerText: "#fafafa",
    },
  },
];
