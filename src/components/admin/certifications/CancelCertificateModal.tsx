'use client';

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { AlertCircle } from 'lucide-react';

interface CancelCertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  studentName?: string;
}

export const CancelCertificateModal: React.FC<CancelCertificateModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  studentName: _studentName,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-white rounded-[12px] max-w-md p-[24px] gap-[32px] border-0 shadow-[0px_20px_24px_-4px_rgba(16,24,40,0.1),0px_8px_8px_-4px_rgba(16,24,40,0.04)]">
        <div className="flex flex-col gap-[20px] items-center">
          {/* Icon */}
          <div
            className="w-[48px] h-[48px] rounded-[28px] flex items-center justify-center"
            style={{
              backgroundColor: '#FEE4E2',
              border: '8px solid #FEF3F2',
            }}
          >
            <AlertCircle className="w-[24px] h-[24px] text-[#FF3838]" />
          </div>

          {/* Text Content */}
          <div className="flex flex-col gap-[8px] items-center text-center w-full">
            <DialogTitle
              className="w-full"
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: '18px',
                fontWeight: 500,
                lineHeight: '28px',
                color: '#0D0D0D',
              }}
            >
              Cancel the Certificate
            </DialogTitle>
            <DialogDescription
              className="w-full"
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: '14px',
                fontWeight: 400,
                lineHeight: '20px',
                color: '#999999',
              }}
            >
              Are you sure you want to cancel this certificate? The student will no longer
              be able to use it
            </DialogDescription>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-[12px] w-full">
          <button
            onClick={onClose}
            className="flex-1 px-[18px] py-[10px] rounded-[8px] border border-[#7f56d9] bg-white hover:bg-gray-50 transition-colors"
            style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: '16px',
              fontWeight: 500,
              lineHeight: '24px',
              color: '#7f56d9',
              boxShadow: '0px 1px 2px 0px rgba(16, 24, 40, 0.05)',
            }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-[18px] py-[10px] rounded-[8px] border border-[#ef4444] bg-[#ef4444] hover:bg-[#dc2626] transition-colors text-white"
            style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: '16px',
              fontWeight: 500,
              lineHeight: '24px',
              boxShadow: '0px 1px 2px 0px rgba(16, 24, 40, 0.05)',
            }}
          >
            Delete
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
