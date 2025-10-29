#!/bin/bash
# Run the Cash Minimizer backend

# Note: This script requires Python 3.8+ and the following packages:
# - fastapi
# - uvicorn
# - pydantic
# - supabase
# - python-dotenv

# Install dependencies if needed:
# python3 -m pip install -r requirements.txt

# Run the server
cd "$(dirname "$0")"
python3 main.py
