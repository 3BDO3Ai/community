'use client';

import Image from 'next/image';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';

// Shadcn UI primitives
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

// --- Types ---
interface Lesson {
  id?: number | null;
  title: string | null;
  summary: string | null;
  duration: number | null;
  milestones_count: number | null;
}

type LessonState = 'locked' | 'inProgress' | 'completed';

interface LessonPosition {
  top: number;
  left: number;
}

interface ConnectorConfig {
  src: string;
  position: LessonPosition;
}

// --- Constants ---
const ICONS = {
  LOCKED: '/images/CourseDetails/UnCompletedLessonIcon.png',
  IN_PROGRESS: '/images/CourseDetails/InProgressLessonIcon.png',
  COMPLETED: '/images/CourseDetails/CompletedLessonIcon.png',
  CONNECTORS: {
    primary: '/images/CourseDetails/Vector(1).svg',
    secondary: '/images/CourseDetails/Vector(2).svg',
    pattern1: '/images/CourseDetails/Vector(3).svg',
    pattern2: '/images/CourseDetails/Vector(4).svg',
    pattern3: '/images/CourseDetails/Vector(5).svg',
    pattern4: '/images/CourseDetails/Vector(6).svg',
  }
} as const;

// --- Helper Utilities ---
const getStorageKey = (chapterTitle?: string) => `chapterSelectedLessonIndex:${chapterTitle || 'default'}`;

const calculateLessonPosition = (index: number, state: LessonState): LessonPosition => {
  if (index === 0) return state === 'inProgress' ? { top: 136, left: 273 } : { top: 160, left: 263 };
  if (index === 1) return { top: state === 'inProgress' ? 281 : 306, left: 163 };
  if (index === 2) return { top: 420, left: 237 };
  
  const patternIndex = index - 2;
  const cycle = Math.floor(patternIndex / 4);
  const pos = patternIndex % 4;
  const positions = [
    { top: cycle * 560 + 440, left: 210 },
    { top: cycle * 550 + 570, left: 360 },
    { top: cycle * 550 + 700, left: 240 },
    { top: cycle * 560 + 840, left: 100 },
  ];
  return positions[pos] || { top: 0, left: 0 };
};

 const getConnectorData = (index: number) => {
    if (index === 0) return { src: ICONS.CONNECTORS.primary, top: 150, left: 120 };
    if (index === 1) return { src: ICONS.CONNECTORS.secondary, top: 350, left: 60 };
    const patternIndex = index - 2;
    const cycle = Math.floor(patternIndex / 4);
    const pos = patternIndex % 4;
    const configs = [
      { src: ICONS.CONNECTORS.pattern1, top: cycle * 550 + 420, left: 300 },
      { src: ICONS.CONNECTORS.pattern2, top: cycle * 550 + 615, left: 220 },
      { src: ICONS.CONNECTORS.pattern3, top: cycle * 550 + 750, left: 176 },
      { src: ICONS.CONNECTORS.pattern4, top: cycle * 550 + 850, left: 30 },
    ];
    return configs[pos];
  };

// --- Sub-Components ---
const StyledConnector: React.FC<{ 
  src: string; 
  top: number; 
  left: number; 
  isActive: boolean 
}> = ({ src, top, left, isActive }) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: `${top}px`,
        left: `${left}px`,
        zIndex: 0,
        width: 'auto',
        height: 'auto',
        transition: 'all 0.5s ease',
        /* This filter trick targets the VECTOR LINE:
           - Red: Uses hue-rotate and saturate to force red.
           - Gray: Grayscale(1) and opacity for the locked look.
        */
        filter: isActive 
          ? 'invert(21%) sepia(100%) saturate(7414%) hue-rotate(359deg) brightness(94%) contrast(117%)' 
          : 'grayscale(100%) opacity(0.3)',
      }}
    >
      <img src={src} alt="connector" className="block object-contain" />
    </div>
  );
};
const LessonIcon: React.FC<{
  lesson: Lesson;
  position: LessonPosition;
  onClick: () => void;
  lessonNumber: number;
  lessonState: LessonState;
}> = ({ lesson, position, onClick, lessonNumber, lessonState }) => {
  const iconSrc = lessonState === 'inProgress' ? ICONS.IN_PROGRESS : 
                  lessonState === 'completed' ? ICONS.COMPLETED : ICONS.LOCKED;

  return (
    <div 
      className="absolute flex items-center justify-center transition-all duration-500"
      style={{ top: `${position.top}px`, left: `${position.left}px` }}
    >
      <div className="relative group cursor-pointer flex items-center" onClick={onClick}>
        {lessonState === 'inProgress' && (
          <div className="absolute left-7 top-1/2 -translate-y-1/2 w-72 h-16 bg-gradient-to-r from-orange-400/20 via-orange-100 to-transparent rounded-lg pointer-events-none z-0" />
        )}
        <Image 
          src={iconSrc} 
          alt="icon" 
          width={100} height={100} 
          className="relative z-10 w-20 lg:w-24 object-contain" 
        />
        <p className={cn(
          "mt-5 text-sm md:text-base font-bold uppercase transition-all duration-300",
          lessonState === 'inProgress' ? "text-orange-500 px-4" : "text-black",
          (lessonNumber === 6 || lessonNumber === 10) ? "-translate-x-64" : "translate-x-0"
        )}>
          <span className="block max-w-[180px] overflow-hidden text-ellipsis whitespace-nowrap">
            {lesson.title || 'Untitled'}
          </span>
        </p>
      </div>
    </div>
  );
};

const TasksProgress: React.FC<{ lessons: Lesson[], chapterTitle: string, courseId?: string }> = ({ lessons, chapterTitle, courseId }) => {
  const locale = useLocale();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [selectedLessonIndex, setSelectedLessonIndex] = useState<number>(0);
  const [lessonStates, setLessonStates] = useState<LessonState[]>([]);

  useEffect(() => {
    const token = Cookies.get('auth_token') || localStorage.getItem('auth_token');
    setIsAuthenticated(!!token);
    if (lessons?.length) {
      const saved = localStorage.getItem(getStorageKey(chapterTitle));
      const idx = saved ? parseInt(saved, 10) : 0;
      setSelectedLesson(lessons[idx] || lessons[0]);
      setSelectedLessonIndex(idx);
      setLessonStates(lessons.map((_, i) => i < idx ? 'completed' : i === idx ? 'inProgress' : 'locked'));
    }
  }, [lessons, chapterTitle]);

  const handleLessonClick = (idx: number, lesson: Lesson) => {
    setSelectedLesson(lesson);
    setSelectedLessonIndex(idx);
    setLessonStates(lessons.map((_, i) => i < idx ? 'completed' : i === idx ? 'inProgress' : 'locked'));
    localStorage.setItem(getStorageKey(chapterTitle), String(idx));
  };

  if (!lessons?.length) return null;

  return (
    <div className="flex flex-col md:flex-row gap-8 justify-between items-start">
      {/* Detail Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="w-full md:w-[420px] bg-white rounded-2xl border border-slate-100 p-6 shadow-sm sticky top-5"
      >
        <h3 className="text-xl font-bold text-slate-900 mb-2">{selectedLesson?.title || chapterTitle}</h3>
        <p className="text-sm text-slate-500 mb-6 leading-relaxed">{selectedLesson?.summary}</p>
        
        <Separator className="my-4 opacity-50" />
        
        <div className="space-y-4 mb-8">
          <div className="flex items-center gap-3 text-blue-700 font-semibold">
            <BookOpen className="w-5 h-5" /> <span>{selectedLesson?.milestones_count || 0} Tasks</span>
          </div>
          <div className="flex items-center gap-3 text-blue-700 font-semibold">
            <Clock className="w-5 h-5" /> <span>{selectedLesson?.duration} minutes</span>
          </div>
        </div>

        <div className="bg-slate-50 rounded-xl p-4 flex justify-center mb-6">
          <Image src="/details.png" alt="building" width={80} height={60} />
        </div>

        <Separator className="mb-6 opacity-50" />

        <Button 
          variant="ghost" 
          className="w-full text-orange-500 font-bold hover:text-orange-600 hover:bg-orange-50"
          onClick={() => {
            if (!isAuthenticated) router.push(`/${locale}/login`);
            else if (selectedLesson?.id) router.push(`/${locale}/courses/${courseId}/lesson/${selectedLesson.id}`);
          }}
        >
          {selectedLesson ? "Start This Lesson" : "Select a Lesson"}
          <ArrowRight className="ml-2 w-4 h-4" />
        </Button>
      </motion.div>

      {/* Map Area */}
      <div className="w-full md:w-3/5 relative min-h-[700px] overflow-y-auto scrollbar-hide">
        <div className="relative w-full h-full min-h-[1200px]">
          {/* Fixed Connectors */}
          {lessons.length > 1 && <img src={ICONS.CONNECTORS.primary} className="absolute top-[150px] left-[120px] z-0" alt="" />}
          {lessons.length > 2 && <img src={ICONS.CONNECTORS.secondary} className="absolute top-[350px] left-[60px] z-0" alt="" />}

          {lessons.map((lesson, index) => {
            const state = lessonStates[index] || 'locked';
            const pos = calculateLessonPosition(index, state);
            const connector = getConnectorData(index);

            return (
              <React.Fragment key={index}>
                <LessonIcon 
                  lesson={lesson} 
                  position={pos} 
                  lessonNumber={index + 1} 
                  lessonState={state}
                  onClick={() => handleLessonClick(index, lesson)} 
                />
                {/* Ensure connector shows for all lessons except the last one */}
               {connector && index < lessons.length - 1 && (
                  <StyledConnector 
                    src={connector.src} 
                    top={connector.top} 
                    left={connector.left} 
                    isActive={index < selectedLessonIndex}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TasksProgress;