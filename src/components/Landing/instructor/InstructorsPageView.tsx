"use client"

import { motion, AnimatePresence } from "framer-motion"
import { useState } from "react"
import Image from "next/image"
import { useInstructorsPage } from "@/hooks/landing/useInstructorsPage"
import InstructorCard from "./InstructorCard/InstructorCard"
import FilterSidebar from "./FilterSidebar"
import InstructorLoader from "./InstructorLoader"
import SplashScreen from "./SplashScreen"

export default function InstructorsPageView({ locale }: { locale: string }) {
  const [filterHovered, setFilterHovered] = useState(false)

  const {
    t,
    showSplash,
    setShowSplash,
    isSingleColumn,
    setIsSingleColumn,
    showFilters,
    setShowFilters,
    instructorsQuery,
    filteredInstructors,
    categories,
    instructorNames,
    uniqueRates,
    selectedCategories,
    selectedInstructorNames,
    selectedRates,
    showAllCategories,
    showAllInstructors,
    showAllRates,
    toggleCategory,
    setSelectedInstructorNames,
    setSelectedRates,
    setShowAllCategories,
    setShowAllInstructors,
    setShowAllRates,
    clearCategories
  } = useInstructorsPage()
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5
      }
    }
  }
  if (showSplash)
    return <SplashScreen onComplete={() => setShowSplash(false)} />

  if (instructorsQuery.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <InstructorLoader text="Loading..." size="large" />
      </div>
    )
  }

  const hasInstructors = filteredInstructors.length > 0

  return (
    <div className="min-h-screen bg-gray-100 px-4 lg:px-18 xl:px-20">
      <div className="container mx-auto py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl xl:text-4xl font-semibold">
            {t("Choose the right mentor")}
          </h1>

          <div className="flex gap-3">
            <motion.button
                onClick={() => setIsSingleColumn(!isSingleColumn)}
                className="hidden md:flex items-center space-x-2 px-4 py-2 bg-white text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
                style={{ border: '2px solid rgb(231, 231, 231)' }}
                variants={itemVariants}
                initial="hidden"
                animate="visible"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  {isSingleColumn ? (
                    // Grid icon (2 columns)
                    <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  ) : (
                    // List icon (1 column)
                    <path d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 8a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 12a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 16a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" />
                  )}
                </svg>
                <span>{isSingleColumn ? t('Grid View') : t('List View')}</span>
              </motion.button>

            <motion.button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2 px-7 py-2 bg-white text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
              style={{ border: "2px solid rgb(231, 231, 231)" }}
              variants={itemVariants}
              initial="hidden"
              animate="visible"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onMouseEnter={() => setFilterHovered(true)}
              onMouseLeave={() => setFilterHovered(false)}
            >
              <span>Filter</span>
              <Image
                src={
                  filterHovered
                    ? "/images/Filter-hover.svg"
                    : "/images/Filter.svg"
                }
                alt="filter"
                width={20}
                height={20}
              />
            </motion.button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex gap-6 items-start">
          {/* 1. Desktop Sidebar (Toggles Visibility) */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="hidden lg:block w-72 shrink-0 sticky top-8"
              >
                <FilterSidebar
                  categories={categories}
                  instructorNames={instructorNames}
                  uniqueRates={uniqueRates}
                  selectedCategories={selectedCategories}
                  selectedInstructorNames={selectedInstructorNames}
                  selectedRates={selectedRates}
                  showAllCategories={showAllCategories}
                  showAllInstructors={showAllInstructors}
                  showAllRates={showAllRates}
                  onCategoryToggle={toggleCategory}
                  onInstructorToggle={(name) =>
                    setSelectedInstructorNames((prev) =>
                      prev.includes(name)
                        ? prev.filter((n) => n !== name)
                        : [...prev, name]
                    )
                  }
                  onRateToggle={(rate) =>
                    setSelectedRates((prev) =>
                      prev.includes(rate)
                        ? prev.filter((r) => r !== rate)
                        : [...prev, rate]
                    )
                  }
                  onClearAllCategories={clearCategories}
                  onToggleShowAllCategories={() =>
                    setShowAllCategories((prev) => !prev)
                  }
                  onToggleShowAllInstructors={() =>
                    setShowAllInstructors((prev) => !prev)
                  }
                  onToggleShowAllRates={() => setShowAllRates((prev) => !prev)}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* 2. Mobile Drawer (Logic remains for smaller screens) */}
          <AnimatePresence>
            {showFilters && (
              <>
                <motion.div
                  className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setShowFilters(false)}
                />
                <motion.div
                  className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl z-50 lg:hidden max-h-[85vh] overflow-y-auto"
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  transition={{ type: "spring", damping: 25, stiffness: 200 }}
                >
                  <div className="flex justify-center pt-3 pb-2">
                    <div className="w-12 h-1 bg-gray-300 rounded-full" />
                  </div>
                  <div className="px-6 pb-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold">{t("Filters")}</h3>
                      <button
                        onClick={() => setShowFilters(false)}
                        className="p-2"
                      >
                        <svg
                          className="w-6 h-6"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </div>
                    <FilterSidebar
                      // ... (Props same as above)
                      categories={categories}
                      instructorNames={instructorNames}
                      uniqueRates={uniqueRates}
                      selectedCategories={selectedCategories}
                      selectedInstructorNames={selectedInstructorNames}
                      selectedRates={selectedRates}
                      showAllCategories={showAllCategories}
                      showAllInstructors={showAllInstructors}
                      showAllRates={showAllRates}
                      onCategoryToggle={toggleCategory}
                      onInstructorToggle={(name) =>
                        setSelectedInstructorNames((prev) =>
                          prev.includes(name)
                            ? prev.filter((n) => n !== name)
                            : [...prev, name]
                        )
                      }
                      onRateToggle={(rate) =>
                        setSelectedRates((prev) =>
                          prev.includes(rate)
                            ? prev.filter((r) => r !== rate)
                            : [...prev, rate]
                        )
                      }
                      onClearAllCategories={clearCategories}
                      onToggleShowAllCategories={() =>
                        setShowAllCategories((prev) => !prev)
                      }
                      onToggleShowAllInstructors={() =>
                        setShowAllInstructors((prev) => !prev)
                      }
                      onToggleShowAllRates={() =>
                        setShowAllRates((prev) => !prev)
                      }
                      isMobile={true}
                    />
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* 3. Dynamic Grid (Expands when sidebar is hidden) */}
          <div
            className={`grid flex-1 gap-6 transition-all duration-300 ${
              isSingleColumn
                ? "grid-cols-1"
                : showFilters
                  ? "grid-cols-1 xl:grid-cols-2" // 2 columns when sidebar is visible
                  : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" // 3 columns when sidebar is hidden
            }`}
          >
            {hasInstructors ? (
              filteredInstructors.map((ins, idx) => (
                <InstructorCard
                  key={ins.id || idx}
                  instructor={ins}
                  locale={locale}
                  isSingleColumn={isSingleColumn}
                  index={idx}
                />
              ))
            ) : (
              <div className="col-span-full py-20 text-center">
                <p className="text-gray-500 text-lg">
                  {t("No instructors found")}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
