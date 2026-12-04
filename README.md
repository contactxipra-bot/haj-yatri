# Haj Yatri Portal

A medium-complexity MCA college project for managing Haj operations.

## Tech Stack
- **Frontend**: React, Vite, React Router, Axios, Bootstrap 5
- **Backend**: Python, Flask, Flask-SQLAlchemy, PyMySQL, Flask-JWT-Extended, bcrypt

## Project Context
This is a medium-complexity MCA college project for managing Haj operations.
It tracks the entire 6-stage journey of a Haj Pilgrim from Registration to Travel Allocation.
**Note**: All payments in this system are purely offline/simulated for demonstration purposes.

## Backend Setup

1. Create and activate a virtual environment:
   ```bash
   cd backend
   python -m venv .venv
   # On Windows:
   .venv\Scripts\activate
   # On Linux/Mac:
   source .venv/bin/activate
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Set up environment variables:
   Copy `.env.example` to `.env` and update the values.
4. Initialize and seed the database:
   ```bash
   python seed.py
   ```
5. Run the Flask development server:
   ```bash
   python run.py
   ```
   The backend will start on `http://127.0.0.1:5000`.

## Frontend Setup

1. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Set up environment variables:
   Copy `frontend/.env.example` to `frontend/.env`.
3. Run the Vite development server:
   ```bash
   npm run dev
   ```

## Health Endpoint
- **Backend URL**: `GET http://127.0.0.1:5000/api/health`
- **Frontend UI**: Navigate to `/health` in the frontend app to check the backend connection.
