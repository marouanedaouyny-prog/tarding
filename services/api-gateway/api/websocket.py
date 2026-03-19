import json
import asyncio
from typing import Set
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

router = APIRouter()

connections: Set[WebSocket] = set()


@router.websocket("")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    connections.add(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            await handle_message(websocket, message)
    except WebSocketDisconnect:
        connections.discard(websocket)


async def handle_message(websocket: WebSocket, message: dict):
    channel = message.get("channel")
    if channel == "subscribe":
        await websocket.send_json({"status": "subscribed", "channel": message.get("topic")})
    elif channel == "ping":
        await websocket.send_json({"type": "pong"})


async def broadcast(channel: str, data: dict):
    message = json.dumps({"channel": channel, "data": data})
    for ws in connections:
        try:
            await ws.send_text(message)
        except:
            pass


async def send_ticker(symbol: str, price: float, volume: float):
    await broadcast("ticker", {
        "symbol": symbol,
        "price": price,
        "volume": volume,
        "timestamp": asyncio.get_event_loop().time()
    })


async def send_position_update(position_id: str, pnl: float):
    await broadcast("position", {
        "positionId": position_id,
        "unrealizedPnl": pnl
    })


async def send_order_update(order_id: str, status: str, fill_price: float = None):
    await broadcast("order", {
        "orderId": order_id,
        "status": status,
        "fillPrice": fill_price
    })


async def send_signal(strategy: str, symbol: str, direction: str, confidence: float):
    await broadcast("signal", {
        "strategy": strategy,
        "symbol": symbol,
        "direction": direction,
        "confidence": confidence
    })


async def send_risk_alert(alert_type: str, message: str, severity: str):
    await broadcast("risk_alert", {
        "type": alert_type,
        "message": message,
        "severity": severity
    })


async def send_system_health(cpu: float, memory: float, latency: float, errors: int):
    await broadcast("system_health", {
        "cpu": cpu,
        "memory": memory,
        "latency": latency,
        "errors": errors
    })