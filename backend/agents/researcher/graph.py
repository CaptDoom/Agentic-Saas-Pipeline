from langgraph.graph import StateGraph, END
from typing import TypedDict, Optional, List, Dict
import openai
import json
import os

class ResearchState(TypedDict):
    raw_html: str
    source: str
    url: str
    business_name: Optional[str]
    address: Optional[str]
    phone: Optional[str]
    website: Optional[str]
    software_stack: Optional[List[str]]
    reviews: Optional[List[Dict]]
    matched_studio_id: Optional[str]
    entity_resolution_confidence: Optional[float]
    needs_disambiguation: bool
    errors: List[str]

def extraction_node(state: ResearchState) -> ResearchState:
    """Uses GPT-4o-mini to extract structured fields from raw HTML."""
    client = openai.OpenAI(api_key=os.environ.get("OPENAI_API_KEY", "dummy"))
    
    if os.environ.get("OPENAI_API_KEY") is None:
        # Mock mode if no key
        return {
            **state,
            "business_name": "Mock Yoga Studio",
            "address": "123 Main St",
            "software_stack": ["mindbody"],
            "reviews": []
        }

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{
            "role": "system",
            "content": """Extract structured data from this HTML page about a fitness studio.
            Return ONLY valid JSON matching this schema:
            {
                "business_name": string | null,
                "address": string | null,  
                "phone": string | null,
                "website": string | null,
                "software_indicators": [string],
                "reviews": [{"text": string, "rating": number, "date": string}]
            }
            If a field is not found, use null."""
        }, {
            "role": "user",
            "content": f"Source: {state['source']}\nURL: {state['url']}\n\nHTML:\n{state['raw_html'][:8000]}"
        }],
        response_format={"type": "json_object"},
        temperature=0,
    )
    
    extracted = json.loads(response.choices[0].message.content)
    # create new state extending the old one
    new_state = state.copy()
    new_state.update({
        "business_name": extracted.get("business_name"),
        "address": extracted.get("address"),
        "software_stack": extracted.get("software_indicators", []),
        "reviews": extracted.get("reviews", []),
    })
    return new_state

def entity_resolution_node(state: ResearchState) -> ResearchState:
    """Mock DB lookup for entity resolution"""
    new_state = state.copy()
    new_state.update({
        "matched_studio_id": "dummy-uuid-1234",
        "entity_resolution_confidence": 0.95,
        "needs_disambiguation": False
    })
    return new_state

def storage_node(state: ResearchState) -> ResearchState:
    """True node writing to PostgreSQL via SQLAlchemy / DB session"""
    from db.database import get_db
    from sqlalchemy import text
    import logging
    import uuid
    import json
    
    logger = logging.getLogger("graph_storage")
    business_name = state.get('business_name', 'Unknown Studio')
    logger.info(f"Writing {business_name} to Physical Postgres Database.")
    
    from agents.qualifier.tasks import qualify_lead
    
    studio_id = str(uuid.uuid4())
    contact_id = str(uuid.uuid4())
    lead_id = str(uuid.uuid4())
    
    software_stack = state.get("software_stack", [])
    
    with get_db() as db:
        try:
            # 1. Insert Studio
            db.execute(
                text("""
                INSERT INTO studios (id, name, website, estimated_mrr, detected_software, headcount, intent_signals, recent_funding) 
                VALUES (:id, :name, :website, :mrr, :software, :headcount, :intent, :funding)
                ON CONFLICT (website) DO UPDATE SET 
                detected_software = EXCLUDED.detected_software,
                headcount = EXCLUDED.headcount,
                intent_signals = EXCLUDED.intent_signals
                """),
                {
                    "id": studio_id,
                    "name": business_name,
                    "website": state.get("website", state.get("url", "")),
                    "mrr": 8500, # Mock base MRR for tests
                    "software": software_stack,
                    "headcount": 12, # Mock B2B headcount
                    "intent": json.dumps({"active_hiring": True, "roles": ["Lead Yoga Instructor"]}),
                    "funding": "Pre-Seed"
                }
            )
            
            # 2. Insert Contact
            db.execute(
                text("""
                INSERT INTO contacts (id, studio_id, full_name, title, linkedin_url) 
                VALUES (:id, :studio_id, :full_name, :title, :linkedin_url)
                """),
                {
                    "id": contact_id,
                    "studio_id": studio_id,
                    "full_name": "Sarah Chen", # Simulated extracted entity
                    "title": "Owner",
                    "linkedin_url": "https://linkedin.com/in/sarah-chen"
                }
            )

            # 3. Insert Lead
            db.execute(
                text("""
                INSERT INTO leads (id, studio_id, contact_id, status, priority_score, bant_signals) 
                VALUES (:id, :studio_id, :contact_id, :status, :priority_score, :bant_signals)
                """),
                {
                    "id": lead_id,
                    "studio_id": studio_id,
                    "contact_id": contact_id,
                    "status": "new",
                    "priority_score": 0,
                    "bant_signals": json.dumps({"timing": "Requires qualification"})
                }
            )
            
            db.commit()
            logger.info(f"Successfully committed Lead {lead_id} to Relational DB.")
            
            # 4. Offload unstructured heavy text out of Postgres straight to Pinecone!
            from services.vector_store import semantic_memory
            raw_html_extract = state.get("raw_html", "")
            if len(raw_html_extract) > 10:
                semantic_memory.upsert_unstructured_lead_context(studio_id=studio_id, raw_text_chunk=raw_html_extract)
                
            logger.info("Escalating to Qualifier Agent.")
            qualify_lead.apply_async(args=[lead_id], queue='high')

        except Exception as e:
            db.rollback()
            logger.error(f"Failed to commit to database: {e}")
            
    return state

def should_disambiguate(state: ResearchState) -> str:
    return "disambiguate" if state.get("needs_disambiguation") else "write_to_storage"

def disambiguate_node(state: ResearchState) -> ResearchState:
    return state

graph = StateGraph(ResearchState)
graph.add_node("extract", extraction_node)
graph.add_node("resolve_entity", entity_resolution_node)
graph.add_node("disambiguate", disambiguate_node)
graph.add_node("write_to_storage", storage_node)

graph.set_entry_point("extract")
graph.add_edge("extract", "resolve_entity")
graph.add_conditional_edges("resolve_entity", should_disambiguate)
graph.add_edge("disambiguate", "write_to_storage")
graph.add_edge("write_to_storage", END)

researcher_agent = graph.compile()
