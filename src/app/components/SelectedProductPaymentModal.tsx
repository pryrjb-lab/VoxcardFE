import React from "react";
import { Card } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { CheckCircle2, ArrowRight, ShieldCheck, X, ShoppingBag } from "lucide-react";
import { VoxProduct } from "@/lib/voxProducts";

interface SelectedProductPaymentModalProps {
  product: VoxProduct;
  onProceedPayment: () => void;
  onSkipToDashboard: () => void;
}

export function SelectedProductPaymentModal({
  product,
  onProceedPayment,
  onSkipToDashboard,
}: SelectedProductPaymentModalProps) {
  const renderProductVisual = () => {
    if (product.imageStyle === "keychain") {
      return (
        <div className="relative overflow-hidden w-[160px] aspect-[670/887] drop-shadow-2xl">
          <img
            src={product.image}
            alt={product.name}
            className="absolute top-0 max-w-none h-auto"
            style={{ width: "264.78%", left: "-133.58%" }}
          />
        </div>
      );
    }

    if (product.imageStyle === "wristband") {
      return (
        <div className="relative overflow-hidden w-[250px] aspect-[1100/620] drop-shadow-2xl">
          <img
            src={product.image}
            alt={product.name}
            className="absolute max-w-none h-auto"
            style={{ width: "139.64%", left: "-20%", top: "-61.29%" }}
          />
        </div>
      );
    }

    if (product.imageStyle === "card") {
      return (
        <div className="relative w-44 aspect-[5/8] rounded-2xl overflow-hidden shadow-2xl transform -rotate-6 transition-transform duration-500 hover:rotate-0">
          <img
            src={product.image}
            alt={`${product.name} — ${product.variant}`}
            className="w-full h-full object-cover scale-110"
          />
        </div>
      );
    }

    // Bundle visual
    return (
      <div className="relative z-10 w-64 sm:w-72 flex items-center justify-center transition-transform duration-500 hover:scale-105">
        <img
          src={product.image}
          alt={`${product.name} — ${product.variant}`}
          className="w-full h-auto max-h-60 object-contain drop-shadow-2xl"
        />
      </div>
    );
  };

  return (
    <Card className="border border-gray-200 shadow-2xl overflow-hidden relative bg-white rounded-3xl w-full max-w-4xl mx-auto">
      {/* Close / Skip X button */}
      <button
        type="button"
        onClick={onSkipToDashboard}
        className="absolute top-4 right-4 z-20 p-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-800 transition-colors shadow-sm cursor-pointer"
        aria-label="Skip to dashboard"
      >
        <X className="w-5 h-5" />
      </button>

      {/* Top right badge */}
      {product.badge && (
        <div className="absolute top-5 -right-12 bg-[#c9b48a] text-[#16130c] text-[10px] sm:text-xs font-black px-12 py-1.5 transform rotate-45 shadow-md z-10 tracking-widest uppercase">
          {product.badge}
        </div>
      )}

      <div className="flex flex-col md:flex-row">
        {/* Left Side: Selected Product Visual */}
        <div
          className={`w-full md:w-2/5 p-8 sm:p-10 flex items-center justify-center relative overflow-hidden min-h-[260px] md:min-h-[380px] ${
            product.imageBg === "light"
              ? "bg-[radial-gradient(circle_at_50%_45%,#ffffff,#e7e4dc_75%)]"
              : "bg-[radial-gradient(circle_at_50%_45%,#2a2a2e,#0d0d0f_70%)]"
          }`}
        >
          <div className="absolute w-44 h-44 bg-[#c9b48a]/25 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex items-center justify-center">{renderProductVisual()}</div>
        </div>

        {/* Right Side: Product Summary & Payment CTA */}
        <div className="w-full md:w-3/5 p-8 md:p-10 flex flex-col justify-center text-center md:text-left">
          <div className="inline-flex items-center justify-center md:justify-start gap-2 mb-3">
            <span className="bg-green-50 text-green-700 text-xs font-bold px-3 py-1 rounded-full border border-green-200 shadow-xs inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
              Profile Published!
            </span>
            <span className="bg-amber-50 text-amber-800 text-xs font-semibold px-2.5 py-1 rounded-full border border-amber-200 inline-flex items-center gap-1">
              <ShoppingBag className="w-3 h-3" />
              Selected Item
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">
            {product.name}
          </h2>
          <p className="text-sm font-semibold text-[#8c6e4e] mt-1">{product.variant}</p>

          <div className="flex items-end justify-center md:justify-start gap-2 my-5">
            <span className="text-4xl sm:text-5xl font-black text-gray-900 tracking-tighter">
              {product.priceFormatted}
            </span>
            <span className="text-gray-500 mb-1.5 font-semibold text-sm">
              / One-time · No subscription
            </span>
          </div>

          <ul className="space-y-2 mb-7 text-left">
            {product.features.map((feat) => (
              <li key={feat} className="flex items-center gap-2 text-sm text-gray-700 font-medium">
                <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              type="button"
              onClick={onProceedPayment}
              className="flex-1 h-13 px-7 bg-[#0B1120] hover:bg-black text-white rounded-xl text-base font-bold shadow-xl shadow-gray-900/20 group active:scale-[0.98] transition-all cursor-pointer"
            >
              Proceed to Payment
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={onSkipToDashboard}
              className="h-13 px-6 border-gray-300 text-gray-700 hover:bg-gray-50 rounded-xl font-semibold cursor-pointer"
            >
              Skip to Dashboard
            </Button>
          </div>

          <div className="mt-4 flex items-center justify-center md:justify-start text-xs font-medium text-gray-400 gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            Secure checkout via VoxluMedia Store
          </div>
        </div>
      </div>
    </Card>
  );
}
