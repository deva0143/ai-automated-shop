import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface DetectionEvent {
  sessionId: string;
  action: 'add' | 'remove' | 'checkout' | 'detect_theft';
  itemBarcode?: string;
  theftType?: 'pocketing' | 'barcode_swap' | 'suspicious_behavior';
  theftDescription?: string;
  confidence?: number;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const event: DetectionEvent = await req.json();
    const { sessionId, action, itemBarcode, theftType, theftDescription, confidence } = event;

    if (action === 'detect_theft' && theftType) {
      const { data: item } = itemBarcode 
        ? await supabase
            .from('retail_items')
            .select('id')
            .eq('barcode', itemBarcode)
            .maybeSingle()
        : { data: null };

      const { data: alert, error } = await supabase
        .from('theft_alerts')
        .insert({
          session_id: sessionId,
          alert_type: theftType,
          description: theftDescription || 'Suspicious activity detected',
          confidence: confidence || 0.85,
          item_id: item?.id || null,
        })
        .select()
        .single();

      if (error) throw error;

      return new Response(
        JSON.stringify({ success: true, alert }),
        {
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    if (action === 'checkout') {
      const { data: transaction } = await supabase
        .from('transactions')
        .select('*')
        .eq('session_id', sessionId)
        .eq('status', 'in_progress')
        .maybeSingle();

      if (transaction) {
        const checkoutDuration = Math.floor((Date.now() - new Date(transaction.created_at).getTime()) / 1000);
        
        const { data: updated, error } = await supabase
          .from('transactions')
          .update({
            status: 'completed',
            checkout_duration: checkoutDuration,
          })
          .eq('id', transaction.id)
          .select()
          .single();

        if (error) throw error;

        return new Response(
          JSON.stringify({ success: true, transaction: updated }),
          {
            headers: {
              ...corsHeaders,
              'Content-Type': 'application/json',
            },
          }
        );
      }
    }

    if ((action === 'add' || action === 'remove') && itemBarcode) {
      const { data: item } = await supabase
        .from('retail_items')
        .select('*')
        .eq('barcode', itemBarcode)
        .maybeSingle();

      if (!item) {
        return new Response(
          JSON.stringify({ success: false, error: 'Item not found' }),
          {
            status: 404,
            headers: {
              ...corsHeaders,
              'Content-Type': 'application/json',
            },
          }
        );
      }

      let { data: transaction } = await supabase
        .from('transactions')
        .select('*')
        .eq('session_id', sessionId)
        .eq('status', 'in_progress')
        .maybeSingle();

      if (!transaction) {
        const { data: newTransaction } = await supabase
          .from('transactions')
          .insert({
            session_id: sessionId,
            items: [],
            total_amount: 0,
            status: 'in_progress',
          })
          .select()
          .single();
        transaction = newTransaction;
      }

      const items = transaction?.items || [];
      let updatedItems = Array.isArray(items) ? [...items] : [];
      
      if (action === 'add') {
        const existingIndex = updatedItems.findIndex((i: any) => i.barcode === itemBarcode);
        if (existingIndex >= 0) {
          updatedItems[existingIndex].quantity += 1;
        } else {
          updatedItems.push({
            ...item,
            quantity: 1,
          });
        }
      } else if (action === 'remove') {
        const existingIndex = updatedItems.findIndex((i: any) => i.barcode === itemBarcode);
        if (existingIndex >= 0) {
          updatedItems[existingIndex].quantity -= 1;
          if (updatedItems[existingIndex].quantity <= 0) {
            updatedItems.splice(existingIndex, 1);
          }
        }
      }

      const totalAmount = updatedItems.reduce(
        (sum: number, item: any) => sum + (item.price * item.quantity),
        0
      );

      const { data: updated, error } = await supabase
        .from('transactions')
        .update({
          items: updatedItems,
          total_amount: totalAmount,
        })
        .eq('id', transaction?.id)
        .select()
        .single();

      if (error) throw error;

      return new Response(
        JSON.stringify({ success: true, transaction: updated }),
        {
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    return new Response(
      JSON.stringify({ success: false, error: 'Invalid action' }),
      {
        status: 400,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});