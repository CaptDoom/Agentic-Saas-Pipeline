import json
import logging
from confluent_kafka import Producer

logging.basicConfig(level=logging.INFO)

KAFKA_BROKER = "localhost:9092"
TOPIC = "raw-scrape-events"

def trigger_payload():
    producer = Producer({'bootstrap.servers': KAFKA_BROKER})
    
    # Simulating massive scraping volumes from Google Maps hitting the broker
    mock_payloads = [
        {
            "source": "google_maps_playwright_bot",
            "url": "https://www.google.com/maps/place/CorePower+Yoga/",
            "raw_html": "<html><body><h1>CorePower Yoga LoDo</h1><p>Reviews: We hate the mindbody booking app constantly glitching!</p><meta name='software' content='Mindbody'></body></html>"
        },
        {
            "source": "google_maps_playwright_bot",
            "url": "https://www.google.com/maps/place/OrangeTheory/",
            "raw_html": "<html><body><h1>OrangeTheory Downtown</h1><p>Reviews: Overcrowded classes, hard to get off the waitlist.</p><meta name='software' content='ZenPlanner'></body></html>"
        },
        {
            "source": "google_maps_playwright_bot",
            "url": "https://www.google.com/maps/place/Rumble+Boxing/",
            "raw_html": "<html><body><h1>Rumble Boxing NY</h1><p>Reviews: The instructors are amazing but paying online failed twice.</p><meta name='software' content='Stripe'></body></html>"
        }
    ]

    for idx, payload in enumerate(mock_payloads):
        producer.produce(
            TOPIC, 
            key=str(f"test-studio-{idx}"), 
            value=json.dumps(payload).encode('utf-8')
        )
    
    producer.flush()
    logging.info(f"Successfully injected {len(mock_payloads)} automated trigger payloads into {TOPIC} on {KAFKA_BROKER}")

if __name__ == "__main__":
    trigger_payload()
