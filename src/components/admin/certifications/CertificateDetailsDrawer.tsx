'use client';

import React, { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Sheet,
  SheetContent,
} from '@/components/ui/sheet';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { getCertificateDetails } from '@/services/instructor/certifications.api';
import { QRCodeSVG } from 'qrcode.react';

interface CertificateDetailsStudent {
  id: number;
  full_name: string | null;
  email: string;
  avatar: string;
}

interface CertificateDetailsCourse {
  id: number;
  title: string;
  description: string;
  image: string;
  duration: number;
  level: string | null;
}

interface CertificateDetailsQuiz {
  id: number;
  title: string;
  passing_grade: number;
  total_questions: number;
}

interface CertificateAchievement {
  score: number;
  status: string;
  result_status: 'passed' | 'failed' | 'not published';
  completed_at: number;
  issued_at: number;
}

interface CertificateInfo {
  template: string;
  serial_number: number;
  validity: string;
  verification_url: string;
}

interface CertificateDownloadUrls {
  pdf: string;
  view: string;
}

interface CertificateDetails {
  id: number;
  certificate_id: number;
  title: string;
  student: CertificateDetailsStudent;
  course: CertificateDetailsCourse;
  quiz: CertificateDetailsQuiz;
  achievement: CertificateAchievement;
  certificate_details: CertificateInfo;
  download_urls: CertificateDownloadUrls;
}

interface CertificateDetailsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  certificateId: number | null;
}

export const CertificateDetailsDrawer: React.FC<CertificateDetailsDrawerProps> = ({
  open,
  onOpenChange,
  certificateId,
}) => {
  const t = useTranslations('certifications');
  const tCommon = useTranslations('common');
  const [details, setDetails] = useState<CertificateDetails | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchCertificateDetails = async () => {
    if (!certificateId) return;
    
    try {
      setLoading(true);
      const data = await getCertificateDetails(certificateId);
      setDetails(data as any); // API will return the correct structure
    } catch (error) {
      toast.error(t('detailsLoadError'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && certificateId) {
      fetchCertificateDetails();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, certificateId]);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getInitials = (name: string | null) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleDownloadPDF = () => {
    if (details?.download_urls.pdf) {
      window.open(details.download_urls.pdf, '_blank');
      toast.success(t('downloadPdfToast'));
    }
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }) + ', at ' + date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[600px] overflow-y-auto p-0 bg-white z-[10000] rounded-l-[16px]" style={{ backgroundColor: 'white' }}>
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <p style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '14px', color: '#8c94a3' }}>
              {t('loading')}
            </p>
          </div>
        ) : details ? (
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#e6e8ec]">
              <div className="flex items-center gap-2 mb-1">
                <button 
                  onClick={() => onOpenChange(false)}
                  className="text-[#0d0d12] hover:text-[#666d80]"
                >
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M12.5 15L7.5 10L12.5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
                <h2 style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: '16px',
                  fontWeight: 600,
                  color: '#0d0d12',
                }}>
                  {t('viewDetailsTitle')}
                </h2>
              </div>
              <div className="mt-3">
                <p style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#0d0d12',
                  marginBottom: '4px',
                }}>
                  {t('certificationNumberValue', {
                    value: String(details.certificate_details.serial_number).padStart(4, '0')
                  })}
                </p>
                <p style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: '12px',
                  color: '#8c94a3',
                }}>
                  {t('updatedOn', { date: formatTimestamp(details.achievement.issued_at) })}
                </p>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 px-6 py-6 flex flex-col gap-6">
              {/* Student Info */}
              <div className="flex flex-col gap-4">
                <h3 style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#0d0d12',
                }}>
                  {t('studentInfo')}
                </h3>
                
                {/* Full Name */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <path d="M10 10C12.0711 10 13.75 8.32107 13.75 6.25C13.75 4.17893 12.0711 2.5 10 2.5C7.92893 2.5 6.25 4.17893 6.25 6.25C6.25 8.32107 7.92893 10 10 10Z" fill="#FF8A3C"/>
                      <path d="M10 11.875C6.54822 11.875 3.75 14.6732 3.75 18.125V18.75H16.25V18.125C16.25 14.6732 13.4518 11.875 10 11.875Z" fill="#FF8A3C"/>
                    </svg>
                    <span style={{
                      fontFamily: 'Montserrat, sans-serif',
                      fontSize: '13px',
                      color: '#8c94a3',
                    }}>
                      {t('fullName')}:
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Avatar className="w-7 h-7">
                      <AvatarImage src={details.student.avatar} />
                      <AvatarFallback style={{
                        fontFamily: 'Montserrat, sans-serif',
                        fontSize: '11px',
                        fontWeight: 600,
                        backgroundColor: '#f0f2f5',
                        color: '#0d0d12',
                      }}>
                        {getInitials(details.student.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <span style={{
                      fontFamily: 'Montserrat, sans-serif',
                      fontSize: '13px',
                      fontWeight: 500,
                      color: '#0d0d12',
                    }}>
                      {details.student.full_name || tCommon('nA')}
                    </span>
                  </div>
                </div>

                {/* Student Code */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <rect x="3" y="4" width="14" height="12" rx="2" stroke="#FF8A3C" strokeWidth="1.5" fill="none"/>
                      <path d="M7 8H13M7 12H11" stroke="#FF8A3C" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                    <span style={{
                      fontFamily: 'Montserrat, sans-serif',
                      fontSize: '13px',
                      color: '#8c94a3',
                    }}>
                      {t('studentCode')}:
                    </span>
                  </div>
                  <span style={{
                    fontFamily: 'Montserrat, sans-serif',
                    fontSize: '13px',
                    fontWeight: 500,
                    color: '#0d0d12',
                  }}>
                    ST-{new Date().getFullYear()}-{String(details.student.id).padStart(3, '0')}
                  </span>
                </div>

                {/* Email */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <path d="M3 6L10 11L17 6M3 6V14C3 14.5523 3.44772 15 4 15H16C16.5523 15 17 14.5523 17 14V6M3 6C3 5.44772 3.44772 5 4 5H16C16.5523 5 17 5.44772 17 6" stroke="#FF8A3C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span style={{
                      fontFamily: 'Montserrat, sans-serif',
                      fontSize: '13px',
                      color: '#8c94a3',
                    }}>
                      {t('emailAddress')}:
                    </span>
                  </div>
                  <span style={{
                    fontFamily: 'Montserrat, sans-serif',
                    fontSize: '13px',
                    fontWeight: 500,
                    color: '#0d0d12',
                  }}>
                    {details.student.email}
                  </span>
                </div>
              </div>

              {/* Course Info */}
              <div className="flex flex-col gap-4">
                <h3 style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#0d0d12',
                }}>
                  {t('courseInfo')}
                </h3>
                
                {/* Course Name */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <path d="M4 6H16M4 10H16M4 14H12" stroke="#FF8A3C" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                    <span style={{
                      fontFamily: 'Montserrat, sans-serif',
                      fontSize: '13px',
                      color: '#8c94a3',
                    }}>
                      {t('courseName')}:
                    </span>
                  </div>
                  <span style={{
                    fontFamily: 'Montserrat, sans-serif',
                    fontSize: '13px',
                    fontWeight: 500,
                    color: '#0d0d12',
                  }}>
                    {details.course.title}
                  </span>
                </div>

                {/* Duration */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <circle cx="10" cy="10" r="7" stroke="#FF8A3C" strokeWidth="1.5" fill="none"/>
                      <path d="M10 6V10L13 13" stroke="#FF8A3C" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                    <span style={{
                      fontFamily: 'Montserrat, sans-serif',
                      fontSize: '13px',
                      color: '#8c94a3',
                    }}>
                      {t('duration')}:
                    </span>
                  </div>
                  <span style={{
                    fontFamily: 'Montserrat, sans-serif',
                    fontSize: '13px',
                    fontWeight: 500,
                    color: '#0d0d12',
                  }}>
                    {details.course.duration} {tCommon('hours')}
                  </span>
                </div>

                {/* Completion Date */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <rect x="4" y="5" width="12" height="12" rx="2" stroke="#FF8A3C" strokeWidth="1.5" fill="none"/>
                      <path d="M4 8H16M7 3V5M13 3V5" stroke="#FF8A3C" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                    <span style={{
                      fontFamily: 'Montserrat, sans-serif',
                      fontSize: '13px',
                      color: '#8c94a3',
                    }}>
                      {t('courseCompletionDate')}:
                    </span>
                  </div>
                  <span style={{
                    fontFamily: 'Montserrat, sans-serif',
                    fontSize: '13px',
                    fontWeight: 500,
                    color: '#0d0d12',
                  }}>
                    {formatDate(details.achievement.completed_at).replace(',', '')}
                  </span>
                </div>
              </div>

              {/* Certificate Link */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h3 style={{
                    fontFamily: 'Montserrat, sans-serif',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: '#0d0d12',
                  }}>
                    {t('certificateLink')}
                  </h3>
                  <button
                    onClick={handleDownloadPDF}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#FF8A3C] hover:bg-[#fff5f0] transition-colors"
                    style={{
                      fontFamily: 'Montserrat, sans-serif',
                      fontSize: '13px',
                      fontWeight: 500,
                      color: '#FF8A3C',
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M8 10.5L8 3" stroke="#FF8A3C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M10.5 8L8 10.5L5.5 8" stroke="#FF8A3C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M13 10.5V12C13 12.5523 12.5523 13 12 13H4C3.44772 13 3 12.5523 3 12V10.5" stroke="#FF8A3C" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                    {t('downloadPdf')}
                  </button>
                </div>
                
                {/* Link */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="flex-shrink-0">
                      <path d="M10.8333 9.16667L13.75 6.25C14.9006 5.09944 16.7661 5.09944 17.9167 6.25C19.0672 7.40056 19.0672 9.26611 17.9167 10.4167L15 13.3333M9.16667 10.8333L6.25 13.75C5.09944 14.9006 3.23389 14.9006 2.08333 13.75C0.932778 12.5994 0.932778 10.7339 2.08333 9.58333L5 6.66667" stroke="#FF8A3C" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                    <span style={{
                      fontFamily: 'Montserrat, sans-serif',
                      fontSize: '13px',
                      color: '#8c94a3',
                    }}>
                      {t('linkLabel')}:
                    </span>
                  </div>
                  <a
                    href={details.certificate_details.verification_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-right break-all max-w-[260px]"
                    style={{
                      fontFamily: 'Montserrat, sans-serif',
                      fontSize: '13px',
                      fontWeight: 500,
                      color: '#0d0d12',
                    }}
                  >
                    {details.certificate_details.verification_url}
                  </a>
                </div>

                {/* QR Code */}
                <div className="flex flex-col items-center gap-2 py-4">
                  <div className="w-32 h-32 bg-white border-2 border-[#e6e8ec] rounded-lg flex items-center justify-center p-2">
                    <QRCodeSVG
                      value={details.certificate_details.verification_url}
                      size={112}
                      level="H"
                      includeMargin={false}
                    />
                  </div>
                  <p style={{
                    fontFamily: 'Montserrat, sans-serif',
                    fontSize: '12px',
                    color: '#8c94a3',
                  }}>
                    {t('scanToVerify')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
};
