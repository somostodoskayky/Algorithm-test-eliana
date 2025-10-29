# Cash Minimizer Backend

Python FastAPI backend for the Cash Minimizer application.

## Setup

1. Install dependencies:
```bash
cd backend
pip3 install -r requirements.txt
```

2. Run the server:
```bash
python3 main.py
```

The API will be available at `http://localhost:8000`

## API Documentation

Once running, visit `http://localhost:8000/docs` for interactive API documentation.

## Algorithm

The core algorithm uses dynamic programming with memoization to find the minimum number of bills/coins needed for any amount. It then searches through possible payment amounts to find the combination that minimizes total exchange.

Key features:
- Handles any denomination set
- Finds optimal solutions when possible
- Falls back to greedy approach if needed
- Prevents infinite loops with depth limiting
