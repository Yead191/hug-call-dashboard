import { useState } from "react";
import { Coins, Gift as GiftIcon, Sparkles } from "lucide-react";
import type { GiftCatalogueCategory } from "@/api/giftsApi";
import { formatGiftPrice, getGiftAssetUrl } from "../utils";

interface AppGiftPreviewProps {
  categories: GiftCatalogueCategory[];
}

export function AppGiftPreview({ categories }: AppGiftPreviewProps) {
  const [selectedId, setSelectedId] = useState("");
  const selectedCategory =
    categories.find((category) => category._id === selectedId) ?? categories[0];

  if (!categories.length) {
    return (
      <div className="rounded-2xl border border-[#362168] bg-[#1F1142] px-5 py-16 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-[#362168] bg-[#130538] text-slate-500">
          <GiftIcon className="h-5 w-5" />
        </span>
        <h2 className="mt-4 text-sm font-semibold text-white">Nothing to preview yet</h2>
        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500">
          The app displays active categories that contain at least one active gift.
          Activate a category and one of its gifts to see it here.
        </p>
      </div>
    );
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]">
      <div className="border-b border-[#362168] px-5 py-4">
        <div className="flex items-start gap-3">
         
          <div>
            <h2 className="text-sm font-semibold text-white">App gift picker preview</h2>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
              Preview of active categories and gifts returned to the app.
            </p>
          </div>
        </div>
        <p className="mt-3 rounded-lg border border-amber-400/15 bg-amber-400/[0.05] px-3 py-2 text-[10px] text-amber-100/80">
          Categories with no active gifts are hidden in the app.
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto border-b border-[#362168] px-4 py-3">
        {categories.map((category) => {
          const isSelected = selectedCategory?._id === category._id;
          const iconUrl = getGiftAssetUrl(category.icon);
          return (
            <button
              key={category._id}
              type="button"
              onClick={() => setSelectedId(category._id)}
              aria-pressed={isSelected}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                isSelected
                  ? "border-[#6DF8FB]/40 bg-[#6DF8FB]/10 text-[#9dfbfc]"
                  : "border-[#362168] bg-[#130538]/70 text-slate-400 hover:text-white"
              }`}
            >
              <span className="grid h-6 w-6 place-items-center overflow-hidden rounded-lg bg-[#1F1142]">
                {iconUrl ? <img src={iconUrl} alt="" className="h-full w-full object-cover" /> : <GiftIcon className="h-3.5 w-3.5" />}
              </span>
              {category.name}
            </button>
          );
        })}
      </div>

      {selectedCategory && (
        <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-4">
          {selectedCategory.gifts.map((gift) => {
            const emojiUrl = getGiftAssetUrl(gift.emoji);
            return (
              <article
                key={gift._id}
                className="group rounded-2xl border border-[#362168] bg-[#130538]/70 p-3 text-center transition-colors hover:border-[#6DF8FB]/25"
              >
                <div className="mx-auto grid h-16 w-16 place-items-center overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]">
                  {emojiUrl ? (
                    <img src={emojiUrl} alt={gift.name} className="h-full w-full object-contain p-2" />
                  ) : (
                    <GiftIcon className="h-7 w-7 text-slate-500" />
                  )}
                </div>
                <p className="mt-3 truncate text-xs font-semibold text-white">{gift.name}</p>
                <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-amber-400/15 bg-amber-400/[0.06] px-2.5 py-1 text-[10px] font-semibold text-amber-100">
                  <Coins className="h-3 w-3" />
                  {formatGiftPrice(gift.price)}
                </span>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
