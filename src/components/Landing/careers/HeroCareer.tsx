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

export default function CareersHero() {
  const t = useTranslations("careers");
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
            classStyle={` flex-col items-start md:${isRTL ? "text-right" : "text-left"}`}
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
            src="/images/HelpHeroBD.avif"
            alt="careers Delveng"
            fill
            className="object-contain"
            priority
          />
        </motion.div>
      </div>

    </section>
  );
}
