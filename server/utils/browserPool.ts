import puppeteer, { Browser, Page } from 'puppeteer'

class BrowserPool {
  private pool: Browser[] = []
  private readonly maxInstances = 3
  private readonly restartAfter = 50
  private usageCount = 0

  async acquireBrowser(): Promise<{ browser: Browser; page: Page }> {
    this.pool = this.pool.filter(async (browser) => browser.isConnected())

    if (this.pool.length === 0) {
      const browser = await this.createBrowser()
      this.pool.push(browser)
    }

    const browser = this.pool[0]
    const page = await browser.newPage()

    await page.setViewport({
      width: 1280,
      height: 800,
      deviceScaleFactor: 2,
    })

    this.usageCount++

    if (this.usageCount >= this.restartAfter) {
      this.scheduleRestart()
    }

    return { browser, page }
  }

  private createBrowser(): Promise<Browser> {
    return puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu',
      ],
    })
  }

  private async scheduleRestart() {
    const oldPool = this.pool
    this.pool = []
    this.usageCount = 0

    setTimeout(async () => {
      for (const browser of oldPool) {
        await browser.close().catch(() => {})
      }
    }, 5000)
  }

  async cleanup() {
    for (const browser of this.pool) {
      await browser.close().catch(() => {})
    }
    this.pool = []
  }
}

export const browserPool = new BrowserPool()
