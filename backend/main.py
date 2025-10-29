"""
Cash Minimizer API

FastAPI backend that provides endpoints for cash minimization calculations
and persists results to Supabase.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Dict, Optional
import os
from dotenv import load_dotenv
from supabase import create_client, Client
from datetime import datetime
from cash_minimizer import CashMinimizer, get_us_denominations

# Load environment variables
load_dotenv(".env")

app = FastAPI(title="Cash Minimizer API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Supabase client
supabase_url = os.getenv("VITE_SUPABASE_URL")
supabase_key = os.getenv("VITE_SUPABASE_ANON_KEY")

if not supabase_url or not supabase_key:
    raise ValueError("Supabase credentials not found in environment variables")

supabase: Client = create_client(supabase_url, supabase_key)


# Request/Response Models
class CalculationRequest(BaseModel):
    amount: float = Field(..., gt=0, description="Target amount to pay")
    denominations: Optional[List[float]] = Field(
        None,
        description="Custom denominations (defaults to US currency)"
    )
    max_payment_range: Optional[float] = Field(
        100.0,
        ge=0,
        description="Maximum amount above target to search"
    )


class CalculationResponse(BaseModel):
    id: Optional[str] = None
    target_amount: float
    payment_amount: float
    change_amount: float
    payment_breakdown: Dict[float, int]
    change_breakdown: Dict[float, int]
    total_bills_coins: int
    is_optimal: bool
    denominations_used: List[float]
    created_at: Optional[str] = None


class PresetDenominations(BaseModel):
    us: List[float]
    euro: List[float]
    uk: List[float]


@app.get("/")
def read_root():
    """Health check endpoint"""
    return {
        "service": "Cash Minimizer API",
        "status": "operational",
        "version": "1.0.0"
    }


@app.get("/denominations", response_model=PresetDenominations)
def get_denominations():
    """Get preset denomination sets for different currencies"""
    return PresetDenominations(
        us=[0.01, 0.05, 0.10, 0.25, 1.0, 5.0, 10.0, 20.0, 50.0, 100.0],
        euro=[0.01, 0.02, 0.05, 0.10, 0.20, 0.50, 1.0, 2.0, 5.0, 10.0, 20.0, 50.0, 100.0, 200.0, 500.0],
        uk=[0.01, 0.02, 0.05, 0.10, 0.20, 0.50, 1.0, 2.0, 5.0, 10.0, 20.0, 50.0]
    )


@app.post("/calculate", response_model=CalculationResponse)
async def calculate_minimum_exchange(request: CalculationRequest):
    """
    Calculate the minimum bills/coins exchange for a given amount.

    This endpoint finds the optimal payment and change combination that
    minimizes the total number of bills and coins exchanged.
    """
    try:
        # Use provided denominations or default to US
        denominations = request.denominations or get_us_denominations()

        # Validate denominations
        if not denominations or len(denominations) == 0:
            raise HTTPException(status_code=400, detail="Denominations list cannot be empty")

        if any(d <= 0 for d in denominations):
            raise HTTPException(status_code=400, detail="All denominations must be positive")

        # Create minimizer and calculate
        minimizer = CashMinimizer(denominations)
        result = minimizer.minimize_exchange(
            request.amount,
            max_payment_range=request.max_payment_range
        )

        # Prepare response data
        response_data = {
            "target_amount": result.target_amount,
            "payment_amount": result.payment_amount,
            "change_amount": result.change_amount,
            "payment_breakdown": {str(k): v for k, v in result.payment_breakdown.items()},
            "change_breakdown": {str(k): v for k, v in result.change_breakdown.items()},
            "total_bills_coins": result.total_bills_coins,
            "is_optimal": result.is_optimal,
            "denominations_used": denominations,
            "created_at": datetime.utcnow().isoformat()
        }

        # Store in Supabase
        try:
            db_result = supabase.table("calculations").insert(response_data).execute()
            if db_result.data and len(db_result.data) > 0:
                response_data["id"] = db_result.data[0].get("id")
        except Exception as db_error:
            # Log error but don't fail the request
            print(f"Database error: {db_error}")

        # Convert string keys back to float for response
        response_data["payment_breakdown"] = result.payment_breakdown
        response_data["change_breakdown"] = result.change_breakdown

        return CalculationResponse(**response_data)

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Calculation error: {str(e)}")


@app.get("/history", response_model=List[CalculationResponse])
async def get_calculation_history(limit: int = 10):
    """
    Retrieve calculation history from the database.

    Args:
        limit: Maximum number of records to return (default: 10, max: 100)
    """
    try:
        limit = min(limit, 100)  # Cap at 100

        result = supabase.table("calculations") \
            .select("*") \
            .order("created_at", desc=True) \
            .limit(limit) \
            .execute()

        calculations = []
        for record in result.data:
            # Convert string keys back to float
            payment_breakdown = {float(k): v for k, v in record["payment_breakdown"].items()}
            change_breakdown = {float(k): v for k, v in record["change_breakdown"].items()}

            calculations.append(CalculationResponse(
                id=record.get("id"),
                target_amount=record["target_amount"],
                payment_amount=record["payment_amount"],
                change_amount=record["change_amount"],
                payment_breakdown=payment_breakdown,
                change_breakdown=change_breakdown,
                total_bills_coins=record["total_bills_coins"],
                is_optimal=record["is_optimal"],
                denominations_used=record["denominations_used"],
                created_at=record["created_at"]
            ))

        return calculations

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
