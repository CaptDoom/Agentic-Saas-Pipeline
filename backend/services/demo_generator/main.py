import uuid
import json
import asyncio
from fastapi import FastAPI, BackgroundTasks
from playwright.async_api import async_playwright
import logging

app = FastAPI()
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("demo_generator")

# In production this would point to the pre-deployed Next.js application endpoint for demo seeding
DEMO_BASE_URL = "http://localhost:3000"

@app.post("/generate-demo")
async def generate_demo(lead: dict, background_tasks: BackgroundTasks):
    """
    Kicks off an async Playwright job to pre-populate custom demo environment.
    """
    job_id = str(uuid.uuid4())
    background_tasks.add_task(run_playwright_demo, job_id, lead)
    return {"job_id": job_id, "status": "processing"}

async def run_playwright_demo(job_id: str, lead: dict):
    logger.info(f"Starting Playwright Demo Seeding Job ID: {job_id}")
    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            context = await browser.new_context(
                record_video_dir=f"/tmp/demo-videos/{job_id}",
            )
            page = await context.new_page()
            
            # Simple fallback variables to demonstrate concept
            studio_name = lead.get("studio_name", "Acme Yoga")
            mrr = lead.get("estimated_mrr", 10000)

            demo_payload = {
                "studio_name": studio_name,
                "classes": ["Saturday 9AM HIIT", "Monday 6AM Flow"],
                "metrics": {
                    "noshow_rate": 0.15,
                    "revenue_trend": mrr
                }
            }
            
            # Simulated navigation sequence representing a robust seeding layer
            # await page.goto(f"{DEMO_BASE_URL}/seed?token=mock_token")
            # await page.evaluate(f"window.seedDemoData({json.dumps(demo_payload)})")
            # await page.wait_for_load_state("networkidle")
            
            await asyncio.sleep(2) # simulate heavy browser interactions
            
            demo_url = f"{DEMO_BASE_URL}/live/{job_id}"
            await browser.close()
            
            logger.info(f"Finished Playwright Job {job_id} effectively mapping to {demo_url}")
            
            # Typically this would hit a webhook updating the Postgres generated_assets table
            # notify_demo_ready(job_id, demo_url, screenshots)
    except Exception as e:
        logger.error(f"Playwright Exception on job {job_id}: {e}")
