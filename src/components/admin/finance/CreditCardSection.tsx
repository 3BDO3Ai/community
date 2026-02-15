"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight, Copy } from "lucide-react";

interface CreditCardProps {
  id: number;
  title: string;
  name: string;
  card_number_last_four: string;
  expiry_month: string;
  status: string;
  is_default: boolean;
}

interface CreditCardSectionProps {
  cards: CreditCardProps[];
  onAddCard: () => void;
}

export function CreditCardSection({ cards, onAddCard }: CreditCardSectionProps) {
  const t = useTranslations("finance");
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextCard = () => {
    setCurrentIndex((prev) => (prev + 1) % cards.length);
  };

  const prevCard = () => {
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  const currentCard = cards[currentIndex];

  return (
    <div className="bg-white p-3 sm:p-4 rounded-xl">
      <h3 
        className="font-semibold leading-[1.25] text-[#0d0d0d] mb-3 sm:mb-4 text-lg sm:text-xl" 
        style={{ fontFamily: 'Montserrat, sans-serif' }}
      >
        {t("card")}
      </h3>
      
      {cards.length > 0 ? (
        <>
          <div 
            className="relative rounded-2xl text-white mb-6 overflow-hidden"
            style={{
              height: '200px',
              background: 'radial-gradient(36.95px 20px at 6px 0, rgba(69,63,202,1) 0%, rgba(52,47,152,1) 100%)',
              boxShadow: '0px 8px 32px 0px rgba(69,63,202,0.24)'
            }}
          >
            {/* Card Header with VISA logo and dots menu */}
            <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-6 pt-6">
              <div className="text-white font-bold text-2xl tracking-wider">
                VISA
              </div>
              <button className="text-white/80 hover:text-white">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="6" r="1.5" fill="currentColor" />
                  <circle cx="12" cy="12" r="1.5" fill="currentColor" />
                  <circle cx="12" cy="18" r="1.5" fill="currentColor" />
                </svg>
              </button>
            </div>
            
            {/* Card Number */}
            <div className="absolute left-6 top-[84px] flex items-center gap-6 pr-16">
              <p 
                className="font-normal leading-[32px] text-white" 
                style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '24px' }}
              >
                **** **** **** {currentCard.card_number_last_four}
              </p>
              <button className="text-white/80 hover:text-white">
                <Copy size={20} />
              </button>
            </div>
            
            {/* Card Details */}
            <div className="absolute left-6 bottom-6 flex gap-6 text-white">
              <div className="flex flex-col gap-1" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                <p className="text-[10px] leading-[12px] uppercase opacity-40 font-medium">
                  {t("expires")}
                </p>
                <p className="text-[14px] leading-[20px] tracking-[-0.14px] font-medium">
                  {currentCard.expiry_month}/25
                </p>
              </div>
              <div className="flex flex-col gap-1" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                <p className="text-[10px] leading-[12px] uppercase opacity-40 font-medium">
                  {t("cardName")}
                </p>
                <p className="text-[14px] leading-[20px] tracking-[-0.14px] font-medium">
                  {currentCard.name}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between mb-8">
            <div className="flex gap-2">
              {cards.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${
                    index === currentIndex ? "bg-[#FF7F24]" : "bg-[#cccccc]"
                  }`}
                />
              ))}
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={prevCard}
                className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50"
              >
                <ChevronLeft size={16} className="text-gray-600" />
              </button>
              <button
                onClick={nextCard}
                className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50"
              >
                <ChevronRight size={16} className="text-gray-600" />
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="h-[200px] flex items-center justify-center border-2 border-dashed border-gray-300 rounded-2xl mb-6">
          <p className="text-gray-500">{t("noCardsAdded")}</p>
        </div>
      )}

      <button
        onClick={onAddCard}
        className="w-full flex items-center justify-center gap-2 h-12 border border-[#FF7F24] rounded-lg bg-white hover:bg-orange-50 transition-colors"
        style={{
          boxShadow: '0px 1px 2px 0px rgba(13,13,18,0.06)'
        }}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          className="-rotate-90"
        >
          <path
            d="M12 5V19M5 12H19"
            stroke="#FF7F24"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <span 
          className="font-semibold leading-[1.25] text-[#0d0d0d]" 
          style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '14px' }}
        >
          {t("addNewCard")}
        </span>
      </button>
    </div>
  );
}
