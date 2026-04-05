# Agentic SaaS Pipeline: FitnessSalesAgent 🚀

## Project Description
The **Agentic SaaS Pipeline (FitnessSalesAgent)** is a production-grade, distributed multi-agent system built to autonomously handle and augment the B2B SaaS sales lifecycle specifically tailored for the fitness software industry. By mirroring a unified Sales Development Representative (SDR) and Account Executive (AE) workflow, this pipeline autonomously scrapes prospects, scores them against BANT criteria using Large Language Models (LLMs), generates highly customized outreach/demo collateral, and delivers those insights directly to an interactive, real-time dashboard. 

The goal is to provide Sales Account Executives with immediate, fully-prepared action items (Battle Cards, Scripts, Dynamic Playwright Sandboxes) precisely contextualized to a lead's current business pain points, without manual human investigation.

## System Architecture (6-Layer Design)
1. **Data Ingestion**: Headless Playwright scrapers (Node.js) scraping Apollo, Google Maps, and LinkedIn.
2. **Message Broker**: Apache Kafka buffers incoming scrape payloads asynchronously.
3. **Async Orchestrator**: Python Celery handles background worker tasks sequentially to prevent blockages.
4. **Agentic Layer**: LangGraph (LLMs) performs Entity Resolution, extracting unstructured metrics into BANT scores.
5. **Storage Ecosystem**: PostgreSQL (Relational) + Pinecone (Vectorized Unstructured Memory) + Redis (Queue buffering).
6. **Frontend Dashboard**: Next.js 14 App Router connected via WebSockets for real-time pipeline visualization natively pulling from Postgres.

## Core Microservices
- `backend/`: FastAPI WebSockets, Celery workers, LangGraph logic, and dynamic Playwright sandbox generation.
- `scraper/`: External crawler injecting raw unstructured HTML to the Kafka bus.
- `dashboard/`: NextAuth protected AE environment rendering DB metrics statically and live.

## Quickstart (Local Boot)
To run the fully decoupled architecture on a single machine:

1. Ensure **Docker Desktop** is open and running.
2. At the root directory, execute the Master Launcher script:
```powershell
.\start_system.ps1
```
*(This gracefully raises the database network, Next.js, FastAPI, Celery, and Kafka consumers into localized windows).*

## Simulating the AI Agent (Testing)
To simulate the headless scraper dropping payloads into the active system:
```powershell
cd backend
python trigger_pipeline.py
```
Log into the newly booted Dashboard at `http://localhost:3000/login` with your AE credentials to watch the leads natively render the second the AI Agents commit them to PostgreSQL!

## Environment Requirements
Must specify in `/backend/.env`:
- `OPENAI_API_KEY` (For LangGraph Extraction)
- `PINECONE_API_KEY` (For unstructured hybrid text embeddings)
- `DATABASE_URL` (Defaults to local docker string)
