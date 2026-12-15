import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Textarea } from "@/app/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/app/components/ui/card";
import { Switch } from "@/app/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/app/components/ui/avatar";
import {
  Link2, Upload, Instagram, Facebook, Twitter, Linkedin, Globe, Trash2, Plus, ArrowLeft,
  LogOut, Edit, Check, X, Eye, Share2, Phone, MessageCircle, Loader2, Mail, Palette,
  ExternalLink,
  Monitor,
  Smartphone,
  Youtube,
  Sparkles,
  Crown,
  QrCode,
  MessageSquare,
  ArrowUpRight
} from "lucide-react";
import { COLOR_TEMPLATES, TemplateColors } from "@/lib/colorTemplates";
import { PREMIUM_THEMES, PremiumTheme } from "@/lib/premiumThemes";
import { getPublicBaseUrl, getPublicProfileUrl } from "@/lib/publicUrl";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/app/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/app/components/ui/popover";
import { Toaster, toast } from "sonner";
import { QRCodeCanvas } from "qrcode.react";
import { useTranslation } from "react-i18next";

// Official X (Twitter) logo - NOT the lucide X icon
const XLogo = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.045 4.126H5.078z" />
  </svg>
);

const SnapchatLogo = ({ className = "w-6 h-6" }: { className?: string }) => (
  <img src="/Snapchat-Ghost-logo-347777501.png" alt="Snapchat" className={className} />
);

// --- CONFIGURATION ---
const DOMAIN = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
const API_BASE = `${DOMAIN.replace(/\/$/, "")}/api`;

// --- TYPES ---
interface LinkItem { id: string; platform: string; title: string; url: string; category: string; is_active: boolean; }
interface PublicProfile { business_name: string; username: string; bio: string; photo_url: string; links: LinkItem[]; theme: string; }
type SocialPlatform = { name: string; icon: React.ReactNode; defaultTitle: string; defaultUrl: string; };

// --- CUSTOM COLOR THEME TYPE ---
interface CustomTheme {
  bgColor: string;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  cardBorder: string;
  iconBg: string;
  iconColor: string;
  headerBg: string;
  headerText: string;
  // Extended Premium Theme Tokens
  themeStyle?: string;
  headerBgGradient?: string;
  bodyBgGradient?: string;
  cardGlow?: string;
  cardBackdropBlur?: boolean;
  avatarRingColor?: string;
  avatarRingShadow?: string;
  isPremium?: boolean;
}

const DEFAULT_THEME: CustomTheme = {
  bgColor: "#f8fafc",       // slate-50
  textPrimary: "#0f172a",   // slate-900
  textSecondary: "#64748b", // slate-500
  cardBg: "#ffffff",        // white
  cardBorder: "#e2e8f0",    // slate-200
  iconBg: "#eff6ff",        // blue-50
  iconColor: "#3b82f6",     // blue-500
  headerBg: "#1e293b",      // slate-800
  headerText: "#ffffff",    // white
};

const TEMPLATE_COLOR_KEYS: (keyof TemplateColors)[] = [
  "bgColor",
  "textPrimary",
  "textSecondary",
  "cardBg",
  "cardBorder",
  "iconBg",
  "iconColor",
  "headerBg",
  "headerText",
];

function resolveThemeConfig(rawTheme: unknown): {
  theme: CustomTheme;
  templateId: string | null;
  premiumId: string | null;
} {
  if (!rawTheme) {
    return { theme: DEFAULT_THEME, templateId: null, premiumId: null };
  }

  if (typeof rawTheme === "string") {
    const trimmed = rawTheme.trim();
    if (!trimmed) {
      return { theme: DEFAULT_THEME, templateId: null, premiumId: null };
    }

    const lower = trimmed.toLowerCase();
    const matchedPremium = PREMIUM_THEMES.find((p) => p.id.toLowerCase() === lower);
    if (matchedPremium) {
      return {
        theme: { ...DEFAULT_THEME, ...matchedPremium.colors },
        templateId: null,
        premiumId: matchedPremium.id,
      };
    }

    const matchedTemplate = COLOR_TEMPLATES.find((t) => t.id.toLowerCase() === lower);
    if (matchedTemplate) {
      return {
        theme: { ...DEFAULT_THEME, ...matchedTemplate.colors },
        templateId: matchedTemplate.id,
        premiumId: null,
      };
    }

    try {
      const parsed = JSON.parse(trimmed);
      return resolveThemeConfig(parsed);
    } catch {
      return { theme: DEFAULT_THEME, templateId: null, premiumId: null };
    }
  }

  if (typeof rawTheme === "object" && rawTheme !== null) {
    const parsed = rawTheme as Partial<CustomTheme>;
    if (!parsed.bgColor && !parsed.themeStyle && !parsed.isPremium) {
      return { theme: DEFAULT_THEME, templateId: null, premiumId: null };
    }

    if (parsed.themeStyle) {
      const matchedPremium = PREMIUM_THEMES.find((p) => p.id === parsed.themeStyle);
      const merged: CustomTheme = {
        ...DEFAULT_THEME,
        ...(matchedPremium?.colors ?? {}),
        ...parsed,
      };
      return {
        theme: merged,
        templateId: null,
        premiumId: matchedPremium?.id ?? parsed.themeStyle,
      };
    }

    const merged: CustomTheme = { ...DEFAULT_THEME, ...parsed };
    const matchedTemplate = COLOR_TEMPLATES.find((t) =>
      TEMPLATE_COLOR_KEYS.every((key) => t.colors[key] === merged[key])
    );
    return {
      theme: merged,
      templateId: matchedTemplate?.id ?? null,
      premiumId: null,
    };
  }

  return { theme: DEFAULT_THEME, templateId: null, premiumId: null };
}

const COLOR_INPUT_FIELDS: { label: string; key: keyof TemplateColors }[] = [
  { label: "Header Background", key: "headerBg" },
  { label: "Header Text", key: "headerText" },
  { label: "Page Background", key: "bgColor" },
  { label: "Headline Color", key: "textPrimary" },
  { label: "Description Color", key: "textSecondary" },
  { label: "Card Background", key: "cardBg" },
  { label: "Card Border", key: "cardBorder" },
  { label: "Icon Backdrop", key: "iconBg" },
  { label: "Icon Tint", key: "iconColor" },
];

// --- HELPERS ---
const socialPlatforms: SocialPlatform[] = [
  { name: "Facebook", icon: <Facebook className="w-6 h-6" />, defaultTitle: "Follow on Facebook", defaultUrl: "" },
  { name: "Instagram", icon: <Instagram className="w-6 h-6" />, defaultTitle: "Follow on Instagram", defaultUrl: "" },
  { name: "LinkedIn", icon: <Linkedin className="w-6 h-6" />, defaultTitle: "Connect on LinkedIn", defaultUrl: "" },
  { name: "X", icon: <XLogo className="w-6 h-6" />, defaultTitle: "Follow on X", defaultUrl: "" },
  { name: "YouTube", icon: <Youtube className="w-6 h-6" />, defaultTitle: "Subscribe on YouTube", defaultUrl: "" },
  { name: "TikTok", icon: <Share2 className="w-6 h-6" />, defaultTitle: "Follow on TikTok", defaultUrl: "" },
  { name: "Snapchat", icon: <SnapchatLogo className="w-6 h-6" />, defaultTitle: "Follow on Snapchat", defaultUrl: "" },
];

const getIconByPlatform = (platform: string, iconType?: string) => {
  const p = platform ? platform.toLowerCase() : "web";
  switch (p) {
    case "instagram": return <Instagram className="w-5 h-5" />;
    case "facebook": return <Facebook className="w-5 h-5" />;
    case "linkedin": return <Linkedin className="w-5 h-5" />;
    case "x": case "twitter": return <XLogo className="w-5 h-5" />;
    case "youtube": return <Youtube className="w-5 h-5" />;
    case "tiktok": return <Share2 className="w-5 h-5" />;
    case "snapchat": return <SnapchatLogo className="w-5 h-5" />;
    case "phone": return <Phone className="w-5 h-5" />;
    case "whatsapp": return <MessageCircle className="w-5 h-5" />;
    case "email": return <Mail className="w-5 h-5" />;
    default: return iconType === "link" ? <Link2 className="w-5 h-5" /> : <Globe className="w-5 h-5" />;
  }
};
const resolveAvatarUrl = (url: string, key: number) => { if (!url) return ""; let finalUrl = url.startsWith("http") || url.startsWith("blob:") ? url : `https://${url}`; return `${finalUrl}${finalUrl.includes('?') ? '&' : '?'}t=${key}`; };
const getInitials = (name: string) => name ? name.substring(0, 2).toUpperCase() : "MB";
const formatUrlForDisplay = (url: string) => { if (!url) return ""; return url.replace(/^https?:\/\/(www\.)?/, "").replace(/^mailto:/, "").replace(/^tel:/, "").replace(/\/$/, ""); };
const getHref = (link: LinkItem) => { if (link.category === 'contact') { if (link.platform === 'phone') return `tel:${link.url}`; if (link.platform === 'email') return `mailto:${link.url}`; if (link.platform === 'whatsapp') return `https://wa.me/${link.url.replace(/[^0-9]/g, '')}`; } if (!link.url.startsWith('http') && !link.url.startsWith('mailto:') && !link.url.startsWith('tel:')) { return `https://${link.url}`; } return link.url; };
const getPlatformBrandColor = (platform: string): string | null => {
  switch ((platform || "").toLowerCase()) {
    case "facebook": return "#1877F2";
    case "instagram": return "#E1306C";
    case "linkedin": return "#0A66C2";
    case "x": case "twitter": return "#000000";
    case "youtube": return "#FF0000";
    case "tiktok": return "#010101";
    case "snapchat": return "#FFFC00";
    default: return null;
  }
};

// --- MAIN COMPONENT ---
export function PublicPage({ mode }: { mode?: "preview" | "public" } = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { username } = useParams();
  const { t } = useTranslation();
  const isPublicMode = mode ? mode === "public" : location.pathname.startsWith("/u/");

  const [viewMode, setViewMode] = useState<"desktop" | "mobile">("desktop");
  const [isViewportMobile, setIsViewportMobile] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );
  const [data, setData] = useState<PublicProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isThemeUpdating, setIsThemeUpdating] = useState(false);
  const [imgKey, setImgKey] = useState(Date.now());

  // State untuk Warna Custom & Premium
  const [customTheme, setCustomTheme] = useState<CustomTheme>(DEFAULT_THEME);
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(null);
  const [activePremiumId, setActivePremiumId] = useState<string | null>(null);
  const [mobileColorOpen, setMobileColorOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsViewportMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!isPublicMode || !data?.business_name) return;
    const previousTitle = document.title;
    document.title = `${data.business_name} | VoxCard`;
    return () => {
      document.title = previousTitle;
    };
  }, [isPublicMode, data?.business_name]);

  const fetchWithAuth = async (endpoint: string, options: RequestInit = {}) => {
    const token = localStorage.getItem("authToken");
    if (!token) return;
    await fetch(`${API_BASE}${endpoint}`, { ...options, headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json", ...options.headers } });
  };

  // --- PARSE & LOAD DATA ---
  useEffect(() => {
    const fetchPublicData = async () => {
      if (!username) return;
      try {
        const res = await fetch(`${API_BASE}/public/${username}`);
        if (!res.ok) throw new Error("User not found");
        const json = await res.json();
        setData(json.data);

        const resolved = resolveThemeConfig(json.data.theme);
        setCustomTheme(resolved.theme);
        setActiveTemplateId(resolved.templateId);
        setActivePremiumId(resolved.premiumId);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchPublicData();
  }, [username]);

  // --- SAVE CUSTOM THEME ---
  const handleSaveTheme = async () => {
    if (!data || isThemeUpdating) return;
    setIsThemeUpdating(true);

    // Ubah object warna jadi string untuk disimpan di DB
    const themeString = JSON.stringify(customTheme);
    setData({ ...data, theme: themeString });

    try {
      await fetchWithAuth("/profile", {
        method: "PUT",
        body: JSON.stringify({ theme: themeString }),
      });
      toast.success("Colors updated!");
    } catch (e) {
      toast.error("Failed to save colors.");
    } finally {
      setTimeout(() => setIsThemeUpdating(false), 1000);
    }
  };

  // --- ACTIONS: SHARE & VCARD DOWNLOAD ---
  const handleShareProfile = async () => {
    if (!data) return;
    const url = getPublicProfileUrl(data.username);
    if (navigator.share) {
      try {
        await navigator.share({
          title: data.business_name || "Digital Card",
          text: `Connect with ${data.business_name}`,
          url: url,
        });
        return;
      } catch (err) {
        // user cancelled or share failed, fallback to copy
      }
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      toast.success("Profile link copied to clipboard!");
    } else {
      toast.info(`URL: ${url}`);
    }
  };

  const downloadVCardFromReact = (p: PublicProfile) => {
    const safeLinks = p.links || [];
    const phone = safeLinks.find(l => l.platform.toLowerCase() === 'phone')?.url || '';
    const email = safeLinks.find(l => l.platform.toLowerCase() === 'email')?.url || '';
    const wa = safeLinks.find(l => l.platform.toLowerCase() === 'whatsapp')?.url || '';
    
    let vcard = "BEGIN:VCARD\r\nVERSION:3.0\r\n";
    vcard += `FN:${p.business_name}\r\n`;
    vcard += `N:${p.business_name};;;;\r\n`;
    vcard += `ORG:${p.business_name}\r\n`;
    if (phone) vcard += `TEL;TYPE=CELL:${phone}\r\n`;
    if (email) vcard += `EMAIL;TYPE=INTERNET:${email}\r\n`;
    if (wa) {
      const waClean = wa.replace(/[^0-9+]/g, '');
      if (waClean && waClean !== phone.replace(/[^0-9+]/g, '')) {
        vcard += `TEL;TYPE=WORK,VOICE:${waClean}\r\n`;
      }
    }
    if (p.bio) vcard += `NOTE:${p.bio.replace(/\r?\n/g, '\\n')}\r\n`;
    vcard += `URL:${getPublicProfileUrl(p.username)}\r\n`;
    vcard += "END:VCARD\r\n";

    const blob = new Blob([vcard], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const filename = (p.business_name || 'contact').toLowerCase().replace(/[^a-z0-9]/g, '_');
    a.download = `${filename}.vcf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Contact card downloaded!");
  };

  // --- SUB-COMPONENT: PROFILE VIEW ---
  const ProfileView = ({
    profileData,
    themeConfig,
    isMobileMode = false,
  }: {
    profileData: PublicProfile;
    themeConfig: CustomTheme;
    isMobileMode?: boolean;
  }) => {
    const allActiveLinks = (profileData.links || []).filter(l => l.is_active);
    const isPremium = Boolean(themeConfig.isPremium || themeConfig.themeStyle);
    const isWarmEditorial = themeConfig.themeStyle === "warm-editorial";

    // ──────────────────────────────────────────────────
    // 1. PREMIUM THEME #2: WARM EDITORIAL (Ivory Linen & Bronze Luxury)
    // ──────────────────────────────────────────────────
    if (isWarmEditorial) {
      const phoneLink = allActiveLinks.find(l => l.platform.toLowerCase() === 'phone');
      const emailLink = allActiveLinks.find(l => l.platform.toLowerCase() === 'email');
      const waLink = allActiveLinks.find(l => l.platform.toLowerCase() === 'whatsapp');

      const phoneHref = phoneLink ? (phoneLink.url.startsWith('tel:') ? phoneLink.url : `tel:${phoneLink.url}`) : null;
      const emailHref = emailLink ? (emailLink.url.startsWith('mailto:') ? emailLink.url : `mailto:${emailLink.url}`) : null;
      const smsHref = phoneLink ? `sms:${phoneLink.url.replace(/[^0-9+]/g, '')}` : (waLink ? `https://wa.me/${waLink.url.replace(/[^0-9]/g, '')}` : null);
      const waHref = waLink ? (waLink.url.startsWith('http') ? waLink.url : `https://wa.me/${waLink.url.replace(/[^0-9]/g, '')}`) : null;

      // Primary consultation action
      const consultationHref = waLink
        ? (waLink.url.startsWith('http') ? waLink.url : `https://wa.me/${waLink.url.replace(/[^0-9]/g, '')}`)
        : (phoneLink ? (phoneLink.url.startsWith('tel:') ? phoneLink.url : `tel:${phoneLink.url}`) : null);
      const consultationTitle = waLink
        ? (waLink.title || "Free Whatsapp Consultation")
        : (phoneLink ? (phoneLink.title || "Direct Phone Consultation") : "Free Whatsapp Consultation");
      const consultationNumber = waLink
        ? (waLink.url.replace(/^(https?:\/\/)?(wa\.me\/)?/, '+'))
        : (phoneLink ? phoneLink.url : "+100231234");

      // Extract Role / Subtitle and About Me body
      let subtitleText = "";
      let aboutMeText = profileData.bio || "";
      if (profileData.bio) {
        const lines = profileData.bio.split('\n').map(l => l.trim()).filter(Boolean);
        if (lines.length > 1) {
          subtitleText = lines[0];
          aboutMeText = lines.slice(1).join('\n');
        } else if (profileData.bio.length <= 40) {
          subtitleText = profileData.bio;
        }
      }
      if (!aboutMeText && !subtitleText) {
        aboutMeText = "Welcome to my digital business card. Feel free to connect with me through any of the channels below.";
      }

      // Company Badge info
      const webLink = allActiveLinks.find(l => ['web', 'website', 'portfolio', 'company'].includes(l.platform.toLowerCase()));
      const companyBadgeName = webLink ? webLink.title : (profileData.username ? `@${profileData.username}` : "");
      const companyBadgeLetter = companyBadgeName ? (companyBadgeName.replace(/[^a-zA-Z0-9]/g, '').charAt(0).toUpperCase() || 'C') : '';

      // Links for INDEX: custom and social links (fall back to all active if none)
      let indexLinks = allActiveLinks.filter(l => !['phone', 'email', 'whatsapp'].includes(l.platform.toLowerCase()));
      if (indexLinks.length === 0) {
        indexLinks = allActiveLinks;
      }

      const avatarSrc = resolveAvatarUrl(profileData.photo_url, imgKey);
      const publicProfileUrl = getPublicProfileUrl(profileData.username || username);

      // A. PURE MOBILE VIEW (Inside phone mockup or mobile screen)
      if (isMobileMode) {
        return (
          <div className="min-h-full flex-1 w-full flex flex-col bg-[#f7f4ee] text-[#1c1917] relative p-4 selection:bg-[#ebdcc9] selection:text-[#1c1917]">
            {/* ── 1. WARM IVORY/TAN TOP HEADER CARD ── */}
            <div className="w-full rounded-[32px] bg-[#ebdcc9] p-5 shadow-sm relative flex flex-col items-center">
              {/* Top Row: Pill Badge and Share / QR Buttons */}
              <div className="w-full flex items-center justify-between">
                <span className="px-4 py-1.5 rounded-full bg-white text-[#786b59] font-black text-xs tracking-widest uppercase shadow-sm">
                  VOXCARD
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQrModalOpen(true)}
                    title="Scan QR Code"
                    className="w-10 h-10 rounded-full bg-white text-[#786b59] flex items-center justify-center shadow-sm cursor-pointer hover:scale-105 active:scale-95 transition-all"
                  >
                    <QrCode className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleShareProfile}
                    title="Share Profile"
                    className="w-10 h-10 rounded-full bg-white text-[#786b59] flex items-center justify-center shadow-sm cursor-pointer hover:scale-105 active:scale-95 transition-all"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Circular Avatar / Logo with Gold Metallic Ring */}
              <div className="my-5">
                <div className="w-28 h-28 rounded-full border-2 border-[#c5a87a] p-1 bg-white shadow-md flex items-center justify-center overflow-hidden">
                  {avatarSrc ? (
                    <img
                      src={avatarSrc}
                      alt={profileData.business_name}
                      className="w-full h-full object-cover rounded-full"
                    />
                  ) : (
                    <span className="text-xs font-bold text-[#786b59] tracking-widest uppercase">
                      {getInitials(profileData.business_name) || "LOGO"}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* ── 2. NAME, ROLE, COMPANY BADGE & FULL BIO ── */}
            <div className="w-full px-2 mt-5">
              <h1 className="text-2xl sm:text-3xl font-black text-[#1c1917] tracking-tight">
                {profileData.business_name}
              </h1>

              {subtitleText && (
                <p className="text-sm font-semibold text-[#8c6e4e] tracking-wide mt-1">
                  {subtitleText}
                </p>
              )}

              {companyBadgeName && (
                <div className="flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full bg-white/80 border border-[#e7ded2] w-fit shadow-xs">
                  <div className="w-4 h-4 rounded-full bg-[#cbb38b] text-[#1c1917] font-black text-[10px] flex items-center justify-center shrink-0">
                    {companyBadgeLetter}
                  </div>
                  <span className="text-xs font-bold text-[#1c1917] tracking-wide">
                    {companyBadgeName}
                  </span>
                </div>
              )}

              <p className="text-sm text-[#6b635b] font-medium leading-relaxed mt-2.5 whitespace-pre-line">
                {aboutMeText}
              </p>
            </div>

            {/* ── 3. CIRCULAR ACTION BAR (Phone, Email, SMS, WhatsApp) ── */}
            <div className="w-full flex items-center justify-center gap-3.5 my-4">
              <a
                href={phoneHref || undefined}
                onClick={!phoneHref ? () => toast.info("Phone number not provided") : undefined}
                title="Call Phone"
                className="w-12 h-12 rounded-full bg-white text-[#1c1917] border border-[#ebdcc9] flex items-center justify-center shadow-sm hover:scale-105 active:scale-95 transition-all cursor-pointer shrink-0"
              >
                <Smartphone className="w-5 h-5 stroke-[2]" />
              </a>
              <a
                href={emailHref || undefined}
                onClick={!emailHref ? () => toast.info("Email not provided") : undefined}
                title="Send Email"
                className="w-12 h-12 rounded-full bg-white text-[#1c1917] border border-[#ebdcc9] flex items-center justify-center shadow-sm hover:scale-105 active:scale-95 transition-all cursor-pointer shrink-0"
              >
                <Mail className="w-5 h-5 stroke-[2]" />
              </a>
              <a
                href={smsHref || undefined}
                onClick={!smsHref ? () => toast.info("SMS / Message not provided") : undefined}
                title="Send SMS"
                className="w-12 h-12 rounded-full bg-white text-[#1c1917] border border-[#ebdcc9] flex items-center justify-center shadow-sm hover:scale-105 active:scale-95 transition-all cursor-pointer shrink-0"
              >
                <MessageSquare className="w-5 h-5 stroke-[2]" />
              </a>
              <a
                href={waHref || undefined}
                target="_blank"
                rel="noreferrer"
                onClick={!waHref ? () => toast.info("WhatsApp not provided") : undefined}
                title="Chat WhatsApp"
                className="w-12 h-12 rounded-full bg-white text-[#1c1917] border border-[#ebdcc9] flex items-center justify-center shadow-sm hover:scale-105 active:scale-95 transition-all cursor-pointer shrink-0"
              >
                <MessageCircle className="w-5 h-5 stroke-[2]" />
              </a>
            </div>

            {/* ── 4. ADD TO CONTACT BUTTON ── */}
            <div className="w-full my-2">
              <button
                type="button"
                onClick={() => downloadVCardFromReact(profileData)}
                title="Save Contact to Phone"
                className="w-full h-12 rounded-full bg-[#1c1917] text-white flex items-center justify-between px-6 font-bold text-sm shadow-md hover:bg-[#252220] active:scale-95 transition-all cursor-pointer"
              >
                <span className="tracking-tight">Add to Contact</span>
                <div className="w-7 h-7 rounded-full bg-[#cbb38b] text-[#1c1917] flex items-center justify-center">
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                </div>
              </button>
            </div>

            {/* ── 5. INDEX SECTION (Numbered Links with ↗) ── */}
            <div className="w-full px-2 mt-6">
              <div className="text-xs font-bold text-[#8c6e4e] tracking-widest uppercase pb-1.5 border-b border-[#2d251e]">
                INDEX
              </div>
              <div className="divide-y divide-[#e7ded2]">
                {indexLinks.map((l, idx) => (
                  <a
                    key={l.id}
                    href={getHref(l)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center py-3.5 group transition-colors hover:opacity-80"
                  >
                    <span className="w-8 font-bold text-sm text-[#9c784e] shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="flex flex-col flex-1 min-w-0 pr-3">
                      <span className="font-bold text-sm text-[#1c1917] group-hover:text-[#8c6e4e] transition-colors truncate">
                        {l.title}
                      </span>
                      <span className="text-xs text-[#78716c] font-normal truncate mt-0.5">
                        {formatUrlForDisplay(l.url)}
                      </span>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-zinc-700 group-hover:text-[#1c1917] transition-colors shrink-0" />
                  </a>
                ))}
              </div>
            </div>

            {/* ── 6. BOTTOM CONSULTATION CAPSULE DOCK ── */}
            <div className="mt-8 mb-4 px-1">
              <a
                href={consultationHref || undefined}
                target={consultationHref?.startsWith('http') ? '_blank' : undefined}
                rel="noreferrer"
                onClick={!consultationHref ? () => toast.info("Contact info not provided") : undefined}
                className="w-full bg-[#1c1917] text-white rounded-full p-2.5 pl-6 pr-2.5 flex items-center justify-between shadow-2xl hover:bg-[#252220] transition-all group cursor-pointer"
              >
                <div className="flex flex-col text-left min-w-0 pr-3">
                  <span className="font-bold text-sm text-white truncate">
                    {consultationTitle}
                  </span>
                  <span className="text-xs text-zinc-400 mt-0.5 truncate font-medium">
                    {consultationNumber}
                  </span>
                </div>
                <div className="w-11 h-11 rounded-full bg-[#cbb38b] text-[#1c1917] flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 group-hover:bg-[#d5bf98] transition-all">
                  <MessageCircle className="w-5 h-5 fill-current" />
                </div>
              </a>
            </div>

            {/* ── 7. FOOTER ── */}
            <div className="text-center py-2 text-xs text-[#8c827a] font-normal">
              Dibuat dengan VoxCard
            </div>
          </div>
        );
      }

      // B. DESKTOP SHOWCASE VIEW (Wide Executive Card with Wave Backdrop)
      return (
        <div className="min-h-full flex-1 w-full flex flex-col items-center justify-center bg-[#f7f4ee] text-[#1c1917] relative py-12 px-4 selection:bg-[#ebdcc9] selection:text-[#1c1917] overflow-hidden">
          {/* Abstract warm organic wave background */}
          <div className="absolute inset-0 pointer-events-none opacity-40 overflow-hidden">
            <svg className="absolute w-[120%] h-[120%] -left-[10%] -top-[10%]" viewBox="0 0 1000 1000" preserveAspectRatio="none">
              <path d="M0,350 C300,500 500,220 800,380 L1000,420 L1000,1000 L0,1000 Z" fill="#eddcc7" opacity="0.35" />
              <path d="M0,550 C400,380 700,620 1000,480 L1000,1000 L0,1000 Z" fill="#f2e6d6" opacity="0.45" />
            </svg>
          </div>

          {/* Main Executive Card */}
          <div className="w-full max-w-4xl lg:max-w-5xl rounded-[2.5rem] bg-[#fcfbf9]/95 border border-[#ebdcc9] shadow-[0_20px_60px_-15px_rgba(100,70,30,0.08)] backdrop-blur-md p-8 sm:p-10 lg:p-12 relative z-10">
            {/* Top Row: Pill Badge and Share / QR Buttons */}
            <div className="w-full flex items-center justify-between mb-8">
              <span className="px-5 py-2 rounded-full bg-white text-[#786b59] font-black text-xs tracking-widest uppercase shadow-sm border border-[#ede5d8]">
                VOXCARD
              </span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setQrModalOpen(true)}
                  title="Scan QR Code"
                  className="w-11 h-11 rounded-full bg-white text-[#786b59] flex items-center justify-center shadow-sm cursor-pointer hover:scale-105 active:scale-95 transition-all border border-[#ede5d8]"
                >
                  <QrCode className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleShareProfile}
                  title="Share Profile"
                  className="w-11 h-11 rounded-full bg-white text-[#786b59] flex items-center justify-center shadow-sm cursor-pointer hover:scale-105 active:scale-95 transition-all border border-[#ede5d8]"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 2-Column Layout */}
            <div className="flex flex-col md:flex-row items-start gap-8 lg:gap-12">
              {/* Left Column: Avatar, Name, Bio, Quick Contacts, Add to Contact */}
              <div className="w-full md:w-[330px] lg:w-[370px] flex flex-col items-start shrink-0">
                <div className="w-32 h-32 lg:w-36 lg:h-36 rounded-full border-2 border-[#c5a87a] p-1.5 bg-white shadow-lg flex items-center justify-center overflow-hidden mb-5">
                  {avatarSrc ? (
                    <img
                      src={avatarSrc}
                      alt={profileData.business_name}
                      className="w-full h-full object-cover rounded-full"
                    />
                  ) : (
                    <span className="text-sm font-bold text-[#786b59] tracking-widest uppercase">
                      {getInitials(profileData.business_name) || "LOGO"}
                    </span>
                  )}
                </div>

                <h1 className="text-3xl lg:text-4xl font-black text-[#1c1917] tracking-tight">
                  {profileData.business_name}
                </h1>

                {subtitleText && (
                  <p className="text-sm font-semibold text-[#8c6e4e] tracking-wide mt-1.5">
                    {subtitleText}
                  </p>
                )}

                {companyBadgeName && (
                  <div className="flex items-center gap-1.5 mt-2.5 px-3 py-1 rounded-full bg-white border border-[#e7ded2] shadow-xs">
                    <div className="w-4 h-4 rounded-full bg-[#cbb38b] text-[#1c1917] font-black text-[10px] flex items-center justify-center shrink-0">
                      {companyBadgeLetter}
                    </div>
                    <span className="text-xs font-bold text-[#1c1917] tracking-wide">
                      {companyBadgeName}
                    </span>
                  </div>
                )}

                <p className="text-sm sm:text-base text-[#6b635b] font-medium leading-relaxed mt-3 whitespace-pre-line">
                  {aboutMeText}
                </p>

                {/* Circular Action Buttons */}
                <div className="w-full flex items-center justify-start gap-3 my-5">
                  <a
                    href={phoneHref || undefined}
                    onClick={!phoneHref ? () => toast.info("Phone number not provided") : undefined}
                    title="Call Phone"
                    className="w-12 h-12 rounded-full bg-white text-[#1c1917] border border-[#ebdcc9] flex items-center justify-center shadow-sm hover:scale-110 active:scale-95 transition-all cursor-pointer shrink-0"
                  >
                    <Smartphone className="w-5 h-5 stroke-[2]" />
                  </a>
                  <a
                    href={emailHref || undefined}
                    onClick={!emailHref ? () => toast.info("Email not provided") : undefined}
                    title="Send Email"
                    className="w-12 h-12 rounded-full bg-white text-[#1c1917] border border-[#ebdcc9] flex items-center justify-center shadow-sm hover:scale-110 active:scale-95 transition-all cursor-pointer shrink-0"
                  >
                    <Mail className="w-5 h-5 stroke-[2]" />
                  </a>
                  <a
                    href={smsHref || undefined}
                    onClick={!smsHref ? () => toast.info("SMS / Message not provided") : undefined}
                    title="Send SMS"
                    className="w-12 h-12 rounded-full bg-white text-[#1c1917] border border-[#ebdcc9] flex items-center justify-center shadow-sm hover:scale-110 active:scale-95 transition-all cursor-pointer shrink-0"
                  >
                    <MessageSquare className="w-5 h-5 stroke-[2]" />
                  </a>
                  <a
                    href={waHref || undefined}
                    target="_blank"
                    rel="noreferrer"
                    onClick={!waHref ? () => toast.info("WhatsApp not provided") : undefined}
                    title="Chat WhatsApp"
                    className="w-12 h-12 rounded-full bg-white text-[#1c1917] border border-[#ebdcc9] flex items-center justify-center shadow-sm hover:scale-110 active:scale-95 transition-all cursor-pointer shrink-0"
                  >
                    <MessageCircle className="w-5 h-5 stroke-[2]" />
                  </a>
                </div>

                {/* Add to Contact Button */}
                <div className="w-full">
                  <button
                    type="button"
                    onClick={() => downloadVCardFromReact(profileData)}
                    title="Save Contact to Phone"
                    className="w-full h-12 rounded-full bg-[#1c1917] text-white flex items-center justify-between px-6 font-bold text-sm shadow-md hover:bg-[#252220] active:scale-95 transition-all cursor-pointer"
                  >
                    <span className="tracking-tight">Add to Contact</span>
                    <div className="w-7 h-7 rounded-full bg-[#cbb38b] text-[#1c1917] flex items-center justify-center">
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                    </div>
                  </button>
                </div>
              </div>

              {/* Right Column: QR Widget, INDEX Header and Link Cards */}
              <div className="flex-1 w-full flex flex-col md:border-l md:border-[#ebdcc9]/80 md:pl-8 lg:pl-10">
                {/* Smartphone Connect QR Card */}
                <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#f5efe6]/70 border border-[#ebdcc9] mb-5 shadow-xs">
                  <div className="p-2 rounded-xl bg-white shadow-xs shrink-0">
                    <QRCodeCanvas
                      value={publicProfileUrl}
                      size={85}
                      bgColor="#ffffff"
                      fgColor="#1c1917"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#ebdcc9] text-[#786b59] text-[10px] font-bold uppercase tracking-wider mb-1">
                      <QrCode className="w-3 h-3" />
                      <span>Scan to Mobile</span>
                    </div>
                    <h4 className="text-sm font-bold text-[#1c1917]">View on Smartphone</h4>
                    <p className="text-xs text-[#78716c] leading-normal">
                      Scan with your phone camera to instantly access & save this card to your mobile device.
                    </p>
                  </div>
                </div>

                <div className="text-xs font-bold text-[#8c6e4e] tracking-widest uppercase pb-2 mb-4 border-b border-[#ebdcc9]">
                  INDEX
                </div>

                <div className="space-y-3">
                  {indexLinks.map((l, idx) => (
                    <a
                      key={l.id}
                      href={getHref(l)}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full p-3.5 px-4 rounded-2xl bg-[#f5efe6]/70 border border-[#ebdcc9]/80 hover:bg-[#ede5d8] hover:border-[#cbb38b]/50 transition-all flex items-center gap-3.5 group shadow-sm"
                    >
                      <span className="w-6 font-bold text-sm text-[#9c784e] shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="w-[1px] h-5 bg-[#ebdcc9] shrink-0" />
                      <div className="w-8 h-8 rounded-lg bg-[#ebdcc9]/60 flex items-center justify-center text-[#786b59] shrink-0 group-hover:scale-105 transition-transform">
                        {getIconByPlatform(l.platform)}
                      </div>
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="font-bold text-sm text-[#1c1917] group-hover:text-[#8c6e4e] transition-colors truncate">
                          {l.title}
                        </span>
                        <span className="text-xs text-[#78716c] font-normal truncate mt-0.5">
                          {formatUrlForDisplay(l.url)}
                        </span>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-[#786b59] group-hover:text-[#1c1917] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all ml-auto shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Consultation Banner (Spans Full Width of Card) */}
            <div className="w-full mt-10">
              <a
                href={consultationHref || undefined}
                target={consultationHref?.startsWith('http') ? '_blank' : undefined}
                rel="noreferrer"
                onClick={!consultationHref ? () => toast.info("Contact info not provided") : undefined}
                className="w-full bg-[#1c1917] text-white rounded-full p-3.5 pl-6 pr-3.5 flex items-center justify-between shadow-2xl hover:bg-[#252220] transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center shrink-0 text-white">
                    <MessageCircle className="w-5 h-5 fill-current" />
                  </div>
                  <div className="w-[1px] h-7 bg-white/20 shrink-0 hidden sm:block" />
                  <div className="flex flex-col text-left min-w-0 pr-2">
                    <span className="font-bold text-sm sm:text-base text-white truncate">
                      {consultationTitle}
                    </span>
                    <span className="text-xs text-zinc-400 mt-0.5 truncate font-medium">
                      {consultationNumber}
                    </span>
                  </div>
                </div>
                <div className="w-12 h-12 rounded-full bg-[#cbb38b] text-[#1c1917] flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 group-hover:bg-[#d5bf98] transition-all">
                  <MessageCircle className="w-6 h-6 fill-current" />
                </div>
              </a>
            </div>
          </div>

          {/* Centered Footer */}
          <div className="flex items-center justify-center gap-4 mt-6 text-xs text-[#8c827a] font-normal relative z-10">
            <span className="w-12 h-[1px] bg-[#8c827a]/30" />
            <span>Dibuat dengan VoxCard</span>
            <span className="w-12 h-[1px] bg-[#8c827a]/30" />
          </div>
        </div>
      );
    }

    // ──────────────────────────────────────────────────
    // 2. PREMIUM THEME #1: ROYAL OBSIDIAN (Hero Cover Portrait & Floating Dock)
    // ──────────────────────────────────────────────────
    if (isPremium) {
      const phoneLink = allActiveLinks.find(l => l.platform.toLowerCase() === 'phone');
      const emailLink = allActiveLinks.find(l => l.platform.toLowerCase() === 'email');
      const waLink = allActiveLinks.find(l => l.platform.toLowerCase() === 'whatsapp');

      const phoneHref = phoneLink ? (phoneLink.url.startsWith('tel:') ? phoneLink.url : `tel:${phoneLink.url}`) : null;
      const emailHref = emailLink ? (emailLink.url.startsWith('mailto:') ? emailLink.url : `mailto:${emailLink.url}`) : null;
      const smsHref = phoneLink ? `sms:${phoneLink.url.replace(/[^0-9+]/g, '')}` : (waLink ? `https://wa.me/${waLink.url.replace(/[^0-9]/g, '')}` : null);
      const waHref = waLink ? (waLink.url.startsWith('http') ? waLink.url : `https://wa.me/${waLink.url.replace(/[^0-9]/g, '')}`) : null;

      // Extract Role / Subtitle and About Me body
      let subtitleText = "";
      let aboutMeText = profileData.bio || "";
      if (profileData.bio) {
        const lines = profileData.bio.split('\n').map(l => l.trim()).filter(Boolean);
        if (lines.length > 1) {
          subtitleText = lines[0];
          aboutMeText = lines.slice(1).join('\n');
        } else if (profileData.bio.length <= 40) {
          subtitleText = profileData.bio;
        }
      }

      // Company Badge info
      const webLink = allActiveLinks.find(l => ['web', 'website', 'portfolio', 'company'].includes(l.platform.toLowerCase()));
      const companyBadgeName = webLink ? webLink.title : (profileData.username ? `@${profileData.username}` : "Verified");
      const companyBadgeLetter = companyBadgeName.replace(/[^a-zA-Z0-9]/g, '').charAt(0).toUpperCase() || 'C';

      // Other links list (filter out quick contact buttons unless no other links exist)
      let customLinks = allActiveLinks.filter(l => !['phone', 'email', 'whatsapp'].includes(l.platform.toLowerCase()));
      if (customLinks.length === 0) {
        customLinks = allActiveLinks;
      }

      const avatarSrc = resolveAvatarUrl(profileData.photo_url, imgKey);
      const publicProfileUrl = getPublicProfileUrl(profileData.username || username);

      // ──────────────────────────────────────────────
      // A. PURE MOBILE VIEW (Inside phone mockup or mobile screen)
      // ──────────────────────────────────────────────
      if (isMobileMode) {
        return (
          <div className="min-h-full flex-1 w-full flex flex-col bg-[#0d0e12] text-white relative selection:bg-amber-400 selection:text-black pb-4">
            {/* ── 1. HERO COVER PORTRAIT ── */}
            <div className="relative w-full h-[430px] bg-zinc-950 overflow-hidden shrink-0">
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={profileData.business_name}
                  className="w-full h-full object-cover object-top filter contrast-[1.05]"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-zinc-900 via-zinc-950 to-[#0d0e12]">
                  <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center text-4xl font-extrabold text-black shadow-2xl">
                    {getInitials(profileData.business_name)}
                  </div>
                </div>
              )}

              {/* Subtle top vignette + Deep Dark Bottom Gradient Fade */}
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-transparent pointer-events-none" />
              <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#0d0e12] via-[#0d0e12]/80 to-transparent pointer-events-none" />

              {/* Overlaid Typography directly at the bottom of the portrait */}
              <div className="absolute inset-x-0 bottom-0 p-6 pb-2 z-10 flex flex-col">
                <h1 className="text-3xl font-black uppercase tracking-tight text-white leading-none drop-shadow-md">
                  {profileData.business_name}
                </h1>

                {subtitleText && (
                  <p className="text-sm font-semibold text-zinc-300 mt-2 tracking-wide drop-shadow">
                    {subtitleText}
                  </p>
                )}

                {/* Company Badge with Yellow Circle */}
                <div className="flex items-center gap-2 mt-2">
                  <div className="w-5 h-5 rounded-full bg-amber-400 text-black font-black text-[11px] flex items-center justify-center shrink-0 shadow-sm">
                    {companyBadgeLetter}
                  </div>
                  <span className="text-xs font-bold text-zinc-200 tracking-wide drop-shadow">
                    {companyBadgeName}
                  </span>
                </div>
              </div>
            </div>

            {/* ── 2. CIRCULAR ACTION BAR (4 WHITE ROUND BUTTONS) ── */}
            <div className="w-full max-w-sm mx-auto px-6 py-4 flex items-center justify-center gap-3.5 shrink-0">
              {/* Phone Button */}
              <a
                href={phoneHref || undefined}
                onClick={!phoneHref ? () => toast.info("Phone number not provided") : undefined}
                title="Call Phone"
                className="w-13 h-13 rounded-full bg-white text-zinc-950 flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer shrink-0"
              >
                <Smartphone className="w-6 h-6 stroke-[2.2]" />
              </a>

              {/* Email Button */}
              <a
                href={emailHref || undefined}
                onClick={!emailHref ? () => toast.info("Email not provided") : undefined}
                title="Send Email"
                className="w-13 h-13 rounded-full bg-white text-zinc-950 flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer shrink-0"
              >
                <Mail className="w-6 h-6 stroke-[2.2]" />
              </a>

              {/* Message / SMS Button */}
              <a
                href={smsHref || undefined}
                onClick={!smsHref ? () => toast.info("SMS / Message not provided") : undefined}
                title="Send SMS"
                className="w-13 h-13 rounded-full bg-white text-zinc-950 flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer shrink-0"
              >
                <MessageSquare className="w-6 h-6 stroke-[2.2]" />
              </a>

              {/* WhatsApp Button */}
              <a
                href={waHref || undefined}
                target="_blank"
                rel="noreferrer"
                onClick={!waHref ? () => toast.info("WhatsApp not provided") : undefined}
                title="Chat WhatsApp"
                className="w-13 h-13 rounded-full bg-white text-zinc-950 flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer shrink-0"
              >
                <MessageCircle className="w-6 h-6 stroke-[2.2]" />
              </a>
            </div>

            {/* ── 3. ABOUT ME CARD ── */}
            <div className="w-full max-w-sm mx-auto px-4 mb-4 shrink-0">
              <div className="w-full rounded-[24px] bg-[#16181f] border border-white/5 p-5 text-center shadow-xl">
                <h3 className="text-white text-base font-bold mb-2 tracking-tight">
                  About Me
                </h3>
                <p className="text-zinc-400 text-xs leading-relaxed whitespace-pre-line">
                  {aboutMeText || "Welcome to my digital business card. Feel free to connect with me through any of the channels below."}
                </p>
              </div>
            </div>

            {/* ── 4. CUSTOM / SOCIAL LINKS ── */}
            {customLinks.length > 0 && (
              <div className="w-full max-w-sm mx-auto px-4 space-y-3 mb-6">
                {customLinks.map((l) => (
                  <a
                    key={l.id}
                    href={getHref(l)}
                    target="_blank"
                    rel="noreferrer"
                    className="block w-full group transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
                  >
                    <div className="w-full p-3.5 rounded-2xl bg-[#16181f] border border-white/5 hover:border-zinc-700/60 hover:bg-[#1a1d26] transition-all flex items-center shadow-md">
                      <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 mr-3.5 text-amber-400 group-hover:scale-105 transition-transform">
                        {getIconByPlatform(l.platform)}
                      </div>
                      <div className="flex flex-col flex-1 min-w-0 text-left">
                        <span className="font-bold truncate text-sm text-white group-hover:text-amber-200 transition-colors">
                          {l.title}
                        </span>
                        <span className="text-xs truncate text-zinc-400 mt-0.5 font-medium">
                          {formatUrlForDisplay(l.url)}
                        </span>
                      </div>
                      <div className="ml-2 text-zinc-500 group-hover:text-white transition-colors">
                        <ExternalLink className="w-4 h-4" />
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            )}

            {/* ── 5. FLOATING BOTTOM DOCK ── */}
            <div className="sticky bottom-4 z-30 w-full max-w-sm mx-auto px-4 mt-auto">
              <div className="flex items-center gap-2.5">
                {/* QR Button */}
                <button
                  type="button"
                  onClick={() => setQrModalOpen(true)}
                  title="Scan QR Code"
                  className="w-12 h-12 rounded-2xl bg-white text-zinc-950 flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-all cursor-pointer shrink-0"
                >
                  <QrCode className="w-5 h-5 stroke-[2.2]" />
                </button>

                {/* Share Button */}
                <button
                  type="button"
                  onClick={handleShareProfile}
                  title="Share Profile"
                  className="w-12 h-12 rounded-2xl bg-white text-zinc-950 flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-all cursor-pointer shrink-0"
                >
                  <Share2 className="w-5 h-5 stroke-[2.2]" />
                </button>

                {/* Add to Contact Pill */}
                <button
                  type="button"
                  onClick={() => downloadVCardFromReact(profileData)}
                  title="Save Contact to Phone"
                  className="flex-1 h-12 rounded-full bg-white text-zinc-950 flex items-center justify-between px-5 font-bold text-sm shadow-2xl hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
                >
                  <span className="tracking-tight">Add to Contact</span>
                  <div className="w-7 h-7 rounded-full border border-zinc-900/25 flex items-center justify-center">
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                  </div>
                </button>
              </div>
            </div>

            {/* Minimal VIP Footer */}
            <div className="text-center py-4 text-[11px] text-zinc-600">
              Powered by Voxlumedia
            </div>
          </div>
        );
      }

      // ──────────────────────────────────────────────
      // B. DESKTOP SHOWCASE VIEW (Wide 2-Column Presentation)
      // ──────────────────────────────────────────────
      return (
        <div className="min-h-full flex-1 w-full flex flex-col items-center justify-center bg-[#0d0e12] text-white relative selection:bg-amber-400 selection:text-black py-8 px-4">
          
          {/* Subtle Ambient Glow on Desktop */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-[radial-gradient(circle,rgba(245,158,11,0.08)_0%,transparent_70%)] pointer-events-none" />

          {/* Main Showcase Container (Desktop: elevated 2-column card) */}
          <div className="w-full max-w-4xl lg:max-w-5xl flex flex-col md:flex-row relative rounded-[2.5rem] bg-[#12141c]/60 border border-white/10 shadow-[0_25px_70px_rgba(0,0,0,0.7)] backdrop-blur-xl p-6 sm:p-8 gap-8 transition-all">

            {/* ── LEFT COLUMN (Portrait, Overlaid Typography, Action Buttons, Save Contact) ── */}
            <div className="w-full md:w-[340px] lg:w-[380px] flex flex-col shrink-0">
              
              {/* 1. HERO COVER PORTRAIT */}
              <div className="relative w-full h-[490px] bg-zinc-950 overflow-hidden shrink-0 rounded-3xl border border-white/10 shadow-xl">
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt={profileData.business_name}
                    className="w-full h-full object-cover object-top filter contrast-[1.05]"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-zinc-900 via-zinc-950 to-[#0d0e12]">
                    <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center text-4xl font-extrabold text-black shadow-2xl">
                      {getInitials(profileData.business_name)}
                    </div>
                  </div>
                )}

                {/* Subtle top vignette + Deep Dark Bottom Gradient Fade */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-transparent pointer-events-none" />
                <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#0d0e12] via-[#0d0e12]/80 to-transparent pointer-events-none" />

                {/* Overlaid Typography directly at the bottom of the portrait */}
                <div className="absolute inset-x-0 bottom-0 p-6 pb-3 z-10 flex flex-col">
                  <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-white leading-none drop-shadow-md">
                    {profileData.business_name}
                  </h1>

                  {subtitleText && (
                    <p className="text-sm sm:text-base font-semibold text-zinc-300 mt-2 tracking-wide drop-shadow">
                      {subtitleText}
                    </p>
                  )}

                  {/* Company Badge with Yellow Circle */}
                  <div className="flex items-center gap-2 mt-2">
                    <div className="w-5 h-5 rounded-full bg-amber-400 text-black font-black text-[11px] flex items-center justify-center shrink-0 shadow-sm">
                      {companyBadgeLetter}
                    </div>
                    <span className="text-xs sm:text-sm font-bold text-zinc-200 tracking-wide drop-shadow">
                      {companyBadgeName}
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. CIRCULAR ACTION BAR (4 WHITE ROUND BUTTONS) */}
              <div className="w-full px-4 py-5 flex items-center justify-center gap-4 shrink-0">
                {/* Phone Button */}
                <a
                  href={phoneHref || undefined}
                  onClick={!phoneHref ? () => toast.info("Phone number not provided") : undefined}
                  title="Call Phone"
                  className="w-14 h-14 rounded-full bg-white text-zinc-950 flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer shrink-0"
                >
                  <Smartphone className="w-6 h-6 stroke-[2.2]" />
                </a>

                {/* Email Button */}
                <a
                  href={emailHref || undefined}
                  onClick={!emailHref ? () => toast.info("Email not provided") : undefined}
                  title="Send Email"
                  className="w-14 h-14 rounded-full bg-white text-zinc-950 flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer shrink-0"
                >
                  <Mail className="w-6 h-6 stroke-[2.2]" />
                </a>

                {/* Message / SMS Button */}
                <a
                  href={smsHref || undefined}
                  onClick={!smsHref ? () => toast.info("SMS / Message not provided") : undefined}
                  title="Send SMS"
                  className="w-14 h-14 rounded-full bg-white text-zinc-950 flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer shrink-0"
                >
                  <MessageSquare className="w-6 h-6 stroke-[2.2]" />
                </a>

                {/* WhatsApp Button */}
                <a
                  href={waHref || undefined}
                  target="_blank"
                  rel="noreferrer"
                  onClick={!waHref ? () => toast.info("WhatsApp not provided") : undefined}
                  title="Chat WhatsApp"
                  className="w-14 h-14 rounded-full bg-white text-zinc-950 flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer shrink-0"
                >
                  <MessageCircle className="w-6 h-6 stroke-[2.2]" />
                </a>
              </div>

              {/* 3. Add to Contact Button in Left Column */}
              <div className="w-full px-4 mb-2">
                <button
                  type="button"
                  onClick={() => downloadVCardFromReact(profileData)}
                  title="Save Contact to Phone"
                  className="w-full h-12 rounded-full bg-white text-zinc-950 flex items-center justify-between px-6 font-bold text-sm shadow-xl hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
                >
                  <span className="tracking-tight">Add to Contact</span>
                  <div className="w-7 h-7 rounded-full border border-zinc-900/25 flex items-center justify-center">
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                  </div>
                </button>
              </div>

            </div>

            {/* ── RIGHT COLUMN (About Me, Desktop QR Widget, Custom Links, Desktop Footer) ── */}
            <div className="flex-1 flex flex-col w-full px-2">
              
              {/* 4. ABOUT ME CARD */}
              <div className="w-full mb-4 shrink-0">
                <div className="w-full rounded-[24px] bg-[#16181f] border border-white/5 p-6 text-left shadow-xl">
                  <h3 className="text-white text-lg font-bold mb-2 tracking-tight">
                    About Me
                  </h3>
                  <p className="text-zinc-400 text-sm leading-relaxed whitespace-pre-line">
                    {aboutMeText || "Welcome to my digital business card. Feel free to connect with me through any of the channels below."}
                  </p>
                </div>
              </div>

              {/* 5. SMARTPHONE CONNECT / QR CARD */}
              <div className="flex items-center gap-5 p-5 rounded-[24px] bg-gradient-to-r from-[#16181f] to-[#12141c] border border-amber-500/20 mb-4 shadow-xl">
                <div className="p-2.5 rounded-2xl bg-white shadow-md shrink-0">
                  <QRCodeCanvas
                    value={publicProfileUrl}
                    size={105}
                    bgColor="#ffffff"
                    fgColor="#0d0e12"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-[11px] font-bold uppercase tracking-wider mb-1.5">
                    <QrCode className="w-3 h-3" />
                    <span>Scan to Mobile</span>
                  </div>
                  <h4 className="text-sm font-bold text-white mb-1">View on Smartphone</h4>
                  <p className="text-xs text-zinc-400 leading-normal mb-3">
                    Scan with your phone camera to instantly access & save this card to your mobile device.
                  </p>
                  <button
                    type="button"
                    onClick={handleShareProfile}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-semibold text-zinc-200 transition-colors cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share Profile Link</span>
                  </button>
                </div>
              </div>

              {/* 6. CUSTOM / SOCIAL LINKS */}
              {customLinks.length > 0 && (
                <div className="w-full space-y-3 mb-6">
                  {customLinks.map((l) => (
                    <a
                      key={l.id}
                      href={getHref(l)}
                      target="_blank"
                      rel="noreferrer"
                      className="block w-full group transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
                    >
                      <div className="w-full p-4 rounded-2xl bg-[#16181f] border border-white/5 hover:border-amber-400/30 hover:bg-[#1a1d26] transition-all flex items-center shadow-md">
                        <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 mr-3.5 text-amber-400 group-hover:scale-105 transition-transform">
                          {getIconByPlatform(l.platform)}
                        </div>
                        <div className="flex flex-col flex-1 min-w-0 text-left">
                          <span className="font-bold truncate text-sm text-white group-hover:text-amber-200 transition-colors">
                            {l.title}
                          </span>
                          <span className="text-xs truncate text-zinc-400 mt-0.5 font-medium">
                            {formatUrlForDisplay(l.url)}
                          </span>
                        </div>
                        <div className="ml-2 text-zinc-500 group-hover:text-amber-300 transition-colors">
                          <ExternalLink className="w-4 h-4" />
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              )}

              {/* Desktop Footer */}
              <div className="text-center mt-auto pt-4 text-xs text-zinc-500">
                Powered by Voxlumedia
              </div>

            </div>

          </div>
        </div>
      );
    }

    // ──────────────────────────────────────────────────
    // 2. STANDARD TEMPLATE LAYOUT (Classic Two-Zone Design)
    // ──────────────────────────────────────────────────
    const ThemedCard = ({ link }: { link: LinkItem }) => {
      const brandColor = getPlatformBrandColor(link.platform);
      const iconColorToUse = brandColor || themeConfig.iconColor;
      return (
        <a href={getHref(link)} target="_blank" rel="noreferrer" className="block w-full transition-transform hover:-translate-y-0.5 active:scale-[0.98] group">
          <div
            className={`flex items-center w-full p-3.5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 ${themeConfig.cardBackdropBlur ? "backdrop-blur-md" : ""}`}
            style={{
              backgroundColor: themeConfig.cardBg,
              border: `1px solid ${themeConfig.cardBorder}`,
            }}
          >
            <div
              className="w-11 h-11 flex items-center justify-center shrink-0 mr-4 rounded-xl transition-all duration-200 group-hover:scale-105"
              style={{
                backgroundColor: themeConfig.iconBg,
                color: iconColorToUse,
              }}
            >
              {getIconByPlatform(link.platform)}
            </div>
            <div className="flex flex-col flex-1 min-w-0 text-left">
              <span className="font-semibold truncate text-sm" style={{ color: themeConfig.textPrimary }}>
                {link.title}
              </span>
              <span className="text-xs truncate font-normal mt-0.5" style={{ color: themeConfig.textSecondary, opacity: 0.85 }}>
                {formatUrlForDisplay(link.url)}
              </span>
            </div>
            <div className="ml-2 opacity-40 group-hover:opacity-75 transition-opacity" style={{ color: themeConfig.textSecondary }}>
              <ExternalLink className="w-4 h-4" />
            </div>
          </div>
        </a>
      );
    };

    return (
      <div className="min-h-full flex-1 w-full flex flex-col">
        {/* ── HEADER ZONE ── */}
        <div
          className="w-full flex flex-col items-center pt-10 pb-8 px-6 relative overflow-hidden transition-all duration-300"
          style={{
            backgroundColor: themeConfig.headerBg,
            backgroundImage: themeConfig.headerBgGradient,
          }}
        >
          {/* Avatar */}
          <div className="relative mb-4 group">
            <Avatar className="h-24 w-24 shadow-2xl animate-in fade-in zoom-in duration-300 border-4 border-white/20">
              <AvatarImage src={resolveAvatarUrl(profileData.photo_url, imgKey)} className="object-cover" alt={profileData.business_name} />
              <AvatarFallback
                style={{ backgroundColor: themeConfig.iconColor, color: "#fff" }}
                className="text-3xl font-extrabold"
              >
                {getInitials(profileData.business_name)}
              </AvatarFallback>
            </Avatar>
          </div>

          <h1
            className="text-2xl sm:text-3xl font-black tracking-tight text-center"
            style={{ color: themeConfig.headerText }}
          >
            {profileData.business_name}
          </h1>

          {profileData.bio && (
            <div
              className="mt-3 px-5 py-2 rounded-2xl text-center text-xs sm:text-sm max-w-xs leading-relaxed border border-white/20"
              style={{ color: themeConfig.headerText, opacity: 0.8 }}
            >
              {profileData.bio}
            </div>
          )}
        </div>

        {/* ── BODY ZONE ── */}
        <div
          className="flex-1 w-full flex flex-col items-center px-4 pt-6 pb-8 animate-in slide-in-from-bottom-4 duration-300"
          style={{
            backgroundColor: themeConfig.bgColor,
            backgroundImage: themeConfig.bodyBgGradient,
          }}
        >
          {/* Link cards */}
          <div className="w-full max-w-sm space-y-3">
            {allActiveLinks.map(l => (
              <ThemedCard key={l.id} link={l} />
            ))}
          </div>

          {/* QR Code */}
          <div className="mt-8 mb-2 flex flex-col items-center">
            <div className="p-3 rounded-2xl bg-white shadow-sm border border-gray-100">
              <QRCodeCanvas
                value={getPublicProfileUrl(profileData.username)}
                size={120}
                bgColor="#ffffff"
                fgColor="#000000"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="mt-4 text-center">
            <a href={getPublicBaseUrl()} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs transition-colors opacity-50 hover:opacity-90" style={{ color: themeConfig.textSecondary }}>
              <Link2 className="w-3 h-3" /><span>{t("brand.powered_by")}</span>
            </a>
          </div>
        </div>
      </div>
    );
  };


  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50"><Loader2 className="w-10 h-10 animate-spin text-blue-600" /></div>;
  if (error || !data) return <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50"><h1 className="text-2xl font-bold">{t("public.profile_not_found")}</h1><Button onClick={() => navigate(isPublicMode ? '/' : '/dashboard')} className="mt-4">{isPublicMode ? "Go Home" : t("public.back_btn")}</Button></div>;

  const qrCodeDialog = (
    <Dialog open={qrModalOpen} onOpenChange={setQrModalOpen}>
      <DialogContent className="max-w-xs sm:max-w-sm rounded-3xl bg-zinc-950 border border-zinc-800 text-white p-6 text-center">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-white text-center">Scan QR Code</DialogTitle>
          <DialogDescription className="text-xs text-zinc-400 text-center">
            Scan with your smartphone camera to open {data?.business_name}&apos;s digital card
          </DialogDescription>
        </DialogHeader>
        <div className="p-4 rounded-2xl bg-white shadow-xl mx-auto my-3 flex items-center justify-center">
          {data && (
            <QRCodeCanvas
              value={getPublicProfileUrl(data.username)}
              size={180}
              bgColor="#ffffff"
              fgColor="#0d0e12"
            />
          )}
        </div>
        <p className="text-xs text-zinc-400 font-mono truncate px-2">{getPublicProfileUrl(data?.username)}</p>
        <Button
          onClick={() => {
            if (data) {
              navigator.clipboard?.writeText(getPublicProfileUrl(data.username));
              toast.success("Profile link copied!");
            }
            setQrModalOpen(false);
          }}
          className="w-full mt-2 rounded-xl bg-amber-400 text-black hover:bg-amber-300 font-bold"
        >
          Copy Profile Link
        </Button>
      </DialogContent>
    </Dialog>
  );

  if (isPublicMode) {
    return (
      <div
        className="min-h-screen w-full flex flex-col"
        style={{ backgroundColor: customTheme.bgColor }}
      >
        <Toaster position="top-center" richColors />
        <ProfileView
          profileData={data}
          themeConfig={customTheme}
          isMobileMode={isViewportMobile}
        />
        {qrCodeDialog}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <Toaster position="top-center" richColors />

      {/* ════════════════════════════════════════════════
          MOBILE BOTTOM-SHEET: Color Picker
          · Only visible on small screens (sm:hidden)
          · Slides up from bottom, dismissible via backdrop
      ════════════════════════════════════════════════ */}
      {mobileColorOpen && (
        <>
          {/* Backdrop — very subtle, tap to dismiss */}
          <div
            className="fixed inset-0 z-40 sm:hidden"
            onClick={() => setMobileColorOpen(false)}
          />
          {/* Sheet */}
          <div className="fixed bottom-0 left-0 right-0 z-50 sm:hidden bg-white/50 backdrop-blur-lg rounded-t-3xl shadow-2xl flex flex-col max-h-[45vh] animate-in slide-in-from-bottom-4 duration-300">
            {/* Drag handle + title row */}
            <div className="flex items-center justify-between px-4 pt-3 pb-2 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-blue-500" />
                <span className="font-bold text-gray-900 text-sm">Customize Colors</span>
              </div>
              <button
                onClick={() => setMobileColorOpen(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto">
              {/* Templates */}
              <div className="px-4 pt-4 pb-3 border-b border-gray-100">
                <h4 className="font-bold text-gray-900 text-sm flex items-center gap-1.5 mb-3">
                  <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                  Templates
                </h4>
                <div className="grid grid-cols-4 gap-2">
                  {COLOR_TEMPLATES.map((template) => {
                    const isActive = activeTemplateId === template.id;
                    return (
                      <button
                        key={template.id}
                        title={template.description}
                        onClick={() => {
                          setCustomTheme(template.colors);
                          setActiveTemplateId(template.id);
                          setActivePremiumId(null);
                        }}
                        className={`group relative flex flex-col items-center gap-1.5 p-2 rounded-xl border-2 transition-all duration-150 ${isActive ? "border-blue-500 bg-blue-50 shadow-sm" : "border-transparent hover:border-gray-200 hover:bg-gray-50"}`}
                      >
                        <div
                          className="w-10 h-7 rounded-lg shadow-sm border border-black/10 flex items-center justify-center overflow-hidden"
                          style={{ backgroundColor: template.colors.bgColor }}
                        >
                          <div
                            className="w-5 h-3.5 rounded-sm"
                            style={{ backgroundColor: template.colors.cardBg, border: `1.5px solid ${template.colors.cardBorder}` }}
                          />
                        </div>
                        <span className={`text-[10px] font-semibold leading-none text-center ${isActive ? "text-blue-700" : "text-gray-600"}`}>
                          {template.emoji} {template.label}
                        </span>
                        {isActive && (
                          <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-blue-500 rounded-full flex items-center justify-center">
                            <Check className="w-2 h-2 text-white" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Premium Themes */}
              <div className="px-4 pt-3 pb-3 border-b border-gray-100 bg-gradient-to-b from-amber-500/[0.04] to-transparent">
                <div className="flex items-center justify-between mb-2.5">
                  <h4 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500/20" />
                    Premium Themes
                  </h4>
                  <span className="text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 border border-amber-300/50 flex items-center gap-1">
                    <Sparkles className="w-2.5 h-2.5 text-amber-600" /> EXCLUSIVE
                  </span>
                </div>
                <div className="space-y-2">
                  {PREMIUM_THEMES.map((theme) => {
                    const isActive = activePremiumId === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => {
                          setCustomTheme(theme.colors);
                          setActivePremiumId(theme.id);
                          setActiveTemplateId(null);
                        }}
                        className={`w-full group relative flex items-center gap-3 p-2.5 rounded-xl border-2 transition-all duration-200 text-left ${isActive
                            ? "border-amber-500 bg-amber-500/10 shadow-sm ring-1 ring-amber-400"
                            : "border-gray-200 hover:border-amber-300 hover:bg-amber-50/40"
                          }`}
                      >
                        {/* Mini preview card */}
                        <div
                          className="w-12 h-10 rounded-lg shadow-sm border border-amber-500/30 flex items-center justify-center shrink-0 overflow-hidden relative"
                          style={{ backgroundColor: theme.previewColors.bg }}
                        >
                          <div
                            className="w-7 h-5 rounded flex items-center justify-center shadow-inner"
                            style={{
                              backgroundColor: theme.previewColors.card,
                              border: `1px solid ${theme.previewColors.accent}`,
                            }}
                          >
                            <Crown className="w-2.5 h-2.5" style={{ color: theme.previewColors.accent }} />
                          </div>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-gray-900 truncate">
                              {theme.label}
                            </span>
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800">
                              {theme.badge}
                            </span>
                          </div>
                          <p className="text-[11px] text-gray-500 truncate mt-0.5">
                            {theme.tagline}
                          </p>
                        </div>

                        {isActive && (
                          <div className="w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center shrink-0 shadow-sm">
                            <Check className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Individual color inputs */}
              <div className="px-4 py-3 space-y-3">
                <h4 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5 text-blue-500" />
                  Customize
                </h4>
                {COLOR_INPUT_FIELDS.map((item) => (
                  <div key={item.key} className="flex items-center justify-between">
                    <Label className="text-xs text-gray-600">{item.label}</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="color"
                        value={customTheme[item.key]}
                        onChange={(e) => {
                          setCustomTheme({
                            ...customTheme,
                            [item.key]: e.target.value,
                            themeStyle: undefined,
                            headerBgGradient: undefined,
                            bodyBgGradient: undefined,
                            isPremium: false
                          });
                          setActiveTemplateId(null);
                          setActivePremiumId(null);
                        }}
                        className="w-8 h-8 p-0 border-0 rounded cursor-pointer"
                      />
                      <span className="text-xs font-mono text-gray-400 uppercase w-16">{customTheme[item.key]}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Save button — pinned at bottom */}
            <div className="px-4 pb-6 pt-2 border-t border-gray-100">
              <Button
                onClick={() => { handleSaveTheme(); setMobileColorOpen(false); }}
                disabled={isThemeUpdating}
                className="w-full bg-blue-600 text-white hover:bg-blue-700"
              >
                {isThemeUpdating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
                Save Colors
              </Button>
            </div>
          </div>
        </>
      )}

      {/* HEADER WITH COLOR PICKER */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")} className="text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open(getPublicProfileUrl(data.username || username), "_blank", "noopener,noreferrer")}
              className="hidden sm:inline-flex gap-1.5 border-gray-200 text-gray-700 hover:text-gray-900"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open Live</span>
            </Button>
          </div>

          <div className="flex items-center gap-3">

            {/* ── MOBILE: opens bottom sheet ── */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMobileColorOpen(true)}
              className="sm:hidden gap-2 border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700"
            >
              <Palette className="w-4 h-4" />
            </Button>

            {/* ── DESKTOP: Popover (unchanged) ── */}
            <div className="hidden sm:block">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2 border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700">
                    <Palette className="w-4 h-4" />
                    <span className="font-semibold">Customize Colors</span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-96 p-0 overflow-hidden" align="end">
                  <div className="flex flex-col max-h-[80vh]">

                    {/* Templates */}
                    <div className="px-4 pt-4 pb-3 border-b border-gray-100">
                      <h4 className="font-bold text-gray-900 text-sm flex items-center gap-1.5 mb-3">
                        <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                        Templates
                      </h4>
                      <div className="grid grid-cols-4 gap-2">
                        {COLOR_TEMPLATES.map((template) => {
                          const isActive = activeTemplateId === template.id;
                          return (
                            <button
                              key={template.id}
                              title={template.description}
                              onClick={() => {
                                setCustomTheme(template.colors);
                                setActiveTemplateId(template.id);
                                setActivePremiumId(null);
                              }}
                              className={`group relative flex flex-col items-center gap-1.5 p-2 rounded-xl border-2 transition-all duration-150 ${isActive ? "border-blue-500 bg-blue-50 shadow-sm" : "border-transparent hover:border-gray-200 hover:bg-gray-50"}`}
                            >
                              <div
                                className="w-10 h-7 rounded-lg shadow-sm border border-black/10 flex items-center justify-center overflow-hidden"
                                style={{ backgroundColor: template.colors.bgColor }}
                              >
                                <div
                                  className="w-5 h-3.5 rounded-sm"
                                  style={{ backgroundColor: template.colors.cardBg, border: `1.5px solid ${template.colors.cardBorder}` }}
                                />
                              </div>
                              <span className={`text-[10px] font-semibold leading-none text-center ${isActive ? "text-blue-700" : "text-gray-600"}`}>
                                {template.emoji} {template.label}
                              </span>
                              {isActive && (
                                <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-blue-500 rounded-full flex items-center justify-center">
                                  <Check className="w-2 h-2 text-white" />
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Premium Themes */}
                    <div className="px-4 pt-3 pb-3 border-b border-gray-100 bg-gradient-to-b from-amber-500/[0.04] to-transparent">
                      <div className="flex items-center justify-between mb-2.5">
                        <h4 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                          <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500/20" />
                          Premium Themes
                        </h4>
                        <span className="text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 border border-amber-300/50 flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5 text-amber-600" /> EXCLUSIVE
                        </span>
                      </div>
                      <div className="space-y-2">
                        {PREMIUM_THEMES.map((theme) => {
                          const isActive = activePremiumId === theme.id;
                          return (
                            <button
                              key={theme.id}
                              type="button"
                              onClick={() => {
                                setCustomTheme(theme.colors);
                                setActivePremiumId(theme.id);
                                setActiveTemplateId(null);
                              }}
                              className={`w-full group relative flex items-center gap-3 p-2.5 rounded-xl border-2 transition-all duration-200 text-left ${isActive
                                  ? "border-amber-500 bg-amber-500/10 shadow-sm ring-1 ring-amber-400"
                                  : "border-gray-200 hover:border-amber-300 hover:bg-amber-50/40"
                                }`}
                            >
                              {/* Mini preview card */}
                              <div
                                className="w-12 h-10 rounded-lg shadow-sm border border-amber-500/30 flex items-center justify-center shrink-0 overflow-hidden relative"
                                style={{ backgroundColor: theme.previewColors.bg }}
                              >
                                <div
                                  className="w-7 h-5 rounded flex items-center justify-center shadow-inner"
                                  style={{
                                    backgroundColor: theme.previewColors.card,
                                    border: `1px solid ${theme.previewColors.accent}`,
                                  }}
                                >
                                  <Crown className="w-2.5 h-2.5" style={{ color: theme.previewColors.accent }} />
                                </div>
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-bold text-gray-900 truncate">
                                    {theme.label}
                                  </span>
                                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800">
                                    {theme.badge}
                                  </span>
                                </div>
                                <p className="text-[11px] text-gray-500 truncate mt-0.5">
                                  {theme.tagline}
                                </p>
                              </div>

                              {isActive && (
                                <div className="w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center shrink-0 shadow-sm">
                                  <Check className="w-3 h-3 text-white" />
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Customize inputs */}
                    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
                      <h4 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                        <Palette className="w-3.5 h-3.5 text-blue-500" />
                        Customize
                      </h4>
                      {COLOR_INPUT_FIELDS.map((item) => (
                        <div key={item.key} className="flex items-center justify-between">
                          <Label className="text-xs text-gray-600">{item.label}</Label>
                          <div className="flex items-center gap-2">
                            <Input
                              type="color"
                              value={customTheme[item.key]}
                              onChange={(e) => {
                                setCustomTheme({
                                  ...customTheme,
                                  [item.key]: e.target.value,
                                  themeStyle: undefined,
                                  headerBgGradient: undefined,
                                  bodyBgGradient: undefined,
                                  isPremium: false
                                });
                                setActiveTemplateId(null);
                                setActivePremiumId(null);
                              }}
                              className="w-8 h-8 p-0 border-0 rounded cursor-pointer"
                            />
                            <span className="text-xs font-mono text-gray-400 uppercase w-16">{customTheme[item.key]}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Save */}
                    <div className="px-4 pb-4 pt-2 border-t border-gray-100">
                      <Button onClick={handleSaveTheme} disabled={isThemeUpdating} className="w-full bg-blue-600 text-white hover:bg-blue-700">
                        {isThemeUpdating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />} Save Colors
                      </Button>
                    </div>

                  </div>
                </PopoverContent>
              </Popover>
            </div>

            <div className="h-4 w-px bg-gray-200 mx-1"></div>

            <div className="flex bg-gray-100 p-1 rounded-lg">
              <button onClick={() => setViewMode("desktop")} className={`flex items-center px-3 py-1.5 rounded-md text-xs font-medium transition-all ${viewMode === "desktop" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}><Monitor className="w-3.5 h-3.5 mr-1.5" /> Desktop</button>
              <button onClick={() => setViewMode("mobile")} className={`flex items-center px-3 py-1.5 rounded-md text-xs font-medium transition-all ${viewMode === "mobile" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}><Smartphone className="w-3.5 h-3.5 mr-1.5" /> Mobile</button>
            </div>
          </div>
        </div>
      </div>

      {/* PREVIEW AREA */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 overflow-hidden bg-gray-200/50">
        {viewMode === "desktop" ? (
          <div className="w-full h-full min-h-[80vh] rounded-2xl shadow-xl border border-gray-200 overflow-hidden relative" style={{ backgroundColor: customTheme.bgColor }}>
            <div className="h-8 bg-gray-100 border-b border-gray-200 flex items-center px-4 gap-2">
              <div className="flex gap-1.5"><div className="w-3 h-3 rounded-full bg-red-400"></div><div className="w-3 h-3 rounded-full bg-yellow-400"></div><div className="w-3 h-3 rounded-full bg-green-400"></div></div>
              <div className="bg-white text-xs text-gray-400 px-3 py-0.5 rounded-md flex-1 text-center mx-4 truncate">{window.location.host}/u/{username}</div>
            </div>
            <div className="h-[calc(100%-2rem)] overflow-y-auto custom-scrollbar" style={{ backgroundColor: customTheme.bgColor }}>
              <ProfileView profileData={data} themeConfig={customTheme} isMobileMode={false} />
            </div>
          </div>
        ) : (
          <div className="relative scale-[0.85] sm:scale-100 origin-center">
            <div className="w-[375px] h-[812px] bg-gray-900 rounded-[3.5rem] p-3 shadow-2xl border-[6px] border-gray-800 ring-1 ring-gray-900/5 relative">
              <div className="absolute top-0 inset-x-0 h-7 bg-gray-900 rounded-b-2xl w-40 mx-auto z-20"></div>
              <div className="h-full w-full rounded-[2.5rem] overflow-hidden relative isolate" style={{ backgroundColor: customTheme.bgColor }}>
                <div className="h-full w-full overflow-y-auto scrollbar-hide" style={{ backgroundColor: customTheme.bgColor }}>
                  <ProfileView profileData={data} themeConfig={customTheme} isMobileMode={true} />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* QR CODE MODAL FOR PREMIUM BOTTOM DOCK */}
      {qrCodeDialog}

    </div>
  );
}
