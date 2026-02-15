'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Certification, releaseCertificate, reissueCertificate } from '@/services/instructor/certifications.api';
import { toast } from 'sonner';
import { ToastNotification } from './ToastNotification';

interface CertificateActionMenuProps {
  certificate: Certification;
  onAction?: (action: string, certificateId: number) => void;
  onViewDetails?: (certificateId: number) => void;
}

export const CertificateActionMenu: React.FC<CertificateActionMenuProps> = ({
  certificate,
  onAction,
  onViewDetails,
}) => {
  const t = useTranslations('certifications');
  const tCommon = useTranslations('common');
  const [showReleaseDialog, setShowReleaseDialog] = useState(false);
  const [showReissueDialog, setShowReissueDialog] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  const handleView = () => {
    window.open(certificate.download_urls.view, '_blank');
    onAction?.('view', certificate.id);
  };

  const handleDownloadPDF = () => {
    window.open(certificate.download_urls.pdf, '_blank');
    toast.success(t('downloadPdfToast'));
    onAction?.('download', certificate.id);
  };

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 5000);
  };

  const handleReleaseNow = async () => {
    setShowReleaseDialog(false);
    try {
      await releaseCertificate(certificate.id);
      showNotification(t('releaseSuccess'));
      onAction?.('release', certificate.id);
    } catch (error) {
      showNotification(t('releaseError'), 'error');
    }
  };

  const handleReissue = async () => {
    setShowReissueDialog(false);
    try {
      await reissueCertificate(certificate.id);
      showNotification(t('reissueSuccess'));
      onAction?.('reissue', certificate.id);
    } catch (error) {
      showNotification(t('reissueError'), 'error');
    }
  };

  const renderMenuItems = () => {
    switch (certificate.status) {
      case 'passed':
        // Released certificates
        return (
          <>
            <DropdownMenuItem
              onClick={() => onViewDetails?.(certificate.id)}
              className="cursor-pointer"
            >
              <span
                style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: '14px',
                  fontWeight: 500,
                  color: '#0d0d12',
                }}
              >
                {tCommon('viewDetails')}
              </span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleView} className="cursor-pointer">
              <span
                style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: '14px',
                  fontWeight: 500,
                  color: '#0d0d12',
                }}
              >
                {tCommon('viewCertificate')}
              </span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleDownloadPDF} className="cursor-pointer">
              <span
                style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: '14px',
                  fontWeight: 500,
                  color: '#0d0d12',
                }}
              >
                {t('downloadPdf')}
              </span>
            </DropdownMenuItem>
          </>
        );

      case 'not published':
        // Under review certificates
        return (
          <>
            <DropdownMenuItem
              onClick={() => onViewDetails?.(certificate.id)}
              className="cursor-pointer"
            >
              <span
                style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: '14px',
                  fontWeight: 500,
                  color: '#0d0d12',
                }}
              >
                {tCommon('viewDetails')}
              </span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleView} className="cursor-pointer">
              <span
                style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: '14px',
                  fontWeight: 500,
                  color: '#0d0d12',
                }}
              >
                {tCommon('viewCertificate')}
              </span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setShowReleaseDialog(true)}
              className="cursor-pointer"
            >
              <span
                style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: '14px',
                  fontWeight: 500,
                  color: '#0d0d12',
                }}
              >
                {tCommon('releaseNow')}
              </span>
            </DropdownMenuItem>
          </>
        );

      case 'failed':
        // Cancelled certificates
        return (
          <>
            <DropdownMenuItem
              onClick={() => onViewDetails?.(certificate.id)}
              className="cursor-pointer"
            >
              <span
                style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: '14px',
                  fontWeight: 500,
                  color: '#0d0d12',
                }}
              >
                {tCommon('viewDetails')}
              </span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleView} className="cursor-pointer">
              <span
                style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: '14px',
                  fontWeight: 500,
                  color: '#0d0d12',
                }}
              >
                {tCommon('viewCertificate')}
              </span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setShowReissueDialog(true)}
              className="cursor-pointer"
            >
              <span
                style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: '14px',
                  fontWeight: 500,
                  color: '#0d0d12',
                }}
              >
                {tCommon('reissue')}
              </span>
            </DropdownMenuItem>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <>
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-4 right-4 z-[10000] animate-in slide-in-from-top-2">
          <ToastNotification
            message={toastMessage}
            type={toastType}
            onClose={() => setShowToast(false)}
          />
        </div>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="w-[20px] h-[20px] focus:outline-none">
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="10" cy="5" r="1.5" fill="#666D80" />
              <circle cx="10" cy="10" r="1.5" fill="#666D80" />
              <circle cx="10" cy="15" r="1.5" fill="#666D80" />
            </svg>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-[200px] bg-white border border-[#dfe1e7] rounded-[12px] shadow-lg p-2"
        >
          {renderMenuItems()}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Release Certificate Dialog */}
      <Dialog open={showReleaseDialog} onOpenChange={setShowReleaseDialog}>
        <DialogContent className="bg-white rounded-[12px] max-w-md p-[24px] gap-[32px] border-0 shadow-[0px_20px_24px_-4px_rgba(16,24,40,0.1),0px_8px_8px_-4px_rgba(16,24,40,0.04)]">
          <div className="flex flex-col gap-[20px] items-center">
            <div
              className="w-[48px] h-[48px] rounded-[28px] flex items-center justify-center"
              style={{
                backgroundColor: '#E6F7F0',
                border: '8px solid #F0FDF4',
              }}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
                  fill="#4DBB7E"
                />
              </svg>
            </div>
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
                {t('releaseCertificateTitle')}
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
                {t('releaseCertificateDescription', {
                  name: certificate.student.full_name || certificate.student.email
                })}
              </DialogDescription>
            </div>
          </div>
          <div className="flex gap-[12px] w-full">
            <button
              onClick={() => setShowReleaseDialog(false)}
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
              {tCommon('cancel')}
            </button>
            <button
              onClick={handleReleaseNow}
              className="flex-1 px-[18px] py-[10px] rounded-[8px] border border-[#4DBB7E] bg-[#4DBB7E] hover:bg-[#409C69] transition-colors text-white"
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: '16px',
                fontWeight: 500,
                lineHeight: '24px',
                boxShadow: '0px 1px 2px 0px rgba(16, 24, 40, 0.05)',
              }}
            >
              {t('releaseNow')}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Reissue Certificate Dialog */}
      <Dialog open={showReissueDialog} onOpenChange={setShowReissueDialog}>
        <DialogContent className="bg-white rounded-[12px] max-w-md p-[24px] gap-[32px] border-0 shadow-[0px_20px_24px_-4px_rgba(16,24,40,0.1),0px_8px_8px_-4px_rgba(16,24,40,0.04)]">
          <div className="flex flex-col gap-[20px] items-center">
            <div
              className="w-[48px] h-[48px] rounded-[28px] flex items-center justify-center"
              style={{
                backgroundColor: '#E6F7F0',
                border: '8px solid #F0FDF4',
              }}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C14.3051 3 16.4077 3.86656 18 5.29168M21 3V9M21 9H15M21 9L16 4"
                  stroke="#4DBB7E"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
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
                {t('reissueCertificateTitle')}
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
                {t('reissueCertificateDescription', {
                  name: certificate.student.full_name || certificate.student.email
                })}
              </DialogDescription>
            </div>
          </div>
          <div className="flex gap-[12px] w-full">
            <button
              onClick={() => setShowReissueDialog(false)}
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
              {tCommon('cancel')}
            </button>
            <button
              onClick={handleReissue}
              className="flex-1 px-[18px] py-[10px] rounded-[8px] border border-[#4DBB7E] bg-[#4DBB7E] hover:bg-[#409C69] transition-colors text-white"
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: '16px',
                fontWeight: 500,
                lineHeight: '24px',
                boxShadow: '0px 1px 2px 0px rgba(16, 24, 40, 0.05)',
              }}
            >
              {t('reissue')}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
