import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/app/components/ui/avatar";
import { Badge } from "@/app/components/ui/badge";
import { Input } from "@/app/components/ui/input";
import {
  Link2, User, Edit, ExternalLink, LogOut, Loader2, Eye, Copy, Check, Globe,
  Download, Nfc, ArrowRight, CheckCircle2, ShieldCheck, Play, HelpCircle
} from "lucide-react";

import { QRCodeCanvas } from "qrcode.react";
import { toast, Toaster } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/app/components/ui/dialog";
import { NfcUpsellCard } from "@/app/components/NfcUpsellCard";
import { SelectedProductPaymentModal } from "@/app/components/SelectedProductPaymentModal";
import { DashboardProductCards } from "@/app/components/DashboardProductCards";
import { LanguageSwitcher } from "@/app/components/LanguageSwitcher";
import { buildGhlPublishPayload, sendPublishDataToGHL } from "@/lib/ghlService";
import { getPublicProfileUrl } from "@/lib/publicUrl";
import {
  getSelectedProduct,
  clearSelectedProduct,
  buildProductPaymentUrl,
  resolvePurchasedProducts,
  PurchasedProductsStatus,
  VoxProduct,
} from "@/lib/voxProducts";

interface DashboardData {
  business_name: string;
  username: string;
  email: string;
  photo_url: string;
  is_published: boolean;
  total_links: number;
  active_links: number;
  purchased_products?: string | string[] | Partial<PurchasedProductsStatus> | null;
}

export function DashboardPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showUpsellModal, setShowUpsellModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<VoxProduct | null>(() => getSelectedProduct());
  const [showProductPaymentModal, setShowProductPaymentModal] = useState(false);

  const [ApiUrl] = useState(import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/");
  const [GhlCheckoutUrl] = useState(import.meta.env.VITE_GHL_CHECKOUT_URL || "https://app.gohighlevel.com/v2/preview/EroL2R6yaK9xzJXm7zE6");
  const [cacheBuster] = useState(Date.now());
  const [tutorialVideoUrl, setTutorialVideoUrl] = useState("https://drive.google.com/file/d/1fgtU1zfmYPfTwP4AYKSxtDy7gSl9VB_0/view");
  const [isVideoPortrait, setIsVideoPortrait] = useState(true);

  // Link Tutorial: Portrait (Mobile) & Landscape (Desktop)
  const MOBILE_VIDEO_URL = "https://drive.google.com/file/d/1fgtU1zfmYPfTwP4AYKSxtDy7gSl9VB_0/view";
  const DESKTOP_VIDEO_URL = "https://drive.google.com/file/d/1IXJYUeUFfEAoFg-hGU2uig9FFDT7nEwS/view"; // Silakan ganti dengan link landscape

  useEffect(() => {
    const handleResize = () => {
      const isMobile = window.innerWidth < 768;
      setTutorialVideoUrl(isMobile ? MOBILE_VIDEO_URL : DESKTOP_VIDEO_URL);
      setIsVideoPortrait(isMobile);
    };

    handleResize(); // Initial check
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("authToken");
      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const res = await fetch(`${ApiUrl}api/dashboard`, {
          headers: { "Authorization": `Bearer ${token}` },
        });

        if (res.ok) {
          const json = await res.json();
          setData(json.data);
        } else {
          console.error("Failed to fetch dashboard data");
          if (res.status === 401) handleLogout();
        }
      } catch (error) {
        console.error("Error connecting to server:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate, ApiUrl]);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    navigate("/");
  };

  const handleManageLinks = () => {
    navigate("/profile-links");
  };

  const handlePublish = async () => {
    setPublishing(true);
    const token = localStorage.getItem("authToken");
    const pendingProduct = getSelectedProduct();
    try {
      const ghlPayload = buildGhlPublishPayload({
        email: data?.email || "",
        username: data?.username || "",
        businessName: data?.business_name || "",
        bio: "",
        photoUrl: data?.photo_url || "",
        links: [],
        contacts: [],
      });

      const res = await fetch(`${ApiUrl}api/publish`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(ghlPayload)
      });

      await sendPublishDataToGHL(ghlPayload);

      if (res.ok) {
        const wasPublishedBefore = data?.is_published;
        if (data) setData({ ...data, is_published: true });

        if (pendingProduct) {
          setSelectedProduct(pendingProduct);
          setShowProductPaymentModal(true);
        } else if (!wasPublishedBefore) {
          setShowUpsellModal(true);
        } else {
          toast.success("Success! Your page is updated.");
        }
      } else {
        toast.error("Failed to publish.");
      }
    } catch (error) {
      toast.error("Error connecting to server.");
    } finally {
      setPublishing(false);
    }
  };

  const handleProceedToProductPayment = () => {
    if (!selectedProduct) return;
    const paymentUrl = buildProductPaymentUrl(selectedProduct);
    clearSelectedProduct();
    window.location.href = paymentUrl;
  };

  const handleSkipProductPayment = () => {
    clearSelectedProduct();
    setSelectedProduct(null);
    setShowProductPaymentModal(false);
  };

  const getPublicLink = () => getPublicProfileUrl(data?.username);

  const handleViewPublicPage = () => {
    const url = getPublicLink();
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleCopyLink = () => {
    const url = getPublicLink();
    if (url) {
      navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleOderNFC = () => {
    // 1. Validasi Profesional: Cek profil sebelum diijinkan order
    const isProfileComplete = data && data.total_links > 0 && data.business_name.length > 0;

    if (!data?.is_published || !isProfileComplete) {
      toast.warning("Profile incomplete!", {
        description: "Please complete your profile information and publish your page before ordering your NFC card.",
        action: {
          label: "Edit Profile",
          onClick: () => navigate("/profile-links")
        },
      });
      return;
    }

    // 2. Siapkan data
    const currentEmail = data?.email || "";
    const publicLink = getPublicLink();

    // Kita parsing URL dari ENV
    // 3. Bangun URL dengan Parameter
    // Pastikan key (email, profile_link) sesuai dengan nama field di GHL Form Anda
    const urlObj = new URL(GhlCheckoutUrl);

    // Menambahkan parameter yang diminta
    if (currentEmail) urlObj.searchParams.append("email", currentEmail);
    if (publicLink) urlObj.searchParams.append("profile_link", publicLink);

    // Tambahkan parameter notrack asli dari link Anda
    // urlObj.searchParams.append("notrack", "true");

    // 4. Buka URL
    window.open(urlObj.toString(), '_blank');
  }

  const downloadQRCode = () => {
    const canvas = document.getElementById("qr-code-canvas") as HTMLCanvasElement;
    if (canvas) {
      const pngUrl = canvas.toDataURL("image/png").replace("image/png", "image/octet-stream");
      let downloadLink = document.createElement("a");
      downloadLink.href = pngUrl;
      downloadLink.download = `${data?.username}-qrcode.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    }
  };

  const getInitials = (name: string) => {
    return name
      ? name.split(" ").map((n) => n[0]).join("").substring(0, 2).toUpperCase()
      : "SC";
  };

  const resolveAvatarUrl = (photoUrl?: string) => {
    if (!photoUrl) return undefined;
    let finalUrl = photoUrl;
    if (!photoUrl.startsWith("http://") && !photoUrl.startsWith("https://")) {
      finalUrl = `https://${photoUrl}`;
    }
    return `${finalUrl}?t=${cacheBuster}`;
  };

  // Helper to detect and convert Google Drive Links
  const getEmbedUrl = (url: string) => {
    if (url.includes("drive.google.com")) {
      let fileId = "";
      if (url.includes("/file/d/")) {
        fileId = url.split("/file/d/")[1].split("/")[0];
      } else if (url.includes("id=")) {
        fileId = url.split("id=")[1].split("&")[0];
      }
      return fileId ? `https://drive.google.com/file/d/${fileId}/preview` : url;
    }
    return url;
  };

  const isDriveLink = tutorialVideoUrl.includes("drive.google.com");

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin text-purple-600 mx-auto mb-4" />
          <p className="text-gray-500">{t("dashboard.loading")}</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 pb-12">
      <Toaster position="top-center" richColors />
      {/* Top Navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="flex items-center gap-2 cursor-pointer hover:opacity-85 transition-opacity"
              aria-label="Go to home page"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-sm">
                <Link2 className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900 tracking-tight hidden sm:block">{t("brand.name")}</span>
            </button>

            <div className="flex items-center gap-4">
              <LanguageSwitcher variant="light" />
              <div className="hidden md:block text-right">
                <p className="text-sm font-medium text-gray-900">{data.business_name}</p>
                <p className="text-xs text-gray-500">@{data.username}</p>
              </div>
              <Avatar className="h-10 w-10 ring-2 ring-gray-100 cursor-pointer">
                <AvatarImage src={resolveAvatarUrl(data.photo_url)} alt={data.business_name} className="object-cover" />
                <AvatarFallback className="bg-gradient-to-br from-blue-600 to-purple-600 text-white font-medium">
                  {getInitials(data.business_name)}
                </AvatarFallback>
              </Avatar>
              <Button variant="ghost" size="icon" onClick={handleLogout} className="text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-xl">
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-2 tracking-tight">
            {t("dashboard.welcome_user", { name: data.business_name })}
          </h1>
          <p className="text-base md:text-lg text-gray-600 font-medium">
            {t("dashboard.subtitle")}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Status Card */}
          <Card className="border-gray-200 shadow-md hover:shadow-lg transition-shadow duration-300 rounded-2xl">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-bold text-gray-800">{t("dashboard.profile_status")}</CardTitle>
                <Badge variant="secondary" className={`px-3 py-1 text-xs font-semibold ${data.is_published ? "bg-green-100 text-green-700 border-transparent" : "bg-yellow-100 text-yellow-700 border-transparent"}`}>
                  {data.is_published ? t("dashboard.status_published") : t("dashboard.status_draft")}
                </Badge>
              </div>
              <CardDescription className="text-gray-500 font-medium">
                {data.is_published ? t("dashboard.status_desc_live") : t("dashboard.status_desc_draft")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50/80 rounded-xl border border-gray-100">
                  <div>
                    <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">{t("dashboard.total_links")}</p>
                    <p className="text-3xl font-black text-gray-900 leading-none">{data.total_links}</p>
                  </div>
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm border border-gray-100">
                    <ExternalLink className="w-5 h-5 text-gray-400" />
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 bg-blue-50/80 rounded-xl border border-blue-100">
                  <div>
                    <p className="text-sm font-semibold text-blue-600 uppercase tracking-wider mb-1">{t("dashboard.active_links")}</p>
                    <p className="text-3xl font-black text-blue-900 leading-none">{data.active_links}</p>
                  </div>
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm border border-blue-100">
                    <Link2 className="w-5 h-5 text-blue-500" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions Card */}
          <Card className="border-gray-200 shadow-md hover:shadow-lg transition-shadow duration-300 rounded-2xl flex flex-col">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-bold text-gray-800">{t("dashboard.quick_actions")}</CardTitle>
              <CardDescription className="text-gray-500 font-medium">{t("dashboard.manage_identity")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 flex-1 flex flex-col justify-end">
              {/* Tutorial Button Trigger */}
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="w-full h-14 bg-white border-2 border-blue-200 hover:bg-blue-50 text-blue-700 rounded-xl justify-start font-semibold transition-all text-base" variant="outline">
                    <Play className="w-5 h-5 mr-3 text-blue-600" />
                    {t("dashboard.watch_tutorial")}
                  </Button>
                </DialogTrigger>
                <DialogContent className={`w-[95%] ${isVideoPortrait ? "sm:max-w-[360px] aspect-[9/16]" : "sm:max-w-[800px] aspect-video"} rounded-3xl p-0 overflow-hidden border-none bg-black transition-all duration-300`}>
                  <DialogHeader className="sr-only">
                    <DialogTitle>Tutorial Video</DialogTitle>
                    <DialogDescription>Watch this short video to learn how to use the app.</DialogDescription>
                  </DialogHeader>
                  <div className="relative w-full h-full bg-black flex items-center justify-center">
                    {isDriveLink ? (
                      <iframe
                        src={getEmbedUrl(tutorialVideoUrl)}
                        className="w-full h-full border-none shadow-2xl"
                        allow="autoplay"
                        allowFullScreen
                      ></iframe>
                    ) : (
                      <video
                        src={tutorialVideoUrl}
                        controls
                        className="w-full h-full object-contain"
                        poster="/voxcard.webp"
                        autoPlay
                      >
                        Your browser does not support the video tag.
                      </video>
                    )}
                  </div>
                </DialogContent>
              </Dialog>

              <Button onClick={handleManageLinks} className="w-full h-14 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl justify-start font-semibold shadow-md active:scale-[0.98] transition-all text-base">
                <Edit className="w-5 h-5 mr-3" />
                {t("dashboard.edit_profile")}
              </Button>
              <Button onClick={handleViewPublicPage} disabled={!data.is_published} className="w-full h-14 bg-white border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-800 rounded-xl justify-start font-semibold transition-all text-base" variant="outline">
                {data.is_published ? <Eye className="w-5 h-5 mr-3 text-gray-500" /> : <User className="w-5 h-5 mr-3 text-gray-400" />}
                {t("dashboard.view_public")}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* LOGIC CONDITIONAL PUBLISH / LIVE CARD */}
        {data.is_published ? (
          <Card className="border border-green-200 bg-gradient-to-r from-green-50 to-emerald-50 shadow-md rounded-2xl overflow-hidden mb-12">
            <CardContent className="p-6 md:p-8">
              <div className="flex flex-col md:flex-row gap-8 items-center md:items-start justify-between">
                <div className="flex-1 w-full space-y-5">
                  <div>
                    <h3 className="text-2xl font-extrabold text-gray-900 mb-2 flex items-center gap-2 tracking-tight">
                      <Globe className="w-6 h-6 text-green-500" />
                      Your Page is Live!
                    </h3>
                    <p className="text-gray-600 font-medium">
                      Share your smart card link or QR Code with your audience.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Input
                        readOnly
                        value={getPublicLink()}
                        className="h-12 bg-white border-2 border-gray-200 text-gray-700 font-semibold pr-12 rounded-xl focus-visible:ring-green-500 text-base"
                      />
                      <div className="absolute right-3 top-3.5 text-green-500 pointer-events-none">
                        <Link2 className="w-5 h-5 opacity-80" />
                      </div>
                    </div>
                    <Button onClick={handleCopyLink} className="h-12 px-6 bg-gray-900 hover:bg-black text-white rounded-xl font-semibold min-w-[130px] shadow-md transition-all active:scale-[0.98]">
                      {copied ? <><Check className="w-4 h-4 mr-2 text-green-400" /> Copied</> : <><Copy className="w-4 h-4 mr-2" /> Copy Link</>}
                    </Button>
                    {publishing && <Button disabled className="h-12 px-6 bg-green-600 text-white rounded-xl"><Loader2 className="w-4 h-4 animate-spin" /></Button>}
                  </div>
                </div>

                <div className="flex flex-col items-center bg-white p-4 rounded-2xl shadow-sm border border-gray-100 shrink-0">
                  <div className="bg-white p-2 rounded-xl mb-3 border border-gray-100">
                    <QRCodeCanvas id="qr-code-canvas" value={getPublicLink()} size={110} level={"H"} includeMargin={false} />
                  </div>
                  <Button onClick={downloadQRCode} variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 font-semibold w-full rounded-lg">
                    <Download className="w-4 h-4 mr-2" /> Save QR
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 shadow-md rounded-2xl mb-12">
            <CardContent className="p-6 md:p-8">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="text-center md:text-left">
                  <h3 className="text-2xl font-extrabold text-gray-900 mb-2 tracking-tight">
                    {t("dashboard.ready_publish")}
                  </h3>
                  <p className="text-gray-600 font-medium">
                    {t("dashboard.publish_desc")}
                  </p>
                </div>
                <Button size="lg" onClick={handlePublish} disabled={publishing} className="h-14 px-8 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl font-bold shadow-lg shadow-blue-200 text-lg whitespace-nowrap active:scale-[0.98] transition-transform">
                  {publishing ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> {t("dashboard.publishing")}</> : t("dashboard.publish_btn")}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* --- NEW SECTION: UPSELL NFC CARD (HIDDEN) --- */}
        {/* <NfcUpsellCard onOrder={handleOderNFC} /> */}
        {/* --- END NEW SECTION --- */}

        {/* --- 3 VOXCARD CORE PRODUCTS IN 1 ROW --- */}
        <DashboardProductCards
          purchasedStatus={resolvePurchasedProducts(data.purchased_products)}
        />

      </main>

      {/* Selected Product Payment Popup after Publish */}
      {showProductPaymentModal && selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in-0 duration-200">
          <div className="w-full max-w-4xl relative animate-in fade-in-0 zoom-in-95 duration-200">
            <SelectedProductPaymentModal
              product={selectedProduct}
              onProceedPayment={handleProceedToProductPayment}
              onSkipToDashboard={handleSkipProductPayment}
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
