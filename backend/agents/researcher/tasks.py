from celery import shared_task
import json

@shared_task(queue='default', bind=True)
def run_researcher_agent(self, scrape_event: dict):
    """
    Entry point for the Researcher Agent.
    Triggered by Kafka consumer reading from 'raw-scrape-events'.
    """
    from agents.researcher.graph import researcher_agent
    
    # Expected state schema input for LangGraph
    initial_state = {
        "raw_html": scrape_event.get("html", ""),
        "source": scrape_event.get("source", "unknown"),
        "url": scrape_event.get("url", ""),
        "business_name": None,
        "address": None,
        "phone": None,
        "website": None,
        "software_stack": None,
        "reviews": None,
        "matched_studio_id": None,
        "entity_resolution_confidence": None,
        "needs_disambiguation": False,
        "errors": []
    }
    
    # Run the graph
    # LangGraph returns a dict or generator depending on execution
    final_state = researcher_agent.invoke(initial_state)
    
    # Log completion
    return {
        "status": "success",
        "url": final_state.get("url"),
        "matched_studio_id": str(final_state.get("matched_studio_id"))
    }
