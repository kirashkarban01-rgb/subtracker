import { createClient } from '@supabase/supabase-js';
import type { SharedCalendar } from '../types/calendar';
import type { Currency } from '../utils/currency';
import type { BillingPeriod, SubscriptionCategory } from '../types/subscription';

type SubscriptionValues = {
  name: string;
  price: number;
  currency: Currency | null;
  period: BillingPeriod;
  billing_date: string;
  category: SubscriptionCategory;
  has_trial: boolean;
  trial_end_date: string | null;
};

export type SubscriptionRow = SubscriptionValues & {
  id: string;
  user_id: string;
  created_at: string;
};

type CalendarShareRow = {
  token: string;
  user_id: string;
  month_start: string;
  include_amounts: boolean;
};

type Database = {
  public: {
    Tables: {
      subscriptions: {
        Row: SubscriptionRow;
        Insert: SubscriptionValues;
        Update: Partial<SubscriptionValues>;
        Relationships: [];
      };
      calendar_shares: {
        Row: CalendarShareRow;
        Insert: Pick<CalendarShareRow, 'month_start' | 'include_amounts'>;
        Update: Pick<CalendarShareRow, 'include_amounts'>;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: {
      save_calendar_share: {
        Args: { selected_month: string; show_amounts: boolean };
        Returns: string;
      };
      read_shared_calendar: {
        Args: { share_token: string };
        Returns: SharedCalendar | null;
      };
    };
  };
};

export type { SubscriptionValues };

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

export const supabase = url && key ? createClient<Database>(url, key) : null;
