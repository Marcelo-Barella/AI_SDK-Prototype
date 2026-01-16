import { browserPool } from './browserPool'
import { withTimeout } from './errorHandler'

export interface PreviewOptions {
  componentCode: string
  componentName?: string
  viewport?: {
    width: number
    height: number
    deviceScaleFactor: number
  }
  waitTime?: number
}

export interface PreviewResult {
  success: boolean
  screenshot?: string
  error?: string
  metadata?: {
    renderTime: number
    imageSize: number
    dimensions: {
      width: number
      height: number
    }
  }
}

export async function generatePreview(
  options: PreviewOptions
): Promise<PreviewResult> {
  const startTime = Date.now()
  let page: any = null

  try {
    const { browser, page: newPage } = await browserPool.acquireBrowser()
    page = newPage

    const html = createComponentHTML(
      options.componentCode,
      options.componentName || 'PreviewComponent'
    )

    await withTimeout(
      page.setContent(html, { waitUntil: 'networkidle2' }),
      10000,
      'Preview generation timed out'
    )

    await page.waitForTimeout(options.waitTime || 500)

    const screenshot = await page.screenshot({
      type: 'png',
      encoding: 'base64',
      fullPage: false,
    })

    const renderTime = Date.now() - startTime

    return {
      success: true,
      screenshot: `data:image/png;base64,${screenshot}`,
      metadata: {
        renderTime,
        imageSize: screenshot.length,
        dimensions: options.viewport || {
          width: 1280,
          height: 800,
        },
      },
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Preview generation failed',
    }
  } finally {
    if (page) {
      await page.close().catch(() => {})
    }
  }
}

function createComponentHTML(componentCode: string, componentName: string): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Component Preview</title>
  <script src="https://unpkg.com/vue@3/dist/vue.global.js"></script>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      padding: 20px;
      background: #f5f5f5;
    }
  </style>
</head>
<body>
  <div id="app"></div>
  <script type="module">
    const { createApp } = Vue;
    
    const component = {
      template: \`${extractTemplate(componentCode)}\`,
      setup() {
        ${extractScript(componentCode)}
      }
    };
    
    createApp(component).mount('#app');
  </script>
</body>
</html>
  `
}

function extractTemplate(code: string): string {
  const match = code.match(/<template>([\s\S]*?)<\/template>/)
  return match ? match[1].trim() : '<div>No template found</div>'
}

function extractScript(code: string): string {
  const match = code.match(/<script setup.*?>([\s\S]*?)<\/script>/)
  return match ? match[1].trim() : 'return {}'
}
