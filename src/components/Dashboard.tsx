import { useState, useEffect } from 'react';
import { BarChart3, AlertTriangle, CheckCircle, Clock, DollarSign } from 'lucide-react';
import { supabase, Transaction, TheftAlert } from '../lib/supabase';

export function Dashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [alerts, setAlerts] = useState<TheftAlert[]>([]);
  const [stats, setStats] = useState({
    totalTransactions: 0,
    totalRevenue: 0,
    activeAlerts: 0,
    avgCheckoutTime: 0,
  });

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 3000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    const { data: txData } = await supabase
      .from('transactions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);

    const { data: alertData } = await supabase
      .from('theft_alerts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);

    if (txData) {
      setTransactions(txData);
      const completed = txData.filter(t => t.status === 'completed');
      const avgTime = completed.length > 0
        ? completed.reduce((sum, t) => sum + t.checkout_duration, 0) / completed.length
        : 0;

      setStats({
        totalTransactions: txData.length,
        totalRevenue: txData.reduce((sum, t) => sum + Number(t.total_amount), 0),
        activeAlerts: alertData?.filter(a => !a.resolved).length || 0,
        avgCheckoutTime: Math.round(avgTime),
      });
    }

    if (alertData) {
      setAlerts(alertData);
    }
  };

  const resolveAlert = async (alertId: string) => {
    await supabase
      .from('theft_alerts')
      .update({ resolved: true })
      .eq('id', alertId);
    loadData();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-white mb-2">Staff Dashboard</h1>
          <p className="text-slate-400">Real-time monitoring and analytics</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <div className="flex items-center gap-3 mb-2">
              <BarChart3 className="w-5 h-5 text-blue-400" />
              <span className="text-slate-400 text-sm">Transactions</span>
            </div>
            <div className="text-3xl font-bold text-white">{stats.totalTransactions}</div>
          </div>

          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <div className="flex items-center gap-3 mb-2">
              <DollarSign className="w-5 h-5 text-emerald-400" />
              <span className="text-slate-400 text-sm">Revenue</span>
            </div>
            <div className="text-3xl font-bold text-white">${stats.totalRevenue.toFixed(2)}</div>
          </div>

          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <div className="flex items-center gap-3 mb-2">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              <span className="text-slate-400 text-sm">Active Alerts</span>
            </div>
            <div className="text-3xl font-bold text-white">{stats.activeAlerts}</div>
          </div>

          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <div className="flex items-center gap-3 mb-2">
              <Clock className="w-5 h-5 text-purple-400" />
              <span className="text-slate-400 text-sm">Avg Checkout</span>
            </div>
            <div className="text-3xl font-bold text-white">{stats.avgCheckoutTime}s</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              Theft Alerts
            </h2>

            {alerts.length === 0 ? (
              <p className="text-slate-400 text-center py-8">No alerts</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {alerts.map(alert => (
                  <div
                    key={alert.id}
                    className={`p-4 rounded-lg border ${
                      alert.resolved
                        ? 'bg-slate-700 border-slate-600'
                        : 'bg-red-500/10 border-red-400/50'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 rounded text-xs font-semibold uppercase ${
                          alert.resolved
                            ? 'bg-slate-600 text-slate-300'
                            : 'bg-red-500/20 text-red-400'
                        }`}>
                          {alert.alert_type.replace('_', ' ')}
                        </span>
                        <span className="text-slate-400 text-sm">
                          {Math.round(alert.confidence * 100)}% confidence
                        </span>
                      </div>
                      {!alert.resolved && (
                        <button
                          onClick={() => resolveAlert(alert.id)}
                          className="text-emerald-400 hover:text-emerald-300 text-sm font-medium"
                        >
                          Resolve
                        </button>
                      )}
                    </div>
                    <p className="text-white text-sm mb-2">{alert.description}</p>
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span>Session: {alert.session_id}</span>
                      <span>•</span>
                      <span>{new Date(alert.created_at).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-400" />
              Recent Transactions
            </h2>

            {transactions.length === 0 ? (
              <p className="text-slate-400 text-center py-8">No transactions</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {transactions.map(tx => (
                  <div
                    key={tx.id}
                    className="bg-slate-700 p-4 rounded-lg"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="text-white font-medium mb-1">
                          Session: {tx.session_id}
                        </div>
                        <div className="flex items-center gap-2">
                          {tx.status === 'completed' ? (
                            <CheckCircle className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Clock className="w-4 h-4 text-amber-400" />
                          )}
                          <span className={`text-sm ${
                            tx.status === 'completed' ? 'text-emerald-400' : 'text-amber-400'
                          }`}>
                            {tx.status === 'completed'
                              ? `${tx.checkout_duration}s checkout`
                              : 'In progress'
                            }
                          </span>
                        </div>
                      </div>
                      <div className="text-emerald-400 text-xl font-bold">
                        ${Number(tx.total_amount).toFixed(2)}
                      </div>
                    </div>
                    <div className="text-slate-400 text-sm">
                      {tx.items.length} items • {new Date(tx.created_at).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
