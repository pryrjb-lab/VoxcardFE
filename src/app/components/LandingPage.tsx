import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { User, LogIn, UserPen, LayoutDashboard, LogOut, ChevronDown } from "lucide-react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import "@/styles/landingPage.css";
import { saveSelectedProduct, VOX_PRODUCTS, VoxProductId } from "@/lib/voxProducts";

interface HeaderUserInfo {
  email: string;
  username: string;
  photoUrl: string;
  businessName: string;
}

const resolveAvatarUrl = (url?: string): string => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("blob:")) {
    return url;
  }
  return `https://${url}`;
};

const stripEmailDomain = (value?: string): string => {
  return (value || "").trim().replace(/@.*$/, "");
};

const getInitials = (businessName?: string, email?: string): string => {
  const cleanedName = (businessName || "").trim();
  if (cleanedName) {
    return cleanedName
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .substring(0, 2)
      .toUpperCase();
  }
  const cleanedEmail = (email || "").trim();
  if (cleanedEmail) {
    return cleanedEmail.substring(0, 2).toUpperCase();
  }
  return "U";
};

export function LandingPage() {
  const navigate = useNavigate();
  const rootRef = useRef<HTMLDivElement>(null);
  const shopRef = useRef<HTMLElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const [scrolled, setScrolled] = useState(false);
  const [navShopVisible, setNavShopVisible] = useState(false);
  const [stickyOn, setStickyOn] = useState(false);
  const [cardColor, setCardColor] = useState<"black" | "white">("black");
  const [duoIndex, setDuoIndex] = useState<0 | 1>(0);

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => Boolean(localStorage.getItem("authToken")));
  const [userInfo, setUserInfo] = useState<HeaderUserInfo | null>(null);
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const touchStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const handleSelectProduct = (productId: VoxProductId) => {
    saveSelectedProduct(productId);
    const token = localStorage.getItem("authToken");
    if (token) {
      navigate("/profile-links");
    } else {
      navigate("/login", { state: { fromProduct: true, productId } });
    }
  };

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 10);
      setNavShopVisible(y > window.innerHeight * 0.6);

      if (shopRef.current) {
        const shopRect = shopRef.current.getBoundingClientRect();
        const inShop = shopRect.top < window.innerHeight && shopRect.bottom > 0;
        setStickyOn(y > window.innerHeight * 0.8 && !inShop);
      } else {
        setStickyOn(y > window.innerHeight * 0.8);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const revealElements = Array.from(root.querySelectorAll(".reveal"));
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("in");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      revealElements.forEach((el) => observer.observe(el));
      return () => observer.disconnect();
    } else {
      revealElements.forEach((el) => el.classList.add("in"));
    }
  }, []);

  const handleDuoTouchStart = (e: React.TouchEvent) => {
    if (!e.touches || !e.touches.length) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleDuoTouchEnd = (e: React.TouchEvent) => {
    if (!e.changedTouches || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      setDuoIndex((prev) => (prev === 0 ? 1 : 0));
    }
  };

  useEffect(() => {
    if (!isLoggedIn) {
      setUserInfo(null);
      return;
    }

    let cancelled = false;

    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (cancelled || !fbUser) return;
      setUserInfo((prev) => ({
        email: prev?.email || fbUser.email || "",
        username: prev?.username || "",
        photoUrl: prev?.photoUrl || fbUser.photoURL || "",
        businessName: prev?.businessName || fbUser.displayName || "",
      }));
    });

    const loadUserInfo = async () => {
      const token = localStorage.getItem("authToken");
      if (!token) {
        if (!cancelled) {
          setIsLoggedIn(false);
          setUserInfo(null);
        }
        return;
      }

      const rawApiBase = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/";
      const apiBase = rawApiBase.endsWith("/") ? rawApiBase : `${rawApiBase}/`;

      try {
        const res = await fetch(`${apiBase}api/dashboard`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (cancelled) return;

        if (res.status === 401) {
          localStorage.removeItem("authToken");
          setIsLoggedIn(false);
          setUserInfo(null);
          return;
        }

        if (res.ok) {
          const json = await res.json();
          const profile = json?.data;
          if (!cancelled && profile) {
            setAvatarLoadError(false);
            setUserInfo((prev) => ({
              email: profile.email || prev?.email || "",
              username: profile.username || prev?.username || "",
              photoUrl: profile.photo_url || prev?.photoUrl || "",
              businessName: profile.business_name || prev?.businessName || "",
            }));
          }
        }
      } catch {
        // Keep Firebase fallback info if network call fails
      }
    };

    loadUserInfo();

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [isLoggedIn]);

  useEffect(() => {
    if (!userMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [userMenuOpen]);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    signOut(auth).catch(() => {});
    setIsLoggedIn(false);
    setUserInfo(null);
    setAvatarLoadError(false);
    setUserMenuOpen(false);
  };

  const resolvedAvatarUrl = resolveAvatarUrl(userInfo?.photoUrl);
  const displayUsername = isLoggedIn
    ? stripEmailDomain(userInfo?.email) ||
      (userInfo?.businessName || "").trim() ||
      stripEmailDomain(userInfo?.username) ||
      "Account"
    : "Account";
  const displayEmail = (userInfo?.email || "").trim() || "Account";
  const currentYear = new Date().getFullYear();

  return (
    <div className="vox-landing" ref={rootRef}>
      {/* ========== NAV ========== */}
      <header className={`nav${scrolled ? " scrolled" : ""}`} id="nav">
        <div className="wrap nav-in">
          <a href="#top" className="logo header-logo">
            <img
              src="/assets/voxcard-logo-color.png"
              width={926}
              height={215}
              alt="VoxCard by VoxluMedia"
            />
          </a>
          <nav className="nav-links" aria-label="Main">
            <a href="#shop">Shop</a>
            <a href="#how">How it works</a>
            <a href="#chip">Smart Chip</a>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="nav-right">
            <a href="#shop" className={`btn sm nav-shop${navShopVisible ? " visible" : ""}`} id="navShop">
              Shop VoxCard
            </a>
            <div className="nav-user-wrap" ref={userMenuRef}>
              <button
                type="button"
                className={`nav-user-btn${isLoggedIn ? " is-auth" : ""}${userMenuOpen ? " is-open" : ""}`}
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={userMenuOpen}
                aria-label={isLoggedIn ? "User account menu" : "Login or Register"}
              >
                <span className="nav-user-avatar-wrap">
                  {isLoggedIn ? (
                    resolvedAvatarUrl && !avatarLoadError ? (
                      <img
                        src={resolvedAvatarUrl}
                        alt={userInfo?.businessName || userInfo?.email || "User avatar"}
                        className="nav-user-avatar"
                        onError={() => setAvatarLoadError(true)}
                      />
                    ) : (
                      <span className="nav-user-initials">
                        {getInitials(userInfo?.businessName, userInfo?.email)}
                      </span>
                    )
                  ) : (
                    <User size={16} strokeWidth={2.2} />
                  )}
                </span>
                <span className="nav-user-name">{displayUsername}</span>
                <ChevronDown
                  size={15}
                  className={`nav-user-chevron${userMenuOpen ? " is-open" : ""}`}
                />
              </button>

              {userMenuOpen && (
                <div className="nav-user-menu" role="menu">
                  {!isLoggedIn ? (
                    <button
                      type="button"
                      role="menuitem"
                      className="nav-user-item"
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate("/login");
                      }}
                    >
                      <LogIn size={16} />
                      <span>Login / Register</span>
                    </button>
                  ) : (
                    <>
                      <div className="nav-user-email" role="menuitem" aria-disabled="true">
                        <span className="nav-user-email-label">Signed in as</span>
                        <span className="nav-user-email-value">
                          {displayEmail}
                        </span>
                      </div>

                      <div className="nav-user-divider" />

                      <button
                        type="button"
                        role="menuitem"
                        className="nav-user-item"
                        onClick={() => {
                          setUserMenuOpen(false);
                          navigate("/profile-links");
                        }}
                      >
                        <UserPen size={16} />
                        <span>Profile</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        className="nav-user-item"
                        onClick={() => {
                          setUserMenuOpen(false);
                          navigate("/dashboard");
                        }}
                      >
                        <LayoutDashboard size={16} />
                        <span>Dashboard</span>
                      </button>

                      <div className="nav-user-divider" />

                      <button
                        type="button"
                        role="menuitem"
                        className="nav-user-item is-danger"
                        onClick={handleLogout}
                      >
                        <LogOut size={16} />
                        <span>Logout</span>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main id="top">
        {/* ========== HERO ========== */}
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="reveal">
              <span className="eyebrow">VoxCard — The Forever Business Card</span>
              <h1>
                Meet the <span className="gold">Forever</span> Business Card.
              </h1>
              <p className="sub">
                Your business card is finally as dynamic as your business. Tap to share your contact
                information, social profiles, website, and more. Update your profile anytime. Your
                VoxCard always stays current.
              </p>
              <ul className="checks">
                <li>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  One tap to share your professional identity.
                </li>
                <li>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  Your digital information, always up to date.
                </li>
                <li>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  No more printing new business cards.
                </li>
                <li>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  No app required for the person receiving your card.
                </li>
                <li>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  Designed for modern professionals.
                </li>
              </ul>
              <div className="hero-cta">
                <a href="#shop" className="btn">
                  Shop VoxCard
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M5 12h14M13 5l7 7-7 7" />
                  </svg>
                </a>
                <a href="#how" className="btn ghost">
                  See how it works
                </a>
              </div>
              <div className="trust">
                <span>One-time purchase</span>
                <span>No subscription</span>
                <span>Free US shipping on cards</span>
              </div>
            </div>

            <div className="stage reveal">
              <div className="vcard black c1">
                <img
                  src="/assets/voxcard-premium-black.png"
                  width={1024}
                  height={1536}
                  alt="Premium Black VoxCard"
                  decoding="async"
                />
              </div>
              <div className="vcard white c2">
                <img
                  src="/assets/voxcard-classic-white.png"
                  width={1024}
                  height={1536}
                  alt="Classic White VoxCard"
                  decoding="async"
                />
              </div>
              <span className="ripple" aria-hidden="true" />
              <span className="ripple r2" aria-hidden="true" />
              <div className="phone" role="img" aria-label="A phone displaying a sample VoxCard profile after a tap">
                <img
                  className="phone-idle"
                  src="/assets/iphone-mockup-layar-kosong.png"
                  width={941}
                  height={1671}
                  alt=""
                  decoding="async"
                />
                <img
                  className="phone-open"
                  src="/assets/iphone-mockup-profil-alex-morgan.png"
                  width={941}
                  height={1672}
                  alt=""
                  decoding="async"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ========== 5-SECOND STRIP ========== */}
        <div className="strip">
          <div className="wrap strip-grid">
            <div className="strip-item">
              <div className="strip-ic">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
                </svg>
              </div>
              <div>
                <b>A physical smart card</b>
                <span>Premium card you hand over or tap</span>
              </div>
            </div>
            <div className="strip-item">
              <div className="strip-ic">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="6" y="6" width="12" height="12" rx="2" />
                  <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
                </svg>
              </div>
              <div>
                <b>Voxlumedia Smart Chip</b>
                <span>Connects your card to your profile</span>
              </div>
            </div>
            <div className="strip-item">
              <div className="strip-ic">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
                  <path d="M21 3v5h-5" />
                </svg>
              </div>
              <div>
                <b>Update anytime</b>
                <span>Your card keeps showing the latest</span>
              </div>
            </div>
            <div className="strip-item">
              <div className="strip-ic">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 7h12l-1 13H7L6 7z" />
                  <path d="M9 7a3 3 0 0 1 6 0" />
                </svg>
              </div>
              <div>
                <b>Buy it here</b>
                <span>Black, white, keychain or wristband</span>
              </div>
            </div>
          </div>
        </div>

        {/* ========== SHOP ========== */}
        <section className="light-2" id="shop" ref={shopRef}>
          <div className="wrap">
            <div className="center reveal">
              <span className="eyebrow eyebrow-deep">The collection</span>
              <h2 className="big section-title">
                One Smart Chip.
                <br />
                Three ways to connect.
              </h2>
            </div>

            {/* Product 01: Flagship Smart Business Card */}
            <div className="flagship reveal" id="product-card">
              <div className={`flag-visual${cardColor === "white" ? " is-white" : ""}`} id="flagVisual">
                <span className="badge">Flagship</span>
                <div className={`vcard black${cardColor !== "black" ? " hide" : ""}`} id="flagBlack">
                  <img
                    src={VOX_PRODUCTS["card-black"].image}
                    width={1024}
                    height={1536}
                    alt="VoxCard Smart Business Card — Premium Black"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className={`vcard white${cardColor !== "white" ? " hide" : ""}`} id="flagWhite">
                  <img
                    src={VOX_PRODUCTS["card-white"].image}
                    width={1024}
                    height={1536}
                    alt="VoxCard Smart Business Card — Classic White"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </div>
              <div className="flag-info">
                <span className="eyebrow eyebrow-deep">Product 01</span>
                <h3>VoxCard Smart Business Card</h3>
                <div className="price-line">
                  <span className="price">$39.99</span>
                  <span className="price-note">One-time purchase · No subscription</span>
                </div>
                <p className="desc">
                  Make every introduction count. The VoxCard Smart Business Card gives you a smarter
                  way to introduce yourself, share your business, and build meaningful connections.
                  One simple tap opens your personalized digital business card, giving people instant
                  access to your contact details, social media, website, and more.
                </p>
                <ul className="checks">
                  <li>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    Premium physical business card
                  </li>
                  <li>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    Powered by the Voxlumedia Smart Chip
                  </li>
                  <li>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    Instantly shares your digital profile with compatible smartphones
                  </li>
                  <li>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    No app required for recipients
                  </li>
                  <li>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    Update your information anytime — reusable as your business evolves
                  </li>
                </ul>
                <div className="opt-label">
                  Color: <b id="colorName">{cardColor === "black" ? "Premium Black" : "Classic White"}</b>
                </div>
                <div className="swatches" role="group" aria-label="Card color">
                  <button
                    type="button"
                    className="swatch"
                    data-color="black"
                    aria-pressed={cardColor === "black"}
                    onClick={() => setCardColor("black")}
                  >
                    <span className="dot" />
                    Premium Black
                  </button>
                  <button
                    type="button"
                    className="swatch"
                    data-color="white"
                    aria-pressed={cardColor === "white"}
                    onClick={() => setCardColor("white")}
                  >
                    <span className="dot" />
                    Classic White
                  </button>
                </div>
                <div className="buy-row">
                  <button
                    type="button"
                    className="btn dark"
                    id="flagAdd"
                    onClick={() =>
                      handleSelectProduct(cardColor === "black" ? "card-black" : "card-white")
                    }
                  >
                    Get your VoxCard
                  </button>
                </div>
                <div className="ship-note">
                  <span>Free US shipping</span>
                  <span>Ships in 5–7 business days</span>
                  <span>Set up your profile before checkout</span>
                </div>
              </div>
            </div>

            {/* Product 02 & 03: Accessories */}
            <div className="acc-grid">
              <article className="acc reveal" id="product-keychain">
                <div className="acc-visual">
                  <div className="product-image keychain angled">
                    <img
                      src={VOX_PRODUCTS.keychain.image}
                      width={1774}
                      height={887}
                      alt="VoxCard Smart Keychain viewed at an angle"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
                <div className="acc-body">
                  <span className="eyebrow">Product 02</span>
                  <h3>VoxCard Smart Keychain</h3>
                  <h4>Your business identity, always within reach.</h4>
                  <p>
                    Take your professional identity everywhere. The VoxCard Smart Keychain puts the
                    power of your digital business card right on your keys. Perfect for networking,
                    meetings, events, and everyday introductions.
                  </p>
                  <ul className="checks">
                    <li>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                      Compact and portable
                    </li>
                    <li>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                      Powered by the Voxlumedia Smart Chip
                    </li>
                    <li>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                      Share your digital profile with a tap
                    </li>
                    <li>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                      No need to carry traditional business cards
                    </li>
                    <li>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                      Update your profile anytime
                    </li>
                  </ul>
                  <div>
                    <div className="price buy-price">$39.99</div>
                    <button
                      type="button"
                      className="btn dark block"
                      onClick={() => handleSelectProduct("keychain")}
                    >
                      Get Your Smart Keychain
                    </button>
                  </div>
                </div>
              </article>

              <article className="acc reveal" id="product-wristband">
                <div className="acc-visual">
                  <div className="product-image wristband closed">
                    <img
                      src={VOX_PRODUCTS.wristband.image}
                      width={1536}
                      height={1024}
                      alt="VoxCard Smart Wristband with the clasp closed"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
                <div className="acc-body">
                  <span className="eyebrow">Product 03</span>
                  <h3>VoxCard Smart Wristband</h3>
                  <h4>Wear your connection.</h4>
                  <p>
                    Make networking effortless. With the VoxCard Smart Wristband, your professional
                    identity is always just a tap away — a convenient, modern way to share your
                    information at events, conferences, meetings, and on the go.
                  </p>
                  <ul className="checks">
                    <li>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                      Wearable smart business identity
                    </li>
                    <li>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                      Powered by the Voxlumedia Smart Chip
                    </li>
                    <li>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                      Quick profile sharing
                    </li>
                    <li>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                      Convenient hands-free carrying
                    </li>
                    <li>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                      Adjustable soft band — one size fits most (5.9–8.3 in wrists)
                    </li>
                    <li>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                      Always connected to your latest profile
                    </li>
                  </ul>
                  <div>
                    <div className="price buy-price">$39.99</div>
                    <button
                      type="button"
                      className="btn dark block"
                      onClick={() => handleSelectProduct("wristband")}
                    >
                      Get Your Smart Wristband
                    </button>
                  </div>
                </div>
              </article>
            </div>

            {/* Product 04 & 05: Bundles */}
            <div className="bundle-grid">
              {/* DUO BUNDLE: ONE CARD WITH TWO SWIPEABLE OPTIONS */}
              <article
                className="p-card reveal duo-card"
                id="duoBundle"
                aria-label="Duo Bundle options"
                onTouchStart={handleDuoTouchStart}
                onTouchEnd={handleDuoTouchEnd}
              >
                <div className="duo-slider" id="duoSlider" aria-roledescription="carousel">
                  <div
                    className={`duo-slide${duoIndex === 0 ? " is-active" : ""}`}
                    aria-hidden={duoIndex !== 0}
                  >
                    <div className="p-thumb">
                      <div className="vcard black">
                        <img
                          src={VOX_PRODUCTS["bundle-duo-keychain"].image}
                          alt="VoxCard Duo Bundle Card and Keychain"
                          loading="lazy"
                        />
                      </div>
                    </div>
                    <div className="p-body">
                      <h3>Duo Bundle</h3>
                      <div className="var">Card + Keychain</div>
                      <div className="price">$59.99</div>
                      <div className="var">One-time purchase</div>
                      <ul>
                        <li>1 VoxCard Smart Business Card</li>
                        <li>1 VoxCard Smart Keychain</li>
                        <li>Digital profile included</li>
                        <li>No monthly subscription</li>
                      </ul>
                      <div className="duo-controls" aria-label="Choose Duo Bundle version">
                        <button
                          className="duo-arrow duo-prev"
                          type="button"
                          aria-label="Previous Duo Bundle"
                          onClick={() => setDuoIndex((prev) => (prev === 0 ? 1 : 0))}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M15 5l-7 7 7 7" />
                          </svg>
                        </button>
                        <span className="duo-count" aria-live="polite">
                          {duoIndex + 1}/2
                        </span>
                        <button
                          className="duo-arrow duo-next"
                          type="button"
                          aria-label="Next Duo Bundle"
                          onClick={() => setDuoIndex((prev) => (prev === 0 ? 1 : 0))}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      </div>
                      <button
                        type="button"
                        className="btn block"
                        onClick={() => handleSelectProduct("bundle-duo-keychain")}
                      >
                        Get Duo Bundle
                      </button>
                    </div>
                  </div>

                  <div
                    className={`duo-slide${duoIndex === 1 ? " is-active" : ""}`}
                    aria-hidden={duoIndex !== 1}
                  >
                    <div className="p-thumb">
                      <div className="vcard black">
                        <img
                          src={VOX_PRODUCTS["bundle-duo-wristband"].image}
                          alt="VoxCard Duo Bundle Card and Wristband"
                          loading="lazy"
                        />
                      </div>
                    </div>
                    <div className="p-body">
                      <h3>Duo Bundle</h3>
                      <div className="var">Card + Wristband</div>
                      <div className="price">$59.99</div>
                      <div className="var">One-time purchase</div>
                      <ul>
                        <li>1 VoxCard Smart Business Card</li>
                        <li>1 VoxCard Smart Wristband</li>
                        <li>Digital profile included</li>
                        <li>No monthly subscription</li>
                      </ul>
                      <div className="duo-controls" aria-label="Choose Duo Bundle version">
                        <button
                          className="duo-arrow duo-prev"
                          type="button"
                          aria-label="Previous Duo Bundle"
                          onClick={() => setDuoIndex((prev) => (prev === 0 ? 1 : 0))}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M15 5l-7 7 7 7" />
                          </svg>
                        </button>
                        <span className="duo-count" aria-live="polite">
                          {duoIndex + 1}/2
                        </span>
                        <button
                          className="duo-arrow duo-next"
                          type="button"
                          aria-label="Next Duo Bundle"
                          onClick={() => setDuoIndex((prev) => (prev === 0 ? 1 : 0))}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      </div>
                      <button
                        type="button"
                        className="btn block"
                        onClick={() => handleSelectProduct("bundle-duo-wristband")}
                      >
                        Get Duo Bundle
                      </button>
                    </div>
                  </div>
                </div>
              </article>

              {/* TRIO BUNDLE */}
              <article className="p-card reveal" id="trioBundle">
                <div className="p-thumb">
                  <div className="vcard black">
                    <img
                      src={VOX_PRODUCTS["bundle-trio"].image}
                      alt="VoxCard Trio Bundle"
                      loading="lazy"
                    />
                  </div>
                </div>
                <div className="p-body">
                  <h3>Trio Bundle</h3>
                  <div className="var">Card + Keychain + Wristband</div>
                  <div className="price">$79.99</div>
                  <div className="var">One-time purchase</div>
                  <ul>
                    <li>1 VoxCard Smart Business Card</li>
                    <li>1 VoxCard Smart Keychain</li>
                    <li>1 VoxCard Smart Wristband</li>
                    <li>No monthly subscription</li>
                  </ul>
                  <button
                    type="button"
                    className="btn block"
                    onClick={() => handleSelectProduct("bundle-trio")}
                  >
                    Get Trio Bundle
                  </button>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* ========== SMART CHIP ========== */}
        <section id="chip">
          <div className="wrap chip-grid">
            <div className="chip-art reveal" aria-hidden="true">
              <span className="wave" />
              <span className="wave" />
              <span className="wave" />
              <div className="chip" />
            </div>
            <div className="reveal">
              <span className="eyebrow">The technology</span>
              <h2 className="big section-title">Powered by the Voxlumedia Smart Chip.</h2>
              <p className="lead section-lead">
                <b>Small chip. Big possibilities.</b> Every VoxCard is powered by the Voxlumedia
                Smart Chip, connecting your physical product to your personalized digital identity.
              </p>
              <div className="chip-points">
                <div className="chip-pt">
                  <span className="n">01</span>
                  <div>
                    <b>Bring a phone close</b>
                    <span>
                      A compatible smartphone held near your VoxCard opens your digital profile —
                      instantly.
                    </span>
                  </div>
                </div>
                <div className="chip-pt">
                  <span className="n">02</span>
                  <div>
                    <b>Your profile lives online</b>
                    <span>
                      The chip points to your live VoxCard profile. Edit your profile, and everyone
                      who taps sees the new version.
                    </span>
                  </div>
                </div>
                <div className="chip-pt">
                  <span className="n">03</span>
                  <div>
                    <b>Nothing to install</b>
                    <span>
                      The person receiving your card doesn't need an app. Your profile opens right
                      in their browser.
                    </span>
                  </div>
                </div>
              </div>
              <p className="quote">
                The magic isn't just sharing your information. It's knowing your information can
                evolve without replacing your physical card.
              </p>
            </div>
          </div>
        </section>

        {/* ========== FOREVER ========== */}
        <section className="forever" id="forever">
          <div className="wrap">
            <div className="center reveal">
              <span className="eyebrow eyebrow-deep">One card for life's changes</span>
              <h2 className="big section-title">
                Your business changes.
                <br />
                Your card keeps up.
              </h2>
              <p className="lead section-lead">
                Think about how many times you've ordered new business cards because your phone
                number, email, website, company, or job title changed. With VoxCard, those days are
                over. Your physical card connects to your digital profile — whenever you update your
                profile, the changes appear the next time someone opens your VoxCard.{" "}
                <b>Your card stays the same. Your information evolves.</b>
              </p>
            </div>
            <div className="ba">
              <div className="ba-col ba-before reveal">
                <h3>Before — paper cards</h3>
                <div className="paper-stack" aria-hidden="true">
                  <div className="paper">
                    <b>J. Rivera</b>Sales Associate
                    <br />
                    <s>(571) 555-0142</s>
                  </div>
                  <div className="paper">
                    <b>J. Rivera</b>
                    <s>Sales Associate</s>
                    <br />
                    <s>jr@oldcompany.com</s>
                  </div>
                  <div className="paper">
                    <b>J. Rivera</b>Sales Manager
                    <br />
                    <s>oldcompany.com</s>
                  </div>
                </div>
                <ul className="ba-list">
                  <li>Boxes of old printed cards</li>
                  <li>Outdated phone numbers</li>
                  <li>Old email addresses</li>
                  <li>Reprinting expenses — again and again</li>
                  <li>Throwing away unused cards</li>
                </ul>
              </div>
              <div className="ba-arrow reveal" aria-hidden="true">
                →
              </div>
              <div className="ba-col ba-after reveal">
                <h3>After — one VoxCard</h3>
                <div className="one-card">
                  <div className="vcard black">
                    <img
                      src={VOX_PRODUCTS["card-black"].image}
                      width={1024}
                      height={1536}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="update-pill">
                    Profile updated:
                    <br />
                    <em>Sales Manager · new number</em> ✓
                  </div>
                </div>
                <ul className="ba-list">
                  <li>One VoxCard</li>
                  <li>Updates show up in your digital profile instantly</li>
                  <li>No need to reorder because your details changed</li>
                  <li>A single physical product that keeps working as your business evolves</li>
                </ul>
              </div>
            </div>
            <p className="slogan reveal">
              Buy it once. <span>Keep it current.</span>
            </p>
            <div className="center reveal section-action">
              <a href="#shop" className="btn dark">
                Get your Forever Business Card
              </a>
            </div>
          </div>
        </section>

        {/* ========== PROFILE ========== */}
        <section id="profile">
          <div className="wrap prof-grid">
            <div className="reveal">
              <img
                className="big-phone"
                src="/assets/iphone-mockup-profil-alex-morgan.png"
                width={941}
                height={1672}
                alt="Sample VoxCard profile for Alex Morgan, with contact options, social links, a QR code, and an Add to Contact button."
                loading="lazy"
                decoding="async"
              />
              <p className="sample-tag">
                Sample profile for illustration ·{" "}
                <a
                  href="https://voxcard.voxlumedia.com/u/jg-YUzv"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gold-link"
                >
                  see a live VoxCard profile
                </a>
              </p>
            </div>
            <div className="reveal">
              <span className="eyebrow">What people see when they tap</span>
              <h2 className="big section-title">
                More than a business card. Your entire business in one tap.
              </h2>
              <p className="lead section-lead">
                Instead of handing someone a piece of paper with limited information, give them
                access to your complete professional identity.
              </p>
              <div className="caps">
                <div className="cap">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
                  </svg>
                  Name, title &amp; profile photo
                </div>
                <div className="cap">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.7 2.8-1.8 3.4a16 16 0 0 0 6 6l3.4-1.8 2.8.7a2 2 0 0 1 1.7 2z" />
                  </svg>
                  Phone &amp; email
                </div>
                <div className="cap">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
                  </svg>
                  Website &amp; links
                </div>
                <div className="cap">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                  </svg>
                  Social media profiles
                </div>
                <div className="cap">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 3v12M7 10l5 5 5-5" />
                    <path d="M4 21h16" />
                  </svg>
                  One-tap save to contacts
                </div>
                <div className="cap">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="7" height="7" />
                    <rect x="14" y="3" width="7" height="7" />
                    <rect x="3" y="14" width="7" height="7" />
                    <path d="M14 14h3v3h-3zM20 20h1M17 20h1M20 17h1" />
                  </svg>
                  QR code sharing
                </div>
                <div className="cap">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="5" width="18" height="16" rx="2" />
                    <path d="M3 10h18M8 3v4M16 3v4" />
                  </svg>
                  Booking page link
                </div>
                <div className="cap">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
                    <path d="M21 3v5h-5" />
                  </svg>
                  Unlimited updates
                </div>
              </div>
              <a href="#shop" className="btn">
                Choose your VoxCard
              </a>
            </div>
          </div>
        </section>

        {/* ========== HOW IT WORKS ========== */}
        <section className="light-2" id="how">
          <div className="wrap">
            <div className="center reveal">
              <span className="eyebrow eyebrow-deep">How it works</span>
              <h2 className="big section-title">Three steps to a smarter introduction.</h2>
            </div>
            <div className="steps">
              <div className="step reveal">
                <div className="num">01</div>
                <h3>Choose your VoxCard</h3>
                <p>
                  Select your preferred product and style. Choose a black or white business card, or
                  explore the smart keychain, wristband, and bundles.
                </p>
              </div>
              <div className="step reveal">
                <div className="num">02</div>
                <h3>Personalize your profile</h3>
                <p>
                  Create your digital business identity, add your links and contact info, and
                  publish your profile right before completing checkout.
                </p>
              </div>
              <div className="step reveal">
                <div className="num">03</div>
                <h3>Tap. Share. Connect.</h3>
                <p>
                  Use your VoxCard to share your information with compatible smartphones. Update your
                  profile whenever you need to — your card keeps pointing to your latest information.
                </p>
              </div>
            </div>
            <div className="center reveal section-action">
              <a href="#shop" className="btn dark">
                Choose your VoxCard
              </a>
            </div>
          </div>
        </section>

        {/* ========== PRICING ========== */}
        <section id="pricing">
          <div className="wrap">
            <div className="center reveal">
              <span className="eyebrow">Pricing</span>
              <h2 className="big section-title">Pay once. Keep it current.</h2>
              <p className="lead section-lead">
                Every VoxCard product is a one-time purchase and includes access to your digital
                profile. No subscriptions, no recurring charges.
              </p>
            </div>
            <div className="p-grid">
              <div className="p-card feat reveal">
                <div className="p-thumb">
                  <div className="vcard black">
                    <img
                      src={VOX_PRODUCTS["card-black"].image}
                      width={1024}
                      height={1536}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
                <div className="p-body">
                  <h3>Smart Business Card</h3>
                  <div className="var">Premium Black</div>
                  <div className="price">$39.99</div>
                  <div className="var">One-time purchase</div>
                  <ul>
                    <li>Voxlumedia Smart Chip</li>
                    <li>Digital profile included</li>
                    <li>Free US shipping</li>
                    <li>Ships in 5–7 business days</li>
                  </ul>
                </div>
              </div>
              <div className="p-card feat reveal">
                <div className="p-thumb lightbg">
                  <div className="vcard white">
                    <img
                      src={VOX_PRODUCTS["card-white"].image}
                      width={1024}
                      height={1536}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
                <div className="p-body">
                  <h3>Smart Business Card</h3>
                  <div className="var">Classic White</div>
                  <div className="price">$39.99</div>
                  <div className="var">One-time purchase</div>
                  <ul>
                    <li>Voxlumedia Smart Chip</li>
                    <li>Digital profile included</li>
                    <li>Free US shipping</li>
                    <li>Ships in 5–7 business days</li>
                  </ul>
                </div>
              </div>
              <div className="p-card reveal">
                <div className="p-thumb">
                  <div className="product-image keychain front">
                    <img
                      src={VOX_PRODUCTS.keychain.image}
                      width={1774}
                      height={887}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
                <div className="p-body">
                  <h3>Smart Keychain</h3>
                  <div className="var">Black</div>
                  <div className="price">$39.99</div>
                  <div className="var">One-time purchase</div>
                  <ul>
                    <li>Voxlumedia Smart Chip</li>
                    <li>Digital profile included</li>
                    <li>Fits on your keys</li>
                    <li>Durable teardrop fob</li>
                  </ul>
                </div>
              </div>
              <div className="p-card reveal">
                <div className="p-thumb">
                  <div className="product-image wristband closed">
                    <img
                      src={VOX_PRODUCTS.wristband.image}
                      width={1536}
                      height={1024}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
                <div className="p-body">
                  <h3>Smart Wristband</h3>
                  <div className="var">Black</div>
                  <div className="price">$39.99</div>
                  <div className="var">One-time purchase</div>
                  <ul>
                    <li>Voxlumedia Smart Chip</li>
                    <li>Digital profile included</li>
                    <li>Wearable, hands-free</li>
                    <li>Adjustable — fits 5.9–8.3 in wrists</li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="p-cta reveal">
              <a className="btn btn-xl" href="#shop">
                Let's Make It Yours
              </a>
            </div>
            <p className="no-tricks reveal">
              Prices shown are the full price. No hidden fees, no subscription. Ordering for a team
              of 10+?{" "}
              <a href="mailto:sales@voxlumedia.com?subject=VoxCard%20team%20order" className="gold-link">
                Contact sales
              </a>
              .
            </p>
          </div>
        </section>

        {/* ========== FAQ ========== */}
        <section className="light" id="faq">
          <div className="wrap">
            <div className="center reveal">
              <span className="eyebrow eyebrow-deep">FAQ</span>
              <h2 className="big section-title">Questions? Answered.</h2>
            </div>
            <div className="faq reveal">
              <details>
                <summary>What is VoxCard?</summary>
                <p>
                  VoxCard is a premium physical smart business card by VoxluMedia. It's powered by
                  the Voxlumedia Smart Chip, which connects your card to a personalized digital
                  profile — your contact details, social profiles, website, booking link and more —
                  that people open with a single tap.
                </p>
              </details>
              <details>
                <summary>What makes VoxCard different from traditional business cards?</summary>
                <p>
                  A paper card is out of date the moment your details change. Your VoxCard connects
                  to a living digital profile, so when you update your phone number, title, or
                  website, people see the new information the next time they tap. No reprinting, no
                  boxes of outdated cards.
                </p>
              </details>
              <details>
                <summary>What is the Voxlumedia Smart Chip?</summary>
                <p>
                  It's the small chip built into every VoxCard product. It connects your physical
                  card, keychain, or wristband to your personalized online profile. The chip itself
                  doesn't store your details — it points to your live profile, which is why your
                  updates show up without replacing the card.
                </p>
              </details>
              <details>
                <summary>How does the tap-to-share feature work?</summary>
                <p>
                  The other person holds their compatible smartphone close to your VoxCard. Their
                  phone shows a prompt, and your profile opens in their browser. From there they can
                  call, email, visit your links, or save you straight to their contacts. You can
                  also share your profile through its QR code or link.
                </p>
              </details>
              <details>
                <summary>Do recipients need to download an app?</summary>
                <p>
                  No. Your profile opens directly in their phone's web browser. Nobody needs to
                  install anything — not you, and not the people you meet.
                </p>
              </details>
              <details>
                <summary>Can I update my information after purchasing?</summary>
                <p>
                  Yes, as often as you like. Edit your profile from your VoxCard dashboard and the
                  changes appear the next time someone opens your card.
                </p>
              </details>
              <details>
                <summary>Will I need to buy another card if my phone number or job changes?</summary>
                <p>
                  No. That's the whole point. Update your profile and keep using the same VoxCard.
                </p>
              </details>
              <details>
                <summary>What's the difference between the card, keychain, and wristband?</summary>
                <p>
                  All three use the same Voxlumedia Smart Chip and connect to your VoxCard profile.
                  The difference is how you carry it: the card fits in your wallet and hands over
                  like a classic business card, the keychain lives on your keys, and the wristband
                  is worn for hands-free networking at events.
                </p>
              </details>
              <details>
                <summary>Are black and white cards available?</summary>
                <p>
                  Yes. The VoxCard Smart Business Card comes in Premium Black and Classic White.
                  Choose your preferred color in the shop section above.
                </p>
              </details>
              <details>
                <summary>Which smartphones are compatible?</summary>
                <p>
                  Tap-to-share works with smartphones that support contactless tag reading, which
                  includes most recent iPhone and Android models. On some Android phones this
                  setting needs to be switched on. Any phone with a camera can still open your
                  profile through your QR code, and anyone can open your profile link.
                </p>
              </details>
              <details>
                <summary>How do I activate and personalize my VoxCard?</summary>
                <p>
                  Simply select a product above, sign in or create your account, set up your
                  personalized profile, and publish it before continuing to payment. Once your
                  product arrives, it is ready to tap.
                </p>
              </details>
              <details>
                <summary>How long does shipping take?</summary>
                <p>
                  VoxCard Smart Business Cards ship free within the US and arrive in 5–7 business
                  days. Shipping details for the keychain and wristband are shown on their product
                  pages.
                </p>
              </details>
              <details>
                <summary>What happens if I lose my card?</summary>
                <p>
                  Your information lives in your online VoxCard profile, not on the card, so nothing
                  is lost. Contact us at{" "}
                  <a href="mailto:sales@voxlumedia.com" className="underlined-link">
                    sales@voxlumedia.com
                  </a>{" "}
                  and we'll help you get a replacement connected to your profile.
                </p>
              </details>
              <details>
                <summary>Is there a recurring subscription?</summary>
                <p>
                  No. VoxCard is a one-time purchase. The price you see is what you pay — your
                  digital profile access is included with your product.
                </p>
              </details>
            </div>
          </div>
        </section>

        {/* ========== FINAL CTA ========== */}
        <section className="final">
          <div className="wrap reveal">
            <span className="eyebrow">VoxCard by VoxluMedia</span>
            <h2>
              Stop reprinting.
              <br />
              <span className="gold">Start connecting.</span>
            </h2>
            <p className="lead">
              Your business deserves more than an ordinary business card. Make every introduction
              count with VoxCard — the forever business card powered by the Voxlumedia Smart Chip.
            </p>
            <a href="#shop" className="btn">
              Get your VoxCard today
            </a>
            <div className="lineup">
              <figure>
                <div className="vcard black">
                  <img
                    src={VOX_PRODUCTS["card-black"].image}
                    width={1024}
                    height={1536}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption>Black card</figcaption>
              </figure>
              <figure>
                <div className="vcard white">
                  <img
                    src={VOX_PRODUCTS["card-white"].image}
                    width={1024}
                    height={1536}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption>White card</figcaption>
              </figure>
              <figure>
                <div className="product-image keychain front">
                  <img
                    src={VOX_PRODUCTS.keychain.image}
                    width={1774}
                    height={887}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption>Keychain</figcaption>
              </figure>
              <figure>
                <div className="product-image wristband closed">
                  <img
                    src={VOX_PRODUCTS.wristband.image}
                    width={1536}
                    height={1024}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption>Wristband</figcaption>
              </figure>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <div className="foot">
            <div>
              <a href="#top" className="logo">
                <img
                  src="/assets/voxcard-icon.png"
                  alt="VoxCard"
                />
                <span>
                  VOXCARD<small>by VoxluMedia</small>
                </span>
              </a>
              <p className="footer-description">
                Premium smart business cards powered by the Voxlumedia Smart Chip.
              </p>
            </div>
            <div className="foot-links">
              <a href="#shop">Shop</a>
              <a href="#pricing">Pricing</a>
              <a href="#faq">FAQ</a>
              <a href="mailto:sales@voxlumedia.com">sales@voxlumedia.com</a>
              <a href="tel:+15715260060">(571) 526-0060</a>
              <a href="https://voxlumedia.com" target="_blank" rel="noopener noreferrer">
                voxlumedia.com
              </a>
            </div>
          </div>
          <p className="tagline-final">
            VoxCard — The Forever Business Card · One card. One tap. Always up to date. · ©{" "}
            <span>{currentYear}</span> Voxlumedia, LLC
          </p>
        </div>
      </footer>

      <div className={`sticky${stickyOn ? " on" : ""}`} id="sticky">
        <div>
          <b>VoxCard Smart Business Card</b>
          <small>$39.99 · One-time · Free US shipping</small>
        </div>
        <a href="#shop" className="btn sm">
          Shop VoxCard
        </a>
      </div>
    </div>
  );
}
