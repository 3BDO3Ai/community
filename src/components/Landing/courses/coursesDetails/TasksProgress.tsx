
'use client';

import Image from 'next/image';
import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';

// Shadcn UI Components
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// --- Types & Constants ---
interface Lesson {
  id?: number | null;
  title: string | null;
  summary: string | null;
  duration: number | null;
  milestones_count: number | null;
  can_view?: boolean;
  accessibility?: 'free' | 'paid';
}

type LessonState = 'locked' | 'inProgress' | 'completed';

interface LessonPosition {
  top: number;
  left: number;
}

const ICONS = {
  LOCKED: '/images/CourseDetails/locked.png',
  IN_PROGRESS: '/images/CourseDetails/inprogress.png',
  COMPLETED: '/images/CourseDetails/done.png',
  CONNECTORS: {
    primary: '/images/CourseDetails/Vector(1).svg',
    secondary: '/images/CourseDetails/Vector(2).svg',
    pattern1: '/images/CourseDetails/Vector(3).svg',
    pattern2: '/images/CourseDetails/Vector(4).svg',
    pattern3: '/images/CourseDetails/Vector(5).svg',
    pattern4: '/images/CourseDetails/Vector(6).svg',
  }
} as const;

// --- Helper Functions ---

const getStorageKey = (courseId?: string, chapterId?: number | null, chapterTitle?: string) => {
  const chapterPart = chapterId != null ? String(chapterId) : (chapterTitle || 'default');
  return `chapterSelectedLessonIndex:${courseId || 'course'}:${chapterPart}`;
};

const truncateTitle = (title: string | null) => {
  if (!title) return 'Untitled Lesson';
  const words = title.trim().split(/\s+/);
  if (words.length < 2) return title;
  let result = `${words[0]} ${words[1]}`;
  if (words.length >= 3) {
    if (words[2] === '-') {
      if (words[3]) result += ` - ${words[3]}`;
    } else if (words[2].startsWith('-')) {
      result += ` ${words[2]}`;
    } else {
      result += ` ${words[2]}`;
    }
  }
  return title.length > result.length ? `${result}...` : result;
};

const calculateLessonPosition = (index: number, state: LessonState): LessonPosition => {
  if (index === 0) return  { top: 160, left: 263 };
  if (index === 1) return { top: state==='inProgress'? 300: 309 , left: state==='inProgress'? 144:144 };
  if (index === 2) return { top: 437, left: 251 };
  
  const patternIndex = index - 2;
  const cycle = Math.floor(patternIndex / 4);
  const pos = patternIndex % 4;
  const basePositions = [
    { top: cycle * 560 + 427, left: 240 },
    { top: cycle * 550 + 569, left: 335 },
    { top: cycle * 550 + 706, left: 240 },
    { top: cycle * 560 + 840, left: 100 },
  ];
  return basePositions[pos] || { top: 0, left: 0 };
};

// --- Sub-Component for Coloring ---

const Connector: React.FC<{
  src: string;
  className?: string;
  isActive: boolean;
  style?: React.CSSProperties;
}> = ({ src, className, isActive, style }) => (
  <img
    src={src}
    alt=""
    className={cn("absolute z-0 transition-all duration-500", className)}
    style={{
      ...style,
      // Active: Matches rgba(255, 116, 7, 0.3)
      // Inactive: Matches rgba(230, 230, 230, 1)
      filter: isActive 
        ? 'invert(58%) sepia(88%) saturate(3000%) hue-rotate(3deg) brightness(102%) contrast(105%) opacity(0.6)' 
        : ''
    }}
  />
);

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
      className="absolute flex items-center justify-center transition-all duration-300 z-10"
      style={{ top: lessonState === 'inProgress' ? `${position.top -10}px` :  `${position.top}px`, left: `${position.left}px` }}  
    >
      <div className="relative flex items-center cursor-pointer group gap-2" onClick={onClick}>
        {lessonState === 'inProgress' && (
          <div className={`absolute ${lessonNumber === 6 || lessonNumber === 10 ? '-left-[146px]' : 'left-[27px]'} top-1/2 -translate-y-1/2 w-[284px] h-[68px] bg-gradient-to-r from-orange-500/20 via-orange-100 to-transparent rounded-lg z-0 pointer-events-none`} /> 
        )}
        
        <Image
          width={100}
          height={100}
          src={iconSrc}
          alt={lesson.title || 'Lesson'}
          className="relative z-10 object-contain w-[85px] lg:w-[100px]"
        />

        <p className={cn(
          "mt-5 relative z-10 text-sm md:text-base font-semibold uppercase text-center transition-colors",
          lessonState === 'inProgress' ? "text-[#FF7F24] px-4 py-2" : "text-[#0D0D0D]",
          lessonNumber === 6 || lessonNumber === 10 ? "-left-[200px]" : "left-auto"
        )}>
          <span className="max-w-[187px] block overflow-hidden text-ellipsis whitespace-nowrap">
            {truncateTitle(lesson.title)}
          </span>
        </p>
      </div>
    </div>
  );
};

// --- Main Component ---

const TasksProgress: React.FC<{
  lessons: Lesson[];
  chapterId?: number | null;
  chapterTitle: string;
  courseId?: string;
  activeTaskId?: number | null;
}> = ({ 
  lessons, chapterId, chapterTitle, courseId, activeTaskId 
}) => {
  const locale = useLocale();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [lessonStates, setLessonStates] = useState<LessonState[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const progressContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const token = Cookies.get('token') || localStorage.getItem('auth_token');
    setIsAuthenticated(!!token);
  }, []);

  useEffect(() => {
    if (lessons?.length) {
      const activeIdx = activeTaskId
        ? lessons.findIndex((lesson) => lesson.id === activeTaskId)
        : -1;

      const saved = localStorage.getItem(getStorageKey(courseId, chapterId, chapterTitle));
      const savedIndex = saved ? parseInt(saved, 10) : 0;
      const fallbackIndex = !isNaN(savedIndex) && savedIndex < lessons.length ? savedIndex : 0;
      let validIndex = activeIdx >= 0 ? activeIdx : fallbackIndex;

      // Advance validIndex based on lessons already completed locally
      // (so the UI updates immediately after returning from a completed lesson,
      //  without waiting for the backend to advance current_task)
      if (courseId) {
        try {
          const completedIds = JSON.parse(
            localStorage.getItem(`completed_lessons:${courseId}`) || '[]'
          ) as number[];

          if (completedIds.length > 0) {
            let highestCompletedIdx = -1;
            for (let i = 0; i < lessons.length; i++) {
              if (lessons[i].id != null && completedIds.includes(Number(lessons[i].id))) {
                highestCompletedIdx = i;
              }
            }
            // If the active lesson has already been completed, advance past it
            if (highestCompletedIdx >= validIndex) {
              validIndex = highestCompletedIdx + 1; // may equal lessons.length (all done)
            }
          }
        } catch { /* ignore localStorage errors */ }
      }

      // displayIndex stays in bounds; validIndex may equal lessons.length to mark all complete
      const displayIndex = Math.min(validIndex, lessons.length - 1);
      setSelectedIndex(displayIndex);
      setSelectedLesson(lessons[displayIndex]);
      setLessonStates(lessons.map((_, i) => i < validIndex ? 'completed' : i === validIndex ? 'inProgress' : 'locked'));
    }
  }, [chapterTitle, chapterId, lessons, activeTaskId, courseId]);

  const canOpenLesson = (index: number, lesson: Lesson) => {
    if (lesson.can_view === true) return true;
    if (lesson.accessibility === 'free') return true;
    if (lesson.id && activeTaskId && lesson.id === activeTaskId) return true;
    return index <= selectedIndex;
  };

  const handleLessonClick = (index: number, lesson: Lesson) => {
    if (!canOpenLesson(index, lesson)) return;

    setSelectedIndex(index);
    setSelectedLesson(lesson);
    setLessonStates(prev => prev.map((_, i) => i < index ? 'completed' : i === index ? 'inProgress' : 'locked'));
    localStorage.setItem(getStorageKey(courseId, chapterId, chapterTitle), String(index));

    // Keep transitions between tasks smooth on long pages.
    progressContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const getDynamicConnector = (index: number) => {
    if (index < 2) return null;
    const patternIndex = index - 2;
    const cycle = Math.floor(patternIndex / 4);
    const pos = patternIndex % 4;
    const configs = [
      { src: ICONS.CONNECTORS.pattern1, top: cycle * 550 + 447, left: 300 },
      { src: ICONS.CONNECTORS.pattern2, top: cycle * 550 + 622, left: 224 },
      { src: ICONS.CONNECTORS.pattern3, top: cycle * 550 + 750, left: 176 },
      { src: ICONS.CONNECTORS.pattern4, top: cycle * 550 + 850, left: 30 },
    ];
    return configs[pos];
  };

  if (!lessons?.length) return null;

  // Calculate map height to allow main page scrolling
  const totalMapHeight = Math.max(1200, Math.ceil((lessons.length - 2) / 4) * 560 + 900);

  return (
    <div ref={progressContainerRef} className="flex flex-col lg:flex-row gap-8 items-start ">
      {/* Sidebar Info Card */}
      <motion.div 
        initial={{ opacity: 0, x: -20 }} 
        animate={{ opacity: 1, x: 0 }} 
        className="w-full lg:w-[420px] bg-white rounded-xl border border-[#E6E6E6] p-6 shadow-sm sticky top-4 z-20"
      >
        <h3 className="text-lg font-bold text-slate-900 mb-2">{selectedLesson?.title || chapterTitle}</h3>
        <p className="text-sm text-slate-500 leading-relaxed mb-6">{selectedLesson?.summary || 'No summary available'}</p>
        <Separator className="my-4 bg-slate-100" />
        <div className="space-y-4 mb-8">
          <div className="flex items-center gap-3 text-blue-800 font-medium"><BookOpen className="w-5 h-5" /><span>{selectedLesson?.milestones_count || 0} Tasks</span></div>
          <div className="flex items-center gap-3 text-blue-800 font-medium"><Clock className="w-5 h-5" /><span>{selectedLesson?.duration ? `${selectedLesson.duration} mins` : 'Varies'}</span></div>
        </div>
        <Button
          disabled={isAuthenticated && !selectedLesson?.id}
          onClick={() =>
            isAuthenticated
              ? selectedLesson?.id && router.push(`/${locale}/courses/${courseId}/lesson/${selectedLesson.id}`)
              : router.push(`/${locale}/login`)
          }
          className="w-full bg-transparent text-orange-500 hover:text-white font-bold border-none shadow-none disabled:opacity-50"
        >
          {isAuthenticated ? "Start This Lesson" : "Login to Start"} <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </motion.div>

      {/* Map Area - Grows to fit content so window handles scroll */}
      <div className="flex-1 relative w-full overflow-visible">
        <div 
          className="relative mx-auto w-full max-w-[650px]" 
          style={{ height: `${totalMapHeight}px` }}
        >
          {/* Static Connectors */}
          {lessons.length > 1 && (
            <Connector 
              src={ICONS.CONNECTORS.primary} 
              style={{ top: '174px', left: '131px' }} 
              isActive={selectedIndex > 0} 
            />
          )}
          {lessons.length > 2 && (
            <Connector 
              src={ICONS.CONNECTORS.secondary} 
              style={{ top: '360px', left: '80px' }} 
              isActive={selectedIndex > 1} 
            />
          )}

          {lessons.map((lesson, index) => {
            const connector = getDynamicConnector(index);
            return (
              <React.Fragment key={lesson.id || index}>
                <LessonIcon
                  lesson={lesson}
                  lessonNumber={index + 1}
                  lessonState={lessonStates[index] || 'locked'}
                  position={calculateLessonPosition(index, lessonStates[index])}
                  onClick={() => handleLessonClick(index, lesson)}
                />
                {connector && index < lessons.length - 1 && (
                  <Connector 
                    src={connector.src} 
                    style={{ top: `${connector.top}px`, left: `${connector.left}px` }} 
                    isActive={selectedIndex > index} 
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