import { Kafka, Producer, Partitioners } from 'kafkajs';

export class KafkaProducer {
    private kafka: Kafka;
    private producer: Producer;
    private isConnected: boolean = false;

    constructor() {
        this.kafka = new Kafka({
            clientId: 'scraper-producer',
            brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
        });
        
        this.producer = this.kafka.producer({
            createPartitioner: Partitioners.DefaultPartitioner,
            idempotent: true
        });
    }

    async connect() {
        if (!this.isConnected) {
            await this.producer.connect();
            this.isConnected = true;
        }
    }

    async disconnect() {
        if (this.isConnected) {
            await this.producer.disconnect();
            this.isConnected = false;
        }
    }

    async send(params: { topic: string, messages: any[] }) {
        await this.connect();
        await this.producer.send({
            topic: params.topic,
            messages: params.messages,
            acks: -1, // Wait for all replicas
        });
    }
}
