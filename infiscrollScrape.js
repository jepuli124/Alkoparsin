// Puppeteer will not run without these lines
import fs from 'fs'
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
    //   await page.goto('https://mmeurer00.github.io/infinite-scroll-example/');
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

    extractItems() {
    /*  For extractedElements, you are selecting the tag and class,
        that holds your desired information,
        then choosing the desired child element you would like to scrape from.
        in this case, you are selecting the
        "<div class=blog-post />" from "<div class=container />" See below: */
    const extractedElements = document.querySelectorAll('#mini-card-wrap > div#mini-card');
    const items = [];
    for (let element of extractedElements) {
        items.push(element.id);
    }
    return items;
    }

    async scrapeItems(
    page = this.page,
    extractItems = this.extractItems,
    itemCount,
    scrollDelay = 800,
    ) {
    let items = [];
    try {
        let previousHeight;
        while (items.length < itemCount) {
        items = await page.evaluate(extractItems);
        previousHeight = await page.evaluate('document.body.scrollHeight');
        await page.evaluate('window.scrollTo(0, document.body.scrollHeight)');
        await page.waitForFunction(`document.body.scrollHeight > ${previousHeight}`);
        await page.waitForTimeout(scrollDelay);
        }
    } catch(e) { }
    return items;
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

const listUrl = 'https://www.alko.fi/tuotteet/tuotelistaus'
const listUrl2 = 'https://www.alko.fi/tuotteet/tuotelistaus?SearchTerm=*&PageSize=12&SortingAttribute=&PageNumber=2&SearchParameter=%26%40QueryTerm%3D*%26ContextCategoryUUID%3D6Q7AqG5uhTIAAAFVOmkI2BYA%26OnlineFlag%3D1'

scraper.navigateWithDelay(listUrl)

const productIds = await scraper.scrapeItems('.alko-heading');

console.log(productIds)

//fs.writeFileSync('./items.txt', items.join('\n') + '\n');

scraper.close()


