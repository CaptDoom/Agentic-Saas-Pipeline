import asyncio
import json
import logging
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from starlette.middleware.cors import CORSMiddleware
from services.demo_generator.main import app as demo_app

logger = logging.getLogger("main_api")
logger.setLevel(logging.INFO)

# Central FastAPI Router serving as the backbone for the multi-agent engine
app = FastAPI(title="FitnessSalesAgent Engine API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Merge the Playwright Demo Microservice into the overarching Monolith routes
app.mount("/services", demo_app)

class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info(f"WebSocket Client connected. Total active: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)
        logger.info("WebSocket Client disconnected.")

    async def broadcast_lead_update(self, payload: dict):
        # Sends real-time Pipeline Updates to all connected AE dashboard sessions!
        message = json.dumps(payload)
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except Exception as e:
                logger.error(f"Failed broadcasting to client: {e}")

manager = ConnectionManager()

@app.websocket("/ws/pipeline")
async def pipeline_events_endpoint(websocket: WebSocket):
    """
    WebSocket route connecting Next.js dashboards for live Task Queue updates
    as background LangGraph agents finish scoring entries.
    """
    await manager.connect(websocket)
    try:
        while True:
            # We wait for the client to potentially send manual triggers, 
            # while the global manager can broadcast unilaterally
            data = await websocket.receive_text()
            logger.info(f"Received WS ping: {data}")
    except WebSocketDisconnect:
        manager.disconnect(websocket)

@app.post("/webhook/agent-completed")
async def agent_completed_webhook(payload: dict):
    """
    Internal API hook that `qualifier/tasks.py` will hit to trigger a UI render.
    """
    await manager.broadcast_lead_update({
        "event": "LEAD_QUALIFIED",
        "data": payload
    })
    return {"status": "broadcasted"}
