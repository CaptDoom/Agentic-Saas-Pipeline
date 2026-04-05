from celery import shared_task
import os
import json
import logging
from sqlalchemy.exc import OperationalError

@shared_task(queue='high', bind=True, autoretry_for=(OperationalError,), retry_kwargs={'max_retries': 3}, retry_backoff=True)
def qualify_lead(self, lead_id: str) -> dict:
    """Assigns a BANT priority score to a lead."""
    try:
        logging.info(f"Qualifying lead {lead_id}")
        
        # Mock logic
        scores = {
            "budget_score": 80,
            "authority_score": 90,
            "need_score": 75,
            "timing_score": 60,
            "priority_score": 76.25,
            "reasoning": {
                "budget": "Class prices suggest high MRR.",
                "authority": "C-level contact identified.",
                "need": "Complaints about booking software.",
                "timing": "GM hired 2 months ago."
            }
        }
        
        # True system DB update
        from db.database import get_db
        from sqlalchemy import text
        with get_db() as db:
            try:
                db.execute(
                    text("""
                    UPDATE leads 
                    SET priority_score = :score, bant_signals = :signals, status = 'qualified'
                    WHERE id = :lead_id
                    """),
                    {"score": scores['priority_score'], "signals": json.dumps(scores['reasoning']), "lead_id": lead_id}
                )
                db.commit()
                logging.info(f"Successfully UPDATED native DB for lead {lead_id} with score {scores['priority_score']}")
            except Exception as e:
                db.rollback()
                logging.error(f"Qualifier DB UPDATE Failed: {e}")

        # Trigger Orchestrator/Generator
        if scores['priority_score'] >= 70:
            logging.info(f"Lead {lead_id} scored >70. Moving to Generator/Orchestrator.")
            
            # POST Live Pipeline Update bridging the WebSocket Architecture Stream!
            import urllib.request
            import json as standard_json
            try:
                payload = standard_json.dumps({"lead_id": lead_id, "score": scores['priority_score']}).encode('utf-8')
                req = urllib.request.Request("http://localhost:8000/webhook/agent-completed", data=payload, headers={'Content-Type': 'application/json'})
                urllib.request.urlopen(req, timeout=3)
            except Exception as wse:
                logging.warning(f"Failed triggering WebSocket real-time broadcast: {wse}")

            # Trigger Slack Notifier here as simplified MVP
            from integrations.slack.notifier import notify_ae_mock
            notify_ae_mock.apply_async(args=[lead_id, scores])

        return scores
        
    except Exception as e:
        logging.error(f"Failed to qualify {lead_id}: {str(e)}")
        raise self.retry(exc=e, countdown=60)
