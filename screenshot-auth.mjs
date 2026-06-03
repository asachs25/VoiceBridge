import { chromium } from 'playwright'

const browser = await chromium.launch()
const page = await browser.newPage()
await page.setViewportSize({ width: 1280, height: 800 })

// Log in
await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle' })
await page.fill('input[type="email"]', 'demo@voicebridge.test')
await page.fill('input[type="password"]', 'Demo1234!')
await page.click('button[type="submit"]')
await page.waitForURL('**/', { timeout: 10000 })
await page.waitForTimeout(1500)
await page.screenshot({ path: '/tmp/ui-dashboard.png', fullPage: true })
console.log('✓ dashboard')

await page.goto('http://localhost:3000/appointments', { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
await page.screenshot({ path: '/tmp/ui-appointments.png', fullPage: true })
console.log('✓ appointments')

await page.goto('http://localhost:3000/messages', { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
await page.screenshot({ path: '/tmp/ui-messages.png', fullPage: true })
console.log('✓ messages')

await page.goto('http://localhost:3000/contacts', { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
await page.screenshot({ path: '/tmp/ui-contacts.png', fullPage: true })
console.log('✓ contacts')

await page.goto('http://localhost:3000/settings', { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
await page.screenshot({ path: '/tmp/ui-settings.png', fullPage: true })
console.log('✓ settings')

await page.goto('http://localhost:3000/settings/billing', { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
await page.screenshot({ path: '/tmp/ui-billing.png', fullPage: true })
console.log('✓ billing')

await browser.close()
