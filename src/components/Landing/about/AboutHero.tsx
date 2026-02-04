"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";
import SectionHeader from "@/components/shared/SectionHeader";

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

export default function AboutHero() {
  const t = useTranslations("about");
  const locale = useLocale();
  const isRTL = locale === "ar";

  const cards = t.raw("cards") as {
    title: { word1: string; word2: string };
    description: string;
  }[];

  return (
    <section className="pt-12">
      {/* ===== HERO GRID ===== */}
      <div className="container mx-auto px-4 grid gap-12 md:grid-cols-2 items-center h-[60vh]">
        {/* Text */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          transition={{ duration: 0.6 }}
          className={isRTL ? "text-right" : "text-left"}
        >
          <SectionHeader
            image="/images/plusIcon.svg"
            word1={t("section.word1")}
            word2={t("section.word2")}
            classStyle={`text-center md:${isRTL ? "text-right" : "text-left"}`}
            autoSize
          />

          <p className="mt-5 text-lg md:text-xl text-gray-700 leading-relaxed">
            {t("section.description")}
          </p>
        </motion.div>

        {/* Image */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          transition={{ duration: 0.6 }}
          className="relative w-full h-full"
        >
          <Image
            src="/images/aboutUs.png"
            alt="About Delveng"
            fill
            className="object-contain"
            priority
          />
        </motion.div>
      </div>

      {/* ===== CARDS GRID ===== */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="container mx-auto px-4 my-20"
      >
        <div className="grid gap-6 sm:grid-cols-2">
          {cards.map((card, idx) => (
            <motion.div
              key={idx}
              variants={fadeUp}
              className={`rounded-lg bg-white p-7 shadow-sm hover:shadow-md transition-shadow ${
                isRTL ? "text-right" : "text-left"
              }`}
            >
              <SectionHeader
                image="/images/plusIcon.svg"
                word1={card.title.word1}
                word2={card.title.word2}
                classStyle="!text-3xl md:!text-4xl leading-tight mb-4"
              />

              <p className="text-gray-700 text-sm leading-relaxed">
                {card.description}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
