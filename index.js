import puppeteer from 'puppeteer-extra'
import StealthPlugin from 'puppeteer-extra-plugin-stealth'

puppeteer.use(StealthPlugin());

class scraperClass {
  constructor() {
    this.browser = null;
    this.page = null;
  }

  async initialize() {
    this.browser = await puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-web-security',
        '--disable-features=IsolateOrigins,site-per-process',
        '--disable-blink-features=AutomationControlled',
        '--window-size=1366,768'
      ]
    });

    this.page = await this.browser.newPage();
    

    await this.page.evaluateOnNewDocument(() => {

      // WebDriver detection removal
      Object.defineProperty(navigator, 'webdriver', { get: () => false });
      
      // Chrome detection removal
      window.chrome = { runtime: {} };
      
      // Permissions detection
      const originalQuery = window.navigator.permissions.query;
      window.navigator.permissions.query = (parameters) => (
        parameters.name === 'notifications' ?
          Promise.resolve({ state: Notification.permission }) :
          originalQuery(parameters)
      );
    });

    await this.page.setViewport({ width: 1366, height: 768 });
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


  async extractData(selector) {
    return await this.page.evaluate((sel) => {
      const elements = document.querySelectorAll(sel);
      return Array.from(elements).map(el => el.textContent.trim());
    }, selector);
  }

  async extractIDs(selector){
    return await this.page.evaluate((sel) => {
      const elements = document.querySelectorAll(sel);
      return Array.from(elements).map(el => el.id.trim());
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


const scraper = new scraperClass();



await scraper.initialize();


// const url1 = 'https://www.alko.fi/tuotteet/403127'
// const url2 = 'https://www.alko.fi/tuotteet/900902'

// const urls = [url1, url2]

// for (let index = 0; index < urls.length; index++) {
//   await scraper.navigateWithDelay(urls[index]);

//   const productName = await scraper.extractData('.product-name');

//   const productPrice = await scraper.extractData('.price');

//   const productVolume = await scraper.extractData('.volume');


//   const data1 = await scraper.extractData('.fact-label');

//   const data2 = await scraper.extractData('.fact-data');

//   const dictonary = toDictionary(data1, data2)

//   console.log(productName)
//   console.log(productPrice)
//   console.log(productVolume)
//   console.log(dictonary)
  
// }


await scraper.close();