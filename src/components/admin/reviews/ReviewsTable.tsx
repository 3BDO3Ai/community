'use client';

import React, { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Review } from '@/types/Review';
import { StarRating } from './StarRating';
import { StatusBadge } from './StatusBadge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { getReviews } from '@/services/instructor/reviews.api';

// Truncated Text Component with Read More
interface TruncatedTextProps {
  text: string;
  maxLength?: number;
}

const TruncatedText: React.FC<TruncatedTextProps> = ({ text, maxLength = 60 }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const t = useTranslations('common');

  if (text.length <= maxLength) {
    return (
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
        {text}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-1">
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
        {isExpanded ? text : `${text.substring(0, maxLength)}...`}
      </p>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="text-left"
        style={{
          fontFamily: 'Montserrat, sans-serif',
          fontWeight: 600,
          fontSize: '12px',
          lineHeight: '1.5',
          color: '#FF7F24',
          background: 'none',
          border: 'none',
          padding: 0,
          cursor: 'pointer',
        }}
      >
        {isExpanded ? t('readMore').split(' ')[1] || 'less' : t('readMore')}
      </button>
    </div>
  );
};

export const ReviewsTable: React.FC = () => {
  const t = useTranslations('common');
  const tTables = useTranslations('tables');
  const tRoot = useTranslations();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [ratingFilter, setRatingFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'rating' | 'student'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const data = await getReviews();
      // Ensure data is always an array
      setReviews(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error('Failed to load reviews');
      setReviews([]); // Reset to empty array on error
    } finally {
      setLoading(false);
    }
  };

  // Filter reviews based on search query
  const filteredReviews = Array.isArray(reviews) ? reviews.filter(
    (review) => {
      // Search filter
      const matchesSearch = 
        (review.student.full_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        review.webinar.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        review.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      // Status filter
      const matchesStatus = statusFilter === 'all' || review.status.toLowerCase() === statusFilter.toLowerCase();
      
      // Rating filter
      let matchesRating = true;
      if (ratingFilter !== 'all') {
        const rating = parseFloat(review.rating);
        switch (ratingFilter) {
          case '5':
            matchesRating = rating === 5;
            break;
          case '4':
            matchesRating = rating >= 4 && rating < 5;
            break;
          case '3':
            matchesRating = rating >= 3 && rating < 4;
            break;
          case '2':
            matchesRating = rating >= 2 && rating < 3;
            break;
          case '1':
            matchesRating = rating >= 1 && rating < 2;
            break;
        }
      }
      
      return matchesSearch && matchesStatus && matchesRating;
    }
  ) : [];

  // Sort reviews
  const sortedReviews = [...filteredReviews].sort((a, b) => {
    let compareValue = 0;
    
    switch (sortBy) {
      case 'date':
        compareValue = a.created_at - b.created_at;
        break;
      case 'rating':
        compareValue = parseFloat(a.rating) - parseFloat(b.rating);
        break;
      case 'student':
        compareValue = (a.student.full_name || '').localeCompare(b.student.full_name || '');
        break;
    }
    
    return sortOrder === 'asc' ? compareValue : -compareValue;
  });

  // Pagination
  const totalItems = sortedReviews.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentReviews = sortedReviews.slice(startIndex, endIndex);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    return date.toISOString().split('T')[0]; // Format: YYYY-MM-DD
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(currentReviews.map((review) => review.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '14px', color: '#666d80' }}>Loading reviews...</p>
      </div>
    );
  }

  return (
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
          {tTables('allStatus')}
        </p>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-[12px] items-stretch sm:items-center w-full sm:w-auto">
          {/* Search */}
          <div className="bg-white border border-[#dfe1e7] flex gap-[8px] h-[38px] items-center px-[12px] py-[8px] rounded-[8px] shadow-[0px_1px_2px_0px_rgba(13,13,18,0.06)] w-full sm:w-[440px]">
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
              placeholder={t('search')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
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
          {/* Filter and Sort Buttons */}
          <div className="flex gap-2 sm:gap-[12px] items-center">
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
              <option value="all">{tTables('allStatus')}</option>
              <option value="pending">{t('pending')}</option>
              <option value="approved">{t('active')}</option>
              <option value="rejected">{t('failed')}</option>
            </select>
            {/* Rating Filter */}
            <select
              value={ratingFilter}
              onChange={(e) => {
                setRatingFilter(e.target.value);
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
              <option value="all">{tTables('allRatings')}</option>
              <option value="5">★★★★★ (5)</option>
              <option value="4">★★★★ (4+)</option>
              <option value="3">★★★ (3+)</option>
              <option value="2">★★ (2+)</option>
              <option value="1">★ (1+)</option>
            </select>
            {/* Sort */}
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [field, order] = e.target.value.split('-');
                setSortBy(field as 'date' | 'rating' | 'student');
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
              <option value="date-desc">{tTables('dateNewest')}</option>
              <option value="date-asc">Date (Oldest)</option>
              <option value="rating-desc">Rating (High to Low)</option>
              <option value="rating-asc">Rating (Low to High)</option>
              <option value="student-asc">Student (A-Z)</option>
              <option value="student-desc">Student (Z-A)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table Content - Scrollable */}
      <div className="flex flex-col items-start px-[20px] py-[8px] w-full">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[1000px]">
          {/* Table Header Row */}
          <div className="border border-[#e6e6e6] flex items-center overflow-clip rounded-[10px] w-full">
            <div className="bg-[#f6f8fa] flex gap-[10px] h-[40px] items-center px-[12px] w-[80px] flex-shrink-0">
              <input
                type="checkbox"
                className="bg-white border border-[#dfe1e7] rounded-[4px] w-[16px] h-[16px]"
                onChange={handleSelectAll}
                checked={selectedIds.length === currentReviews.length && currentReviews.length > 0}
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
                {t('studentName')}
              </p>
            </div>
            <div className="bg-[#f6f8fa] flex gap-[10px] h-[40px] items-center px-[12px] w-[160px] flex-shrink-0">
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
                {t('rate')}
              </p>
            </div>
            <div className="bg-[#f6f8fa] flex gap-[10px] h-[40px] items-center px-[12px] w-[220px] flex-shrink-0">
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
                {t('rateDescription')}
              </p>
            </div>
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
            <div className="bg-[#f6f8fa] flex gap-[10px] h-[40px] items-center px-[12px] w-[120px] flex-shrink-0">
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
            <div className="bg-[#f6f8fa] flex gap-[10px] h-[40px] items-center px-[12px] w-[56px] flex-shrink-0 justify-end">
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
                
              </p>
            </div>
          </div>

          {/* Table Rows */}
          {currentReviews.map((review, index) => (
            <div key={review.id} className="flex items-stretch w-full border-b border-[#dfe1e7] last:border-b-0 min-h-[64px]">
              {/* Checkbox & No */}
              <div className="flex gap-[10px] items-center px-[12px] w-[80px] shrink-0 py-2">
                <input
                  type="checkbox"
                  className="bg-white border border-[#dfe1e7] rounded-[4px] w-[16px] h-[16px]"
                  checked={selectedIds.includes(review.id)}
                  onChange={() => handleSelectOne(review.id)}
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

              {/* Student Name */}
              <div className="flex gap-[10px] items-center px-[12px] w-[180px] shrink-0 py-2">
                <Avatar className="shrink-0 size-[40px]">
                  <AvatarImage src={review.student.avatar} alt={review.student.full_name || 'Student'} />
                  <AvatarFallback className="bg-[#f6f8fa] text-[#0d0d12]">
                    {getInitials(review.student.full_name || 'Anonymous')}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-1 flex-col gap-[2px] min-w-0">
                  <p
                    style={{
                      fontFamily: 'Montserrat, sans-serif',
                      fontWeight: 500,
                      fontSize: '14px',
                      lineHeight: '1.5',
                      letterSpacing: '0.28px',
                      color: '#0d0d12',
                    }}
                    className="truncate"
                    title={review.student.full_name || 'Anonymous'}
                  >
                    {review.student.full_name || 'Anonymous'}
                  </p>
                  <p
                    style={{
                      fontFamily: 'Montserrat, sans-serif',
                      fontWeight: 600,
                      fontSize: '12px',
                      lineHeight: '1.5',
                      color: '#98a2b3',
                    }}
                    className="truncate"
                  >
                    {review.student.id ? `ID: ${review.student.id}` : ''}
                  </p>
                </div>
              </div>

              {/* Course */}
              <div className="flex items-center px-[12px] w-[160px] shrink-0 py-2">
                <p
                  style={{
                    fontFamily: 'Montserrat, sans-serif',
                    fontWeight: 500,
                    fontSize: '14px',
                    lineHeight: '1.5',
                    letterSpacing: '0.28px',
                    color: '#0d0d12',
                  }}
                  className="truncate"
                  title={review.webinar.title}
                >
                  {review.webinar.title}
                </p>
              </div>

              {/* Rate */}
              <div className="flex items-center px-[12px] w-[140px] shrink-0 py-2">
                <StarRating rating={parseFloat(review.rating)} />
              </div>

              {/* Rate Description */}
              <div className="flex items-start px-[12px] w-[220px] flex-shrink-0 py-2">
                <TruncatedText text={review.description} maxLength={80} />
              </div>

              {/* Status */}
              <div className="flex items-center px-[12px] flex-1 py-2">
                <StatusBadge status={review.status} />
              </div>

              {/* Date */}
              <div className="flex items-center px-[12px] w-[120px] shrink-0 py-2">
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
                  {formatDate(review.created_at)}
                </p>
              </div>
              <div className="flex items-center px-[12px] w-[56px] shrink-0 py-2 justify-end">
                <button className="p-2 rounded-full hover:bg-gray-50">
                  <svg width="4" height="16" viewBox="0 0 4 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="2" cy="2" r="2" fill="#98A2B3" />
                    <circle cx="2" cy="8" r="2" fill="#98A2B3" />
                    <circle cx="2" cy="14" r="2" fill="#98A2B3" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>

      {/* Pagination */}
      <div className="bg-white flex flex-col sm:flex-row items-center justify-between px-[20px] py-[16px] w-full gap-4 border-t border-[#f5f5f5]">
        <p
          style={{
            fontFamily: 'Montserrat, sans-serif',
            fontWeight: 500,
            fontSize: '14px',
            lineHeight: '1.5',
            letterSpacing: '0.28px',
            color: '#0d0d12',
          }}
          className="text-center sm:text-left"
        >
          {tRoot('common.showingResults', {
            from: startIndex + 1,
            to: Math.min(endIndex, totalItems),
            total: totalItems
          })}
        </p>

        {/* Per Page Selector */}
        <div className="bg-white border border-[#dfe1e7] flex h-[32px] items-center overflow-clip rounded-[8px]">
          <div className="border-r border-[#dfe1e7] flex items-center justify-center p-[8px]">
            <p
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 500,
                fontSize: '12px',
                lineHeight: '1.5',
                letterSpacing: '0.24px',
                textAlign: 'center',
                color: '#0d0d12',
              }}
            >
              {t('perPage')}
            </p>
          </div>
          <select
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="flex gap-[8px] items-center p-[8px] bg-white border-none outline-none cursor-pointer"
            style={{
              fontFamily: 'Montserrat, sans-serif',
              fontWeight: 600,
              fontSize: '12px',
              lineHeight: '1.5',
              letterSpacing: '0.24px',
              textAlign: 'center',
              color: '#0d0d12',
            }}
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>

        {/* Page Controls */}
        <div className="flex gap-[8px] items-center">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="bg-white border border-[#dfe1e7] flex items-center justify-center rounded-[8px] size-[32px] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12.5 15L7.5 10L12.5 5" stroke="#666D80" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <div className="border border-[#dfe1e7] flex items-center overflow-clip rounded-[8px]">
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              const pageNumber = i + 1;
              const isActive = pageNumber === currentPage;
              return (
                <button
                  key={pageNumber}
                  onClick={() => setCurrentPage(pageNumber)}
                  className={`flex flex-col items-center justify-center size-[32px] transition-colors ${
                    isActive ? 'bg-[#FF7F24]' : 'bg-white hover:bg-gray-50'
                  } ${i < Math.min(totalPages, 5) - 1 ? 'border-r border-[#dfe1e7]' : ''}`}
                >
                  <p
                    style={{
                      fontFamily: 'Montserrat, sans-serif',
                      fontWeight: isActive ? 600 : 500,
                      fontSize: '12px',
                      lineHeight: '1.5',
                      letterSpacing: '0.24px',
                      color: isActive ? '#ffffff' : '#0d0d12',
                    }}
                  >
                    {pageNumber}
                  </p>
                </button>
              );
            })}
            {totalPages > 5 && (
              <>
                <div className="border-r border-[#dfe1e7] flex flex-col items-center justify-center size-[32px]">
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
                    ...
                  </p>
                </div>
                <button
                  onClick={() => setCurrentPage(totalPages)}
                  className="flex flex-col items-center justify-center size-[32px] bg-white hover:bg-gray-50 transition-colors"
                >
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
                    {totalPages}
                  </p>
                </button>
              </>
            )}
          </div>

          <button
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="bg-white border border-[#dfe1e7] flex items-center justify-center rounded-[8px] size-[32px] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M7.5 15L12.5 10L7.5 5" stroke="#666D80" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};
