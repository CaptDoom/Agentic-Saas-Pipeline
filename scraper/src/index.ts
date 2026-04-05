import { buildGoogleMapsCrawler } from './crawlers/google_maps';
import * as dotenv from 'dotenv';
dotenv.config();

async function main() {
    console.log('Starting Scraper Service...');
    
    // Check if URLs are passed as arguments
    const urls = process.argv.slice(2);
    
    if (urls.length === 0) {
        console.log('Usage: npm start <url1> <url2>');
        console.log('Example: npm start "https://www.google.com/maps/place/CorePower+Yoga"');
        process.exit(1);
    }
    
    const crawler = buildGoogleMapsCrawler('raw-scrape-events');
    
    console.log(`Adding ${urls.length} target URLs to queue...`);
    await crawler.addRequests(urls);
    
    console.log('Running crawler...');
    await crawler.run();
    console.log('Crawler finished successfully.');
    
    // Explicit exit to ensure Kafka connections are closed
    process.exit(0);
}

main().catch(error => {
    console.error('Fatal error in scraper:', error);
    process.exit(1);
});
