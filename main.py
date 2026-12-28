"""Vercel entrypoint for the HADOTA FastAPI application."""

from app.web.main import app

__all__ = ["app"]
