"""
Cash Minimizer Algorithm

This module implements an algorithm to minimize the number of bills and coins
exchanged between two parties for a given transaction amount.

The algorithm explores different payment amounts (greater than or equal to the
target amount) and calculates the optimal combination of payment and change
that minimizes the total number of bills/coins exchanged.
"""

from typing import List, Dict, Optional, Tuple
from dataclasses import dataclass
import math


@dataclass
class ExchangeResult:
    """Result of a cash minimization calculation"""
    target_amount: float
    payment_amount: float
    change_amount: float
    payment_breakdown: Dict[float, int]
    change_breakdown: Dict[float, int]
    total_bills_coins: int
    is_optimal: bool


class CashMinimizer:
    """
    Minimizes the number of bills and coins in a cash exchange.

    Uses dynamic programming with bounded search to find the optimal
    payment and change combination.
    """

    def __init__(self, denominations: List[float]):
        """
        Initialize with available denominations.

        Args:
            denominations: List of available bill/coin values (e.g., [0.01, 0.05, 0.10, ...])
        """
        self.denominations = sorted(denominations, reverse=True)
        self.memo = {}

    def _make_change(self, amount: float, max_depth: int = 1000) -> Optional[Dict[float, int]]:
        """
        Calculate the minimum number of bills/coins needed for an amount.
        Uses dynamic programming with memoization.

        Args:
            amount: The amount to make change for
            max_depth: Maximum search depth to prevent infinite loops

        Returns:
            Dictionary mapping denomination to count, or None if impossible
        """
        # Round to avoid floating point errors
        amount = round(amount, 2)

        if amount == 0:
            return {}

        if amount < 0:
            return None

        # Check memo
        if amount in self.memo:
            return self.memo[amount]

        best_result = None
        best_count = float('inf')

        for denom in self.denominations:
            if denom <= amount:
                remainder = round(amount - denom, 2)
                sub_result = self._make_change(remainder, max_depth - 1)

                if sub_result is not None:
                    result = sub_result.copy()
                    result[denom] = result.get(denom, 0) + 1
                    count = sum(result.values())

                    if count < best_count:
                        best_count = count
                        best_result = result

        self.memo[amount] = best_result
        return best_result

    def minimize_exchange(
        self,
        target_amount: float,
        max_payment_range: float = 100.0,
        search_step: float = 0.01
    ) -> ExchangeResult:
        """
        Find the payment and change combination that minimizes total bills/coins.

        Args:
            target_amount: The amount to be paid
            max_payment_range: Maximum amount above target to search
            search_step: Step size for searching payment amounts

        Returns:
            ExchangeResult with optimal payment and change breakdown
        """
        target_amount = round(target_amount, 2)
        best_total = float('inf')
        best_payment = None
        best_change = None
        best_payment_breakdown = None
        best_change_breakdown = None

        # Search payment amounts from target up to target + max_payment_range
        search_limit = min(max_payment_range, 1000.0)  # Cap search to reasonable amount
        steps = int(search_limit / search_step)

        # Limit steps to prevent excessive computation
        steps = min(steps, 10000)

        for i in range(steps + 1):
            payment = round(target_amount + (i * search_step), 2)

            # Calculate payment breakdown
            payment_breakdown = self._make_change(payment)
            if payment_breakdown is None:
                continue

            # Calculate change needed
            change_needed = round(payment - target_amount, 2)

            if change_needed == 0:
                # Exact change
                total = sum(payment_breakdown.values())
                if total < best_total:
                    best_total = total
                    best_payment = payment
                    best_change = 0
                    best_payment_breakdown = payment_breakdown
                    best_change_breakdown = {}
            else:
                # Need to give change
                change_breakdown = self._make_change(change_needed)
                if change_breakdown is None:
                    continue

                total = sum(payment_breakdown.values()) + sum(change_breakdown.values())
                if total < best_total:
                    best_total = total
                    best_payment = payment
                    best_change = change_needed
                    best_payment_breakdown = payment_breakdown
                    best_change_breakdown = change_breakdown

        # If no solution found, fall back to greedy approach
        if best_payment is None:
            payment_breakdown = self._make_change(target_amount)
            return ExchangeResult(
                target_amount=target_amount,
                payment_amount=target_amount,
                change_amount=0.0,
                payment_breakdown=payment_breakdown or {},
                change_breakdown={},
                total_bills_coins=sum(payment_breakdown.values()) if payment_breakdown else 0,
                is_optimal=False
            )

        return ExchangeResult(
            target_amount=target_amount,
            payment_amount=best_payment,
            change_amount=best_change,
            payment_breakdown=best_payment_breakdown,
            change_breakdown=best_change_breakdown,
            total_bills_coins=best_total,
            is_optimal=True
        )

    def format_breakdown(self, breakdown: Dict[float, int]) -> str:
        """Format a breakdown dictionary into a readable string"""
        if not breakdown:
            return "None"

        items = []
        for denom, count in sorted(breakdown.items(), reverse=True):
            if denom >= 1:
                items.append(f"${denom:.0f} x{count}")
            else:
                items.append(f"${denom:.2f} x{count}")

        return ", ".join(items)


def get_us_denominations() -> List[float]:
    """Returns standard US currency denominations"""
    return [0.01, 0.05, 0.10, 0.25, 1.0, 5.0, 10.0, 20.0, 50.0, 100.0]


if __name__ == "__main__":
    # Test the algorithm with the example from the problem
    minimizer = CashMinimizer(get_us_denominations())
    result = minimizer.minimize_exchange(19.96)

    print(f"Target Amount: ${result.target_amount:.2f}")
    print(f"Payment: ${result.payment_amount:.2f}")
    print(f"Change: ${result.change_amount:.2f}")
    print(f"Payment Breakdown: {minimizer.format_breakdown(result.payment_breakdown)}")
    print(f"Change Breakdown: {minimizer.format_breakdown(result.change_breakdown)}")
    print(f"Total Bills/Coins: {result.total_bills_coins}")
