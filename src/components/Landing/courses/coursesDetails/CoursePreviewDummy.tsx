'use client';

import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CoursePreviewDummyProps {
  title?: string;
  onClose: () => void;
}

export default function CoursePreviewDummy({
  title = 'Lesson Preview',
  onClose,
}: CoursePreviewDummyProps) {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
      <div className="bg-white rounded-xl w-[90%] max-w-xl p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
        >
          <X size={20} />
        </button>

        <h2 className="text-lg font-semibold mb-3">{title}</h2>

        <p className="text-sm text-muted-foreground mb-6">
          This is a temporary lesson preview component.  
          The final preview design will replace this.
        </p>

        <Button onClick={onClose} className="w-full">
          Close Preview
        </Button>
      </div>
    </div>
  );
}
