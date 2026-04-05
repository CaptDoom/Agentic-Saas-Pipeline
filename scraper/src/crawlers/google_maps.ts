import { PlaywrightCrawler, ProxyConfiguration } from 'crawlee';
import { KafkaProducer } from '../storage/kafka_producer';

// Note: For MVP we skip complex fingerprinting to save implementation setup time,
// but the architecture remains the same.
export function buildGoogleMapsCrawler(topic: string = 'raw-scrape-events') {
    const producer = new KafkaProducer();

    return new PlaywrightCrawler({
        maxConcurrency: 2,
        
        // MVP: Optional Proxy Configuration if proxys are provided in ENV
        ...(process.env.PROXY_URLS ? {
            proxyConfiguration: new ProxyConfiguration({
                proxyUrls: process.env.PROXY_URLS.split(','),
            })
        } : {}),

        requestHandler: async ({ page, request, session, log }) => {
            log.info(`Processing ${request.url}`);
            
            // Allow page to fully render dynamically
            await page.waitForLoadState('networkidle');
            // Add jitter
            await page.waitForTimeout(1000 + Math.random() * 2000);

            const html = await page.content();
            
            try {
                // Publish raw HTML to Kafka
                await producer.send({
                    topic,
                    messages: [{
                        key: new URL(request.url).hostname,
                        value: JSON.stringify({
                            url: request.url,
                            html,
                            source: 'google_maps',
                            scrapedAt: new Date().toISOString(),
                            sessionId: session?.id,
                        }),
                    }],
                });
                log.info(`Successfully pushed ${request.url} to Kafka.`);
            } catch (err: any) {
                log.error(`Failed to push to Kafka for ${request.url}: ${err.message}`);
                throw err; // retry handled by Crawlee
            }
        },

        errorHandler: async ({ request, log }, error) => {
            log.error(`Failed scraping ${request.url}: ${error.message}`);
        },
    });
}
