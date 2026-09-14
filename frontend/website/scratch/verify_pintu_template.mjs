import puppeteer from 'puppeteer'
import path from 'path'

const brainDir = 'C:\\Users\\KENCANA\\.gemini\\antigravity\\brain\\c46dfd81-9194-4f61-ae8f-c2a88dc0c721'

async function run() {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })

  try {
    const page = await browser.newPage()
    await page.setViewport({ width: 1440, height: 900 })

    console.log('Testing Pintu Ruangan Desktop...')
    await page.goto('http://localhost:3000/detail-produk-dekoratif-pintu-ruangan/', {
      waitUntil: 'networkidle0',
      timeout: 30000
    })

    // 1. Hero & Intro
    await page.screenshot({
      path: path.join(brainDir, 'pintu_ruangan_template_hero.png'),
      clip: { x: 0, y: 0, width: 1440, height: 1100 }
    })
    console.log('Saved pintu_ruangan_template_hero.png')

    // 2. Intro Showcase & Technical Banner
    const techBanner = await page.$('#Spesifikasi')
    if (techBanner) {
      const box = await techBanner.boundingBox()
      if (box) {
        await page.screenshot({
          path: path.join(brainDir, 'pintu_ruangan_template_specs.png'),
          clip: { x: 0, y: Math.max(0, box.y - 120), width: 1440, height: 800 }
        })
        console.log('Saved pintu_ruangan_template_specs.png')
      }
    }

    // 3. Test variant switching in #Spesifikasi
    const variantButtons = await page.$$('button')
    for (const btn of variantButtons) {
      const text = await (await btn.getProperty('textContent')).jsonValue()
      if (text.trim() === 'Sentinel') {
        await btn.click()
        await new Promise((r) => setTimeout(r, 400))
        break
      }
    }
    await page.screenshot({
      path: path.join(brainDir, 'pintu_ruangan_template_specs_sentinel.png'),
      clip: { x: 0, y: 1200, width: 1440, height: 750 }
    })
    console.log('Saved pintu_ruangan_template_specs_sentinel.png')

    // 4. Section #Tipe
    const tipeEl = await page.$('#Tipe')
    if (tipeEl) {
      const box = await tipeEl.boundingBox()
      if (box) {
        await page.screenshot({
          path: path.join(brainDir, 'pintu_ruangan_template_tipe.png'),
          clip: { x: 0, y: box.y, width: 1440, height: 950 }
        })
        console.log('Saved pintu_ruangan_template_tipe.png')
      }
    }

    // 5. Test Lightbox Modal
    const gambarTeknisBtn = await page.$('button[title="Lihat Gambar Teknis"]')
    if (gambarTeknisBtn) {
      await gambarTeknisBtn.click()
      await new Promise((r) => setTimeout(r, 600))
      await page.screenshot({
        path: path.join(brainDir, 'pintu_ruangan_template_modal.png')
      })
      console.log('Saved pintu_ruangan_template_modal.png')
      // Close modal
      const closeBtn = await page.$('button[aria-label="Tutup modal"]')
      if (closeBtn) await closeBtn.click()
      await new Promise((r) => setTimeout(r, 400))
    }

    // 6. Test Pintu Kamar Mandi
    console.log('Testing Pintu KM Desktop...')
    await page.goto('http://localhost:3000/produk-sub-page-dekoratif-pintu-km/', {
      waitUntil: 'networkidle0',
      timeout: 30000
    })

    await page.screenshot({
      path: path.join(brainDir, 'pintu_km_template_hero.png'),
      clip: { x: 0, y: 0, width: 1440, height: 1100 }
    })
    console.log('Saved pintu_km_template_hero.png')

    const kmSpecs = await page.$('#Spesifikasi')
    if (kmSpecs) {
      const box = await kmSpecs.boundingBox()
      if (box) {
        await page.screenshot({
          path: path.join(brainDir, 'pintu_km_template_specs.png'),
          clip: { x: 0, y: box.y - 50, width: 1440, height: 750 }
        })
        console.log('Saved pintu_km_template_specs.png')
      }
    }

    const kmTipe = await page.$('#Tipe')
    if (kmTipe) {
      const box = await kmTipe.boundingBox()
      if (box) {
        await page.screenshot({
          path: path.join(brainDir, 'pintu_km_template_tipe.png'),
          clip: { x: 0, y: box.y, width: 1440, height: 950 }
        })
        console.log('Saved pintu_km_template_tipe.png')
      }
    }

    // 7. Mobile View
    console.log('Testing Mobile View...')
    await page.setViewport({ width: 375, height: 812, isMobile: true })
    await page.goto('http://localhost:3000/detail-produk-dekoratif-pintu-ruangan/', {
      waitUntil: 'networkidle0',
      timeout: 30000
    })
    await page.screenshot({
      path: path.join(brainDir, 'pintu_ruangan_template_mobile.png'),
      clip: { x: 0, y: 0, width: 375, height: 1200 }
    })
    console.log('Saved pintu_ruangan_template_mobile.png')

    console.log('ALL TESTS COMPLETED SUCCESSFULLY!')
  } catch (err) {
    console.error('Error during verification:', err)
  } finally {
    await browser.close()
  }
}

run()

