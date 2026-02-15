"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Building2 } from "lucide-react";

interface BankAccountProps {
  id: number;
  recipient_name: string;
  account_number: string;
  bank_identifier: string;
  bank_name_address: string;
  is_default: boolean;
}

interface BankAccountSectionProps {
  accounts: BankAccountProps[];
  onAddAccount: () => void;
}

export function BankAccountSection({ accounts, onAddAccount }: BankAccountSectionProps) {
  const t = useTranslations("bankAccounts");
  return (
    <div className="bg-white p-3 sm:p-4 rounded-xl">
      <h3 
        className="font-semibold leading-[1.25] text-[#0d0d0d] mb-3 sm:mb-4" 
        style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '18px' }}
      >
        {t("bankAccounts")}
      </h3>
      
      {accounts.length > 0 ? (
        <div className="space-y-3 mb-4 max-h-[240px] overflow-y-auto">
          {accounts.map((account) => (
            <div
              key={account.id}
              className="border border-[#e7eaec] rounded-lg p-4 hover:border-[#FF7F24] transition-colors"
            >
              <div className="flex items-start gap-3">
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: '#fff0e5' }}
                >
                  <Building2 size={20} style={{ color: '#FF7F24' }} />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p 
                      className="font-semibold leading-5 text-[#0a1929]"
                      style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '14px' }}
                    >
                      {account.recipient_name}
                    </p>
                    {account.is_default && (
                      <span 
                        className="px-2 py-0.5 text-xs font-medium rounded"
                        style={{ 
                          backgroundColor: '#d7ffeb', 
                          color: '#11A75C',
                          fontFamily: 'Montserrat, sans-serif'
                        }}
                      >
                        {t("default")}
                      </span>
                    )}
                  </div>
                  
                  <p 
                    className="text-[#666] leading-4 mb-2"
                    style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '12px' }}
                  >
                    {account.bank_name_address}
                  </p>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <p 
                        className="text-[#8c94a3] leading-4 mb-0.5"
                        style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '10px' }}
                      >
                        {t("accountNumber")}
                      </p>
                      <p 
                        className="font-medium leading-5 text-[#0a1929]"
                        style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '12px' }}
                      >
                        {account.account_number}
                      </p>
                    </div>
                    <div>
                      <p 
                        className="text-[#8c94a3] leading-4 mb-0.5"
                        style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '10px' }}
                      >
                        {t("bankIdentifier")}
                      </p>
                      <p 
                        className="font-medium leading-5 text-[#0a1929]"
                        style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '12px' }}
                      >
                        {account.bank_identifier}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="h-[120px] flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg mb-4">
          <p className="text-gray-500" style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '14px' }}>
            {t("noBankAccountsAdded")}
          </p>
        </div>
      )}

      <button
        onClick={onAddAccount}
        className="w-full flex items-center justify-center gap-2 h-12 border border-[#FF7F24] rounded-lg bg-white hover:bg-orange-50 transition-colors"
        style={{
          boxShadow: '0px 1px 2px 0px rgba(13,13,18,0.06)'
        }}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          className="-rotate-90"
        >
          <path
            d="M12 5V19M5 12H19"
            stroke="#FF7F24"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <span 
          className="font-semibold leading-[1.25] text-[#0d0d0d]" 
          style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '14px' }}
        >
          {t("addNewBankAccount")}
        </span>
      </button>
    </div>
  );
}
