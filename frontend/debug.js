import puppeteer from 'puppeteer';

(async () => {
    try {
        console.log('Launching browser...');
        const browser = await puppeteer.launch();
        const page = await browser.newPage();
        
        page.on('console', msg => console.log('BROWSER CONSOLE:', msg.type(), msg.text()));
        page.on('pageerror', error => console.log('BROWSER ERROR:', error.message));
        
        console.log('Navigating to http://127.0.0.1:5173...');
        await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle2', timeout: 30000 });
        
        const content = await page.content();
        if (content.includes('id="root"></div>')) {
            console.log('Root div is empty! React crashed.');
        } else {
            console.log('App seems to have rendered something.');
        }
        
        await browser.close();
    } catch (err) {
        console.error('Script error:', err);
        process.exit(1);
    }
})();
