import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { LandingPage } from "@/app/components/LandingPage";
import { LoginPage } from "@/app/components/LoginPage";
import { DashboardPage } from "@/app/components/DashboardPage";
import { ProfileLinksPage } from "@/app/components/ProfileLinksPage";
import { PublicPage } from "@/app/components/PublicPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/profile-links" element={<ProfileLinksPage />} />
        <Route path="/preview/:username" element={<PublicPage mode="preview" />} />
        <Route path="/u/:username" element={<PublicPage mode="public" />} />
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}