'use client';
import React, { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { LuPlus } from "react-icons/lu";
import { LuMinus } from "react-icons/lu";


const FaqSection = () => {
  const t = useTranslations('faq');

  const [faq, setFaq] = useState([
    {
      question: t('questions.courses.question'),
      answer: t('questions.courses.answer'),
      open: false,
    },
    {
      question: t('questions.gamified.question'),
      answer: t('questions.gamified.answer'),
      open: false,
    },
    {
      question: t('questions.trial.question'),
      answer: t('questions.trial.answer'),
      open: false,
    },
    {
      question: t('questions.support.question'),
      answer: t('questions.support.answer'),
      open: false,
    },
  ]);

  const toggleFaq = (index: number) => {
    setFaq(
      faq.map((item, i) => {
        if (i === index) {
          item.open = !item.open;
        }
        return item;
      })
    );
  };

  return (
    <section className="py-10 bg-white lg:py-10">
      <div className="max-w-400 mx-auto px-5 md:px-10">
        <div className="flex flex-col items-center justify-between gap-10">
          <h2 className="text-3xl sm:text-4xl xl:text-5xl font-bold text-center text-[#0D0D0D]">{t('title')}</h2>
          <p className="max-w-xl text-center text-secondary-foreground">{t('subtitle')}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-350 items-start">
            {faq.map((item, index) => (
              <div
                key={index}
                className={`transition-all duration-300 ease-in-out bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden ${
                  item.open ? ' border-primary-200' : 'hover:shadow-md'
                }`}
              >
                <button
                  type="button"
                  className=" cursor-pointer flex items-center justify-between w-full px-6 py-5 text-left bg-transparent transition-colors duration-200"
                  onClick={() => toggleFaq(index)}
                >
                  <span
                    className={`text-lg font-semibold text-[24px] pr-4 flex-1 line-height-[150%] transition-colors duration-300 ${
                      item.open ? 'text-primary' : 'text-[#131313]'
                    }`}
                  >
                    {item?.question}
                  </span>

                  <div className={`transition-transform duration-300 shrink-0 `}>
                    {item?.open ?<div className='w-10 h-10 border rounded-sm border-transparent flex justify-center items-center text-white bg-primary'><LuMinus /> </div>:<LuPlus />}
                    
                  </div>
                </button>

                <div
                  className={`transition-all duration-300 ease-in-out overflow-hidden ${
                    item?.open ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <div className="px-6 pb-5">
                    <p className="text-secondary-foreground text-[16px] line-height-[150%] leading-relaxed pt-4">
                      {item?.answer}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default  FaqSection;
