"use client";

import React, { useState } from "react";
import { X } from "lucide-react";

interface AddCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: AddCardFormData) => Promise<void>;
}

export interface AddCardFormData {
  card_number: string;
  expiry_month: string;
  expiry_year: string;
  cvv: string;
  name: string;
  title: string;
  is_default: boolean;
}

export function AddCardModal({ isOpen, onClose, onSubmit }: AddCardModalProps) {
  const [formData, setFormData] = useState<AddCardFormData>({
    card_number: "",
    expiry_month: "",
    expiry_year: "",
    cvv: "",
    name: "",
    title: "",
    is_default: false,
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (field: keyof AddCardFormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(formData);
      setFormData({
        card_number: "",
        expiry_month: "",
        expiry_year: "",
        cvv: "",
        name: "",
        title: "",
        is_default: false,
      });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center"
      style={{ 
        backgroundColor: 'rgba(10, 26, 41, 0.24)', 
        backdropFilter: 'blur(6px)' 
      }}
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-[700px] mx-4"
        onClick={(e) => e.stopPropagation()}
        style={{
          boxShadow: '0px 20px 25px -5px rgba(0, 0, 0, 0.1), 0px 10px 10px -5px rgba(0, 0, 0, 0.04)'
        }}
      >
        {/* Header */}
        <div 
          className="flex items-center gap-4 border-b border-[#e7eaec] px-6 pt-5 pb-5"
        >
          <div 
            className="w-14 h-14 rounded-full flex items-center justify-center"
            style={{ backgroundColor: '#fff0e5' }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M18.04 13.55C17.62 13.96 17.38 14.55 17.44 15.18C17.53 16.26 18.52 17.05 19.6 17.05H21.5V18.24C21.5 20.31 19.81 22 17.74 22H6.26C4.19 22 2.5 20.31 2.5 18.24V11.51C2.5 9.44001 4.19 7.75 6.26 7.75H17.74C19.81 7.75 21.5 9.44001 21.5 11.51V12.95H19.48C18.92 12.95 18.41 13.17 18.04 13.55Z" stroke="#FF7F24" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2.5 12.41V7.84003C2.5 6.65003 3.23 5.59 4.34 5.17L12.28 2.17C13.52 1.70 14.85 2.62003 14.85 3.95003V7.75" stroke="#FF7F24" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M22.5588 13.9702V16.0302C22.5588 16.5802 22.1188 17.0302 21.5588 17.0502H19.5988C18.5188 17.0502 17.5288 16.2602 17.4388 15.1802C17.3788 14.5502 17.6188 13.9602 18.0388 13.5502C18.4088 13.1702 18.9188 12.9502 19.4788 12.9502H21.5588C22.1188 12.9702 22.5588 13.4202 22.5588 13.9702Z" stroke="#FF7F24" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M7 12H14" stroke="#FF7F24" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          
          <div className="flex-1">
            <h2 
              className="font-bold leading-[1.5] text-[#0a1929]"
              style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '20px' }}
            >
              Add New Card
            </h2>
            <p 
              className="text-[#666] leading-[1.25] mt-1"
              style={{ 
                fontFamily: 'Montserrat, sans-serif', 
                fontSize: '14px',
                letterSpacing: '-0.28px'
              }}
            >
              Complete the following fields to add your new card.
            </p>
          </div>
          
          <button 
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded hover:bg-gray-100 transition-colors opacity-50 hover:opacity-100"
          >
            <X size={20} className="text-[#0a1929]" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="px-6 py-5">
            <div className="flex flex-col gap-4">
              {/* Title Field */}
              <div className="flex flex-col gap-1">
                <label 
                  className="font-semibold leading-4"
                  style={{ 
                    fontFamily: 'Montserrat, sans-serif', 
                    fontSize: '12px',
                    color: '#0a1929'
                  }}
                >
                  Title<span className="text-[#dc3545]">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleChange("title", e.target.value)}
                  placeholder="example"
                  required
                  className="h-9 px-3 py-2 border border-[#e7eaec] rounded-lg text-sm leading-5 text-[#0a1929] focus:outline-none focus:ring-2 focus:ring-[#FF7F24] focus:border-transparent"
                  style={{ fontFamily: 'Montserrat, sans-serif' }}
                />
              </div>

              {/* Name and Card Number Row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label 
                    className="font-semibold leading-[1.25]"
                    style={{ 
                      fontFamily: 'Montserrat, sans-serif', 
                      fontSize: '12px',
                      color: '#0a1929'
                    }}
                  >
                    Name<span className="text-[#dc3545]">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    placeholder="example"
                    required
                    className="h-9 px-3 py-2 border border-[#e7eaec] rounded-lg text-sm leading-5 text-[#0a1929] focus:outline-none focus:ring-2 focus:ring-[#FF7F24] focus:border-transparent"
                    style={{ fontFamily: 'Montserrat, sans-serif' }}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label 
                    className="font-semibold leading-[1.25]"
                    style={{ 
                      fontFamily: 'Montserrat, sans-serif', 
                      fontSize: '12px',
                      color: '#0a1929'
                    }}
                  >
                    Card number<span className="text-[#dc3545]">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.card_number}
                    onChange={(e) => handleChange("card_number", e.target.value.replace(/\s/g, ''))}
                    placeholder="4111111111111111"
                    required
                    maxLength={16}
                    className="h-9 px-3 py-2 border border-[#e7eaec] rounded-lg text-sm leading-5 text-[#0a1929] focus:outline-none focus:ring-2 focus:ring-[#FF7F24] focus:border-transparent"
                    style={{ fontFamily: 'Montserrat, sans-serif' }}
                  />
                </div>
              </div>

              {/* Month, Year and CVC Row */}
              <div className="grid grid-cols-3 gap-4">
                <div className="flex flex-col gap-1">
                  <label 
                    className="font-semibold leading-[1.25]"
                    style={{ 
                      fontFamily: 'Montserrat, sans-serif', 
                      fontSize: '12px',
                      color: '#0a1929'
                    }}
                  >
                    Month<span className="text-[#dc3545]">*</span>
                  </label>
                  <select
                    value={formData.expiry_month}
                    onChange={(e) => handleChange("expiry_month", e.target.value)}
                    required
                    className="h-9 px-3 py-2 border border-[#e7eaec] rounded-lg text-sm leading-5 text-[#0a1929] focus:outline-none focus:ring-2 focus:ring-[#FF7F24] focus:border-transparent"
                    style={{ fontFamily: 'Montserrat, sans-serif' }}
                  >
                    <option value="">MM</option>
                    {Array.from({ length: 12 }, (_, i) => {
                      const month = (i + 1).toString().padStart(2, '0');
                      return <option key={month} value={month}>{month}</option>;
                    })}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label 
                    className="font-semibold leading-[1.25]"
                    style={{ 
                      fontFamily: 'Montserrat, sans-serif', 
                      fontSize: '12px',
                      color: '#0a1929'
                    }}
                  >
                    Year<span className="text-[#dc3545]">*</span>
                  </label>
                  <select
                    value={formData.expiry_year}
                    onChange={(e) => handleChange("expiry_year", e.target.value)}
                    required
                    className="h-9 px-3 py-2 border border-[#e7eaec] rounded-lg text-sm leading-5 text-[#0a1929] focus:outline-none focus:ring-2 focus:ring-[#FF7F24] focus:border-transparent"
                    style={{ fontFamily: 'Montserrat, sans-serif' }}
                  >
                    <option value="">YYYY</option>
                    {Array.from({ length: 15 }, (_, i) => {
                      const year = (new Date().getFullYear() + i).toString();
                      return <option key={year} value={year}>{year}</option>;
                    })}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label 
                    className="font-semibold leading-[1.25]"
                    style={{ 
                      fontFamily: 'Montserrat, sans-serif', 
                      fontSize: '12px',
                      color: '#0a1929'
                    }}
                  >
                    CVC<span className="text-[#dc3545]">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.cvv}
                    onChange={(e) => handleChange("cvv", e.target.value)}
                    placeholder="123"
                    required
                    maxLength={3}
                    pattern="\d{3}"
                    className="h-9 px-3 py-2 border border-[#e7eaec] rounded-lg text-sm leading-5 text-[#0a1929] focus:outline-none focus:ring-2 focus:ring-[#FF7F24] focus:border-transparent"
                    style={{ fontFamily: 'Montserrat, sans-serif' }}
                  />
                </div>
              </div>

              {/* Default Card Checkbox */}
              <div className="flex items-center gap-2">
                <div 
                  className="relative w-5 h-5 cursor-pointer"
                  onClick={() => handleChange("is_default", !formData.is_default)}
                >
                  <input
                    type="checkbox"
                    checked={formData.is_default}
                    onChange={(e) => handleChange("is_default", e.target.checked)}
                    className="absolute opacity-0 w-full h-full cursor-pointer"
                  />
                  <div 
                    className={`w-5 h-5 rounded flex items-center justify-center transition-colors ${
                      formData.is_default 
                        ? 'bg-[#0d6efd] border border-[#0a58ca]' 
                        : 'bg-white border border-[#e7eaec]'
                    }`}
                    style={{
                      boxShadow: formData.is_default 
                        ? '0px 1px 1px 0px rgba(0,0,0,0.14), 0px 0px 0px 1px #0a58ca, 0px 2px 5px 0px rgba(61,139,253,0.12)' 
                        : 'none'
                    }}
                  >
                    {formData.is_default && (
                      <svg width="11" height="11" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M9.16667 2.75L4.125 7.79167L1.83333 5.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </div>
                </div>
                <label 
                  className="leading-5 cursor-pointer"
                  style={{ 
                    fontFamily: 'Montserrat, sans-serif', 
                    fontSize: '14px',
                    color: '#0a1929'
                  }}
                  onClick={() => handleChange("is_default", !formData.is_default)}
                >
                  make this card default
                </label>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-[#e7eaec] px-4 py-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-3 py-2 border border-[#e7eaec] bg-white rounded-lg font-semibold text-sm leading-5 text-[#212529] hover:bg-gray-50 transition-colors"
              style={{ 
                fontFamily: 'Montserrat, sans-serif',
                boxShadow: '0px 1px 2px 0px rgba(16, 24, 40, 0.05)'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="h-9 px-3 py-2 bg-[#0d6efd] border border-[#0d6efd] rounded-lg font-semibold text-sm leading-5 text-white hover:bg-[#0b5ed7] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            >
              {loading ? "Adding..." : "Add Card"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
