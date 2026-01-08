import * as cheerio from 'cheerio'
//  https://www.alko.fi/tuotteet/900902

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}


const testFetch = async (URL) => {
    const incomingData = await fetch(URL)
    
    if(!incomingData.ok){
        print("error")
    } 
    

    console.log(incomingData)
    const text = await incomingData.text()
    //console.log(text)
    //console.log(incomingData.type)

    const document = cheerio.load(text);
    //console.log(document.html())
    //

    //console.log(document)
}

let arg = "https://www.alko.fi/tuotteet/1"
testFetch(arg)


/* 
<div class="column tiny-6 small-b1 h8 fact-label">TUOTENUMERO</div>
<div class="column tiny-6 small-h6 fact-data" itemprop="sku">900902</div>
</li><li class="column">
<div class="column tiny-6 small-b1 h8 fact-label">ALKOHOLI</div>
<div class="column tiny-6 small-h6 fact-data">12.0&#37;</div>
</li><li class="column">
<div class="column tiny-6 small-b1 h8 fact-label">SOKERI</div>
<div class="column tiny-6 small-h6 fact-data">1.0&nbsp;g&#47;l</div>
</li><li class="column">
<div class="column tiny-6 small-b1 h8 fact-label">HAPOT</div>
<div class="column tiny-6 small-h6 fact-data">6.9&nbsp;g&#47;l</div>
</li><li class="column">
<div class="column tiny-6 small-b1 h8 fact-label">ENERGIA</div>
<div class="column tiny-6 small-h6 fact-data">70.0&nbsp;kcal/100 ml</div>
</li><li class="column">
<div class="column tiny-6 small-b1 h8 fact-label">SERTIFIKAATIT</div>
<div class="column tiny-6 small-h6 fact-data">Viticulture Durable en Champagne</div>
</li><li class="column" id="price-per-litre">
<div class="column tiny-6 small-b1 h8 fact-label">LITRAHINTA</div>
<div class="column tiny-6 small-h6 fact-data">89.56&nbsp;EUR</div>
*/

/* 
<html style="height:100%"><head><META NAME="ROBOTS" CONTENT="NOINDEX, NOFOLLOW"><meta name="format-detection" content="telephone=no"><meta name="viewport" content="initial-scale=1.0"><meta http-equiv="X-UA-Compatible" content="IE=edge,chrome=1"></head><body style="margin:0px;height:100%"><iframe id="main-iframe" src="/_Incapsula_Resource?SWUDNSAI=31&xinfo=12-47812158-0%200NNN%20RT%281767809593252%2028%29%20q%280%20-1%20-1%20-1%29%20r%280%20-1%29%20B12%284%2c315%2c0%29%20U18&incident_id=720000520358671435-249533906272914700&edet=12&cinfo=04000000&rpinfo=0&cts=aWaZQbjzaaOE%2f9mUh6d2njR%2fgOueGt43pIxQbxfKrG0xK32DaVyjnZvbrx3ciuqZ&cip=84.249.226.130&mth=GET" frameborder=0 width="100%" height="100%" marginheight="0px" marginwidth="0px">Request unsuccessful. Incapsula incident ID: 720000520358671435-249533906272914700</iframe></body></html> */