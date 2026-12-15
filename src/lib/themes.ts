export interface ThemeConfig {
  id: string;
  name: string;
  background: string;
  textPrimary: string;
  textSecondary: string;
  avatarBorder: string;
  card: string; // Class gabungan untuk card
  buttonColor: string; // Untuk tombol contact
}

export const THEMES: Record<string, ThemeConfig> = {
  "default": {
    id: "default",
    name: "Clean Light",
    background: "bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50",
    textPrimary: "text-gray-900",
    textSecondary: "text-gray-600",
    avatarBorder: "border-white",
    card: "bg-white border-gray-200 text-gray-900 hover:border-blue-300 hover:bg-blue-50 shadow-sm rounded-2xl",
    buttonColor: "text-blue-600 bg-blue-100" // Icon color
  },
  "dark": {
    id: "dark",
    name: "Midnight",
    background: "bg-gray-900",
    textPrimary: "text-white",
    textSecondary: "text-gray-400",
    avatarBorder: "border-gray-700",
    card: "bg-gray-800 border-gray-700 text-white hover:bg-gray-700 hover:border-gray-600 shadow-none rounded-xl",
    buttonColor: "text-purple-400 bg-gray-700"
  },
  "ocean": {
    id: "ocean",
    name: "Ocean Breeze",
    background: "bg-gradient-to-b from-teal-400 to-blue-600",
    textPrimary: "text-white",
    textSecondary: "text-blue-100",
    avatarBorder: "border-white/30",
    card: "bg-white/20 backdrop-blur-md border-white/30 text-white hover:bg-white/30 shadow-lg rounded-full",
    buttonColor: "text-teal-600 bg-white"
  }
};
