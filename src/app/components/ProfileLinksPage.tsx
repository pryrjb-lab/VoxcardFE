import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Textarea } from "@/app/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/app/components/ui/card";
import { Switch } from "@/app/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/app/components/ui/avatar";
import {
  Link2, Upload, Instagram, Facebook, Linkedin, Globe, Trash2, Plus, ArrowLeft,
  LogOut, Edit, Check, X, Eye, Share2, Phone, MessageCircle, Loader2, Mail, AlertTriangle,
  Youtube, ShoppingBag
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/app/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/components/ui/select";
import { Toaster, toast } from "sonner";
import { useTranslation } from "react-i18next";
import { ProfileSettingsForm } from "@/app/components/ProfileSettingsForm";
import { NfcUpsellCard } from "@/app/components/NfcUpsellCard";
import { SelectedProductPaymentModal } from "@/app/components/SelectedProductPaymentModal";
import { buildGhlPublishPayload, sendPublishDataToGHL } from "@/lib/ghlService";
import { getPublicProfileUrl } from "@/lib/publicUrl";
import {
  getSelectedProduct,
  clearSelectedProduct,
  buildProductPaymentUrl,
  VoxProduct,
} from "@/lib/voxProducts";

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

// --- CONSTANTS: PLACEHOLDERS ---
const PLACEHOLDERS: Record<string, string> = {
  instagram: "https://instagram.com/yourusername",
  facebook: "https://facebook.com/yourpage",
  x: "https://x.com/yourusername",
  linkedin: "https://linkedin.com/in/yourprofile",
  youtube: "https://youtube.com/@yourusername",
  tiktok: "https://tiktok.com/@yourusername",
  phone: "+1 123 456 7890",
  whatsapp: "+1 123 456 7890",
  email: "contact@yourbusiness.com",
  web: "https://yourwebsite.com"
};

// --- TYPES ---
interface LinkItem {
  id: string; platform: string; title: string; url: string; isActive: boolean; icon: React.ReactNode;
  linkType: "social" | "custom"; iconType?: "globe" | "link"; isTemp?: boolean;
}
interface ContactItem {
  id: string; type: "phone" | "whatsapp" | "email"; number: string; label: string;
  isActive: boolean; icon: React.ReactNode; isTemp?: boolean;
}
type SocialPlatform = { name: string; icon: React.ReactNode; defaultTitle: string; defaultUrl: string; color: string; key: string };

const socialPlatforms: SocialPlatform[] = [
  { name: "Facebook", key: "facebook", icon: <Facebook className="w-6 h-6" />, defaultTitle: "Follow on Facebook", defaultUrl: "", color: "from-blue-600 to-blue-700" },
  { name: "Instagram", key: "instagram", icon: <Instagram className="w-6 h-6" />, defaultTitle: "Follow on Instagram", defaultUrl: "", color: "from-pink-600 to-purple-600" },
  { name: "LinkedIn", key: "linkedin", icon: <Linkedin className="w-6 h-6" />, defaultTitle: "Connect on LinkedIn", defaultUrl: "", color: "from-blue-700 to-blue-800" },
  { name: "X", key: "x", icon: <XLogo className="w-6 h-6" />, defaultTitle: "Follow on X", defaultUrl: "", color: "from-gray-900 to-black" },
  { name: "YouTube", key: "youtube", icon: <Youtube className="w-6 h-6" />, defaultTitle: "Subscribe on YouTube", defaultUrl: "", color: "from-red-600 to-red-700" },
  { name: "TikTok", key: "tiktok", icon: <Share2 className="w-6 h-6" />, defaultTitle: "Follow on TikTok", defaultUrl: "", color: "from-gray-900 to-gray-800" },
  { name: "Snapchat", key: "snapchat", icon: <SnapchatLogo className="w-6 h-6" />, defaultTitle: "Follow on Snapchat", defaultUrl: "", color: "from-yellow-400 to-yellow-500" },
];

const getIconByPlatform = (platform: string, iconType?: string) => {
  const p = platform.toLowerCase();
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

const getInitials = (name: string) => name ? name.substring(0, 2).toUpperCase() : "MB";

const resolveAvatarUrl = (url: string, key: number) => {
  if (!url) return "";
  let finalUrl = url.startsWith("http") || url.startsWith("blob:") ? url : `https://${url}`;
  return `${finalUrl}${finalUrl.includes('?') ? '&' : '?'}t=${key}`;
};

const SOCIAL_PREFIXES: Record<string, string> = {
  instagram: "instagram.com/",
  facebook: "facebook.com/",
  tiktok: "tiktok.com/@",
  linkedin: "linkedin.com/in/",
  youtube: "youtube.com/@",
  x: "x.com/",
  twitter: "x.com/",
  snapchat: "snapchat.com/add/"
};

const SOCIAL_BASE_URLS: Record<string, string> = {
  instagram: "https://instagram.com/",
  facebook: "https://facebook.com/",
  tiktok: "https://tiktok.com/@",
  linkedin: "https://linkedin.com/in/",
  youtube: "https://youtube.com/@",
  x: "https://x.com/",
  twitter: "https://x.com/",
  snapchat: "https://snapchat.com/add/"
};

const extractUsername = (platform: string, url: string): string => {
  if (!url) return "";
  const cleanUrl = url.trim();
  const p = platform.toLowerCase();

  try {
    let domainPattern = "";
    if (p === "instagram") domainPattern = "instagram\\.com\\/";
    else if (p === "facebook") domainPattern = "facebook\\.com\\/";
    else if (p === "tiktok") domainPattern = "(?:tiktok\\.com\\/@|tiktok\\.com\\/|@)";
    else if (p === "linkedin") domainPattern = "linkedin\\.com\\/in\\/";
    else if (p === "youtube") domainPattern = "(?:youtube\\.com\\/@|youtube\\.com\\/|@)";
    else if (p === "x" || p === "twitter") domainPattern = "(?:x\\.com\\/|twitter\\.com\\/)";
    else if (p === "snapchat") domainPattern = "(?:snapchat\\.com\\/add\\/|snapchat\\.com\\/)";

    if (domainPattern) {
      const regex = new RegExp(`^(?:https?:\\/\\/)?(?:www\\.)?${domainPattern}([^/?#]+)`, "i");
      const match = cleanUrl.match(regex);
      if (match && match[1]) {
        return match[1];
      }
    }
  } catch (e) {
    console.error("Error parsing username:", e);
  }

  if (cleanUrl.includes("/")) {
    const parts = cleanUrl.replace(/\/+$/, "").split("/");
    const last = parts[parts.length - 1];
    if (last && !last.includes(".")) {
      return last.startsWith("@") ? last.slice(1) : last;
    }
  }

  return cleanUrl.startsWith("@") ? cleanUrl.slice(1) : cleanUrl;
};

const cleanInputUsername = (platform: string, inputVal: string): string => {
  const trimmed = inputVal.trim();
  const domains = ["instagram.com", "facebook.com", "tiktok.com", "linkedin.com", "youtube.com", "x.com", "twitter.com", "snapchat.com", "http:", "https:"];
  const isUrl = domains.some(dom => trimmed.toLowerCase().includes(dom)) || trimmed.includes("/");

  if (isUrl) {
    return extractUsername(platform, trimmed);
  }

  let cleaned = trimmed;
  if (cleaned.startsWith("@")) {
    cleaned = cleaned.slice(1);
  }
  return cleaned.replace(/\s+/g, "");
};

// --- VALIDATION HELPER ---
const validateInput = (category: 'social' | 'custom' | 'contact', platform: string, value: string, t: any): { valid: boolean; message?: string } => {
  const val = value.trim();
  if (!val) return { valid: false, message: t("toast.err_empty") };

  if (category === 'social' || category === 'custom') {
    const p = platform.toLowerCase();

    const urlPattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?/;
    if (!urlPattern.test(val)) return { valid: false, message: t("toast.err_url") };

    const domainMap: Record<string, string> = {
      facebook: "facebook.com",
      instagram: "instagram.com",
      linkedin: "linkedin.com",
      twitter: "twitter.com",
      x: "x.com",
      youtube: "youtube.com",
      tiktok: "tiktok.com",
      snapchat: "snapchat.com"
    };

    // Special case: X (Twitter) accepts both x.com and twitter.com
    if (p === 'x' || p === 'twitter') {
      if (!val.toLowerCase().includes('x.com') && !val.toLowerCase().includes('twitter.com')) {
        return { valid: false, message: t("toast.err_x") };
      }
    } else if (category === 'social' && domainMap[p] && !val.toLowerCase().includes(domainMap[p])) {
      return { valid: false, message: t("toast.err_platform", { platform }) };
    }
  }

  if (category === 'contact') {
    if (platform === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(val)) return { valid: false, message: t("toast.err_email") };
    } else {
      const phoneRegex = /^[\d\+\-\(\)\s]+$/;
      const digitsOnly = val.replace(/\D/g, '');
      if (!phoneRegex.test(val) || digitsOnly.length < 6) {
        return { valid: false, message: t("toast.err_phone") };
      }
    }
  }

  return { valid: true };
};

export function ProfileLinksPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  // --- STATE ---
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [imgKey, setImgKey] = useState(Date.now());
  const [isDeleting, setIsDeleting] = useState(false);

  // Data State
  const [username, setUsername] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [bio, setBio] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [email, setEmail] = useState("");
  const [showUpsellModal, setShowUpsellModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<VoxProduct | null>(() => getSelectedProduct());
  const [showProductPaymentModal, setShowProductPaymentModal] = useState(false);

  const [links, setLinks] = useState<LinkItem[]>([]);
  const [contacts, setContacts] = useState<ContactItem[]>([]);

  // UI States
  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editUrl, setEditUrl] = useState("");
  const [showSocialDialog, setShowSocialDialog] = useState(false);
  const [showCustomLinkDialog, setShowCustomLinkDialog] = useState(false);
  const [showContactDialog, setShowContactDialog] = useState(false);
  const [editingContactId, setEditingContactId] = useState<string | null>(null);
  const [inputError, setInputError] = useState(false);

  // Delete Modal State
  const [itemToDelete, setItemToDelete] = useState<{ id: string; type: 'link' | 'contact' } | null>(null);

  // Form Temp States
  const [newLinkTitle, setNewLinkTitle] = useState("");
  const [newLinkUrl, setNewLinkUrl] = useState("");
  const [selectedIconType, setSelectedIconType] = useState<"globe" | "link">("globe");
  const [editContactLabel, setEditContactLabel] = useState("");
  const [editContactNumber, setEditContactNumber] = useState("");
  // FIX: Tambahkan "email" sebagai tipe state
  const [newContactType, setNewContactType] = useState<"phone" | "whatsapp" | "email">("phone");
  const [newContactLabel, setNewContactLabel] = useState("");
  const [newContactNumber, setNewContactNumber] = useState("");

  const fetchWithAuth = async (endpoint: string, options: RequestInit = {}) => {
    const token = localStorage.getItem("authToken");
    if (!token) { navigate("/login"); throw new Error("No token"); }
    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options, headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json", ...options.headers },
    });
    if (res.status === 401) {
      localStorage.removeItem("authToken");
      navigate("/login");
      throw new Error("Unauthorized");
    }
    if (!res.ok) {
      console.error(`API Error: ${res.status} on ${endpoint}`);
      throw new Error(`API Error ${res.status}`);
    }
    return res.json();
  };

  // --- 1. LOAD DATA ---
  useEffect(() => {
    let isMounted = true;
    const loadData = async () => {
      try {
        const json = await fetchWithAuth("/dashboard");
        if (!isMounted) return;

        const data = json.data;
        if (data) {
          setBusinessName(data.business_name || "");
          setBio(data.bio || "");
          setPhotoUrl(data.photo_url || "");
          setUsername(data.username || "");
          setIsPublished(data.is_published || false);
          setEmail(data.email || "");
          setImgKey(Date.now());

          const fetchedLinks: LinkItem[] = [];
          const fetchedContacts: ContactItem[] = [];

          if (data.links && Array.isArray(data.links)) {
            data.links.forEach((item: any) => {
              if (item.category === "contact") {
                fetchedContacts.push({
                  id: item.ID.toString(), type: item.platform, number: item.url, label: item.title, isActive: item.is_active,
                  icon: getIconByPlatform(item.platform), isTemp: false
                });
              } else {
                fetchedLinks.push({
                  id: item.ID.toString(), platform: item.platform, title: item.title, url: item.url, isActive: item.is_active,
                  linkType: item.category, icon: getIconByPlatform(item.platform, item.platform === "web" ? "globe" : undefined), isTemp: false
                });
              }
            });
          }
          setLinks(fetchedLinks);
          setContacts(fetchedContacts);
        }
      } catch (error) {
        console.error(error);
        toast.error(t("toast.profile_failed"));
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadData();
    return () => { isMounted = false; };
  }, [navigate]);

  // --- 2. UPDATE PROFILE ---
  const handleUpdateProfileInfo = async () => {
    if (loading) return;
    setUpdatingProfile(true);
    try {
      const cleanPhotoUrl = photoUrl ? photoUrl.split('?')[0] : "";
      await fetchWithAuth("/profile", {
        method: "PUT",
        body: JSON.stringify({
          business_name: businessName,
          bio: bio,
          photo_url: cleanPhotoUrl,
          username: username
        }),
      });
      toast.success(t("toast.profile_updated"));
    } catch (e) {
      toast.error(t("toast.profile_failed"));
    } finally {
      setUpdatingProfile(false);
    }
  };

  // Bust cache of the navbar avatar when photoUrl updates
  useEffect(() => {
    if (photoUrl) {
      setImgKey(Date.now());
    }
  }, [photoUrl]);

  // --- 3. UNIFIED HANDLERS (DELETE & TOGGLE) ---
  const requestDelete = (id: string, type: 'link' | 'contact') => {
    setItemToDelete({ id, type });
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    const { id, type } = itemToDelete;

    if (type === 'link') setLinks(prev => prev.filter(i => i.id !== id));
    else setContacts(prev => prev.filter(i => i.id !== id));

    if (!id.startsWith("temp-")) {
      try {
        await fetchWithAuth(`/links/${id}`, { method: "DELETE" });
        toast.success(t("toast.item_deleted"));
      } catch (e) {
        toast.error(t("toast.delete_failed"));
      }
    }
    setIsDeleting(false);
    setItemToDelete(null);
  };

  const toggleItem = async (id: string, type: 'link' | 'contact') => {
    if (id.startsWith("temp-")) return;
    let newState = false;
    if (type === 'link') {
      setLinks(prev => prev.map(l => { if (l.id === id) { newState = !l.isActive; return { ...l, isActive: newState }; } return l; }));
    } else {
      setContacts(prev => prev.map(c => { if (c.id === id) { newState = !c.isActive; return { ...c, isActive: newState }; } return c; }));
    }
    try { await fetchWithAuth(`/links/${id}`, { method: "PUT", body: JSON.stringify({ is_active: newState }) }); } catch (e) { toast.error(t("toast.toggle_failed")); }
  };

  // --- 4. HANDLERS ---
  const handleAddSocialClick = (platform: SocialPlatform) => {
    const tempId = `temp-${Date.now()}`;
    // Use platform.key (lowercase, e.g. "x") not platform.name ("X") for consistent state
    setLinks([...links, {
      id: tempId, platform: platform.key, title: platform.defaultTitle, url: "", isActive: true,
      icon: platform.icon, linkType: "social", isTemp: true
    }]);
    setShowSocialDialog(false); setEditingLinkId(tempId); setEditTitle(platform.defaultTitle); setEditUrl(""); setInputError(false);
  };
  const saveLink = async (id: string) => {
    const linkObj = links.find(l => l.id === id); if (!linkObj) return;
    const category = linkObj.linkType === 'custom' ? 'custom' : 'social';

    let finalUrl = editUrl.trim();
    if (category === 'social') {
      const prefix = SOCIAL_BASE_URLS[linkObj.platform.toLowerCase()];
      if (prefix && finalUrl) {
        finalUrl = `${prefix}${finalUrl}`;
      }
    }

    const validation = validateInput(category, linkObj.platform, finalUrl, t);
    if (!validation.valid) { setInputError(true); toast.error(validation.message); return; }

    const rawPlatform = linkObj.platform.toLowerCase();
    const apiPlatform = rawPlatform === 'x' ? 'twitter' : rawPlatform;
    const payload = { title: editTitle, url: finalUrl, category: category, platform: apiPlatform };
    if (linkObj.linkType === 'custom') { payload.platform = 'web'; }

    try {
      if (id.startsWith("temp-")) {
        const res = await fetchWithAuth("/links", { method: "POST", body: JSON.stringify(payload) });
        const newDB = res.data;
        setLinks(prev => prev.map(l => l.id === id ? { ...l, id: newDB.ID.toString(), title: newDB.title, url: newDB.url, isTemp: false } : l));
        toast.success(t("toast.link_added"));
      } else {
        await fetchWithAuth(`/links/${id}`, { method: "PUT", body: JSON.stringify({ title: editTitle, url: finalUrl }) });
        setLinks(prev => prev.map(l => l.id === id ? { ...l, title: editTitle, url: finalUrl } : l));
        toast.success(t("toast.link_updated"));
      }
      setEditingLinkId(null);
      setInputError(false);
    } catch (e) { toast.error(t("toast.save_failed")); }
  };
  const handleAddCustom = () => {
    if (!newLinkTitle || !newLinkUrl) { toast.warning(t("toast.fill_all")); return; }
    const validation = validateInput('custom', 'web', newLinkUrl, t);
    if (!validation.valid) { toast.error(validation.message); return; }

    const payload = { title: newLinkTitle, url: newLinkUrl, category: "custom", platform: "web" };
    fetchWithAuth("/links", { method: "POST", body: JSON.stringify(payload) }).then(res => {
      const newDB = res.data;
      const icon = selectedIconType === "globe" ? <Globe className="w-5 h-5" /> : <Link2 className="w-5 h-5" />;
      setLinks([...links, { id: newDB.ID.toString(), platform: "Custom", title: newDB.title, url: newDB.url, isActive: true, icon, linkType: "custom", isTemp: false }]);
      setShowCustomLinkDialog(false); setNewLinkTitle(""); setNewLinkUrl("");
      toast.success(t("toast.link_added"));
    }).catch(e => toast.error(t("toast.save_failed")));
  };

  const handleAddContact = () => {
    if (!newContactLabel || !newContactNumber) { toast.warning(t("toast.fill_all")); return; }
    const validation = validateInput('contact', newContactType, newContactNumber, t);
    if (!validation.valid) { toast.error(validation.message); return; }

    const payload = { title: newContactLabel, url: newContactNumber, category: "contact", platform: newContactType };
    fetchWithAuth("/links", { method: "POST", body: JSON.stringify(payload) }).then(res => {
      const newDB = res.data;
      // Icon Mapping untuk tipe kontak baru
      const icon = newContactType === "phone" ? <Phone className="w-5 h-5" /> :
        newContactType === "whatsapp" ? <MessageCircle className="w-5 h-5" /> :
          <Mail className="w-5 h-5" />;
      setContacts([...contacts, { id: newDB.ID.toString(), type: newContactType, number: newDB.url, label: newDB.title, isActive: true, icon, isTemp: false }]);
      setShowContactDialog(false); setNewContactLabel(""); setNewContactNumber("");
      toast.success(t("toast.contact_added"));
    }).catch(e => toast.error(t("toast.add_contact_failed")));
  };

  const saveContact = async (id: string) => {
    const currentContact = contacts.find(c => c.id === id); if (!currentContact) return;
    const validation = validateInput('contact', currentContact.type, editContactNumber, t);
    if (!validation.valid) { setInputError(true); toast.error(validation.message); return; }

    try {
      await fetchWithAuth(`/links/${id}`, { method: "PUT", body: JSON.stringify({ title: editContactLabel, url: editContactNumber }) });
      setContacts(prev => prev.map(c => c.id === id ? { ...c, label: editContactLabel, number: editContactNumber } : c));
      setEditingContactId(null); setInputError(false);
      toast.success(t("toast.contact_updated"));
    } catch (e) { toast.error(t("toast.contact_update_failed")); }
  };

  const cancelEditLink = (id: string) => {
    if (id.startsWith("temp-")) setLinks(prev => prev.filter(l => l.id !== id));
    setEditingLinkId(null); setInputError(false);
  };
  const startEditingLink = (l: LinkItem) => {
    setEditingLinkId(l.id);
    setEditTitle(l.title);
    setEditUrl(l.linkType === "social" ? extractUsername(l.platform, l.url) : l.url);
    setInputError(false);
  };
  const startEditingContact = (c: ContactItem) => { setEditingContactId(c.id); setEditContactLabel(c.label); setEditContactNumber(c.number); setInputError(false); };
  const cancelEditContact = () => { setEditingContactId(null); setInputError(false); };

  const handleOderNFC = () => {
    // 1. Validasi Profesional: Cek profil sebelum diijinkan order
    const totalLinks = links.length + contacts.length;
    const isProfileComplete = totalLinks > 0 && businessName.trim().length > 0;

    if (!isPublished || !isProfileComplete) {
      toast.warning(t("toast.incomplete_profile"), {
        description: t("toast.incomplete_desc"),
        action: {
          label: t("toast.edit_profile_action"),
          onClick: () => {
            setShowUpsellModal(false);
          }
        },
      });
      return;
    }

    // 2. Siapkan data
    const publicLink = getPublicProfileUrl(username);

    // 3. Bangun URL dengan Parameter
    const checkoutUrl = import.meta.env.VITE_GHL_CHECKOUT_URL || "https://app.gohighlevel.com/v2/preview/EroL2R6yaK9xzJXm7zE6";
    const urlObj = new URL(checkoutUrl);

    if (email) urlObj.searchParams.append("email", email);
    if (publicLink) urlObj.searchParams.append("profile_link", publicLink);

    // 4. Buka URL
    window.open(urlObj.toString(), '_blank');
  };

  const handlePublish = async () => {
    setSaving(true);
    try {
      const pendingProduct = getSelectedProduct();
      const ghlPayload = buildGhlPublishPayload({
        email,
        username,
        businessName,
        bio,
        photoUrl,
        links,
        contacts,
      });

      // Kirim payload ke backend /publish dan webhook GoHighLevel
      await fetchWithAuth("/publish", {
        method: "POST",
        body: JSON.stringify(ghlPayload),
      });

      // Kirim data langsung ke Webhook GoHighLevel (jika VITE_GHL_WEBHOOK_URL dikonfigurasi)
      await sendPublishDataToGHL(ghlPayload);

      const wasPublished = isPublished;
      setIsPublished(true);
      if (pendingProduct) {
        setSelectedProduct(pendingProduct);
        setShowProductPaymentModal(true);
      } else if (!wasPublished) {
        setShowUpsellModal(true);
      } else {
        toast.success(t("toast.publish_live"));
      }
    }
    catch (e) { toast.error(t("toast.publish_failed")); } finally { setSaving(false); }
  };

  const handleProceedToProductPayment = () => {
    if (!selectedProduct) return;
    const paymentUrl = buildProductPaymentUrl(selectedProduct);
    clearSelectedProduct();
    window.location.href = paymentUrl;
  };

  const handleSkipToDashboard = () => {
    clearSelectedProduct();
    setSelectedProduct(null);
    setShowProductPaymentModal(false);
    navigate("/dashboard");
  };

  const handleSaveDraft = () => toast.info(t("toast.draft_saved"));

  // --- RENDER HELPERS ---
  const renderLinkCard = (link: LinkItem) => (
    <div key={link.id} className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 sm:p-4 bg-white border border-gray-200 rounded-xl hover:border-gray-300 transition-colors shadow-sm">
      <div className="flex items-center gap-3 flex-1 w-full min-w-0">
        <div className="flex-shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100">
          {link.icon}
        </div>

        <div className="flex-1 min-w-0 w-full">
          {editingLinkId === link.id ? (
            <div className="flex flex-col gap-2 w-full">
              <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="h-9 sm:h-10 px-3 rounded-lg text-sm w-full" placeholder={t("links.title_label")} />
              <div className="relative w-full">
                {link.linkType === "social" ? (
                  <div
                    className={`flex items-stretch rounded-lg overflow-hidden border transition-[color,box-shadow] bg-white w-full ${inputError
                      ? "border-red-500 focus-within:ring-red-500/20 focus-within:ring-[3px] focus-within:border-red-500"
                      : "border-gray-200 focus-within:ring-blue-500/20 focus-within:ring-[3px] focus-within:border-blue-500"
                      }`}
                  >
                    <span className="flex items-center px-3 text-xs text-gray-500 font-medium select-none bg-gray-50 border-r border-gray-200 whitespace-nowrap">
                      {SOCIAL_PREFIXES[link.platform.toLowerCase()] || ""}
                    </span>
                    <input
                      value={editUrl}
                      onChange={(e) => {
                        const cleaned = cleanInputUsername(link.platform, e.target.value);
                        setEditUrl(cleaned);
                        setInputError(false);
                      }}
                      className="flex h-9 sm:h-10 w-full min-w-0 px-3 text-sm bg-transparent outline-none border-none focus:outline-none focus:ring-0 placeholder:text-gray-400"
                      placeholder="username"
                      autoFocus
                    />
                  </div>
                ) : (
                  <Input value={editUrl} onChange={(e) => { setEditUrl(e.target.value); setInputError(false); }} className={`h-9 sm:h-10 px-3 rounded-lg text-sm w-full ${inputError ? "border-red-500 ring-red-500" : ""}`} placeholder={PLACEHOLDERS[link.platform.toLowerCase()] || "https://"} autoFocus />
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col min-w-0">
              <p className="font-semibold text-gray-900 truncate text-sm sm:text-base">{link.title}</p>
              <p className="text-xs text-gray-500 truncate mt-0.5">
                {link.linkType === "social" && link.url
                  ? `@${extractUsername(link.platform, link.url)}`
                  : (link.url || t("links.no_url_set"))}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-1 mt-2 sm:mt-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-gray-100 w-full sm:w-auto">
        {editingLinkId === link.id ? (
          <>
            <Button size="sm" onClick={() => saveLink(link.id)} className="h-8 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs"><Check className="w-3.5 h-3.5 mr-1" /> {t("links.save")}</Button>
            <Button size="sm" variant="ghost" onClick={() => cancelEditLink(link.id)} className="h-8 px-3 text-gray-600 hover:bg-gray-100 rounded-lg text-xs"><X className="w-3.5 h-3.5 mr-1" /> {t("links.cancel")}</Button>
          </>
        ) : (
          <>
            <div className="flex items-center mr-2">
              <Switch checked={link.isActive} onCheckedChange={() => toggleItem(link.id, 'link')} className="scale-90" />
            </div>
            <div className="h-4 w-px bg-gray-200 mx-1 hidden sm:block"></div>
            <Button variant="ghost" size="icon" onClick={() => startEditingLink(link)} className="h-8 w-8 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"><Edit className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" onClick={() => requestDelete(link.id, 'link')} className="h-8 w-8 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></Button>
          </>
        )}
      </div>
    </div>
  );

  const renderContactCard = (contact: ContactItem) => (
    <div key={contact.id} className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 sm:p-4 bg-white border border-gray-200 rounded-xl hover:border-gray-300 transition-colors shadow-sm">
      <div className="flex items-center gap-3 flex-1 w-full min-w-0">
        {/* FIX: Add Email color styling */}
        <div className={`flex-shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center border 
            ${contact.type === "whatsapp" ? "bg-green-50 text-green-600 border-green-100" :
            contact.type === "email" ? "bg-red-50 text-red-500 border-red-100" :
              "bg-blue-50 text-blue-600 border-blue-100"}`}>
          {contact.icon}
        </div>
        <div className="flex-1 min-w-0 w-full">
          {editingContactId === contact.id ? (
            <div className="flex flex-col gap-2 w-full">
              <Input value={editContactLabel} onChange={(e) => setEditContactLabel(e.target.value)} className="h-9 sm:h-10 px-3 rounded-lg text-sm w-full" placeholder={t("contacts.label_label")} />
              <Input
                value={editContactNumber}
                onChange={(e) => {
                  let val = e.target.value;
                  // Terapkan filter yang sama saat mode edit
                  if (contact.type === "phone" || contact.type === "whatsapp") {
                    val = val.replace(/[^0-9+\-()\s]/g, "");
                  }
                  setEditContactNumber(val);
                  setInputError(false);
                }}
                className={`h-9 sm:h-10 px-3 rounded-lg text-sm w-full ${inputError ? "border-red-500 ring-red-500" : ""}`}
                placeholder={PLACEHOLDERS[contact.type] || "+1 ..."}
              />
            </div>
          ) : (
            <div className="flex flex-col min-w-0">
              <p className="font-semibold text-gray-900 truncate text-sm sm:text-base">{contact.label}</p>
              <p className="text-xs text-gray-500 truncate mt-0.5">{contact.number}</p>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-1 mt-2 sm:mt-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-gray-100 w-full sm:w-auto">
        {editingContactId === contact.id ? (
          <>
            <Button size="sm" onClick={() => saveContact(contact.id)} className="h-8 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs"><Check className="w-3.5 h-3.5 mr-1" /> {t("links.save")}</Button>
            <Button size="sm" variant="ghost" onClick={cancelEditContact} className="h-8 px-3 text-gray-600 hover:bg-gray-100 rounded-lg text-xs"><X className="w-3.5 h-3.5 mr-1" /> {t("links.cancel")}</Button>
          </>
        ) : (
          <>
            <div className="flex items-center mr-1">
              <Switch checked={contact.isActive} onCheckedChange={() => toggleItem(contact.id, 'contact')} className="scale-75 sm:scale-90" />
            </div>
            <div className="h-4 w-px bg-gray-200 mx-1 hidden sm:block"></div>
            <Button variant="ghost" size="icon" onClick={() => startEditingContact(contact)} className="h-8 w-8 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"><Edit className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" onClick={() => requestDelete(contact.id, 'contact')} className="h-8 w-8 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></Button>
          </>
        )}
      </div>
    </div>
  );

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-blue-600" /></div>;

  const socialLinks = links.filter(l => l.linkType === "social");
  const customLinks = links.filter(l => l.linkType === "custom");

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 overflow-x-hidden w-full">
      <Toaster position="top-center" richColors />

      <Dialog open={!!itemToDelete} onOpenChange={(open) => !open && setItemToDelete(null)}>
        <DialogContent className="w-[90%] sm:max-w-[400px] rounded-xl p-6">
          <DialogHeader className="mb-4">
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="h-12 w-12 rounded-full bg-red-50 flex items-center justify-center ring-4 ring-red-50/50">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold text-gray-900">{t("actions.delete_title")}</DialogTitle>
                <DialogDescription className="mt-2 text-gray-500 text-sm">
                  {t("actions.delete_desc")}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <DialogFooter className="flex flex-col sm:flex-row gap-3 w-full">
            <Button variant="outline" onClick={() => setItemToDelete(null)} disabled={isDeleting} className="w-full sm:flex-1 h-11 rounded-xl border-gray-200 text-gray-700 font-medium hover:bg-gray-50 order-2 sm:order-1">
              {t("actions.cancel_btn")}
            </Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={isDeleting} className="w-full sm:flex-1 h-11 bg-red-600 hover:bg-red-700 rounded-xl font-medium shadow-sm shadow-red-200 order-1 sm:order-2">
              {isDeleting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : t("actions.delete_btn")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <nav className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-sm w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2 sm:gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="text-gray-600 hover:bg-gray-100 rounded-xl"><ArrowLeft className="w-5 h-5" /></Button>
              <button
                type="button"
                onClick={() => navigate("/")}
                className="flex items-center gap-2 cursor-pointer hover:opacity-85 transition-opacity"
                aria-label="Go to home page"
              >
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-md shadow-blue-200"><Link2 className="w-4 h-4 sm:w-5 sm:h-5 text-white" /></div>
                <span className="text-lg sm:text-xl font-bold text-gray-900 hidden sm:inline tracking-tight">{t("brand.name")}</span>
              </button>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <Button onClick={() => navigate(`/preview/${username}`)} variant="outline" className="border-gray-200 text-gray-700 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 rounded-xl hidden sm:flex h-10 px-4 font-medium transition-all"><Eye className="w-4 h-4 mr-2" /> {t("profile.live_preview")}</Button>
              <Button onClick={() => navigate(`/preview/${username}`)} variant="outline" size="icon" className="border-gray-200 rounded-xl flex sm:hidden h-10 w-10"><Eye className="w-5 h-5 text-gray-600" /></Button>

              <div className="h-8 w-px bg-gray-200 mx-1 hidden sm:block"></div>

              <Avatar className="h-9 w-9 sm:h-10 sm:w-10 ring-2 ring-white shadow-sm cursor-pointer hover:ring-blue-100 transition-all">
                <AvatarImage src={resolveAvatarUrl(photoUrl, imgKey)} className="object-cover" alt={businessName} />
                <AvatarFallback className="bg-gradient-to-br from-blue-600 to-purple-600 text-white font-medium">{getInitials(businessName)}</AvatarFallback>
              </Avatar>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  localStorage.removeItem("authToken");
                  navigate("/");
                }}
                className="text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-xl h-10 w-10 ml-1"
              >
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 w-full">
        {selectedProduct && (
          <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-amber-950">
                  Selected: {selectedProduct.name} ({selectedProduct.variant}) — {selectedProduct.priceFormatted}
                </p>
                <p className="text-xs text-amber-800">
                  Set up your profile details &amp; links below, then click <strong>Publish Changes</strong> to proceed to payment.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                clearSelectedProduct();
                setSelectedProduct(null);
              }}
              className="text-xs font-semibold text-amber-800 hover:text-amber-950 underline self-start sm:self-center cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">{t("profile.header_title")}</h1>
            <p className="text-sm sm:text-base text-gray-500 mt-1">{t("profile.header_desc")}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-6">
            <Card className="border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden sticky top-24 z-10">
              <div className="h-24 bg-gradient-to-r from-blue-500 to-purple-600 opacity-90"></div>
              <CardContent className="px-6 pb-8 -mt-10 relative">
                <ProfileSettingsForm
                  businessName={businessName}
                  setBusinessName={setBusinessName}
                  bio={bio}
                  setBio={setBio}
                  photoUrl={photoUrl}
                  setPhotoUrl={setPhotoUrl}
                  username={username}
                  updatingProfile={updatingProfile}
                  onSave={handleUpdateProfileInfo}
                  loading={loading}
                />
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-8 space-y-8">
            {/* Social Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2"><Share2 className="w-5 h-5 text-blue-500" /> {t("links.social_title")}</h3>
                <Dialog open={showSocialDialog} onOpenChange={setShowSocialDialog}>
                  <DialogTrigger asChild><Button variant="outline" className="h-9 px-4 rounded-xl border-dashed border-2 border-gray-300 text-gray-600 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-all text-xs sm:text-sm"><Plus className="w-4 h-4 mr-1.5" /> {t("links.add_social_btn")}</Button></DialogTrigger>
                  <DialogContent className="w-[95%] sm:max-w-2xl rounded-2xl p-6">
                    <DialogHeader>
                      <DialogTitle className="text-xl">{t("links.add_social_modal_title")}</DialogTitle>
                      <DialogDescription>{t("links.add_social_modal_desc")}</DialogDescription>
                    </DialogHeader>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 py-4">
                      {socialPlatforms.map((p) => (
                        <button key={p.name} onClick={() => handleAddSocialClick(p)} className="flex flex-col items-center gap-3 p-4 border-2 border-gray-100 rounded-xl hover:border-blue-500 hover:bg-blue-50/50 transition-all group">
                          <div className={`p-3 rounded-full bg-gray-50 group-hover:bg-white transition-colors`}>{p.icon}</div>
                          <span className="text-sm font-medium text-gray-700 group-hover:text-blue-700">{p.name}</span>
                        </button>
                      ))}
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              <div className="space-y-3">
                {socialLinks.length > 0 ? socialLinks.map(renderLinkCard) :
                  <div className="text-center py-10 border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50/50">
                    <p className="text-gray-400 text-sm font-medium">{t("links.no_social")}</p>
                  </div>
                }
              </div>
            </div>

            {/* Custom Links Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2"><Link2 className="w-5 h-5 text-purple-500" /> {t("links.custom_title")}</h3>
                <Dialog open={showCustomLinkDialog} onOpenChange={setShowCustomLinkDialog}>
                  <DialogTrigger asChild><Button variant="outline" className="h-9 px-4 rounded-xl border-dashed border-2 border-gray-300 text-gray-600 hover:border-purple-400 hover:text-purple-600 hover:bg-purple-50 transition-all text-xs sm:text-sm"><Plus className="w-4 h-4 mr-1.5" /> {t("links.add_custom_btn")}</Button></DialogTrigger>
                  <DialogContent className="w-[95%] sm:max-w-md rounded-2xl p-6">
                    <DialogHeader>
                      <DialogTitle className="text-xl">{t("links.add_custom_modal_title")}</DialogTitle>
                      <DialogDescription>{t("links.add_custom_modal_desc")}</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2"><Label>{t("links.title_label")}</Label><Input value={newLinkTitle} onChange={(e) => setNewLinkTitle(e.target.value)} className="h-11 rounded-xl" placeholder={t("links.title_placeholder")} /></div>
                      <div className="space-y-2"><Label>{t("links.url_label")}</Label><Input value={newLinkUrl} onChange={(e) => setNewLinkUrl(e.target.value)} className="h-11 rounded-xl" placeholder={t("links.url_placeholder")} /></div>
                      <Button onClick={handleAddCustom} className="w-full h-11 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium mt-2">{t("links.add_custom_btn")}</Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              <div className="space-y-3">
                {customLinks.length > 0 ? customLinks.map(renderLinkCard) :
                  <div className="text-center py-10 border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50/50">
                    <p className="text-gray-400 text-sm font-medium">{t("links.no_custom")}</p>
                  </div>
                }
              </div>
            </div>

            {/* CONTACTS */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2"><Phone className="w-5 h-5 text-green-500" /> {t("contacts.title")}</h3>
                <Dialog open={showContactDialog} onOpenChange={setShowContactDialog}>
                  <DialogTrigger asChild><Button variant="outline" className="h-9 px-4 rounded-xl border-dashed border-2 border-gray-300 text-gray-600 hover:border-green-400 hover:text-green-600 hover:bg-green-50 transition-all text-xs sm:text-sm"><Plus className="w-4 h-4 mr-1.5" /> {t("contacts.add_btn")}</Button></DialogTrigger>
                  <DialogContent className="w-[95%] sm:max-w-md rounded-2xl p-6">
                    <DialogHeader>
                      <DialogTitle className="text-xl">{t("contacts.modal_title")}</DialogTitle>
                      <DialogDescription>{t("contacts.modal_desc")}</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      {/* FIX: Dropdown sudah support email */}
                      <div className="space-y-2"><Label>{t("contacts.type_label")}</Label><Select value={newContactType} onValueChange={(v: any) => setNewContactType(v)}><SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="phone">{t("contacts.type_phone")}</SelectItem><SelectItem value="whatsapp">{t("contacts.type_whatsapp")}</SelectItem><SelectItem value="email">{t("contacts.type_email")}</SelectItem></SelectContent></Select></div>
                      <div className="space-y-2"><Label>{t("contacts.label_label")}</Label><Input value={newContactLabel} onChange={(e) => setNewContactLabel(e.target.value)} className="h-11 rounded-xl" placeholder={t("contacts.label_placeholder")} /></div>
                      <div className="space-y-2"><Label>{t("contacts.detail_label")}</Label>
                        <Input
                          value={newContactNumber}
                          onChange={(e) => {
                            let val = e.target.value;
                            // Jika Phone atau WA, filter hanya boleh angka, plus, spasi, dash, dan kurung
                            if (newContactType === "phone" || newContactType === "whatsapp") {
                              val = val.replace(/[^0-9+\-()\s]/g, "");
                            }
                            setNewContactNumber(val);
                          }}
                          className="h-11 rounded-xl"
                          placeholder={PLACEHOLDERS[newContactType]}
                        />
                        <p className="text-[10px] text-gray-400">{t("contacts.detail_hint")}</p>
                      </div>
                      <Button onClick={handleAddContact} className="w-full h-11 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium mt-2">{t("contacts.add_btn")}</Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              <div className="space-y-3">
                {contacts.length > 0 ? contacts.map(renderContactCard) :
                  <div className="text-center py-10 border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50/50">
                    <p className="text-gray-400 text-sm font-medium">{t("contacts.no_contacts")}</p>
                  </div>
                }
              </div>
            </div>

          </div>
        </div>

        {/* BOTTOM FLOATING ACTION BAR */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 z-50 flex gap-3 shadow-top md:static md:bg-transparent md:border-0 md:shadow-none md:p-0 md:mt-12 md:justify-end">
          <Button onClick={handleSaveDraft} disabled={saving} variant="outline" className="flex-1 md:flex-none h-12 md:px-8 border-gray-300 text-gray-700 hover:bg-gray-50 rounded-xl font-medium transition-all">{saving ? t("actions.saving") : t("actions.save_draft")}</Button>
          <Button onClick={handlePublish} disabled={saving} className="flex-1 md:flex-none h-12 md:px-10 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl font-medium shadow-lg shadow-blue-200 transition-all active:scale-[0.98]">{t("actions.publish_changes")}</Button>
        </div>
        <div className="h-20 md:hidden"></div>

      </main>

      {/* Selected Product Payment Popup after Publish */}
      {showProductPaymentModal && selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in-0 duration-200">
          <div className="w-full max-w-4xl relative animate-in fade-in-0 zoom-in-95 duration-200">
            <SelectedProductPaymentModal
              product={selectedProduct}
              onProceedPayment={handleProceedToProductPayment}
              onSkipToDashboard={handleSkipToDashboard}
            />
          </div>
        </div>
      )}

      {/* Full-Screen Overlay Modal for Profile Completion / First Publish */}
      {showUpsellModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in-0 duration-200">
          <div className="w-full max-w-4xl relative animate-in fade-in-0 zoom-in-95 duration-200">
            <NfcUpsellCard
              isModal={true}
              onClose={() => setShowUpsellModal(false)}
              onOrder={handleOderNFC}
            />
          </div>
        </div>
      )}
    </div>
  );
}
