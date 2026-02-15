import { api } from "../api/auth.api";

export interface FinanceOverview {
  total_revenue: number;
  current_balance: number;
  total_withdrawals: number;
  today_revenue: number;
  currency: string;
}

export interface Payout {
  id: number;
  amount: number;
  status: string;
  status_text: string;
  bank: {
    title: string;
    account_type: string;
  };
  created_at: number;
  updated_at: number | null;
}

export interface PayoutsResponse {
  payouts: Payout[];
}

export interface CreditCard {
  id: number;
  title: string;
  name: string;
  card_number_last_four: string;
  expiry_month: string;
  status: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreditCardsResponse {
  credit_cards: CreditCard[];
  summary: {
    total_cards: number;
    active_cards: number;
  };
}
export const getFinanceOverview = async (): Promise<FinanceOverview> => {
  const res = await api.get("/instructor/finance/overview");
  return res.data.data;
};

export const getPayouts = async (): Promise<PayoutsResponse> => {
  const res = await api.get("/instructor/finance/payouts");
  return res.data.data;
};

export const getCreditCards = async (): Promise<CreditCardsResponse> => {
  const res = await api.get("/instructor/finance/credit-cards");
  return res.data.data;
};

export const addCreditCard = async (cardData: {
  card_number: string;
  expiry_month: string;
  expiry_year: string;
  cvv: string;
  title?: string;
  name?: string;
  is_default?: boolean;
}): Promise<CreditCard> => {
  const twoDigitYear = cardData.expiry_year && cardData.expiry_year.length === 4 ? cardData.expiry_year.slice(-2) : cardData.expiry_year;
  const expiry_date = `${cardData.expiry_month}/${twoDigitYear}`;

  const payload: any = {
    card_number: cardData.card_number,
    expiry_month: cardData.expiry_month,
    expiry_year: cardData.expiry_year,
    expiry_date,
    cvc: cardData.cvv,
    cvv: cardData.cvv,
    ...(cardData.title && { title: cardData.title }),
    ...(cardData.name && { name: cardData.name }),
    ...(cardData.is_default !== undefined && { is_default: cardData.is_default }),
  };
  
  const res = await api.post("/instructor/finance/credit-cards", payload);
  
  if (!res.data.success) {
    const errors = res.data.data;
    const errorMessages = Object.entries(errors).map(([field, messages]) => {
      const msgArray = Array.isArray(messages) ? messages : [messages];
      return `${field}: ${msgArray.join(', ')}`;
    }).join('; ');
    throw new Error(errorMessages || res.data.message || 'Validation failed');
  }
  
  return res.data.data;
};

export const getRevenueChart = async (
  period: "daily" | "weekly" | "monthly" | "yearly" = "monthly"
): Promise<{
  series: {
    x: number;
    y: number;
    sales_count: number;
    label: string;
  }[];
  interval: string;
  currency: string;
  last_updated: string;
}> => {
  const res = await api.get("/instructor/finance/revenue-chart", {
    params: { period },
  });
  return res.data.data;
};

export const getCoursePerformance = async (): Promise<{
  courses: {
    id: number;
    title: string;
    sales_count: number;
    revenue: number;
    students_count: number;
    rating: number;
  }[];
  total_courses: number;
}> => {
  const res = await api.get("/instructor/finance/course-performance");
  return res.data.data;
};
export interface BankAccount {
  id: number;
  recipient_name: string;
  account_number: string;
  bank_identifier: string;
  bank_name_address: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface BankAccountsResponse {
  bank_accounts: BankAccount[];
}
export const getBankAccounts = async (): Promise<BankAccountsResponse> => {
  const res = await api.get("/instructor/finance/bank-accounts");
  return res.data.data;
};

export const addBankAccount = async (bankData: {
  recipient_name: string;
  account_number: string;
  bank_identifier: string;
  bank_name_address: string;
  is_default?: boolean;
}): Promise<BankAccount> => {
  const res = await api.post("/instructor/finance/bank-accounts", bankData);
  return res.data.data;
};
