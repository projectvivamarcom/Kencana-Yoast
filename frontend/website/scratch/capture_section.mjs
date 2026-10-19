import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000/produk-sub-page-dekoratif-pintu-km/', { waitUntil: 'networkidle0' });
  
  // Find the showcase section by searching for text
  const section = await page.evaluateHandle(() => {
    const el = document.querySelector('.bg-\\[\\#F8F9FA\\]');
    return el;
  });
  
  if (section && section.asElement()) {
    await section.asElement().screenshot({ path: 'frontend/website/scratch/current_section.png' });
    console.log('Saved current_section.png');
  } else {
    console.log('Section not found');
  }
  await browser.close();
})();
