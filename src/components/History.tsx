import { useState, useEffect } from 'react';
import { History as HistoryIcon, RefreshCw } from 'lucide-react';
import { api, CalculationResponse } from '../lib/api';

export function History() {
  const [history, setHistory] = useState<CalculationResponse[]>([]);
  const [loading, setLoading] = useState(false);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const data = await api.getHistory(10);
      setHistory(data);
    } catch (error) {
      console.error('Failed to load history:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const formatCurrency = (amount: number) => `$${amount.toFixed(2)}`;

  const formatBreakdown = (breakdown: Record<string, number>) => {
    const entries = Object.entries(breakdown)
      .map(([denom, count]) => ({ denom: parseFloat(denom), count }))
      .sort((a, b) => b.denom - a.denom);

    if (entries.length === 0) return 'None';

    return entries
      .slice(0, 3)
      .map(({ denom, count }) => {
        const denomStr = denom >= 1 ? `$${denom.toFixed(0)}` : `$${denom.toFixed(2)}`;
        return `${denomStr}×${count}`;
      })
      .join(', ') + (entries.length > 3 ? '...' : '');
  };

  if (history.length === 0 && !loading) {
    return null;
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <HistoryIcon className="w-6 h-6 text-gray-700" />
            <h3 className="text-xl font-bold text-gray-900">Recent Calculations</h3>
          </div>
          <button
            onClick={loadHistory}
            disabled={loading}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
            title="Refresh history"
          >
            <RefreshCw className={`w-5 h-5 text-gray-600 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="space-y-3">
          {history.map((calc) => (
            <div
              key={calc.id}
              className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-lg font-semibold text-gray-900">
                      {formatCurrency(calc.target_amount)}
                    </span>
                    <span className="text-gray-400">→</span>
                    <span className="text-green-700 font-medium">
                      Pay: {formatCurrency(calc.payment_amount)}
                    </span>
                    {calc.change_amount > 0 && (
                      <>
                        <span className="text-gray-400">→</span>
                        <span className="text-blue-700 font-medium">
                          Change: {formatCurrency(calc.change_amount)}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="text-sm text-gray-600">
                    <div>Payment: {formatBreakdown(calc.payment_breakdown)}</div>
                    {calc.change_amount > 0 && (
                      <div>Change: {formatBreakdown(calc.change_breakdown)}</div>
                    )}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-full">
                    <span className="text-lg font-bold text-green-700">
                      {calc.total_bills_coins}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">bills/coins</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
