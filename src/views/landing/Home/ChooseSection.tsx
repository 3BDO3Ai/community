import React from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';

interface Card {
  icon: string;
  h3: string;
  p: string;
}

const ChooseSection = () => {
  const t = useTranslations('choosenSec');

  const cards: Card[] = [
    {
      icon: '/images/BookIcons.svg',
      h3: t('cards.expertLed.title'),
      p: t('cards.expertLed.description'),
    },
    {
      icon: '/images/highIcons.svg',
      h3: t('cards.handsOn.title'),
      p: t('cards.handsOn.description'),
    },
    {
      icon: '/images/flexIcons.svg',
      h3: t('cards.flexible.title'),
      p: t('cards.flexible.description'),
    },
    {
      icon: '/images/badgeIcons.svg',
      h3: t('cards.careerReady.title'),
      p: t('cards.careerReady.description'),
    },
  ];

  return (
    <section className="bg-[#FFF0E5] mt-8 min-h-126 overflow-hidden mb-10">
      <div className="max-w-400 mx-auto px-5 md:px-10">
        <div className="py-10 flex flex-col items-center justify-between gap-6">
          <div className="md:flex-row flex justify-center items-center flex-col-reverse gap-4">
            <h2 className="text-black-500 font-bold text-center text-[48px]">
              {t('title')}
              <span className="text-[#FF7F24]"> Delveng</span>
            </h2>
            <Image src="/images/whyicon.svg" alt={t('imageAlt')} className="" width={50} height={45.8} />
          </div>
          <p className="text-[#999999] text-center text-[20px] max-w-200">{t('description')}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 justify-center items-center max-w-[1400px] w-full">
            {cards.map((card, index) => {
              return (
                <div
                  key={index}
                  className="flex justify-between items-center flex-col p-4 gap-3 bg-white rounded-xl h-[230px]"
                >
                  <Image
                    src={card.icon}
                    alt={t('cardImageAlt')}
                    className=""
                    width={80}
                    height={80}
                  />
                  <h4 className="font-semibold text-black-500 text-center text-[20px]">
                    {card.h3}
                  </h4>
                  <p className="text-center text-[#666666] text-[14px] line-height-[125%]">
                    {card.p}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ChooseSection;
