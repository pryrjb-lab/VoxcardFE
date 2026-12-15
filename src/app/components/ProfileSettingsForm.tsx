import React, { useState, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/app/components/ui/avatar";
import { Label } from "@/app/components/ui/label";
import { Input } from "@/app/components/ui/input";
import { Textarea } from "@/app/components/ui/textarea";
import { Button } from "@/app/components/ui/button";
import { Upload, Loader2, Check, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

// Get base URL for upload API
const DOMAIN = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
const API_BASE = `${DOMAIN.replace(/\/$/, "")}/api`;

interface ProfileSettingsFormProps {
  businessName: string;
  setBusinessName: (val: string) => void;
  bio: string;
  setBio: (val: string) => void;
  photoUrl: string;
  setPhotoUrl: (val: string) => void;
  username: string;
  updatingProfile: boolean;
  onSave: () => Promise<void>;
  loading: boolean;
}

export function ProfileSettingsForm({
  businessName,
  setBusinessName,
  bio,
  setBio,
  photoUrl,
  setPhotoUrl,
  username,
  updatingProfile,
  onSave,
  loading,
}: ProfileSettingsFormProps) {
  const { t } = useTranslation();
  // --- STATE ---
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [imgKey, setImgKey] = useState(Date.now());
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- UTILS ---
  const getInitials = (name: string) => (name ? name.substring(0, 2).toUpperCase() : "MB");

  const resolveAvatarUrl = (url: string, key: number) => {
    if (!url) return "";
    let finalUrl = url.startsWith("http") || url.startsWith("blob:") ? url : `https://${url}`;
    return `${finalUrl}${finalUrl.includes("?") ? "&" : "?"}t=${key}`;
  };

  // --- VALIDATION HELPER ---
  const validateFile = (file: File): { isValid: boolean; error?: string } => {
    // 1. Max size: 5MB (5 * 1024 * 1024 bytes)
    const maxSizeBytes = 5 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return { isValid: false, error: t("toast.err_file_size") };
    }

    // 2. Allowed formats: JPG, PNG, WEBP
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];
    
    const fileType = file.type.toLowerCase();
    const fileName = file.name.toLowerCase();
    
    const hasAllowedType = allowedTypes.includes(fileType);
    const hasAllowedExtension = allowedExtensions.some(ext => fileName.endsWith(ext));

    if (!hasAllowedType && !hasAllowedExtension) {
      return { isValid: false, error: t("toast.err_file_type") };
    }

    return { isValid: true };
  };

  // --- UPLOAD HANDLER ---
  const uploadFile = async (file: File) => {
    setUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append("image", file);

    try {
      const token = localStorage.getItem("authToken");
      const res = await fetch(`${API_BASE}/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");
      
      const json = await res.json();
      
      // Update photo URL and force component image reload
      setPhotoUrl(json.url);
      setImgKey(Date.now());
      toast.success(t("toast.photo_uploaded"));
    } catch (error) {
      console.error("Error uploading image:", error);
      setUploadError(t("toast.err_upload_fail"));
      toast.error(t("toast.photo_failed"));
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateFile(file);
    if (!validation.isValid) {
      setUploadError(validation.error || "Invalid file");
      toast.error(validation.error);
      return;
    }

    uploadFile(file);
  };

  // --- DRAG & DROP HANDLERS ---
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    const validation = validateFile(file);
    if (!validation.isValid) {
      setUploadError(validation.error || "Invalid file");
      toast.error(validation.error);
      return;
    }

    uploadFile(file);
  };

  return (
    <div className="space-y-6">
      {/* Photo Upload Card / Area */}
      <div className="flex flex-col items-center">
        <div
          onDragOver={handleDragOver}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative w-full max-w-[280px] p-6 border-2 rounded-2xl flex flex-col items-center justify-center transition-all duration-300 group cursor-pointer ${
            isDragging
              ? "border-blue-500 bg-blue-50/50 scale-[1.03] shadow-md"
              : "border-dashed border-gray-300 bg-gray-50/50 hover:border-blue-400 hover:bg-blue-50/10"
          }`}
          onClick={() => fileInputRef.current?.click()}
        >
          {/* Hidden Input for Click Trigger */}
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/png, image/jpeg, image/jpg, image/webp"
            onChange={handleFileChange}
            disabled={uploading}
          />

          {/* Drag & Drop Visual State */}
          <div className="relative">
            <Avatar className="h-24 w-24 rounded-2xl border-4 border-white shadow-lg bg-white overflow-hidden">
              <AvatarImage
                src={resolveAvatarUrl(photoUrl, imgKey)}
                className="object-cover"
                alt={businessName || "Profile Photo"}
              />
              <AvatarFallback className="bg-gradient-to-br from-blue-600 to-purple-600 text-white text-2xl font-bold">
                {getInitials(businessName)}
              </AvatarFallback>
            </Avatar>

            {/* Spinner Overlay on Uploading */}
            {uploading && (
              <div className="absolute inset-0 bg-black/40 rounded-2xl flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-white animate-spin" />
              </div>
            )}
            
            {/* Hover overlay icon */}
            {!uploading && (
              <div className="absolute -bottom-2 -right-2 bg-white border border-gray-200 text-gray-600 p-2 rounded-full shadow-md group-hover:text-blue-600 group-hover:border-blue-200 transition-all">
                <Upload className="w-4 h-4" />
              </div>
            )}
          </div>

          <div className="mt-4 text-center">
            <p className="text-xs font-semibold text-gray-700">
              {isDragging ? t("profile.drop_here") : t("profile.drag_drop")}
            </p>
            <p className="text-[10px] text-gray-400 mt-1">
              {t("profile.click_browse")}
            </p>
            <p className="text-[10px] text-gray-400 font-medium mt-1">
              {t("profile.file_limits")}
            </p>
          </div>
        </div>

        {/* Validation Error Message */}
        {uploadError && (
          <div className="mt-3 flex items-center gap-1.5 text-xs text-red-500 bg-red-50 border border-red-100 px-3 py-2 rounded-xl max-w-[280px]">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}
      </div>

      {/* Name and Bio Inputs */}
      <div className="space-y-4">
        {/* Name Input */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <Label htmlFor="businessName" className="text-gray-700 font-semibold text-xs sm:text-sm">
              {t("profile.display_name")}
            </Label>
            <span
              className={`text-[10px] sm:text-xs font-semibold ${
                businessName.length >= 60 ? "text-red-500" : "text-gray-400"
              }`}
            >
              {businessName.length} / 60
            </span>
          </div>
          <Input
            id="businessName"
            value={businessName}
            maxLength={60}
            onChange={(e) => setBusinessName(e.target.value)}
            className="h-11 px-4 rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-200 transition-all bg-gray-50/50 text-sm font-medium text-gray-800"
            placeholder={t("profile.name_placeholder")}
          />
        </div>

        {/* Bio Input */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <Label htmlFor="bio" className="text-gray-700 font-semibold text-xs sm:text-sm">
              {t("profile.bio")}
            </Label>
            <span
              className={`text-[10px] sm:text-xs font-semibold ${
                bio.length >= 150 ? "text-red-500" : "text-gray-400"
              }`}
            >
              {bio.length} / 150
            </span>
          </div>
          <Textarea
            id="bio"
            value={bio}
            maxLength={150}
            onChange={(e) => setBio(e.target.value)}
            className="min-h-[120px] px-4 py-3 rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-200 transition-all resize-none bg-gray-50/50 text-sm font-medium text-gray-800"
            placeholder={t("profile.bio_placeholder")}
          />
        </div>
      </div>

      {/* Save Button */}
      <Button
        onClick={onSave}
        disabled={updatingProfile || loading}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl h-11 font-semibold shadow-md shadow-blue-200 transition-all active:scale-[0.98] mt-2 text-sm"
      >
        {updatingProfile ? (
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
        ) : (
          <Check className="w-4 h-4 mr-2" />
        )}
        {t("profile.save_btn")}
      </Button>
    </div>
  );
}
