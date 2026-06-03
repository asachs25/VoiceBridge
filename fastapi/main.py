from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from routers import tools, webhooks

app = FastAPI(
    title="VoiceBridge Pro — Webhook Service",
    description="FastAPI microservice for Vapi tool calls and event webhooks",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Tighten to Vercel domain in production
    allow_methods=["POST", "GET"],
    allow_headers=["*"],
)

app.include_router(tools.router)
app.include_router(webhooks.router)


@app.get("/health")
async def health():
    return {"status": "ok", "service": "voicebridge-webhooks"}
