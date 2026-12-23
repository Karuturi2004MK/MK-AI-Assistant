from fastapi import FastAPI

from backend.routes import router
from backend.auth_routes import router as auth_router

app = FastAPI(title="MK AI Chatbot")

app.include_router(router)
app.include_router(auth_router)