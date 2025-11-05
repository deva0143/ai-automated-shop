import { useState, useEffect } from 'react';
import { ShoppingCart, CheckCircle, AlertTriangle } from 'lucide-react';
import { CameraFeed } from './CameraFeed';
import { supabase, RetailItem, Transaction, processVisionEvent } from '../lib/supabase';

interface ShoppingSessionProps {
  sessionId: string;
  onComplete: () => void;
}

export function ShoppingSession({ sessionId, onComplete }: ShoppingSessionProps) {
  const [items, setItems] = useState<RetailItem[]>([]);
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [detectedItems, setDetectedItems] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    const { data } = await supabase
      .from('retail_items')
      .select('*')
      .order('name');

    if (data) {
      setItems(data);
    }
  };

  const handleItemDetected = async (item: RetailItem) => {
    setIsProcessing(true);
    setDetectedItems(prev => [...prev, item.name]);

    try {
      const result = await processVisionEvent({
        sessionId,
        action: 'add',
        itemBarcode: item.barcode,
      });

      if (result.success) {
        setTransaction(result.transaction);
      }
    } catch (error) {
      console.error('Failed to process item:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCheckout = async () => {
    setIsProcessing(true);
    try {
      const result = await processVisionEvent({
        sessionId,
        action: 'checkout',
      });

      if (result.success) {
        setTransaction(result.transaction);
        setTimeout(() => {
          onComplete();
        }, 2000);
      }
    } catch (error) {
      console.error('Failed to checkout:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const cartItems = transaction?.items || [];
  const total = transaction?.total_amount || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-white mb-2">AI Vision Checkout Station</h1>
          <p className="text-slate-400">Session: {sessionId}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <CameraFeed isActive={true} detectedItems={detectedItems} />

            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
              <h2 className="text-xl font-semibold text-white mb-4">Available Items</h2>
              <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto">
                {items.map(item => (
                  <button
                    key={item.id}
                    onClick={() => handleItemDetected(item)}
                    disabled={isProcessing}
                    className="bg-slate-700 hover:bg-slate-600 p-4 rounded-lg text-left transition-colors disabled:opacity-50"
                  >
                    <div className="text-3xl mb-2">{item.image_url}</div>
                    <div className="text-white font-medium text-sm">{item.name}</div>
                    <div className="text-emerald-400 font-bold">${item.price.toFixed(2)}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
              <div className="flex items-center gap-3 mb-4">
                <ShoppingCart className="w-6 h-6 text-emerald-400" />
                <h2 className="text-xl font-semibold text-white">Cart</h2>
              </div>

              {cartItems.length === 0 ? (
                <p className="text-slate-400 text-center py-8">No items detected yet</p>
              ) : (
                <div className="space-y-3">
                  {cartItems.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-slate-700 p-3 rounded">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{item.image_url}</span>
                        <div>
                          <div className="text-white font-medium">{item.name}</div>
                          <div className="text-slate-400 text-sm">Qty: {item.quantity}</div>
                        </div>
                      </div>
                      <div className="text-emerald-400 font-bold">
                        ${(item.price * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
              <div className="flex justify-between items-center mb-4">
                <span className="text-xl text-white font-semibold">Total</span>
                <span className="text-3xl text-emerald-400 font-bold">${total.toFixed(2)}</span>
              </div>

              {transaction?.status === 'completed' ? (
                <div className="bg-emerald-500/20 border border-emerald-400 rounded-lg p-4 flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-emerald-400" />
                  <div>
                    <div className="text-emerald-400 font-semibold">Checkout Complete</div>
                    <div className="text-emerald-300 text-sm">
                      Completed in {transaction.checkout_duration}s
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  onClick={handleCheckout}
                  disabled={cartItems.length === 0 || isProcessing}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-600 text-white font-semibold py-3 rounded-lg transition-colors"
                >
                  Complete Checkout
                </button>
              )}
            </div>

            <div className="bg-amber-500/10 border border-amber-400/50 rounded-lg p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-amber-300">
                <div className="font-semibold mb-1">Demo Mode</div>
                Click items to simulate computer vision detection. Real deployment would use YOLO/PyTorch on edge device.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
