import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface RetailItem {
  id: string;
  name: string;
  sku: string;
  price: number;
  barcode: string;
  image_url: string;
  created_at: string;
}

export interface Transaction {
  id: string;
  session_id: string;
  items: Array<RetailItem & { quantity: number }>;
  total_amount: number;
  status: 'in_progress' | 'completed';
  checkout_duration: number;
  created_at: string;
}

export interface TheftAlert {
  id: string;
  session_id: string;
  alert_type: 'pocketing' | 'barcode_swap' | 'suspicious_behavior';
  description: string;
  confidence: number;
  item_id: string | null;
  resolved: boolean;
  created_at: string;
}

export const processVisionEvent = async (event: {
  sessionId: string;
  action: 'add' | 'remove' | 'checkout' | 'detect_theft';
  itemBarcode?: string;
  theftType?: 'pocketing' | 'barcode_swap' | 'suspicious_behavior';
  theftDescription?: string;
  confidence?: number;
}) => {
  const apiUrl = `${supabaseUrl}/functions/v1/process-vision`;

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${supabaseAnonKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(event),
  });

  if (!response.ok) {
    throw new Error('Failed to process vision event');
  }

  return response.json();
};
