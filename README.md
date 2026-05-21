# LinkedIn Avatar Studio

AI-powered headshot generator. Upload a photo, pick a style, get a LinkedIn-ready headshot with your actual face.

## Setup

### 1. Replicate API key

Get one at https://replicate.com — free tier works.

### 2. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Edit `.env`:
```
REPLICATE_API_TOKEN=r8_your_token_here
```

Run:
```bash
uvicorn main:app --reload
```

Backend runs on http://localhost:8000

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on http://localhost:5173

## Stack

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: FastAPI
- **AI**: PhotoMaker via Replicate API (face-preserving image generation)

## How it works

PhotoMaker takes your uploaded photo and a style prompt, and generates a new headshot that keeps your face. Three styles: Professional, Creative, Minimal.
