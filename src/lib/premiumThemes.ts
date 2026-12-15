import { TemplateColors } from "./colorTemplates";

export interface PremiumThemeCustomStyle {
  themeStyle: string; // Identifier, e.g. "obsidian-gold"
  headerBgGradient?: string;
  bodyBgGradient?: string;
  cardGlow?: string;
  cardBackdropBlur?: boolean;
  avatarRingColor?: string;
  avatarRingShadow?: string;
  isPremium?: boolean;
}

export interface PremiumTheme {
  id: string;
  label: string;
  tagline: string;
  badge: string;
  description: string;
  previewColors: {
    bg: string;
    card: string;
    accent: string;
  };
  colors: TemplateColors & PremiumThemeCustomStyle;
}

export const PREMIUM_THEMES: PremiumTheme[] = [
  {
    id: "obsidian-gold",
    label: "Royal Obsidian",
    tagline: "Luxury Black & Champagne Gold",
    badge: "PREMIUM",
    description: "Deep obsidian backdrop with champagne gold accents, glassmorphic cards, and subtle metallic glow",
    previewColors: {
      bg: "#090a0f",
      card: "#141724",
      accent: "#d4af37",
    },
    colors: {
      // ── Standard Fallback Colors (ensures 100% compatibility with older templates) ──
      bgColor: "#090a0f",
      textPrimary: "#f8fafc",
      textSecondary: "#d4af37",
      cardBg: "rgba(20, 23, 36, 0.75)",
      cardBorder: "rgba(212, 175, 55, 0.3)",
      iconBg: "rgba(212, 175, 55, 0.12)",
      iconColor: "#fbbf24",
      headerBg: "#06070a",
      headerText: "#ffffff",

      // ── Premium Enhanced Styling Tokens ──
      themeStyle: "obsidian-gold",
      headerBgGradient: "linear-gradient(180deg, #050608 0%, #12141f 100%)",
      bodyBgGradient: "radial-gradient(ellipse at 50% 0%, #171b2c 0%, #090a0f 75%)",
      cardGlow: "0 8px 24px -4px rgba(0, 0, 0, 0.6), 0 0 12px 0 rgba(212, 175, 55, 0.1)",
      cardBackdropBlur: true,
      avatarRingColor: "rgba(212, 175, 55, 0.8)",
      avatarRingShadow: "0 0 25px rgba(212, 175, 55, 0.35)",
      isPremium: true,
    },
  },
  {
    id: "warm-editorial",
    label: "Warm Editorial",
    tagline: "Ivory Linen & Bronze Luxury",
    badge: "PREMIUM",
    description: "Warm ivory aesthetic with luxury emblem, index numbered links, and espresso consultation pill",
    previewColors: {
      bg: "#f7f4ee",
      card: "#ebdcc9",
      accent: "#a17a48",
    },
    colors: {
      // ── Standard Fallback Colors (ensures 100% compatibility with older templates) ──
      bgColor: "#f7f4ee",
      textPrimary: "#1c1917",
      textSecondary: "#6b635b",
      cardBg: "#ffffff",
      cardBorder: "#e7ded2",
      iconBg: "rgba(161, 122, 72, 0.12)",
      iconColor: "#a17a48",
      headerBg: "#ebdcc9",
      headerText: "#1c1917",

      // ── Premium Enhanced Styling Tokens ──
      themeStyle: "warm-editorial",
      headerBgGradient: "linear-gradient(180deg, #ebdcc9 0%, #e5d3bd 100%)",
      bodyBgGradient: "radial-gradient(ellipse at 50% 0%, #fcfaf6 0%, #f7f4ee 100%)",
      cardGlow: "0 10px 25px -5px rgba(100, 70, 30, 0.06)",
      cardBackdropBlur: false,
      avatarRingColor: "#cbb38b",
      avatarRingShadow: "0 0 20px rgba(203, 179, 139, 0.4)",
      isPremium: true,
    },
  },
];

