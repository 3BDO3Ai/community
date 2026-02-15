"use client";

import React, { useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/Card";
import { MoreVertical } from "lucide-react";

interface Transaction {
  id: number;
  date: string;
  method: string;
  amount: string;
  status: "pending" | "completed" | "failed";
}

interface TransactionHistoryProps {
  transactions: Transaction[];
}

export function TransactionHistory({ transactions }: TransactionHistoryProps) {
  const t = useTranslations("finance");
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter and sort transactions
  const processedTransactions = useMemo(() => {
    let filtered = [...transactions];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.method.toLowerCase().includes(query) ||
          t.amount.toLowerCase().includes(query) ||
          t.date.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((t) => t.status === statusFilter);
    }

    // Sort
    filtered.sort((a, b) => {
      let compareValue = 0;

      if (sortBy === 'date') {
        // Parse date strings for comparison
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);
        compareValue = dateA.getTime() - dateB.getTime();
      } else if (sortBy === 'amount') {
        // Extract numeric value from currency string
        const amountA = parseFloat(a.amount.replace(/[^0-9.-]+/g, ''));
        const amountB = parseFloat(b.amount.replace(/[^0-9.-]+/g, ''));
        compareValue = amountA - amountB;
      }

      return sortOrder === 'asc' ? compareValue : -compareValue;
    });

    return filtered;
  }, [transactions, searchQuery, statusFilter, sortBy, sortOrder]);

  return (
    <Card className="bg-white p-3 sm:p-4 md:p-5 border-none rounded-lg md:rounded-xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-3 sm:mb-4 gap-3">
        <h3 
          className="font-semibold leading-[1.25] text-[#0d0d0d] text-base sm:text-lg" 
          style={{ fontFamily: 'Montserrat, sans-serif' }}
        >
          {t("transactionsHistory")}
        </h3>

        {/* Filters and Search */}
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          {/* Search */}
          <input
            type="text"
            placeholder={t("searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-xs sm:text-sm flex-1 sm:flex-initial sm:w-40"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          />

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-xs sm:text-sm cursor-pointer flex-1 sm:flex-initial"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          >
            <option value="all">{t("allStatus")}</option>
            <option value="pending">{t("pending")}</option>
            <option value="completed">{t("completed")}</option>
            <option value="failed">{t("failed")}</option>
          </select>

          {/* Sort */}
          <select
            value={`${sortBy}-${sortOrder}`}
            onChange={(e) => {
              const [field, order] = e.target.value.split('-');
              setSortBy(field as 'date' | 'amount');
              setSortOrder(order as 'asc' | 'desc');
            }}
            className="px-3 py-2 border border-gray-200 rounded-lg text-xs sm:text-sm cursor-pointer flex-1 sm:flex-initial"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          >
            <option value="date-desc">{t("newest")}</option>
            <option value="date-asc">{t("oldest")}</option>
            <option value="amount-desc">{t("highToLow")}</option>
            <option value="amount-asc">{t("lowToHigh")}</option>
          </select>
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th 
                className="text-left py-3 px-3 font-normal text-xs md:text-sm" 
                style={{ fontFamily: 'Montserrat, sans-serif', color: '#666' }}
              >
                {t("date")}
              </th>
              <th 
                className="text-left py-3 px-3 font-normal text-xs md:text-sm" 
                style={{ fontFamily: 'Montserrat, sans-serif', color: '#666' }}
              >
                {t("method")}
              </th>
              <th 
                className="text-left py-3 px-3 font-normal text-xs md:text-sm" 
                style={{ fontFamily: 'Montserrat, sans-serif', color: '#666' }}
              >
                {t("amount")}
              </th>
              <th 
                className="text-left py-3 px-3 font-normal text-xs md:text-sm" 
                style={{ fontFamily: 'Montserrat, sans-serif', color: '#666' }}
              >
                {t("status")}
              </th>
              <th className="w-10"></th>
            </tr>
          </thead>
          <tbody>
            {processedTransactions.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center">
                  <p className="text-gray-500 text-xs sm:text-sm" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    {searchQuery || statusFilter !== 'all'
                      ? t("noTransactionsFiltered")
                      : t("noTransactions")}
                  </p>
                </td>
              </tr>
            ) : (
              processedTransactions.map((transaction) => (
                <tr
                  key={transaction.id}
                  className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                >
                  <td className="py-3 px-3">
                    <div 
                      className="text-[#0d0d0d] text-xs md:text-sm" 
                      style={{ fontFamily: 'Montserrat, sans-serif' }}
                    >
                      {transaction.date}
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <span 
                      className="text-[#0d0d0d] text-xs md:text-sm" 
                      style={{ fontFamily: 'Montserrat, sans-serif' }}
                    >
                      {transaction.method}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <span 
                      className="text-[#0d0d0d] font-semibold text-xs md:text-sm" 
                      style={{ fontFamily: 'Montserrat, sans-serif' }}
                    >
                      {transaction.amount}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <StatusBadge status={transaction.status} />
                  </td>
                  <td className="py-3 px-3">
                    <button className="p-1.5 hover:bg-gray-100 rounded">
                      <MoreVertical size={14} className="text-gray-500" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-3">
        {processedTransactions.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-gray-500 text-sm" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              {searchQuery || statusFilter !== 'all'
                ? t("noTransactionsFiltered")
                : t("noTransactions")}
            </p>
          </div>
        ) : (
          processedTransactions.map((transaction) => (
            <div
              key={transaction.id}
              className="border border-gray-200 rounded-lg p-3 bg-white hover:shadow-sm transition-shadow"
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex-1 min-w-0">
                  <p 
                    className="text-xs text-gray-500 truncate" 
                    style={{ fontFamily: 'Montserrat, sans-serif' }}
                  >
                    {transaction.date}
                  </p>
                  <p 
                    className="text-sm font-medium text-[#0d0d0d] truncate" 
                    style={{ fontFamily: 'Montserrat, sans-serif' }}
                  >
                    {transaction.method}
                  </p>
                </div>
                <button className="p-1 hover:bg-gray-100 rounded shrink-0">
                  <MoreVertical size={14} className="text-gray-500" />
                </button>
              </div>
              
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100">
                <span 
                  className="font-semibold text-sm text-[#0d0d0d]" 
                  style={{ fontFamily: 'Montserrat, sans-serif' }}
                >
                  {transaction.amount}
                </span>
                <StatusBadge status={transaction.status} />
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}

function StatusBadge({ status }: { status: "pending" | "completed" | "failed" }) {
  const t = useTranslations("finance");
  const styles: Record<string, { color: string; backgroundColor: string }> = {
    pending: { color: "#FF7F24", backgroundColor: "#fff0e5" },
    completed: { color: "#11A75C", backgroundColor: "#d7ffeb" },
    failed: { color: "#ef4444", backgroundColor: "#fee2e2" },
  };

  const labels: Record<string, string> = {
    pending: t("pending"),
    completed: t("completed"),
    failed: t("failed"),
  };

  // Normalize status and provide default
  const normalizedStatus = status?.toLowerCase() || "pending";
  const statusStyle = styles[normalizedStatus] || styles.pending;
  const statusLabel = labels[normalizedStatus] || normalizedStatus;

  return (
    <span
      className="inline-flex items-center px-2 sm:px-2.5 py-1 rounded-md font-medium text-xs sm:text-sm whitespace-nowrap"
      style={{
        color: statusStyle.color,
        backgroundColor: statusStyle.backgroundColor,
        fontFamily: 'Montserrat, sans-serif',
        lineHeight: '1.25'
      }}
    >
      {statusLabel}
    </span>
  );
}
