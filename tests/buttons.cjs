const {chromium} = require('playwright-core')
const assert = require('node:assert/strict')
const {pathToFileURL} = require('node:url')

;(async () => {
  const browser = await chromium.launch({channel:'chrome', args:['--enable-gpu','--ignore-gpu-blocklist']})
  try {
    const page = await browser.newPage({viewport:{width:640,height:360}})
    await page.context().setOffline(true)
    await page.goto(pathToFileURL(__dirname+'/../Moonwake.html').href+'?capture')
    await page.click('#sound')
    await page.click('#start')
    const step = n => page.evaluate(n => {
      let s
      while (n--) s = tick(1/30)
      return s
    }, n)
    // A handoff between equivalent keys must keep steering until both are up.
    for (const [held, released] of [['ArrowRight', 'd'], ['w', 'ArrowUp']]) {
      await page.keyboard.down(held)
      await page.keyboard.down(released)
      await page.keyboard.up(released)
    }
    const flight = await step(18)
    await page.keyboard.up('ArrowRight')
    await page.keyboard.up('w')
    assert.ok(flight.lane > 4, 'right arrow still held: ' + flight.lane)
    assert.ok(flight.alt > 2, 'W still held: ' + flight.alt)
    await page.focus('#drop')
    await page.keyboard.press('Enter')
    await step(1)
    assert.equal(await page.textContent('#note'), 'Wait for gold')
    await page.keyboard.press('Tab')
    assert.equal(await page.evaluate(() => document.activeElement.id), 'sound')
    await page.keyboard.down('Shift')
    assert.equal(await page.evaluate(() => document.activeElement.id), 'sound')
    await page.keyboard.press('Tab')
    await page.keyboard.up('Shift')
    assert.equal(await page.evaluate(() => document.activeElement.id), 'drop')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Space')
    assert.match(await page.textContent('#sound'), /on/i)
    for (const pause of ['p', 'Escape']) {
      for (const resume of ['Enter', 'Space']) {
        await page.focus('#sound')
        await page.keyboard.press(pause)
        assert.equal((await step(1)).state, 'paused')
        assert.equal(await page.evaluate(() => document.activeElement.id), 'start')
        await page.keyboard.press(resume)
        assert.equal((await step(1)).state, 'run')
        assert.match(await page.textContent('#sound'), /on/i)
      }
    }
    for (const key of ['Space', 'Enter']) {
      await page.focus('#sound')
      await page.keyboard.press('Tab')
      assert.equal(await page.evaluate(() => document.activeElement.id), 'pause')
      assert.equal(await page.getByRole('button', {name:'Pause flight'}).count(), 1)
      await page.keyboard.press(key)
      assert.equal((await step(1)).state, 'paused')
      assert.equal(await page.evaluate(() => document.activeElement.id), 'start')
      await page.keyboard.press('Enter')
      assert.equal((await step(1)).state, 'run')
    }
    // A held Enter must not activate Resume when Pause moves focus there.
    await page.focus('#pause')
    await page.keyboard.down('Enter')
    assert.equal((await step(1)).state, 'paused')
    await page.keyboard.down('Enter')
    await page.keyboard.up('Enter')
    assert.equal((await step(1)).state, 'paused')
    assert.equal(await page.evaluate(() => document.activeElement.id), 'start')
    await page.keyboard.press('Enter')
    assert.equal((await step(1)).state, 'run')
    await page.locator('#undo').press('Enter')
    const rewind = await step(1)
    assert.ok(rewind.reverse > 0)
    assert.equal(rewind.charges, flight.charges - 1)
    // Ignore steering on the pause screen, including a key still held on resume.
    await step(65)
    await page.keyboard.press('p')
    await page.keyboard.down('s')
    await page.keyboard.press('p')
    const resumed = await step(24)
    await page.keyboard.up('s')
    assert.equal(resumed.state, 'run')
    assert.ok(Math.abs(resumed.alt) < .5, 'paused dive leaked into flight: ' + resumed.alt)
    console.log('Keyboard delivery, Tab order, sound, pause, resume and rewind passed')
  } finally {
    await browser.close()
  }
})()
