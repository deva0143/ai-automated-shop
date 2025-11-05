import { useState } from 'react';
import { Play, AlertTriangle, CheckCircle } from 'lucide-react';
import { processVisionEvent } from '../lib/supabase';

interface DemoModeProps {
  onStart: (scenario: 'success' | 'theft') => void;
}

export function DemoMode({ onStart }: DemoModeProps) {
  const [running, setRunning] = useState(false);

  const runSuccessDemo = async () => {
    setRunning(true);
    const sessionId = `DEMO-SUCCESS-${Date.now()}`;

    const demoItems = [
      '1234567890001',
      '1234567890003',
      '1234567890007',
    ];

    for (const barcode of demoItems) {
      await new Promise(resolve => setTimeout(resolve, 1500));
      await processVisionEvent({
        sessionId,
        action: 'add',
        itemBarcode: barcode,
      });
    }

    await new Promise(resolve => setTimeout(resolve, 1000));
    await processVisionEvent({
      sessionId,
      action: 'checkout',
    });

    setRunning(false);
    onStart('success');
  };

  const runTheftDemo = async () => {
    setRunning(true);
    const sessionId = `DEMO-THEFT-${Date.now()}`;

    await new Promise(resolve => setTimeout(resolve, 1000));
    await processVisionEvent({
      sessionId,
      action: 'add',
      itemBarcode: '1234567890002',
    });

    await new Promise(resolve => setTimeout(resolve, 2000));
    await processVisionEvent({
      sessionId,
      action: 'detect_theft',
      theftType: 'pocketing',
      theftDescription: 'Item detected entering pocket without scanning',
      itemBarcode: '1234567890006',
      confidence: 0.92,
    });

    await new Promise(resolve => setTimeout(resolve, 1500));
    await processVisionEvent({
      sessionId,
      action: 'detect_theft',
      theftType: 'barcode_swap',
      theftDescription: 'High-value item barcode swapped with low-value item',
      confidence: 0.87,
    });

    await new Promise(resolve => setTimeout(resolve, 1000));
    await processVisionEvent({
      sessionId,
      action: 'checkout',
    });

    setRunning(false);
    onStart('theft');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-6">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">AI Vision Retail Demo</h1>
          <p className="text-xl text-slate-400">
            Computer vision-powered checkout with theft detection
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button
            onClick={runSuccessDemo}
            disabled={running}
            className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 border-2 border-emerald-500 rounded-xl p-8 text-left transition-all transform hover:scale-105 group"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-emerald-500/20 p-3 rounded-lg group-hover:bg-emerald-500/30 transition-colors">
                <CheckCircle className="w-8 h-8 text-emerald-400" />
              </div>
              <h2 className="text-2xl font-bold text-white">Success Scenario</h2>
            </div>
            <p className="text-slate-300 mb-4">
              Watch a frictionless shopping experience where items are automatically detected, tallied, and checked out in under 5 seconds.
            </p>
            <ul className="text-sm text-slate-400 space-y-2 mb-6">
              <li>• Automatic item recognition</li>
              <li>• Real-time cart updates</li>
              <li>• Quick checkout process</li>
            </ul>
            <div className="flex items-center gap-2 text-emerald-400 font-semibold">
              <Play className="w-5 h-5" />
              <span>Run Demo</span>
            </div>
          </button>

          <button
            onClick={runTheftDemo}
            disabled={running}
            className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 border-2 border-red-500 rounded-xl p-8 text-left transition-all transform hover:scale-105 group"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-red-500/20 p-3 rounded-lg group-hover:bg-red-500/30 transition-colors">
                <AlertTriangle className="w-8 h-8 text-red-400" />
              </div>
              <h2 className="text-2xl font-bold text-white">Theft Detection</h2>
            </div>
            <p className="text-slate-300 mb-4">
              See how the AI vision system identifies and flags suspicious behaviors like pocketing items or barcode swapping.
            </p>
            <ul className="text-sm text-slate-400 space-y-2 mb-6">
              <li>• Pocketing detection</li>
              <li>• Barcode swap identification</li>
              <li>• Real-time staff alerts</li>
            </ul>
            <div className="flex items-center gap-2 text-red-400 font-semibold">
              <Play className="w-5 h-5" />
              <span>Run Demo</span>
            </div>
          </button>
        </div>

        <div className="mt-12 bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-3">System Overview</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <div className="text-slate-400 mb-1">Detection Method</div>
              <div className="text-white font-medium">Overhead Camera + YOLO</div>
            </div>
            <div>
              <div className="text-slate-400 mb-1">Processing</div>
              <div className="text-white font-medium">Edge Device (Local GPU)</div>
            </div>
            <div>
              <div className="text-slate-400 mb-1">Item Database</div>
              <div className="text-white font-medium">10 Common Products</div>
            </div>
          </div>
        </div>

        <div className="mt-6 bg-blue-500/10 border border-blue-400/50 rounded-lg p-4 flex items-start gap-3">
          <div className="text-blue-400 text-sm">
            <div className="font-semibold mb-1">Proof of Concept</div>
            This demo simulates computer vision processing. Production deployment would use PyTorch/YOLO on dedicated edge hardware with real-time video analysis.
          </div>
        </div>
      </div>
    </div>
  );
}
