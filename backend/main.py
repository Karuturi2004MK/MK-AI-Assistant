"""
main.py
Entry point. Run with:   uvicorn main:app --reload
"""
from fastapi import FastAPI

from routes import router
from auth_routes import router as auth_router

app = FastAPI(title="MK AI Chatbot")
app.include_router(router)
app.include_router(auth_router)

