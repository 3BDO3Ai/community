"use client";

import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getFinanceOverview,
  getRevenueChart,
  getPayouts,
  getCreditCards,
  addCreditCard,
  getBankAccounts,
  addBankAccount,
} from "@/services/instructor/finance.api";
import { StatsCard } from "@/components/admin/finance/StatsCard";
import { RevenueChart } from "@/components/admin/finance/RevenueChart";
import { CreditCardSection } from "@/components/admin/finance/CreditCardSection";
import { BankAccountSection } from "@/components/admin/finance/BankAccountSection";
import { PaymentMethodSection } from "@/components/admin/finance/PaymentMethodSection";
import { TransactionHistory } from "@/components/admin/finance/TransactionHistory";
import { AddCardModal, AddCardFormData } from "@/components/admin/finance/AddCardModal";
import { AddBankAccountModal, AddBankAccountFormData } from "@/components/admin/finance/AddBankAccountModal";
import { Wallet, Receipt, CreditCard as CreditCardIcon, DollarSign } from "lucide-react";
import { Spinner } from "@/components/ui/Spinner";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

export default function FinancePage() {
  const t = useTranslations("adminInstructorShell.finance-content");
  const queryClient = useQueryClient();
  const [isAddCardModalOpen, setIsAddCardModalOpen] = useState(false);
  const [isAddBankAccountModalOpen, setIsAddBankAccountModalOpen] = useState(false);

  // Fetch finance data
  const { data: financeOverview, isLoading: isLoadingOverview, error: errorOverview } = useQuery({
    queryKey: ["finance-overview"],
    queryFn: getFinanceOverview,
    retry: 1,
  });

  const { data: revenueData, isLoading: isLoadingRevenue, error: errorRevenue } = useQuery({
    queryKey: ["revenue-chart", "monthly"],
    queryFn: () => getRevenueChart("monthly"),
    retry: 1,
  });

  const { data: payoutsData, isLoading: isLoadingPayouts, error: errorPayouts } = useQuery({
    queryKey: ["payouts"],
    queryFn: getPayouts,
    retry: 1,
  });

  const { data: creditCardsData, isLoading: isLoadingCards, error: errorCards } = useQuery({
    queryKey: ["credit-cards"],
    queryFn: getCreditCards,
    retry: 1,
  });

  // Log credit cards data when it changes
  useEffect(() => {
  }, [creditCardsData, isLoadingCards, errorCards]);

  const { data: bankAccountsData, isLoading: isLoadingBankAccounts, error: errorBankAccounts } = useQuery({
    queryKey: ["bank-accounts"],
    queryFn: getBankAccounts,
    retry: 1,
  });

  // Add card mutation
  const addCardMutation = useMutation({
    mutationFn: addCreditCard,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["credit-cards"] });
      toast.success("Card added successfully!");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to add card");
    },
  });

  // Add bank account mutation
  const addBankAccountMutation = useMutation({
    mutationFn: addBankAccount,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bank-accounts"] });
      toast.success("Bank account added successfully!");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to add bank account");
    },
  });

  const handleAddCard = async (data: AddCardFormData) => {
    await addCardMutation.mutateAsync({
      card_number: data.card_number,
      expiry_month: data.expiry_month,
      expiry_year: data.expiry_year,
      cvv: data.cvv,
      title: data.title,
      name: data.name,
      is_default: data.is_default,
    });
  };

  const handleAddBankAccount = async (data: AddBankAccountFormData) => {
    await addBankAccountMutation.mutateAsync({
      recipient_name: data.recipient_name,
      account_number: data.account_number,
      bank_identifier: data.bank_identifier,
      bank_name_address: data.bank_name_address,
      is_default: data.is_default,
    });
  };

  const isLoading =
    isLoadingOverview || isLoadingRevenue || isLoadingPayouts || isLoadingCards || isLoadingBankAccounts;

  const hasError = errorOverview || errorRevenue || errorPayouts || errorCards || errorBankAccounts;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[600px]">
        <Spinner />
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="flex flex-col items-center justify-center h-[600px]">
        <p className="text-red-600 mb-4">Failed to load finance data</p>
        <p className="text-sm text-gray-500">Please check your API connection</p>
      </div>
    );
  }

  // Format transactions for display
  const transactions =
    payoutsData?.payouts.map((payout) => {
      // Convert Unix timestamp to date
      const date = new Date(payout.created_at * 1000);
      const formattedDate = date.toLocaleDateString("en-US", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }) + " at " + date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });
      
      // Map status: "done" -> "completed", "waiting" -> "pending"
      let mappedStatus: "pending" | "completed" | "failed" = "pending";
      if (payout.status === "done") {
        mappedStatus = "completed";
      } else if (payout.status === "waiting") {
        mappedStatus = "pending";
      } else if (payout.status === "failed") {
        mappedStatus = "failed";
      }
      
      return {
        id: payout.id,
        date: formattedDate,
        method: payout.bank.title,
        amount: payout.amount.toLocaleString("en-US", {
          style: "currency",
          currency: financeOverview?.currency || "USD",
        }),
        status: mappedStatus,
      };
    }) || [];

  const handleWithdraw = () => {
    // TODO: Implement withdraw dialog/modal
    if (!financeOverview?.current_balance || financeOverview.current_balance <= 0) {
      toast.error("Insufficient balance to withdraw");
      return;
    }
    toast.info("Withdraw feature coming soon!");
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6">
      {/* Header */}
      <div>
        <h1 
          className="font-semibold leading-[1.25] text-[#0d0d0d] text-xl sm:text-2xl" 
          style={{ fontFamily: 'Montserrat, sans-serif' }}
        >
          {t("finance")}
        </h1>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatsCard
          icon={
            <Wallet className="w-6 h-6" style={{ color: '#FF7F24' }} />
          }
          title={t("totalRevenue")}
          value={`$${(financeOverview?.total_revenue ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          iconBgColor="#fff0e5"
        />
        <StatsCard
          icon={
            <Receipt className="w-6 h-6" style={{ color: '#FF7F24' }} />
          }
          title={t("currentBalance")}
          value={`$${(financeOverview?.current_balance ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          iconBgColor="#e5ebff"
        />
        <StatsCard
          icon={
            <CreditCardIcon className="w-6 h-6" style={{ color: '#11A75C' }} />
          }
          title={t("totalWithdrawals")}
          value={`$${(financeOverview?.total_withdrawals ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          iconBgColor="#d7ffeb"
        />
        <StatsCard
          icon={
            <DollarSign className="w-6 h-6" style={{ color: '#666' }} />
          }
          title={t("todayRevenue")}
          value={`$${(financeOverview?.today_revenue ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          iconBgColor="#f2f2f2"
        />
      </div>

      {/* Chart and Card Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2">
          <RevenueChart data={revenueData || null} />
        </div>

        {/* Credit Card Section */}
        <div className="lg:col-span-1">
          <CreditCardSection
            cards={creditCardsData?.credit_cards || []}
            onAddCard={() => setIsAddCardModalOpen(true)}
          />
        </div>
      </div>

      {/* Payment Method and Transaction History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Payment Method Section */}
        <div>
          <PaymentMethodSection
            currentBalance={financeOverview?.current_balance || 0}
            onWithdraw={handleWithdraw}
          />
        </div>

        {/* Bank Account Section */}
        <div>
          <BankAccountSection
            accounts={bankAccountsData?.bank_accounts || []}
            onAddAccount={() => setIsAddBankAccountModalOpen(true)}
          />
        </div>
      </div>

      {/* Transaction History - Full Width */}
      <div>
        <TransactionHistory transactions={transactions} />
      </div>

      {/* Add Card Modal */}
      <AddCardModal
        isOpen={isAddCardModalOpen}
        onClose={() => setIsAddCardModalOpen(false)}
        onSubmit={handleAddCard}
      />

      {/* Add Bank Account Modal */}
      <AddBankAccountModal
        isOpen={isAddBankAccountModalOpen}
        onClose={() => setIsAddBankAccountModalOpen(false)}
        onSubmit={handleAddBankAccount}
      />
    </div>
  );
}
