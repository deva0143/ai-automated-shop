import { useState } from 'react';
import { Monitor, ShoppingCart } from 'lucide-react';
import { DemoMode } from './components/DemoMode';
import { ShoppingSession } from './components/ShoppingSession';
import { Dashboard } from './components/Dashboard';

type View = 'demo' | 'shopping' | 'dashboard';

function App() {
  const [view, setView] = useState<View>('demo');
  const [sessionId, setSessionId] = useState<string>('');

  const startSession = (scenario: 'success' | 'theft') => {
    setSessionId(`SESSION-${scenario.toUpperCase()}-${Date.now()}`);
    setView('shopping');
  };

  const completeSession = () => {
    setView('dashboard');
  };

  return (
    <div className="min-h-screen">
      <nav className="bg-slate-900 border-b border-slate-700 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 text-white">
            <ShoppingCart className="w-6 h-6 text-emerald-400" />
            <span className="text-xl font-bold">AI Vision Retail</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setView('demo')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                view === 'demo'
                  ? 'bg-emerald-500 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Demo
            </button>
            <button
              onClick={() => {
                setSessionId(`MANUAL-${Date.now()}`);
                setView('shopping');
              }}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                view === 'shopping'
                  ? 'bg-emerald-500 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Shopping
            </button>
            <button
              onClick={() => setView('dashboard')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                view === 'dashboard'
                  ? 'bg-emerald-500 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Monitor className="w-4 h-4" />
              Dashboard
            </button>
          </div>
        </div>
      </nav>

      {view === 'demo' && <DemoMode onStart={startSession} />}
      {view === 'shopping' && <ShoppingSession sessionId={sessionId} onComplete={completeSession} />}
      {view === 'dashboard' && <Dashboard />}
    </div>
  );
}

export default App;
