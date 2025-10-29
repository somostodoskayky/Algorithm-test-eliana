import { CheckCircle2, ArrowRight, Coins } from 'lucide-react';
import { CalculationResponse } from '../lib/api';

interface ResultDisplayProps {
  result: CalculationResponse;
}

export function ResultDisplay({ result }: ResultDisplayProps) {
  const formatCurrency = (amount: number) => {
    return `$${amount.toFixed(2)}`;
  };

  const formatBreakdown = (breakdown: Record<string, number>) => {
    const entries = Object.entries(breakdown)
      .map(([denom, count]) => ({ denom: parseFloat(denom), count }))
      .sort((a, b) => b.denom - a.denom);

    if (entries.length === 0) return 'None';

    return entries.map(({ denom, count }) => {
      const denomStr = denom >= 1 ? `$${denom.toFixed(0)}` : `$${denom.toFixed(2)}`;
      return `${denomStr} × ${count}`;
    }).join(', ');
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center gap-2 mb-6">
        <CheckCircle2 className="w-6 h-6 text-green-600" />
        <h3 className="text-xl font-bold text-gray-900">Optimal Solution Found</h3>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-6">
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm text-gray-600 mb-1">Target Amount</p>
          <p className="text-2xl font-bold text-gray-900">
            {formatCurrency(result.target_amount)}
          </p>
        </div>

        <div className="bg-green-50 rounded-lg p-4">
          <p className="text-sm text-gray-600 mb-1">Payment</p>
          <p className="text-2xl font-bold text-green-700">
            {formatCurrency(result.payment_amount)}
          </p>
        </div>

        <div className="bg-blue-50 rounded-lg p-4">
          <p className="text-sm text-gray-600 mb-1">Change</p>
          <p className="text-2xl font-bold text-blue-700">
            {formatCurrency(result.change_amount)}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="border-l-4 border-green-500 bg-green-50 p-4 rounded-r-lg">
          <div className="flex items-center gap-2 mb-2">
            <Coins className="w-5 h-5 text-green-700" />
            <h4 className="font-semibold text-green-900">Payment Breakdown</h4>
          </div>
          <p className="text-gray-700">{formatBreakdown(result.payment_breakdown)}</p>
        </div>

        {result.change_amount > 0 && (
          <div className="border-l-4 border-blue-500 bg-blue-50 p-4 rounded-r-lg">
            <div className="flex items-center gap-2 mb-2">
              <ArrowRight className="w-5 h-5 text-blue-700" />
              <h4 className="font-semibold text-blue-900">Change Breakdown</h4>
            </div>
            <p className="text-gray-700">{formatBreakdown(result.change_breakdown)}</p>
          </div>
        )}

        <div className="bg-gradient-to-r from-green-100 to-blue-100 rounded-lg p-6 text-center">
          <p className="text-sm text-gray-600 mb-1">Total Bills & Coins Exchanged</p>
          <p className="text-4xl font-bold text-gray-900">{result.total_bills_coins}</p>
          <p className="text-sm text-gray-600 mt-2">
            {result.is_optimal ? 'This is the optimal solution' : 'Greedy fallback used'}
          </p>
        </div>
      </div>

      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">Example:</h4>
        <p className="text-sm text-gray-600">
          To pay {formatCurrency(result.target_amount)}, give{' '}
          <span className="font-semibold text-green-700">
            {formatBreakdown(result.payment_breakdown)}
          </span>
          {result.change_amount > 0 && (
            <>
              {' '}and receive{' '}
              <span className="font-semibold text-blue-700">
                {formatBreakdown(result.change_breakdown)}
              </span>
            </>
          )}
          .
        </p>
      </div>
    </div>
  );
}
