import os
from celery import Celery
from kombu import Queue

BROKER_URL = os.environ.get('CELERY_BROKER_URL', 'redis://localhost:6379/0')
RESULT_BACKEND = os.environ.get('CELERY_RESULT_BACKEND', 'redis://localhost:6379/1')

celery_app = Celery(
    'fitness_sales_agent',
    broker=BROKER_URL,
    backend=RESULT_BACKEND,
    include=['agents.qualifier.tasks', 'agents.researcher.tasks']
)

celery_app.conf.update(
    task_queues=(
        Queue('critical', routing_key='critical'),   # Orchestrator decisions
        Queue('high',     routing_key='high'),        # Lead qualification (AEs waiting)
        Queue('default',  routing_key='default'),     # Enrichment
        Queue('low',      routing_key='low'),         # Batch re-scoring
    ),
    task_default_queue='default',
    task_default_exchange='tasks',
    task_default_routing_key='default',
    
    # Retry configuration with exponential backoff and jitter
    task_annotations={
        '*': {
            'rate_limit': '100/m',
            'max_retries': 3,
            'default_retry_delay': 60,
            'retry_backoff': True,
            'retry_backoff_max': 600,
            'retry_jitter': True,
        }
    },
    
    task_soft_time_limit=300,
    task_time_limit=360,
    task_acks_late=True,
    worker_prefetch_multiplier=1,
)
