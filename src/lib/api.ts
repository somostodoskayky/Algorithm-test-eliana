/**
 * API client for Cash Minimizer backend
 */

export interface CalculationRequest {
  amount: number;
  denominations?: number[];
  max_payment_range?: number;
}

export interface CalculationResponse {
  id?: string;
  target_amount: number;
  payment_amount: number;
  change_amount: number;
  payment_breakdown: Record<string, number>;
  change_breakdown: Record<string, number>;
  total_bills_coins: number;
  is_optimal: boolean;
  denominations_used: number[];
  created_at?: string;
}

export interface PresetDenominations {
  us: number[];
  euro: number[];
  uk: number[];
}

const API_BASE_URL = 'http://localhost:8000';

export const api = {
  async calculate(request: CalculationRequest): Promise<CalculationResponse> {
    const response = await fetch(`${API_BASE_URL}/calculate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Calculation failed');
    }

    return response.json();
  },

  async getHistory(limit: number = 10): Promise<CalculationResponse[]> {
    const response = await fetch(`${API_BASE_URL}/history?limit=${limit}`);

    if (!response.ok) {
      throw new Error('Failed to fetch history');
    }

    return response.json();
  },

  async getDenominations(): Promise<PresetDenominations> {
    const response = await fetch(`${API_BASE_URL}/denominations`);

    if (!response.ok) {
      throw new Error('Failed to fetch denominations');
    }

    return response.json();
  },

  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/`);
      return response.ok;
    } catch {
      return false;
    }
  },
};
