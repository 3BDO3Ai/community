'use client';

import * as React from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { X, ArrowRight } from 'lucide-react';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

interface AssessmentPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: () => void;
}

const AssessmentPopup: React.FC<AssessmentPopupProps> = ({
  isOpen,
  onClose,
  onConfirm,
}) => {
  const t = useTranslations('assessment');

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[590px] rounded-2xl p-6">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex justify-center mb-4">
          <Image src="/wrapper.png" alt="Assessment" width={56} height={56} />
        </div>

        <DialogHeader className="text-center space-y-2">
          <DialogTitle className="text-[24px] font-bold text-[#0A1929]">
            {t('title')}
          </DialogTitle>
          <p className="text-[#666666] text-[18px] leading-[150%]">
            {t('description')}
          </p>
        </DialogHeader>

        <Separator className="my-6" />

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1 h-10 rounded-xl text-[#666666] font-semibold"
          >
            <X className="w-4 h-4 mr-2" />
            {t('cancel')}
          </Button>

          <Button
            onClick={onConfirm}
            className="flex-1 h-10 rounded-xl bg-[#FF7F24] hover:bg-[#e6711f] font-semibold"
          >
            {t('takeAssessment')}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AssessmentPopup;
