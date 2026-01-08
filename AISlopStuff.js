import puppeteer from 'puppeteer-extra'
import StealthPlugin from 'puppeteer-extra-plugin-stealth'
import UserAgent from 'user-agents'

puppeteer.use(StealthPlugin());

class SmartMinimalScraper {
  constructor() {
    this.browser = null;
    this.page = null;
    this.currentUrl = null;
    this.allowedDomains = new Set();
  }

  async initialize() {
    this.browser = await puppeteer.launch({
      headless: 'new',
      args: [
        '--blink-settings=imagesEnabled=false',
        '--disable-default-apps',
        '--disable-extensions',
        '--disable-component-extensions-with-background-pages',
        '--disable-background-networking',
        '--disable-sync',
        '--disable-translate',
        '--disable-client-side-phishing-detection',
        '--disable-features=AudioServiceOutOfProcess', // More optimization
        '--disable-background-timer-throttling',
        '--disable-backgrounding-occluded-windows',
        '--disable-renderer-backgrounding',
        '--memory-pressure-off'
      ]
    });

    this.page = await this.browser.newPage();
    
    // Set a generic user agent
    await this.page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
    
    await this.setupSmartRequestBlocking();
    
    return this;
  }

  async setupSmartRequestBlocking() {
    await this.page.setRequestInterception(true);
    
    this.page.on('request', async (request) => {
      const url = request.url();
      const type = request.resourceType();
      
      // Store current URL for domain comparison
      if (type === 'document') {
        this.currentUrl = url;
        try {
          const mainDomain = new URL(url).hostname;
          this.allowedDomains.add(mainDomain);
          
          // Also allow subdomains
          const domainParts = mainDomain.split('.');
          if (domainParts.length > 2) {
            this.allowedDomains.add(domainParts.slice(1).join('.'));
          }
        } catch (e) {
          // Invalid URL, continue anyway
        }
      }
      
      // Decision tree for requests
      const decision = this.shouldAllowRequest(request, url, type);
      
      if (decision.allow) {
        // Optional: Modify headers to be lighter
        const headers = request.headers();
        delete headers['accept-encoding']; // No compression needed
        request.continue({ headers });
      } else {
        if (decision.reason) {
          console.debug(`Blocked ${type}: ${url.substring(0, 100)} - ${decision.reason}`);
        }
        request.abort();
      }
    });
  }

  shouldAllowRequest(request, url, type) {
    // 1. Always allow navigation to main document
    if (request.isNavigationRequest() && type === 'document') {
      return { allow: true, reason: 'Main document' };
    }
    
    // 2. Allow JavaScript (with exceptions)
    if (type === 'script') {
      const blockedPatterns = [
        'analytics', 'gtm', 'googletagmanager', 'google-analytics',
        'facebook.net', 'fb.com/tr', 'fbevents.js',
        'hotjar', 'amplitude', 'mixpanel', 'segment',
        'track', 'telemetry', 'metrics', 'ping'
      ];
      
      const shouldBlock = blockedPatterns.some(pattern => 
        url.toLowerCase().includes(pattern)
      );
      
      if (!shouldBlock) {
        return { allow: true, reason: 'Non-tracking JS' };
      } else {
        return { allow: false, reason: 'Tracking script' };
      }
    }
    
    // 3. Allow API calls to same domain
    if (type === 'xhr' || type === 'fetch' || type === 'websocket') {
      try {
        const requestUrl = new URL(url);
        const requestDomain = requestUrl.hostname;
        
        // Check if domain is in allowed set
        let isAllowedDomain = false;
        for (const allowedDomain of this.allowedDomains) {
          if (requestDomain === allowedDomain || 
              requestDomain.endsWith('.' + allowedDomain)) {
            isAllowedDomain = true;
            break;
          }
        }
        
        if (isAllowedDomain) {
          // Also check path - allow common API patterns
          const allowedPaths = ['/api/', '/graphql', '/query', '/data', '/rest/'];
          const hasAllowedPath = allowedPaths.some(path => 
            requestUrl.pathname.includes(path)
          );
          
          if (hasAllowedPath || requestUrl.pathname.includes('.')) {
            return { allow: true, reason: 'Same-domain API' };
          }
        }
      } catch (e) {
        // Invalid URL
      }
    }
    
    // 4. Block everything else
    return { allow: false, reason: 'Non-essential resource' };
  }
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
    }

  async navigateWithDelay(url) {
    await this.page.goto(url, { 
      waitUntil: 'networkidle2',
      timeout: 30000 
    });
    
    //sleep(Math.random() * 300 + 100);
  }

  async navigateAndWaitForContent(url, options = {}) {
    const {
      waitForSelector = null,
      timeout = 30000,
      minTextLength = 100,
      extraWait = 2000
    } = options;
    
    console.log(`Navigating to ${url} with smart blocking...`);
    
    // Reset allowed domains for new page
    this.allowedDomains.clear();
    
    // Go to page
    await this.page.goto(url, { 
      waitUntil: 'domcontentloaded',
      timeout 
    });
    

    // Strategy 4: Check if there are pending API calls
    const pendingRequests = await this.page.evaluate(() => {
      return window.performance.getEntriesByType('resource')
        .filter(r => r.initiatorType === 'xmlhttprequest' || r.initiatorType === 'fetch')
        .length;
    });
    
    if (pendingRequests > 0) {
      this.sleep(550);
    }
    
    return this.page;
  }


  async extractData(selector) {
    return await this.page.evaluate((sel) => {
      const elements = document.querySelectorAll(sel);
      return Array.from(elements).map(el => el.textContent.trim());
    }, selector);
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
    }
  }
}


function toDictionary(keys, values) {
    return keys.reduce((acc, key, i) => {
        acc[key] = values[i] !== undefined ? values[i] : null;
        return acc;
    }, {});
}


const scraper = new SmartMinimalScraper();

await scraper.initialize();
let url = 'https://www.alko.fi/tuotteet/900902'
//900902
//1
//await scraper.navigateWithDelay('https://www.alko.fi/tuotteet/900902');
await scraper.navigateAndWaitForContent(url, {
      //waitForSelector: '[data-testid="content"]', // Common React pattern
      minTextLength: 500,
      extraWait: 3000 // Extra time for React hydration
    });

const productName = await scraper.extractData('.product-name');

const productPrice = await scraper.extractData('.price');

const productVolume = await scraper.extractData('.volume');


const data1 = await scraper.extractData('.fact-label');

const data2 = await scraper.extractData('.fact-data');

await scraper.close();

const dictonary = toDictionary(data1, data2)

console.log(productName)
console.log(productPrice)
console.log(productVolume)
console.log(dictonary)