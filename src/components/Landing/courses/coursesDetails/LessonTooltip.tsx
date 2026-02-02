import { motion } from "framer-motion";
import { useEffect, useRef } from "react";

const LessonTooltip = ({
  lesson,
  position,
  onClose,
  onStart,
}: {
  lesson: any;
  position: { top: number; left: number } | null;
  onClose: () => void;
  onStart: () => void;
}) => {
  const tooltipRef = useRef<HTMLDivElement>(null);

  // Click outside logic
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        tooltipRef.current &&
        !tooltipRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  if (!lesson || !position) return null;

  return (
    <motion.div
      ref={tooltipRef}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="absolute z-[999] bg-white rounded-xl shadow-xl border border-gray-200 p-4 w-[260px]"
      style={{
        top: position.top - 120,
        left: position.left - 220,
      }}
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-semibold text-gray-900 text-[16px]">
          {lesson.title}
        </h3>

        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition bg-transparent"
        >
          ✕
        </button>
      </div>

      {/* Summary */}
      <p className="text-gray-600 text-sm leading-[150%] mb-4">
        {lesson.summary || "No description"}
      </p>

      {/* CTA */}
      <button
        onClick={onStart}
        className="w-full bg-[#FF7F24] text-white py-2 rounded-lg text-sm font-semibold hover:bg-orange-600 transition"
      >
        Start Lesson
      </button>
    </motion.div>
  );
};

export default LessonTooltip;
