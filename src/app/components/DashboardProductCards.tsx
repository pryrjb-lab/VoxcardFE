import React from "react";
import { Card } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { CheckCircle2, ExternalLink, ShoppingBag, Sparkles } from "lucide-react";
import {
  DASHBOARD_CORE_PRODUCTS,
  DashboardCoreProduct,
  PurchasedProductsStatus,
} from "@/lib/voxProducts";

interface DashboardProductCardsProps {
  purchasedStatus: PurchasedProductsStatus;
}

export function DashboardProductCards({ purchasedStatus }: DashboardProductCardsProps) {
  const totalCount = DASHBOARD_CORE_PRODUCTS.length;
  const ownedCount = DASHBOARD_CORE_PRODUCTS.filter((item) => purchasedStatus[item.key]).length;

  const renderVisual = (product: DashboardCoreProduct) => {
    if (product.imageStyle === "keychain") {
      return (
        <div className="relative overflow-hidden w-[110px] aspect-[670/887] drop-shadow-xl">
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
        <div className="relative overflow-hidden w-[200px] aspect-[1100/620] drop-shadow-xl">
          <img
            src={product.image}
            alt={product.name}
            className="absolute max-w-none h-auto"
            style={{ width: "139.64%", left: "-20%", top: "-61.29%" }}
          />
        </div>
      );
    }

    // Smart Business Card
    return (
      <div className="relative w-28 aspect-[5/8] rounded-xl overflow-hidden shadow-2xl transform -rotate-6 group-hover:rotate-0 transition-transform duration-300">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover scale-110"
        />
      </div>
    );
  };

  return (
    <section className="mt-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-blue-600" />
            VoxCard Products
          </h2>
          <p className="text-sm text-gray-500 font-medium mt-0.5">
            Your physical NFC identity lineup and purchase status
          </p>
        </div>
        {ownedCount === totalCount ? (
          <Badge className="bg-emerald-50 hover:bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full px-3 py-1 text-xs font-bold inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            All {totalCount} Owned
          </Badge>
        ) : (
          <Badge className="bg-amber-50 hover:bg-amber-50 text-amber-800 border border-amber-200 rounded-full px-3 py-1 text-xs font-bold inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            {ownedCount} / {totalCount} Owned · Complete Your Kit
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {DASHBOARD_CORE_PRODUCTS.map((item) => {
          const isPurchased = purchasedStatus[item.key];

          return (
            <Card
              key={item.key}
              className={`group gap-0 overflow-hidden rounded-2xl bg-white shadow-md hover:shadow-lg transition-all duration-300 flex flex-col border ${isPurchased
                  ? "border-emerald-200 ring-1 ring-emerald-100"
                  : "border-gray-200 hover:border-amber-300 hover:ring-1 hover:ring-amber-200"
                }`}
            >
              {/* Product Visual Header */}
              <div className="relative h-48 flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_45%,#26262a,#0d0d0f_75%)] p-5">
                {isPurchased ? (
                  <Badge className="absolute top-3 right-3 z-10 rounded-full bg-emerald-500 hover:bg-emerald-500 text-white border-none px-3 py-1 text-xs font-bold shadow-lg shadow-emerald-950/30 inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Purchased
                  </Badge>
                ) : (
                  <Badge className="absolute top-3 right-3 z-10 rounded-full bg-amber-400 hover:bg-amber-400 text-gray-950 border-none px-3 py-1 text-xs font-bold shadow-lg shadow-black/30 inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Available
                  </Badge>
                )}
                {renderVisual(item)}
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-gray-900 tracking-tight leading-snug">
                    {item.name}
                  </h3>
                  <p className="text-xs text-gray-500 font-medium mt-1">{item.subtitle}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-gray-100">
                  {isPurchased ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                        <span className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>Purchased</span>
                        </span>
                        <span className="text-[11px] font-semibold text-emerald-600">Owned</span>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => window.open(item.paymentUrl, "_blank", "noopener,noreferrer")}
                        className="w-full h-10 rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50 font-semibold text-sm cursor-pointer"
                      >
                        Order Again
                        <ExternalLink className="w-3.5 h-3.5 ml-2" />
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-full px-2.5 py-0.5">
                          <Sparkles className="w-3 h-3 text-amber-600" />
                          Not Purchased Yet
                        </span>
                        <span className="text-xs font-medium text-gray-400">One-time purchase</span>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-2xl font-black text-gray-900 tracking-tight">
                          {item.priceFormatted}
                        </span>
                        <span className="text-xs font-semibold text-amber-700">Add to your kit</span>
                      </div>
                      <Button
                        type="button"
                        onClick={() => window.open(item.paymentUrl, "_blank", "noopener,noreferrer")}
                        className="w-full h-10 rounded-xl bg-[#0B1120] hover:bg-black text-white font-bold text-sm shadow-sm cursor-pointer"
                      >
                        Get Product
                        <ExternalLink className="w-3.5 h-3.5 ml-2" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
