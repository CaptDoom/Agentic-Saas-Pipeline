import os
import json
import logging
import time
from confluent_kafka import Consumer, KafkaError
from agents.researcher.tasks import run_researcher_agent

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("kafka_consumer")

KAFKA_BROKER = os.environ.get('KAFKA_BROKER', 'localhost:9092')
GROUP_ID = "backend-researcher-group"
TOPIC = "raw-scrape-events"

def start_consumer():
    consumer_conf = {
        'bootstrap.servers': KAFKA_BROKER,
        'group.id': GROUP_ID,
        'auto.offset.reset': 'earliest'
    }
    
    logger.info(f"Connecting to Kafka at {KAFKA_BROKER}...")
    
    # Simple retry loop to wait for Kafka to be ready
    connected = False
    consumer = None
    while not connected:
        try:
            consumer = Consumer(consumer_conf)
            consumer.subscribe([TOPIC])
            connected = True
            logger.info("Successfully connected to Kafka.")
        except Exception as e:
            logger.warning(f"Waiting for Kafka: {e}")
            time.sleep(5)

    try:
        while True:
            msg = consumer.poll(1.0) # Wait 1 sec for message
            if msg is None:
                continue
            if msg.error():
                if msg.error().code() == KafkaError._PARTITION_EOF:
                    continue
                else:
                    logger.error(f"Kafka Error: {msg.error()}")
                    break
                    
            try:
                # payload is JSON string
                payload_str = msg.value().decode('utf-8')
                event_data = json.loads(payload_str)
                logger.info(f"Consumed event from {event_data.get('source')}: {event_data.get('url')}")
                
                # Dispatch async to Celery queue
                run_researcher_agent.apply_async(args=[event_data], queue='default')
                
            except json.JSONDecodeError:
                logger.error("Failed to decode Kafka message payload as JSON.")
            except Exception as e:
                logger.error(f"Error processing message: {str(e)}")

    except KeyboardInterrupt:
        logger.info("Shutting down consumer...")
    finally:
        consumer.close()

if __name__ == "__main__":
    start_consumer()
