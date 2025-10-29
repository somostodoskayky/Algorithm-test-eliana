import { useState, useEffect } from 'react';
import { Calculator as CalcIcon, Loader2 } from 'lucide-react';
import { api, CalculationResponse, PresetDenominations } from '../lib/api';
import { ResultDisplay } from './ResultDisplay';

export function Calculator() {
  const [amount, setAmount] = useState<string>('19.96');
  const [currency, setCurrency] = useState<'us' | 'euro' | 'uk'>('us');
  const [customDenoms, setCustomDenoms] = useState<string>('');
  const [useCustom, setUseCustom] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [result, setResult] = useState<CalculationResponse | null>(null);
  const [presets, setPresets] = useState<PresetDenominations | null>(null);

  useEffect(() => {
    api.getDenominations().then(setPresets).catch(console.error);
  }, []);

  const handleCalculate = async () => {
    setError('');
    setLoading(true);

    try {
      const numAmount = parseFloat(amount);
      if (isNaN(numAmount) || numAmount <= 0) {
        throw new Error('Please enter a valid positive amount');
      }

      let denominations: number[] | undefined;

      if (useCustom) {
        const parsed = customDenoms
          .split(',')
          .map(d => parseFloat(d.trim()))
          .filter(d => !isNaN(d) && d > 0);

        if (parsed.length === 0) {
          throw new Error('Please enter valid denominations');
        }

        denominations = parsed;
      } else if (presets) {
        denominations = presets[currency];
      }

      const response = await api.calculate({
        amount: numAmount,
        denominations,
        max_payment_range: 100,
      });

      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Calculation failed');
    } finally {
      setLoading(false);
    }
  };

  const formatDenominations = (denoms: number[]) => {
    return denoms.map(d => d >= 1 ? `$${d}` : `$${d.toFixed(2)}`).join(', ');
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center gap-3 mb-6">
          <CalcIcon className="w-8 h-8 text-green-600" />
          <h2 className="text-2xl font-bold text-gray-900">Cash Minimizer</h2>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">
              Target Amount ($)
            </label>
            <input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="19.96"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Denominations
            </label>
            <div className="flex items-center gap-4 mb-3">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  checked={!useCustom}
                  onChange={() => setUseCustom(false)}
                  className="text-green-600 focus:ring-green-500"
                />
                <span className="text-sm text-gray-700">Preset</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  checked={useCustom}
                  onChange={() => setUseCustom(true)}
                  className="text-green-600 focus:ring-green-500"
                />
                <span className="text-sm text-gray-700">Custom</span>
              </label>
            </div>

            {!useCustom ? (
              <div className="space-y-2">
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as 'us' | 'euro' | 'uk')}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="us">US Dollar</option>
                  <option value="euro">Euro</option>
                  <option value="uk">British Pound</option>
                </select>
                {presets && (
                  <p className="text-xs text-gray-500">
                    {formatDenominations(presets[currency])}
                  </p>
                )}
              </div>
            ) : (
              <input
                type="text"
                value={customDenoms}
                onChange={(e) => setCustomDenoms(e.target.value)}
                placeholder="0.01, 0.05, 0.10, 0.25, 1, 5, 10, 20"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            )}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            onClick={handleCalculate}
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-medium py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Calculating...
              </>
            ) : (
              <>
                <CalcIcon className="w-5 h-5" />
                Calculate Minimum Exchange
              </>
            )}
          </button>
        </div>
      </div>

      {result && <ResultDisplay result={result} />}
    </div>
  );
}
