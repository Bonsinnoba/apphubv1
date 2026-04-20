#!/usr/bin/env bash
set -euo pipefail

echo "Scaffolding Next.js frontend..."
npx create-next-app@latest frontend --ts --tailwind --eslint --app --use-npm --yes

echo "Creating Python backend environment..."
python3.12 -m venv backend/.venv
source backend/.venv/bin/activate
python -m pip install --upgrade pip
pip install -r backend/requirements.txt

echo "Initializing Environment..."
if [ ! -f backend/.env ]; then
    cp backend/.env.example backend/.env
    echo "✅ Created default backend/.env"
fi

echo "Initializing Database..."
python backend/db_init.py

echo "Setup complete. Run 'npm run dev' in frontend and 'uvicorn main:app' in backend to start."
