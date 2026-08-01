# NIFTY Pulse - Execution & Setup Guide (Command Prompt / CMD)

A lightweight real-time **Indian Stock Market (Nifty) Web Application** built with **Python (FastAPI + yfinance)** and **React 18 (Vite)**.

---

## ⚡ Option 1: One-Click Execution (Recommended for Windows)

Simply double-click **`run.cmd`** in the project root folder, or run it in Command Prompt (`cmd`):

```cmd
run.cmd
```

This will automatically open two terminal windows:
1. **Backend FastAPI API Server** on `http://localhost:8000`
2. **Frontend React Dashboard** on `http://localhost:3000`

---

## 💻 Option 2: Manual CMD Execution (Step-by-Step)

If you prefer to run commands manually in **Command Prompt (`cmd.exe`)**:

### Step 1: Start Backend (Python FastAPI)

Open a Command Prompt (`cmd`) window:

```cmd
cd /d C:\wamp64\www\stock-gemini\backend

:: Activate Virtual Environment
venv\Scripts\activate.bat

:: Install Requirements (if first time)
pip install -r requirements.txt

:: Start Backend Server
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

> **Backend API URL:** http://localhost:8000

---

### Step 2: Start Frontend (React + Vite)

Open a **second** Command Prompt (`cmd`) window:

```cmd
cd /d C:\wamp64\www\stock-gemini\frontend

:: Install Node Modules (if first time)
npm install

:: Start Frontend Server
npm run dev
```

> **Frontend Dashboard URL:** http://localhost:3000

---6

## 📡 API Endpoints

- `GET /api/indices` - Benchmark index quotes (NIFTY 50, NIFTY BANK)
- `GET /api/stocks?tab=nifty50` - Stock list for tabs (`nifty50`, `futures`, `all`)
- `GET /api/performers?tab=nifty50` - Top Gainers, Top Losers, Best Buyers
- `GET /api/chart/{symbol}` - Intraday historical SVG chart data
