import React from 'react';
import { Clock, FileText } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { PurchasableChapter } from '@/types/coursesPageInterfaces';

interface Task {
  id: number;
  title: string;
  duration: number;
}

interface ChapterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chapter: PurchasableChapter | null;
  courseName: string;
  courseSubtitle?: string;
  fullCoursePrice: number;
  onStartFree?: () => void;
  onBuyFullCourse?: () => void;
}

const ChapterDialog: React.FC<ChapterDialogProps> = ({
  open,
  onOpenChange,
  chapter,
  courseName,
  courseSubtitle,
  fullCoursePrice,
  onStartFree,
  onBuyFullCourse,
}) => {
  if (!chapter) return null;

  // Generate mock tasks based on topics_count
  const tasks: Task[] = Array.from({ length: chapter.topics_count }, (_, i) => ({
    id: i + 1,
    title: `${chapter.title} ${i + 1}`,
    duration: Math.floor(Math.random() * 30) + 20, // Random duration between 20-50 min
  }));

  const hours = Math.floor(chapter.duration / 60);
  const minutes = chapter.duration % 60;
  const durationDisplay = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px] p-0 gap-0 overflow-hidden bg-white">
        {/* Header */}
        <DialogHeader className="p-6 pb-4">
          <DialogTitle className="text-xl font-bold text-foreground">
            {chapter.title}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground mt-1">
            {courseSubtitle || courseName}
          </DialogDescription>

          {/* Stats */}
          <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <FileText className="w-4 h-4" />
              <span>{chapter.topics_count} tasks</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              <span>{durationDisplay}</span>
            </div>
          </div>
        </DialogHeader>

        {/* Tasks List */}
        <div className="px-6 pb-4">
          <h4 className="text-sm font-semibold text-foreground mb-3">
            Tasks in This Topic ({chapter.topics_count})
          </h4>
          <div className="space-y-2 max-h-[240px] overflow-y-auto pr-2">
            {tasks.map((task, index) => (
              <div
                key={task.id}
                className="flex items-center justify-between py-3 px-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-primary/10 text-primary2 text-sm font-medium flex items-center justify-center">
                    {index + 1}
                  </span>
                  <span className="text-sm font-medium text-foreground">
                    {task.title}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Clock className="w-3.5 h-3.5" />
                  <span className="text-xs">{task.duration}m</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 pt-4 -t ">
          <Button
            className="dialog-start-course w-full h-12 text-base font-semibold"
            onClick={onStartFree}
          >
            Start Free Now
          </Button>
          <button
            onClick={onBuyFullCourse}
            className="w-full mt-3 text-sm font-medium text-primary hover:underline text-center"
          >
            Or Get Full Course For ${fullCoursePrice}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ChapterDialog;
