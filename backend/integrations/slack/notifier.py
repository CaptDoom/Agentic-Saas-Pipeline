from celery import shared_task
import os
import json
import logging
from slack_bolt import App

# Use a mock token to avoid initializing actual network requests if not available 
token = os.environ.get("SLACK_BOT_TOKEN", "mock-token")
app = App(token=token)

@shared_task(queue='critical')
def notify_ae_mock(lead_id: str, scores: dict):
    """
    Called by Qualifier when priority >= 70.
    In MVP, sends a simulated direct message payload log.
    """
    logging.info(f"Preparing Slack notification for Lead {lead_id} with score {scores['priority_score']}")
    
    priority_bar = "█" * int(scores["priority_score"] // 10) + "░" * (10 - int(scores["priority_score"] // 10))

    blocks = [
        {
            "type": "header",
            "text": {"type": "plain_text", "text": f"New high-priority lead id: {lead_id}"}
        },
        {
            "type": "section",
            "fields": [
                {"type": "mrkdwn", "text": f"*Score:* {priority_bar} {scores['priority_score']}/100"},
            ]
        }
    ]
    
    # Normally we would dispatch, but we just log for MVP
    logging.info(f"Slack MSG: {json.dumps(blocks)}")
    return True
