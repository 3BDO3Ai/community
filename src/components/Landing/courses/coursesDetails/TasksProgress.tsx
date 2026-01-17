// 'use client';

// import Image from 'next/image';
// import React, { useEffect, useState } from 'react';
// import { motion } from 'framer-motion';
// import Link from 'next/link';
// import { useLocale } from 'next-intl';
// import { useRouter } from 'next/navigation';
// import Cookies from 'js-cookie';
// import { ArrowRight } from 'lucide-react';

// import { Separator } from '@/components/ui/separator';
// import LessonTooltip from './LessonTooltip';
// import CoursePreviewDummy from './CoursePreviewDummy';

// /* -------------------------------------------------------------------------- */
// /*                                    TYPES                                   */
// /* -------------------------------------------------------------------------- */

// interface Lesson {
//   id?: number | null;
//   title?: string | null;
//   summary?: string | null;
//   duration?: number | null;
//   milestones_count?: number | null;
// }

// type LessonState = 'locked' | 'inProgress' | 'completed';

// interface LessonPosition {
//   top: number;
//   left: number;
// }

// interface ConnectorConfig {
//   src: string;
//   position: LessonPosition;
//   shouldHide: boolean;
// }

// interface TasksProgressProps {
//   lessons: Lesson[];
//   chapterTitle: string;
//   courseId?: string;
// }

// /* -------------------------------------------------------------------------- */
// /*                                  CONSTANTS                                 */
// /* -------------------------------------------------------------------------- */

// const LOCKED_ICON = '/images/courseDetails/UnCompletedLessonIcon.png';
// const IN_PROGRESS_ICON = '/images/courseDetails/InProgressLessonIcon.png';
// const COMPLETED_ICON = '/images/courseDetails/CompletedLessonIcon.png';

// const CONNECTOR_ICONS = {
//   primary: '/images/courseDetails/Vector(1).svg',
//   secondary: '/images/courseDetails/Vector(2).svg',
//   pattern1: '/images/courseDetails/Vector(3).svg',
//   pattern2: '/images/courseDetails/Vector(4).svg',
//   pattern3: '/images/courseDetails/Vector496.svg',
//   pattern4: '/images/courseDetails/Vector(6).svg',
// } as const;

// const STORAGE_KEY_PREFIX = 'chapterSelectedLessonIndex:';

// /* -------------------------------------------------------------------------- */
// /*                                UTIL HELPERS                                */
// /* -------------------------------------------------------------------------- */

// const getStorageKey = (chapterTitle?: string) =>
//   `${STORAGE_KEY_PREFIX}${chapterTitle || 'default'}`;

// const hasAuthToken = () =>
//   !!(
//     Cookies.get('auth_token') ||
//     Cookies.get('token') ||
//     Cookies.get('access_token') ||
//     Cookies.get('jwt_token') ||
//     localStorage.getItem('auth_token') ||
//     localStorage.getItem('token')
//   );

// const buildLessonStates = (selectedIndex: number, lessonsCount: number): LessonState[] =>
//   Array.from({ length: lessonsCount }, (_, i) =>
//     i < selectedIndex ? 'completed' : i === selectedIndex ? 'inProgress' : 'locked'
//   );

// /* -------------------------------------------------------------------------- */
// /*                             POSITION CALCULATORS                            */
// /* -------------------------------------------------------------------------- */

// const calculateLessonPosition = (index: number, state: LessonState): LessonPosition => {
//   if (index === 0)
//     return state === 'inProgress' ? { top: 136, left: 273 } : { top: 160, left: 263 };

//   if (index === 1) {
//     if (state === 'inProgress') return { top: 281, left: 163 };
//     if (state === 'completed') return { top: 306, left: 163 };
//     return { top: 298, left: 163 };
//   }

//   if (index === 2) {
//     if (state === 'inProgress') return { top: 420, left: 237 };
//     if (state === 'completed') return { top: 445, left: 245 };
//     return { top: 445, left: 252 };
//   }

//   const patternIndex = index - 2;
//   const cycle = Math.floor(patternIndex / 4);
//   const pos = patternIndex % 4;

//   const positions: LessonPosition[] = [
//     { top: cycle * 560 + 440, left: 210 },
//     { top: cycle * 550 + 570, left: 360 },
//     { top: cycle * 550 + 700, left: 240 },
//     { top: cycle * 560 + 840, left: 100 },
//   ];

//   return positions[pos] ?? { top: 0, left: 0 };
// };

// const calculateConnectorConfig = (index: number): ConnectorConfig | null => {
//   if (index < 2) return null;

//   const patternIndex = index - 2;
//   const cycle = Math.floor(patternIndex / 4);
//   const pos = patternIndex % 4;

//   const configs: ConnectorConfig[] = [
//     { src: CONNECTOR_ICONS.pattern1, position: { top: cycle * 550 + 420, left: 300 }, shouldHide: false },
//     { src: CONNECTOR_ICONS.pattern2, position: { top: cycle * 550 + 615, left: 220 }, shouldHide: false },
//     { src: CONNECTOR_ICONS.pattern3, position: { top: cycle * 550 + 750, left: 176 }, shouldHide: false },
//     { src: CONNECTOR_ICONS.pattern4, position: { top: cycle * 550 + 850, left: 30 }, shouldHide: false },
//   ];

//   return configs[pos] ?? null;
// };

// /* -------------------------------------------------------------------------- */
// /*                                 SUBCOMPONENTS                               */
// /* -------------------------------------------------------------------------- */

// const LessonIcon = ({
//   lesson,
//   position,
//   lessonState,
//   onClick,
// }: {
//   lesson: Lesson;
//   position: LessonPosition;
//   lessonState: LessonState;
//   onClick: () => void;
// }) => {
//   const icon =
//     lessonState === 'completed'
//       ? COMPLETED_ICON
//       : lessonState === 'inProgress'
//       ? IN_PROGRESS_ICON
//       : LOCKED_ICON;

//   return (
//     <div
//       className="absolute cursor-pointer text-center"
//       style={{ top: position.top, left: position.left }}
//       onClick={onClick}
//     >
//       <Image src={icon} alt="lesson" width={90} height={90} />
//       <p
//         className={`mt-4 text-sm font-semibold ${
//           lessonState === 'inProgress' ? 'text-primary' : 'text-gray-800'
//         }`}
//       >
//         {lesson.title || 'Untitled Lesson'}
//       </p>
//     </div>
//   );
// };

// const ConnectorLine = ({ config }: { config: ConnectorConfig }) => (
//   <img
//     src={config.src}
//     alt="connector"
//     className="absolute"
//     style={{ top: config.position.top, left: config.position.left }}
//   />
// );

// /* -------------------------------------------------------------------------- */
// /*                                MAIN COMPONENT                               */
// /* -------------------------------------------------------------------------- */

// const TasksProgress: React.FC<TasksProgressProps> = ({
//   lessons,
//   chapterTitle,
//   courseId,
// }) => {
//   const locale = useLocale();
//   const router = useRouter();

//   const [lessonStates, setLessonStates] = useState<LessonState[]>([]);
//   const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
//   const [previewLesson, setPreviewLesson] = useState<number | null>(null);
//   const [isAuthenticated, setIsAuthenticated] = useState(false);

//   useEffect(() => {
//     setIsAuthenticated(hasAuthToken());
//   }, []);

//   useEffect(() => {
//     if (!lessons?.length) return;

//     const savedIndex = Number(localStorage.getItem(getStorageKey(chapterTitle)));
//     const index = !Number.isNaN(savedIndex) ? savedIndex : 0;

//     setLessonStates(buildLessonStates(index, lessons.length));
//     setSelectedLesson(lessons[index]);
//   }, [lessons, chapterTitle]);

//   const handleLessonClick = (index: number, lesson: Lesson) => {
//     setSelectedLesson(lesson);
//     setLessonStates(buildLessonStates(index, lessons.length));
//     localStorage.setItem(getStorageKey(chapterTitle), String(index));
//   };

//   const handleStart = (e: React.MouseEvent) => {
//     if (!isAuthenticated) {
//       e.preventDefault();
//       router.push(`/${locale}/login?redirect=/courses/${courseId}`);
//     }
//   };

//   if (!lessons?.length) return null;

//   return (
//     <>
//       <div className="flex flex-col md:flex-row gap-6">
//         {/* Lesson Card */}
//         <div className="w-full md:w-[420px]">
//           <motion.div
//             initial={{ opacity: 0, y: 12 }}
//             animate={{ opacity: 1, y: 0 }}
//             className="rounded-xl border bg-white p-6 shadow-sm"
//           >
//             <h3 className="text-lg font-semibold">{selectedLesson?.title}</h3>
//             <p className="text-sm text-muted-foreground mt-1">
//               {selectedLesson?.duration} minutes
//             </p>

//             <Separator className="my-4" />

//             <div className="space-y-2 text-sm">
//               <p>{selectedLesson?.milestones_count} Tasks</p>
//               <p>{selectedLesson?.duration} Minutes</p>
//             </div>

//             <Separator className="my-4" />

//             {selectedLesson?.id && courseId && (
//               <Link
//                 href={`/${locale}/courses/${courseId}/lesson/${selectedLesson.id}`}
//                 onClick={handleStart}
//                 className="inline-flex items-center gap-2 text-primary font-semibold"
//               >
//                 Start This Lesson <ArrowRight size={16} />
//               </Link>
//             )}
//           </motion.div>
//         </div>

//         {/* Lesson Map */}
//         <div className="relative flex-1">
//           {lessons.map((lesson, index) => {
//             const state = lessonStates[index];
//             const pos = calculateLessonPosition(index, state);
//             const connector = calculateConnectorConfig(index);

//             return (
//               <React.Fragment key={index}>
//                 <LessonIcon
//                   lesson={lesson}
//                   lessonState={state}
//                   position={pos}
//                   onClick={() => handleLessonClick(index, lesson)}
//                 />
//                 {connector && <ConnectorLine config={connector} />}
//               </React.Fragment>
//             );
//           })}
//         </div>
//       </div>

//       {previewLesson !== null && (
//         <CoursePreviewDummy
//           title={lessons[previewLesson]?.title || 'Lesson Preview'}
//           onClose={() => setPreviewLesson(null)}
//         />
//       )}
//     </>
//   );
// };

// export default TasksProgress;
import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*                                    TYPES                                   */
/* -------------------------------------------------------------------------- */

interface Lesson {
  id: number;
  title: string;
  summary: string;
  duration: number;
  milestones_count: number;
}

type LessonState = 'locked' | 'inProgress' | 'completed';

interface LessonPosition {
  top: string;
  left: string;
}

interface ConnectorConfig {
  src: string;
  position: LessonPosition;
}

interface TasksProgressProps {
  lessons: Lesson[];
  chapterTitle: string;
  courseId?: string;
}

/* -------------------------------------------------------------------------- */
/*                                  CONSTANTS                                 */
/* -------------------------------------------------------------------------- */

const LOCKED_ICON = '/images/courseDetails/UnCompletedLessonIcon.png';
const IN_PROGRESS_ICON = '/images/courseDetails/InProgressLessonIcon.png';
const COMPLETED_ICON = '/images/courseDetails/CompletedLessonIcon.png';

/* -------------------------------------------------------------------------- */
/*                          RESPONSIVE POSITION CALCULATORS                    */
/* -------------------------------------------------------------------------- */

const calculateLessonPosition = (index: number, state: LessonState): LessonPosition => {
  // Using percentage-based positioning for responsiveness
  if (index === 0) {
    return state === 'inProgress' 
      ? { top: '8%', left: '55%' } 
      : { top: '10%', left: '53%' };
  }

  if (index === 1) {
    if (state === 'inProgress') return { top: '17%', left: '33%' };
    if (state === 'completed') return { top: '19%', left: '33%' };
    return { top: '18.5%', left: '33%' };
  }

  if (index === 2) {
    if (state === 'inProgress') return { top: '26%', left: '48%' };
    if (state === 'completed') return { top: '28%', left: '49%' };
    return { top: '27.5%', left: '50%' };
  }

  const patternIndex = index - 2;
  const cycle = Math.floor(patternIndex / 4);
  const pos = patternIndex % 4;

  const positions: LessonPosition[] = [
    { top: `${cycle * 35 + 27}%`, left: '42%' },
    { top: `${cycle * 34 + 35.5}%`, left: '72%' },
    { top: `${cycle * 34 + 43.5}%`, left: '48%' },
    { top: `${cycle * 35 + 52}%`, left: '20%' },
  ];

  return positions[pos] ?? { top: '0%', left: '0%' };
};

const CONNECTOR_ICONS = {
  pattern1: '/images/courseDetails/Vector(1).svg',
  pattern2: '/images/courseDetails/Vector(2).svg',
  pattern3: '/images/courseDetails/Vector(3).svg',
  pattern4: '/images/courseDetails/Vector(4).svg',
  pattern5: '/images/courseDetails/Vector(5).svg',
  pattern6: '/images/courseDetails/Vector(6).svg',

} as const;

const calculateConnectorConfig = (index: number): ConnectorConfig | null => {
  if (index < 2) return null;

  const patternIndex = index - 2;
  const cycle = Math.floor(patternIndex / 4);
  const pos = patternIndex % 4;

  const configs: ConnectorConfig[] = [
    { src: CONNECTOR_ICONS.pattern1, position: { top: `${cycle * 34 + 26}%`, left: '60%' } },
    { src: CONNECTOR_ICONS.pattern2, position: { top: `${cycle * 34 + 38}%`, left: '44%' } },
    { src: CONNECTOR_ICONS.pattern3, position: { top: `${cycle * 34 + 46.5}%`, left: '35%' } },
    { src: CONNECTOR_ICONS.pattern4, position: { top: `${cycle * 34 + 53}%`, left: '6%' } },
  ];

  return configs[pos] ?? null;
};

/* -------------------------------------------------------------------------- */
/*                                 SUBCOMPONENTS                               */
/* -------------------------------------------------------------------------- */

const LessonIcon = ({
  lesson,
  position,
  lessonState,
  onClick,
}: {
  lesson: Lesson;
  position: LessonPosition;
  lessonState: LessonState;
  onClick: () => void;
}) => {
  const getIconUrl = () => {
    if (lessonState === 'completed') return COMPLETED_ICON;
    if (lessonState === 'inProgress') return IN_PROGRESS_ICON;
    return LOCKED_ICON;
  };

  return (
    <div
      className="absolute cursor-pointer text-center transition-transform hover:scale-105"
      style={{ 
        top: position.top, 
        left: position.left,
        transform: 'translate(-50%, -50%)'
      }}
      onClick={onClick}
    >
      <div className="w-16 h-16 md:w-20 md:h-20 lg:w-24 lg:h-24 relative">
        <img 
          src={getIconUrl()} 
          alt="lesson" 
          className="w-full h-full object-contain"
        />
      </div>
      <p
        className={`mt-2 text-xs md:text-sm font-semibold max-w-[80px] md:max-w-[100px] ${
          lessonState === 'inProgress' ? 'text-primary' : 'text-gray-800'
        }`}
      >
        {lesson.title || 'Untitled Lesson'}
      </p>
    </div>
  );
};

const ConnectorLine = ({ config }: { config: ConnectorConfig }) => (
  <img
    src={config.src}
    alt="connector"
    className="absolute w-16 h-24 md:w-20 md:h-28 lg:w-24 lg:h-32 object-contain"
    style={{ 
      top: config.position.top, 
      left: config.position.left,
      transform: 'translate(-50%, -50%)'
    }}
  />
);

/* -------------------------------------------------------------------------- */
/*                                MAIN COMPONENT                               */
/* -------------------------------------------------------------------------- */

const TasksProgress: React.FC<TasksProgressProps> = ({
  lessons,
  chapterTitle,
  courseId,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selectedLesson = lessons[selectedIndex];

  const lessonStates: LessonState[] = lessons.map((_, i) =>
    i < selectedIndex ? 'completed' : i === selectedIndex ? 'inProgress' : 'locked'
  );

  const handleLessonClick = (index: number) => {
    setSelectedIndex(index);
  };

  if (!lessons?.length) return null;

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Lesson Card */}
      <div className="w-full lg:w-[420px] shrink-0">
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold">{selectedLesson?.title}</h3>
          <p className="text-sm text-muted-foreground mt-1">
            {selectedLesson?.duration} minutes
          </p>

          <div className="h-px bg-gray-200 my-4" />

          <div className="space-y-2 text-sm">
            <p>{selectedLesson?.milestones_count} Tasks</p>
            <p>{selectedLesson?.duration} Minutes</p>
          </div>

          <div className="h-px bg-gray-200 my-4" />

          {selectedLesson?.id && courseId && (
            <button className="inline-flex items-center gap-2 text-primary font-semibold hover:gap-3 transition-all">
              Start This Lesson <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Lesson Map - Now with percentage-based positioning */}
      <div className="relative flex-1 min-h-[600px] md:min-h-[800px] lg:min-h-[1000px] bg-gradient-to-b from-blue-50/30 to-transparent rounded-xl">
        {lessons.map((lesson, index) => {
          const state = lessonStates[index];
          const pos = calculateLessonPosition(index, state);
          const connector = calculateConnectorConfig(index);

          return (
            <React.Fragment key={index}>
              <LessonIcon
                lesson={lesson}
                lessonState={state}
                position={pos}
                onClick={() => handleLessonClick(index)}
              />
              {connector && <ConnectorLine config={connector} />}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

// Demo Component
export default function App() {
  const demoLessons: Lesson[] = [
    { id: 1, title: 'Introduction', summary: 'Get started', duration: 45, milestones_count: 5 },
    { id: 2, title: 'Basics', summary: 'Learn fundamentals', duration: 60, milestones_count: 7 },
    { id: 3, title: 'Advanced', summary: 'Deep dive', duration: 50, milestones_count: 6 },
    { id: 4, title: 'Expert', summary: 'Master the topic', duration: 75, milestones_count: 8 },
    { id: 5, title: 'Project', summary: 'Build something', duration: 90, milestones_count: 10 },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <TasksProgress
          lessons={demoLessons}
          chapterTitle="Course Chapter"
          courseId="demo-course"
        />
      </div>
    </div>
  );
}