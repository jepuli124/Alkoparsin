import puppeteer from 'puppeteer';

const URL = 'https://www.alko.fi/tuotteet/900902';

async function getVisual() {
  let browser;

  try {
    browser = await puppeteer.launch({
      headless: true // on by default
    });

    const page = await browser.newPage();

    await page.goto(URL, {
      waitUntil: 'networkidle2'
    });
    
    await page.evaluate()
    //const text = await page.evaluate()
    //console.log(text)

    //console.log('Saved screenshot.png and page.pdf');
  } catch (err) {
    console.error('Puppeteer failed:', err.message);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

await getVisual();