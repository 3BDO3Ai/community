import React from 'react';
import { BookOpen, FileText, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { PurchasableChapter } from '@/types/coursesPageInterfaces';

interface ChapterCardProps {
  chapter: PurchasableChapter;
  onBuyClick?: (chapterId: number) => void;
}

const ChapterCard: React.FC<ChapterCardProps> = ({ chapter, onBuyClick }) => {
  const hours = Math.floor(chapter.duration / 60);
  const hoursDisplay = hours > 0 ? `${hours} H` : `${chapter.duration} min`;

  return (
    <div className="shrink-0 w-[241px] bg-white rounded-xl  p-4 flex flex-col gap-3 h-[154px] course-chapter-card">
      {/* Icon and Title */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg  flex items-center justify-center shrink-0">
          <BookOpen className="w-4 h-4 text-primary2" />
        </div>
        <h4 className="text-sm font-semibold text-foreground leading-tight line-clamp-2">
          {chapter.title}
        </h4>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-3 text-xs textgray-400">
        <div className="flex items-center gap-1">
          <FileText className="w-3 h-3" />
          <span >{chapter.topics_count} Tasks</span>
        </div>
        <div className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          <span>{hoursDisplay}</span>
        </div>
      </div>

      {/* Price and Button */}
      <div className="flex items-center justify-between mt-auto">
        <span className="text-primary2 font-bold text-base">
          ${chapter.price}
        </span>
         <Button
            variant="ghost"
            size="sm"
            className=" border border-gray-200 text-[12px] text-muted-foreground hover:text-primary px-2 h-7"
            onClick={() => onBuyClick?.(chapter.id)}
          >
            Buy Topic
          </Button>
      </div>
    </div>
  );
};

export default ChapterCard;
