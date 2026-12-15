import React, { useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Link2, AlertCircle, Loader2, CheckCircle2, Play, ArrowLeft, ShoppingBag, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "@/app/components/LanguageSwitcher";
import { getSelectedProduct, clearSelectedProduct, VoxProduct } from "@/lib/voxProducts";

// Import Firebase
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  AuthError
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";

// --- CONSTANTS ---
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/";
const VIDEO_EMBED_URL =
  "https://drive.google.com/file/d/1IXJYUeUFfEAoFg-hGU2uig9FFDT7nEwS/preview";

// --- SOCIAL MEDIA LINKS ---
const SOCIAL_LINKS = [
  {
    name: "Facebook",
    url: "https://www.facebook.com/voxlumedia",
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    url: "https://www.instagram.com/voxlumedia/",
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
      </svg>
    ),
  },
  {
    name: "LinkedIn",
    url: "https://www.linkedin.com/company/voxlumedia",
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  {
    name: "Behance",
    url: "https://www.behance.net/voxlumedia",
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
        <path d="M6.938 4.503c.702 0 1.34.06 1.92.188.577.13 1.07.33 1.485.61.41.28.733.65.96 1.12.225.47.34 1.05.34 1.73 0 .74-.17 1.36-.507 1.86-.338.5-.837.9-1.502 1.22.906.26 1.576.72 2.022 1.37.448.66.665 1.45.665 2.36 0 .75-.13 1.39-.41 1.93-.28.55-.67 1-1.16 1.35-.48.348-1.05.6-1.69.755-.64.154-1.32.23-2.02.23H0V4.51h6.938v-.007zM6.52 9.95c.57 0 1.04-.14 1.41-.42.37-.28.55-.72.55-1.32 0-.33-.06-.61-.18-.83a1.4 1.4 0 00-.5-.53 2.18 2.18 0 00-.73-.28 4.28 4.28 0 00-.89-.09H3.17V9.96h3.35v-.01zm.15 5.47c.33 0 .64-.03.94-.1.29-.07.55-.18.77-.35.22-.17.4-.39.52-.67.13-.27.19-.62.19-1.02 0-.81-.22-1.39-.67-1.74-.44-.35-1.03-.52-1.76-.52H3.17v4.4h3.5zm9.64.4c.44.43 1.08.64 1.92.64.6 0 1.12-.15 1.55-.45.43-.3.7-.63.8-1h2.72c-.43 1.35-1.1 2.32-2 2.9-.9.58-1.99.87-3.27.87-.89 0-1.69-.14-2.4-.43a5.28 5.28 0 01-1.83-1.22 5.48 5.48 0 01-1.17-1.9c-.28-.73-.41-1.54-.41-2.42 0-.85.14-1.64.43-2.37a5.37 5.37 0 011.22-1.89 5.6 5.6 0 011.86-1.24 6.07 6.07 0 012.37-.45c.97 0 1.82.19 2.55.57.73.38 1.34.89 1.82 1.54.48.65.83 1.39 1.05 2.23.22.84.3 1.72.24 2.65h-8.12c.03.94.31 1.65.75 2.08zm3.34-5.61c-.36-.39-.93-.6-1.7-.6-.5 0-.91.09-1.24.26a2.5 2.5 0 00-.8.66 2.57 2.57 0 00-.43.87c-.08.3-.13.58-.14.83h5.07c-.1-.82-.39-1.43-.76-1.82zM20.48 5.36h-5.27V6.9h5.27V5.36z" />
      </svg>
    ),
  },
  {
    name: "TikTok",
    url: "https://www.tiktok.com/@voxlumedia",
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
      </svg>
    ),
  },
  {
    name: "YouTube",
    url: "https://www.youtube.com/@Voxlumedia",
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
        <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
];

// --- SUB-COMPONENTS ---
const GoogleIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

export function LoginPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  // State Management
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSignUpMode, setIsSignUpMode] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<VoxProduct | null>(() => getSelectedProduct());

  const syncToBackend = async (token: string) => {
    const endpoint = `${API_BASE_URL.replace(/\/$/, "")}/api/auth/sync`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    });

    if (!response.ok) throw new Error(`Server Error: ${response.status}`);

    localStorage.setItem("authToken", token);
    if (getSelectedProduct()) {
      navigate("/profile-links");
    } else {
      navigate("/dashboard");
    }
  };

  // --- HANDLER: EMAIL / PASSWORD ---
  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      let userCredential;
      if (isSignUpMode) {
        userCredential = await createUserWithEmailAndPassword(auth, email, password);
      } else {
        userCredential = await signInWithEmailAndPassword(auth, email, password);
      }

      const token = await userCredential.user.getIdToken();
      await syncToBackend(token);

    } catch (error: any) {
      console.error("Email Auth Error:", error);
      const firebaseError = error as AuthError;

      switch (firebaseError.code) {
        case 'auth/invalid-credential':
        case 'auth/user-not-found':
        case 'auth/wrong-password':
          setErrorMessage("Invalid email or password.");
          break;
        case 'auth/email-already-in-use':
          setErrorMessage("Email already exists. Please sign in instead.");
          break;
        case 'auth/weak-password':
          setErrorMessage("Password should be at least 6 characters.");
          break;
        case 'auth/invalid-email':
          setErrorMessage("Please enter a valid email address.");
          break;
        default:
          setErrorMessage("Authentication failed. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // --- HANDLER: FORGOT PASSWORD ---
  const handleForgotPassword = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!email) {
      setErrorMessage("Please enter your email address first to reset password.");
      return;
    }

    setIsLoading(true);
    try {
      // Firebase akan otomatis mengirim email reset password
      await sendPasswordResetEmail(auth, email);
      setSuccessMessage("Password reset email sent! Please check your inbox.");
    } catch (error: any) {
      console.error("Reset Password Error:", error);
      const firebaseError = error as AuthError;

      if (firebaseError.code === 'auth/user-not-found') {
        setErrorMessage("No account found with this email address.");
      } else if (firebaseError.code === 'auth/invalid-email') {
        setErrorMessage("Please enter a valid email address.");
      } else {
        setErrorMessage("Failed to send reset email. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // --- HANDLER: GOOGLE LOGIN ---
  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result = await signInWithPopup(auth, googleProvider);
      const token = await result.user.getIdToken();
      await syncToBackend(token);
    } catch (error: any) {
      console.error("Login Error:", error);
      const firebaseError = error as AuthError;

      if (firebaseError.code === 'auth/popup-closed-by-user') {
        setErrorMessage(null);
      } else if (firebaseError.code === 'auth/network-request-failed') {
        setErrorMessage("Network error. Please check your connection.");
      } else {
        setErrorMessage("Failed to login with Google. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    /* ── Outer wrapper: column on mobile/tablet, row on desktop ── */
    <div className="min-h-screen flex flex-col lg:flex-row bg-gradient-to-br from-slate-900 via-blue-950 to-purple-950">

      {/* ══════════════════════════════════════════════════════════
          TOP / LEFT PANEL — Video Tutorial
          · Mobile/Tablet : full-width top section
          · Desktop       : exactly 50% width
      ══════════════════════════════════════════════════════════ */}
      <div className="w-full lg:w-1/2 flex flex-col relative overflow-hidden">

        {/* Decorative blobs */}
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-blue-600/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-purple-600/20 blur-3xl pointer-events-none" />

        {/* Top branding & Language */}
        <div className="relative z-10 flex items-center justify-between p-6 sm:p-8">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-3 cursor-pointer hover:opacity-85 transition-opacity"
            aria-label="Go to home page"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-900/50">
              <Link2 className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <span className="text-white font-bold text-lg sm:text-xl tracking-tight">{t("brand.name")}</span>
          </button>
          <LanguageSwitcher variant="dark" />
        </div>

        {/* Content area */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 sm:px-10 xl:px-16 pt-2 pb-8">

          {/* Headline */}
          <div className="text-center mb-6 sm:mb-8">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white/80 text-xs font-semibold px-3 py-1.5 rounded-full mb-3 sm:mb-4 backdrop-blur-sm">
              <Play className="w-3 h-3 fill-current" />
              {t("login.watch_video")}
            </div>
            <h2 className="text-2xl sm:text-3xl xl:text-4xl font-bold text-white leading-tight mb-2 sm:mb-3">
              {t("login.hero_title_1")}<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                {t("login.hero_title_2")}
              </span>
            </h2>
            <p className="text-white/60 text-sm max-w-sm mx-auto">
              {t("login.hero_subtitle")}
            </p>
          </div>

          {/* Video embed */}
          <div className="w-full max-w-xl relative">
            {/* Glow ring */}
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur-md opacity-40 pointer-events-none" />
            <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl shadow-black/50 bg-black aspect-video">
              <iframe
                src={VIDEO_EMBED_URL}
                title="VoxCard Tutorial"
                className="w-full h-full"
                allow="autoplay"
                allowFullScreen
              />
            </div>
          </div>

          {/* Feature pills — hidden on small screens to save space */}
          <div className="hidden sm:flex flex-wrap justify-center gap-2 mt-6 sm:mt-8">
            {[t("login.features.one_link"), t("login.features.instant_preview"), t("login.features.custom_colors"), t("login.features.social_contact")].map((feat) => (
              <span
                key={feat}
                className="text-xs text-white/70 bg-white/10 border border-white/10 px-3 py-1.5 rounded-full backdrop-blur-sm"
              >
                {feat}
              </span>
            ))}
          </div>
        </div>

        {/* ── Social Media Bar — bottom-left of the left panel ── */}
        <div className="relative z-10 flex items-center justify-center gap-1.5 pb-6 sm:pb-8">
          {/* <span className="text-white/40 text-xs mr-2 hidden sm:inline">Follow us</span> */}
          {SOCIAL_LINKS.map((social) => (
            <a
              key={social.name}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              title={social.name}
              className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 border border-white/15 text-white/60 hover:bg-white/20 hover:text-white hover:border-white/30 hover:scale-110 transition-all duration-200 backdrop-blur-sm"
            >
              {social.icon}
            </a>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════
          BOTTOM / RIGHT PANEL — Login Form
          · Mobile/Tablet : full-width bottom section (rounded top corners)
          · Desktop       : exactly 50% width (rounded left corners)
      ══════════════════════════════════════════════════════════ */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-10 lg:p-12
                      bg-white rounded-t-3xl lg:rounded-t-none lg:rounded-l-[2.5rem]
                      shadow-2xl relative z-10 min-h-[60vh] lg:min-h-screen">

        <div className="w-full max-w-sm animate-in fade-in slide-in-from-bottom-4 lg:slide-in-from-right-4 duration-300">

          {/* Back to Landing Page */}
          <button
            type="button"
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900 transition-colors mb-5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </button>

          {/* Info Banner when user came from clicking a product */}
          {selectedProduct && (
            <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-left shadow-xs relative animate-in fade-in-0 slide-in-from-top-2 duration-200">
              <button
                type="button"
                onClick={() => {
                  clearSelectedProduct();
                  setSelectedProduct(null);
                }}
                className="absolute top-3 right-3 text-amber-700/60 hover:text-amber-900 transition-colors cursor-pointer"
                aria-label="Clear selected product"
                title="Clear selected product"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="flex items-start gap-3 pr-5">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 mt-0.5">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-amber-950 leading-snug">
                    Please log in or create an account to create your profile.
                  </p>
                  <p className="text-xs text-amber-800 mt-1 font-medium">
                    Selected product: <span className="font-bold">{selectedProduct.name}</span> ({selectedProduct.variant}) — {selectedProduct.priceFormatted}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Heading */}
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
              {isSignUpMode ? t("login.create_account") : t("login.welcome_back")}
            </h1>
            <p className="text-gray-400 text-sm mt-1.5">
              {isSignUpMode
                ? t("login.welcome_subtitle_up")
                : t("login.welcome_subtitle_in")}
            </p>
          </div>

          <div className="space-y-5">

            {/* ERROR BANNER */}
            {errorMessage && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl flex items-center gap-2 animate-in slide-in-from-top-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <p>{errorMessage}</p>
              </div>
            )}

            {/* SUCCESS BANNER */}
            {successMessage && (
              <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-xl flex items-center gap-2 animate-in slide-in-from-top-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <p>{successMessage}</p>
              </div>
            )}

            {/* Google Button — shown first for quick access */}
            <Button
              type="button"
              variant="outline"
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="w-full h-12 border-gray-200 hover:bg-gray-50 hover:border-gray-300 text-gray-700 rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-3 active:scale-[0.98]"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-gray-500" />
                  <span className="text-gray-500">{t("login.connecting")}</span>
                </>
              ) : (
                <>
                  <GoogleIcon />
                  {t("login.continue_google")}
                </>
              )}
            </Button>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-gray-100" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="px-3 bg-white text-gray-400 font-medium tracking-wider">
                  {t("login.or_email")}
                </span>
              </div>
            </div>

            {/* Email / Password Form */}
            <form onSubmit={handleEmailAuth} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-gray-700 font-medium text-sm">{t("login.email_label")}</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 px-4 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-gray-50/50"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-gray-700 font-medium text-sm">{t("login.password_label")}</Label>
                  {!isSignUpMode && (
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      disabled={isLoading}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors disabled:opacity-50"
                    >
                      {t("login.forgot_password")}
                    </button>
                  )}
                </div>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 px-4 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-gray-50/50"
                  required
                  minLength={6}
                />
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl font-medium shadow-lg shadow-blue-200 transition-all duration-200 active:scale-[0.98]"
              >
                {isLoading
                  ? <Loader2 className="w-5 h-5 animate-spin" />
                  : (isSignUpMode ? t("login.create_account") : t("login.sign_in_btn"))}
              </Button>
            </form>

            {/* Toggle Sign In / Sign Up */}
            <p className="text-center text-sm text-gray-500">
              {isSignUpMode ? t("login.already_have_account") : t("login.dont_have_account")}
              <button
                type="button"
                onClick={() => {
                  setIsSignUpMode(!isSignUpMode);
                  setErrorMessage(null);
                  setSuccessMessage(null);
                }}
                className="font-semibold text-blue-600 hover:text-blue-700 transition-colors"
              >
                {isSignUpMode ? t("login.sign_in_link") : t("login.sign_up_free")}
              </button>
            </p>

          </div>

          {/* ── Footer: bottom-center of the whole page ── */}
          <p className="mt-10 text-xs text-gray-300 text-center">
            {t("brand.copyright")}
          </p>

        </div>
      </div>

    </div>
  );
}
