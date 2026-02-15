'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { Certification, CertificationsSummary, getCertifications } from '@/services/instructor/certifications.api';
import { StatusBadge } from './StatusBadge';
import { CertificateActionMenu } from './CertificateActionMenu';
import { CertificateDetailsDrawer } from './CertificateDetailsDrawer';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';

export const CertificationsTable: React.FC = () => {
  const t = useTranslations("certifications");
  const tCommon = useTranslations("common");
  const tRoot = useTranslations();
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [summary, setSummary] = useState<CertificationsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [selectedCertificateId, setSelectedCertificateId] = useState<number | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [courseFilter, setCourseFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'student' | 'course'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const fetchCertifications = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getCertifications();
      setCertifications(Array.isArray(data.certificates) ? data.certificates : []);
      setSummary(data.summary);
    } catch (error) {
      toast.error(t('loadError'));
      setCertifications([]);
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchCertifications();
  }, [fetchCertifications]);

  // Get unique courses for filter
  const uniqueCourses = Array.from(
    new Set(certifications.map((cert) => cert.course.title))
  ).sort();

  // Filter certifications based on search query
  const filteredCertifications = Array.isArray(certifications)
    ? certifications.filter(
        (cert) => {
          // Search filter
          const matchesSearch =
            (cert.student.full_name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
            cert.course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            cert.student.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            cert.certificate_id.toString().includes(searchQuery);
          
          // Status filter
          const matchesStatus = statusFilter === 'all' || cert.status.toLowerCase() === statusFilter.toLowerCase();
          
          // Course filter
          const matchesCourse = courseFilter === 'all' || cert.course.title === courseFilter;
          
          return matchesSearch && matchesStatus && matchesCourse;
        }
      )
    : [];

  // Sort certifications
  const sortedCertifications = [...filteredCertifications].sort((a, b) => {
    let compareValue = 0;
    
    switch (sortBy) {
      case 'date':
        compareValue = a.issued_date - b.issued_date;
        break;
      case 'student':
        compareValue = (a.student.full_name || '').localeCompare(b.student.full_name || '');
        break;
      case 'course':
        compareValue = a.course.title.localeCompare(b.course.title);
        break;
    }
    
    return sortOrder === 'asc' ? compareValue : -compareValue;
  });

  // Pagination
  const totalItems = sortedCertifications.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentCertifications = sortedCertifications.slice(startIndex, endIndex);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    return date.toISOString().split('T')[0];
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

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(currentCertifications.map((cert) => cert.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleViewDetails = (certificateId: number) => {
    setSelectedCertificateId(certificateId);
    setIsDrawerOpen(true);
  };

  const handleCertificateAction = async (action: string, _certificateId: number) => {
    // Refresh the certifications list after an action
    if (action === 'delete' || action === 'release' || action === 'reissue') {
      await fetchCertifications();
    }
  };

  const renderPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, '...', totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, '...', totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage, '...', totalPages);
      }
    }

    return pages;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '14px', color: '#666d80' }}>
          {t('loading')}
        </p>
      </div>
    );
  }

  if (certifications.length === 0 && !loading) {
    return (
      <div className="bg-white border border-[#f5f5f5] rounded-[16px] flex flex-col items-center justify-center p-12 w-full">
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="mb-4">
          <rect width="64" height="64" rx="32" fill="#F6F8FA"/>
          <path d="M32 20V44M20 32H44" stroke="#666D80" strokeWidth="2" strokeLinecap="round"/>
        </svg>
        <p
          style={{
            fontFamily: 'Montserrat, sans-serif',
            fontWeight: 600,
            fontSize: '16px',
            color: '#0d0d12',
            marginBottom: '8px',
          }}
        >
          {t('noCertificationsYet')}
        </p>
        <p
          style={{
            fontFamily: 'Montserrat, sans-serif',
            fontSize: '14px',
            color: '#666d80',
            textAlign: 'center',
          }}
        >
          {t('noCertificationsDesc')}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white border border-[#f5f5f5] rounded-[16px] p-4">
            <p
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: '12px',
                color: '#666d80',
                marginBottom: '8px',
              }}
            >
              {t("totalCertificates")}
            </p>
            <p
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 600,
                fontSize: '24px',
                color: '#0d0d12',
              }}
            >
              {summary.total_certificates}
            </p>
          </div>
          <div className="bg-white border border-[#f5f5f5] rounded-[16px] p-4">
            <p
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: '12px',
                color: '#666d80',
                marginBottom: '8px',
              }}
            >
              {t("uniqueStudents")}
            </p>
            <p
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 600,
                fontSize: '24px',
                color: '#0d0d12',
              }}
            >
              {summary.unique_students}
            </p>
          </div>
          <div className="bg-white border border-[#f5f5f5] rounded-[16px] p-4">
            <p
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: '12px',
                color: '#666d80',
                marginBottom: '8px',
              }}
            >
              {t("averageScore")}
            </p>
            <p
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 600,
                fontSize: '24px',
                color: '#267666',
              }}
            >
              {summary.average_score.toFixed(1)}%
            </p>
          </div>
          <div className="bg-white border border-[#f5f5f5] rounded-[16px] p-4">
            <p
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: '12px',
                color: '#666d80',
                marginBottom: '8px',
              }}
            >
              {t("courses")}
            </p>
            <p
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 600,
                fontSize: '24px',
                color: '#0d0d12',
              }}
            >
              {summary.courses_with_certificates}
            </p>
          </div>
        </div>
      )}

      {/* Certifications Table */}
    <div
      className="bg-white border border-[#f5f5f5] rounded-[16px] flex flex-col items-start overflow-clip w-full"
      style={{ borderStyle: 'solid' }}
    >
      {/* Table Header */}
      <div className="bg-white flex flex-col sm:flex-row items-start sm:items-center justify-between px-3 sm:px-[20px] py-3 sm:py-[8px] gap-3 sm:gap-0 sm:h-[64px] w-full">
        <p
          style={{
            fontFamily: 'Montserrat, sans-serif',
            fontWeight: 600,
            fontSize: '16px',
            lineHeight: '1.5',
            letterSpacing: '0.32px',
            color: '#0d0d12',
          }}
        >
          {t("certificationsTable")}
        </p>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-[12px] items-stretch sm:items-center w-full sm:w-auto">
          {/* Search */}
          <div className="bg-white border border-[#dfe1e7] flex gap-[8px] h-[38px] items-center px-[12px] py-[8px] rounded-[8px] shadow-[0px_1px_2px_0px_rgba(13,13,18,0.06)] w-full sm:w-[256px]">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M7.33333 12.6667C10.2789 12.6667 12.6667 10.2789 12.6667 7.33333C12.6667 4.38781 10.2789 2 7.33333 2C4.38781 2 2 4.38781 2 7.33333C2 10.2789 4.38781 12.6667 7.33333 12.6667Z"
                stroke="#666D80"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M14 14L11.1 11.1" stroke="#666D80" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <input
              type="text"
              placeholder={t("search")}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 500,
                fontSize: '14px',
                lineHeight: '1.5',
                letterSpacing: '0.28px',
                color: '#666d80',
                border: 'none',
                outline: 'none',
                background: 'transparent',
                width: '100%',
              }}
            />
          </div>
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-white border border-[#dfe1e7] h-[38px] px-[12px] py-[8px] rounded-[8px] shadow-[0px_1px_2px_0px_rgba(13,13,18,0.06)] cursor-pointer"
            style={{
              fontFamily: 'Montserrat, sans-serif',
              fontWeight: 500,
              fontSize: '14px',
              lineHeight: '1.5',
              letterSpacing: '0.28px',
              color: '#666d80',
            }}
          >
            <option value="all">{t("allStatus")}</option>
            <option value="active">{t("active")}</option>
            <option value="revoked">{t("revoked")}</option>
            <option value="expired">{t("expired")}</option>
          </select>
          {/* Course Filter */}
          <select
            value={courseFilter}
            onChange={(e) => {
              setCourseFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-white border border-[#dfe1e7] h-[38px] px-[12px] py-[8px] rounded-[8px] shadow-[0px_1px_2px_0px_rgba(13,13,18,0.06)] cursor-pointer"
            style={{
              fontFamily: 'Montserrat, sans-serif',
              fontWeight: 500,
              fontSize: '14px',
              lineHeight: '1.5',
              letterSpacing: '0.28px',
              color: '#666d80',
            }}
          >
            <option value="all">{t("allCourses")}</option>
            {uniqueCourses.map((course) => (
              <option key={course} value={course}>
                {course}
              </option>
            ))}
          </select>
          {/* Sort Button */}
          <select
            value={`${sortBy}-${sortOrder}`}
            onChange={(e) => {
              const [field, order] = e.target.value.split('-');
              setSortBy(field as 'date' | 'student' | 'course');
              setSortOrder(order as 'asc' | 'desc');
              setCurrentPage(1);
            }}
            className="bg-white border border-[#dfe1e7] h-[38px] px-[12px] py-[8px] rounded-[8px] shadow-[0px_1px_2px_0px_rgba(13,13,18,0.06)] cursor-pointer"
            style={{
              fontFamily: 'Montserrat, sans-serif',
              fontWeight: 500,
              fontSize: '14px',
              lineHeight: '1.5',
              letterSpacing: '0.28px',
              color: '#666d80',
            }}
          >
            <option value="date-desc">{t('dateNewest')}</option>
            <option value="date-asc">{t('dateOldest')}</option>
            <option value="student-asc">{t('studentAZ')}</option>
            <option value="student-desc">{t('studentZA')}</option>
            <option value="course-asc">{t('courseAZ')}</option>
            <option value="course-desc">{t('courseZA')}</option>
          </select>
        </div>
      </div>

      {/* Table Content */}
      <div className="flex flex-col items-start px-[20px] py-[8px] w-full">
        {/* Table Header Row */}
        <div className="border border-[#e6e6e6] flex items-center overflow-clip rounded-[10px] w-full">
          {/* Checkbox Column */}
          <div className="bg-[#f6f8fa] flex gap-[10px] h-[40px] items-center px-[12px] w-[80px] flex-shrink-0">
            <input
              type="checkbox"
              className="bg-white border border-[#dfe1e7] rounded-[4px] w-[16px] h-[16px]"
              onChange={handleSelectAll}
              checked={selectedIds.length === currentCertifications.length && currentCertifications.length > 0}
            />
            <p
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 500,
                fontSize: '14px',
                lineHeight: '1.5',
                letterSpacing: '0.28px',
                color: '#666d80',
              }}
            >
              {t('no')}
            </p>
          </div>
          {/* Student Name */}
          <div className="bg-[#f6f8fa] flex gap-[10px] h-[40px] items-center px-[12px] w-[240px] flex-shrink-0">
            <p
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 500,
                fontSize: '14px',
                lineHeight: '1.5',
                letterSpacing: '0.28px',
                color: '#666d80',
              }}
            >
              {t('studentName')}
            </p>
          </div>
          {/* Course */}
          <div className="bg-[#f6f8fa] flex gap-[10px] h-[40px] items-center px-[12px] w-[180px] flex-shrink-0">
            <p
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 500,
                fontSize: '14px',
                lineHeight: '1.5',
                letterSpacing: '0.28px',
                color: '#666d80',
              }}
            >
              {t('course')}
            </p>
          </div>
          {/* Certificate Number */}
          <div className="bg-[#f6f8fa] flex gap-[10px] h-[40px] items-center px-[12px] w-[180px] flex-shrink-0">
            <p
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 500,
                fontSize: '14px',
                lineHeight: '1.5',
                letterSpacing: '0.28px',
                color: '#666d80',
              }}
            >
              {t('certificateNumber')}
            </p>
          </div>
          {/* Date */}
          <div className="bg-[#f6f8fa] flex gap-[10px] h-[40px] items-center px-[12px] w-[140px] flex-shrink-0">
            <p
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 500,
                fontSize: '14px',
                lineHeight: '1.5',
                letterSpacing: '0.28px',
                color: '#666d80',
              }}
            >
              {t('date')}
            </p>
          </div>
          {/* Status */}
          <div className="bg-[#f6f8fa] flex gap-[10px] h-[40px] items-center px-[12px] flex-1">
            <p
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 500,
                fontSize: '14px',
                lineHeight: '1.5',
                letterSpacing: '0.28px',
                color: '#666d80',
              }}
            >
              {t('status')}
            </p>
          </div>
          {/* Actions */}
          <div className="bg-[#f6f8fa] flex gap-[10px] h-[40px] items-center justify-center px-[12px] w-[60px] flex-shrink-0"></div>
        </div>

        {/* Table Rows */}
        {currentCertifications.map((cert, index) => (
          <div key={cert.id} className="flex items-center w-full">
            {/* Checkbox & No */}
            <div className="border-[#dfe1e7] border-b flex gap-[10px] h-[64px] items-center px-[12px] w-[80px] flex-shrink-0">
              <input
                type="checkbox"
                className="bg-white border border-[#dfe1e7] rounded-[4px] w-[16px] h-[16px]"
                checked={selectedIds.includes(cert.id)}
                onChange={() => handleSelectOne(cert.id)}
              />
              <p
                style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontWeight: 500,
                  fontSize: '14px',
                  lineHeight: '1.5',
                  letterSpacing: '0.28px',
                  color: '#0d0d12',
                }}
              >
                {startIndex + index + 1}
              </p>
            </div>

            {/* Student Name with Avatar */}
            <div className="border-[#dfe1e7] border-b flex gap-[10px] h-[64px] items-center px-[12px] w-[240px] flex-shrink-0">
              <Avatar className="w-[32px] h-[32px]">
                <AvatarImage src={cert.student.avatar} alt={cert.student.full_name || 'Student'} />
                <AvatarFallback
                  style={{
                    fontFamily: 'Montserrat, sans-serif',
                    fontWeight: 500,
                    fontSize: '12px',
                    backgroundColor: '#f6f8fa',
                    color: '#666d80',
                  }}
                >
                  {getInitials(cert.student.full_name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col gap-[2px]">
                <p
                  style={{
                    fontFamily: 'Montserrat, sans-serif',
                    fontWeight: 500,
                    fontSize: '14px',
                    lineHeight: '1.5',
                    letterSpacing: '0.28px',
                    color: '#0d0d12',
                  }}
                >
                  {cert.student.full_name || tCommon('nA')}
                </p>
                <p
                  style={{
                    fontFamily: 'Montserrat, sans-serif',
                    fontWeight: 400,
                    fontSize: '12px',
                    lineHeight: '1.5',
                    letterSpacing: '0.24px',
                    color: '#666d80',
                  }}
                >
                  {cert.student.email}
                </p>
              </div>
            </div>

            {/* Course */}
            <div className="border-[#dfe1e7] border-b flex h-[64px] items-center px-[12px] w-[180px] flex-shrink-0">
              <p
                style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontWeight: 500,
                  fontSize: '14px',
                  lineHeight: '1.5',
                  letterSpacing: '0.28px',
                  color: '#0d0d12',
                }}
              >
                {cert.course.title}
              </p>
            </div>

            {/* Certificate Number */}
            <div className="border-[#dfe1e7] border-b flex h-[64px] items-center px-[12px] w-[180px] flex-shrink-0">
              <p
                style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontWeight: 500,
                  fontSize: '14px',
                  lineHeight: '1.5',
                  letterSpacing: '0.28px',
                  color: '#0d0d12',
                }}
              >
                CERT-{cert.certificate_id}
              </p>
            </div>

            {/* Date */}
            <div className="border-[#dfe1e7] border-b flex h-[64px] items-center px-[12px] w-[140px] flex-shrink-0">
              <p
                style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontWeight: 500,
                  fontSize: '14px',
                  lineHeight: '1.5',
                  letterSpacing: '0.28px',
                  color: '#0d0d12',
                }}
              >
                {formatDate(cert.issued_date)}
              </p>
            </div>

            {/* Status */}
            <div className="border-[#dfe1e7] border-b flex gap-[6px] h-[64px] items-center px-[12px] flex-1">
              <StatusBadge status={cert.status} />
            </div>

            {/* Actions */}
            <div className="border-[#dfe1e7] border-b flex h-[64px] items-center justify-center px-[12px] w-[60px] flex-shrink-0">
              <CertificateActionMenu 
                certificate={cert} 
                onAction={handleCertificateAction}
                onViewDetails={handleViewDetails}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Certificate Details Drawer */}
      <CertificateDetailsDrawer
        open={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        certificateId={selectedCertificateId}
      />

      {/* Pagination */}
      <div className="bg-white flex items-center justify-between px-[20px] py-[16px] w-full">
        <p
          style={{
            fontFamily: 'Montserrat, sans-serif',
            fontWeight: 500,
            fontSize: '14px',
            lineHeight: '1.5',
            letterSpacing: '0.28px',
            color: '#0d0d12',
          }}
        >
          {tRoot('common.showingResults', {
            from: startIndex + 1,
            to: Math.min(endIndex, totalItems),
            total: totalItems
          })}
        </p>

        <div className="flex gap-[8px] items-center">
          {/* Per Page Selector */}
          <div className="bg-white border border-[#dfe1e7] flex h-[32px] items-center overflow-clip rounded-[8px]">
            <div className="border-[#dfe1e7] border-r flex items-center justify-center px-[8px] py-[8px]">
              <p
                style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontWeight: 500,
                  fontSize: '12px',
                  lineHeight: '1.5',
                  letterSpacing: '0.24px',
                  color: '#0d0d12',
                }}
              >
                {tCommon('perPage')}
              </p>
            </div>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="flex gap-[8px] items-center px-[8px] py-[8px] bg-white border-none outline-none cursor-pointer"
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 600,
                fontSize: '12px',
                lineHeight: '1.5',
                letterSpacing: '0.24px',
                color: '#0d0d12',
              }}
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>

          {/* Page Navigation */}
          <div className="flex gap-[8px] items-center">
            {/* Previous Button */}
            <button
              className="bg-white border border-[#dfe1e7] flex items-center justify-center rounded-[8px] w-[32px] h-[32px]"
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12.5 15L7.5 10L12.5 5" stroke="#666D80" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            {/* Page Numbers */}
            <div className="border border-[#dfe1e7] flex items-center overflow-clip rounded-[8px]">
              {renderPageNumbers().map((page, idx) => (
                <button
                  key={idx}
                  className={`flex flex-col items-center justify-center w-[32px] h-[32px] ${
                    page === currentPage ? 'bg-[#FF7F24]' : 'bg-white'
                  } ${idx !== 0 ? 'border-l border-[#dfe1e7]' : ''}`}
                  onClick={() => typeof page === 'number' && setCurrentPage(page)}
                  disabled={typeof page !== 'number'}
                >
                  <p
                    style={{
                      fontFamily: 'Montserrat, sans-serif',
                      fontWeight: page === currentPage ? 600 : 500,
                      fontSize: '12px',
                      lineHeight: '1.5',
                      letterSpacing: '0.24px',
                      color: page === currentPage ? '#ffffff' : '#0d0d12',
                    }}
                  >
                    {page}
                  </p>
                </button>
              ))}
            </div>

            {/* Next Button */}
            <button
              className="bg-white border border-[#dfe1e7] flex items-center justify-center rounded-[8px] w-[32px] h-[32px]"
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M7.5 15L12.5 10L7.5 5" stroke="#666D80" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
};
