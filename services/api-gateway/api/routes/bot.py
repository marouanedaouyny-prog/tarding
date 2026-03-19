import time
import uuid
from fastapi import APIRouter, HTTPException, status
import redis
import os

router = APIRouter()

redis_url = os.getenv("REDIS_URL", "redis://localhost:6379")
redis_client = redis.from_url(redis_url, decode_responses=True)

_bot_status = {
    "status": "stopped",
    "active_strategy_id": None,
    "start_time": None,
    "signals_processed": 0,
    "orders_placed": 0
}


@router.post("/start")
async def start_bot(strategy_id: str = None):
    global _bot_status
    _bot_status["status"] = "running"
    _bot_status["start_time"] = time.time()
    _bot_status["active_strategy_id"] = strategy_id
    redis_client.publish("bot:control", f"start:{strategy_id}")
    return {"message": "Bot started", "status": _bot_status["status"]}


@router.post("/stop")
async def stop_bot():
    global _bot_status
    _bot_status["status"] = "stopped"
    _bot_status["active_strategy_id"] = None
    redis_client.publish("bot:control", "stop")
    return {"message": "Bot stopped", "status": _bot_status["status"]}


@router.post("/pause")
async def pause_bot():
    global _bot_status
    _bot_status["status"] = "paused"
    redis_client.publish("bot:control", "pause")
    return {"message": "Bot paused", "status": _bot_status["status"]}


@router.post("/kill")
async def kill_bot():
    global _bot_status
    _bot_status["status"] = "stopped"
    redis_client.publish("bot:control", "kill")
    return {"message": "Emergency kill activated", "status": "stopped"}


@router.get("/status")
async def get_bot_status():
    global _bot_status
    uptime = int(time.time() - _bot_status["start_time"]) if _bot_status["start_time"] else 0
    return {
        "status": _bot_status["status"],
        "active_strategy_id": _bot_status["active_strategy_id"],
        "uptime_seconds": uptime,
        "signals_processed": _bot_status["signals_processed"],
        "orders_placed": _bot_status["orders_placed"]
    }