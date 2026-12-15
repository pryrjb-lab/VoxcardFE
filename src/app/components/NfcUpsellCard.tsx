import React from "react";
import { Card } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Link2, CheckCircle2, ArrowRight, ShieldCheck, X } from "lucide-react";
import { useTranslation } from "react-i18next";

interface NfcUpsellCardProps {
  isModal?: boolean;
  onClose?: () => void;
  onOrder: () => void;
}

export function NfcUpsellCard({ isModal = false, onClose, onOrder }: NfcUpsellCardProps) {
  const { t } = useTranslation();
  return (
    <Card className="border border-gray-200 shadow-2xl overflow-hidden relative bg-white rounded-3xl w-full max-w-4xl mx-auto">
      {/* Close Button (Modal mode only) */}
      {isModal && onClose && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-800 transition-colors shadow-sm"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      {/* Ribbon "Best Value" */}
      <div className="absolute top-5 -right-12 bg-pink-500 text-white text-[10px] sm:text-xs font-black px-12 py-1.5 transform rotate-45 shadow-md z-10 tracking-widest">
        {t("upsell.best_value")}
      </div>

      <div className="flex flex-col md:flex-row">
        {/* Left Side: Visual Representation (Dark Mode Style) */}
        <div className="w-full md:w-2/5 bg-slate-800 p-10 flex items-center justify-center relative overflow-hidden min-h-[250px] md:min-h-[350px]">
          {/* Background Glow Effect */}
          <div className="absolute w-40 h-40 bg-pink-500/100 rounded-full blur-3xl"></div>

          {/* Physical Card Mockup (Image) */}
          <div className="relative z-10 group cursor-pointer transition-all duration-500 hover:scale-105">
            <img
              src="/voxcard-new.webp"
              alt="VoxCard Mockup"
              className="w-64 sm:w-80 h-auto drop-shadow-2xl rounded-2xl transform -rotate-12 group-hover:rotate-0 transition-transform duration-500"
            />
          </div>
        </div>

        {/* Right Side: Copywriting and CTA */}
        <div className="w-full md:w-3/5 p-8 md:p-12 flex flex-col justify-center text-center md:text-left">
          {/* Visual Badge / Hint */}
          <div className="inline-flex items-center justify-center md:justify-start gap-2 text-gray-500 mb-4 font-semibold tracking-wide text-sm">
            {isModal ? (
              <span className="bg-green-50 text-green-700 text-xs font-bold px-3 py-1 rounded-full border border-green-200 shadow-sm animate-bounce">
                {t("upsell.card_live")}
              </span>
            ) : (
              <>
                <div className="w-6 h-6 rounded bg-gray-100 flex items-center justify-center border border-gray-200">
                  <Link2 size={14} className="text-gray-700" />
                </div>
                {t("upsell.physical_digital")}
              </>
            )}
          </div>

          {/* Headline */}
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4 tracking-tight leading-tight">
            {isModal ? (
              <>{t("upsell.modal_title")}</>
            ) : (
              <>
                {t("upsell.start_building")} <br className="hidden md:block" /> {t("upsell.your_network")}
              </>
            )}
          </h2>

          {/* Description */}
          <p className="text-gray-500 font-medium mb-8 leading-relaxed max-w-sm mx-auto md:mx-0">
            {t("upsell.one_price")}
          </p>

          {/* Pricing */}
          <div className="flex items-end justify-center md:justify-start gap-2 mb-8">
            <span className="text-5xl font-black text-gray-900 tracking-tighter">$39.99</span>
            <span className="text-gray-500 mb-1.5 font-semibold">/ One-time</span>
          </div>

          {/* Shipping / Benefits */}
          <div className="space-y-3 mb-8">
            <div className="flex items-center justify-center md:justify-start text-sm font-semibold text-gray-700 bg-gray-50 py-2 px-4 rounded-lg w-max mx-auto md:mx-0 border border-gray-100">
              <CheckCircle2 className="w-4 h-4 text-green-500 mr-2 shrink-0" />
              {t("upsell.free_shipping")}
            </div>
          </div>

          {/* CTA Action */}
          <Button
            onClick={onOrder}
            className="w-full sm:w-auto h-14 px-8 bg-[#0B1120] hover:bg-black text-white rounded-xl text-base sm:text-lg font-bold shadow-xl shadow-gray-900/20 group active:scale-[0.98] transition-all"
          >
            {t("upsell.order_btn")}
            <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
          </Button>

          <div className="mt-4 flex items-center justify-center md:justify-start text-xs font-medium text-gray-400 gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" /> {t("upsell.secure_checkout")}
          </div>

          {/* Dismiss button (Modal mode only) */}
          {isModal && onClose && (
            <button
              onClick={onClose}
              className="mt-6 text-xs text-gray-400 hover:text-gray-600 transition-colors font-semibold underline decoration-dotted block text-center md:text-left w-full cursor-pointer"
            >
              {t("upsell.no_thanks")}
            </button>
          )}
        </div>
      </div>
    </Card>
  );
}
