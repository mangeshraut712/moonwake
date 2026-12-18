const {chromium} = require('playwright-core')
const assert = require('node:assert/strict')
const {pathToFileURL} = require('node:url')

;(async () => {
  const browser = await chromium.launch({channel:'chrome', args:['--enable-gpu','--ignore-gpu-blocklist']})
  try {
    for (const deliver of [false, true]) {
      const page = await browser.newPage({viewport:{width:1280,height:720}})
      await page.context().setOffline(true)
      await page.goto(pathToFileURL(__dirname+'/../Moonwake.html')+'?capture')
      await page.click('#sound')
      await page.click('#start')
      const step = n => page.evaluate(n => {
        let s
        while(n--) s = tick(1/30)
        return s
      }, n)
      await step(3)
      await page.keyboard.down('ArrowLeft')
      await step(16)
      await page.keyboard.up('ArrowLeft')
      await step(56)
      await page.keyboard.press('Space')
      assert.equal(await page.innerText('#note'), 'Wait for gold')
      await step(10)
      assert.match(await page.innerText('#drop'), /deliver now/i)
      assert.doesNotMatch(await page.innerText('#note'), /wait for gold/i)
      assert.match(await page.innerText('#aim'), /deliver/i)
      await step(30)
      assert.match(await page.innerText('#aim'), /perfect/i)
      if (deliver) await page.keyboard.press('Space')
      await step(30)
      // The next hoop must not hide a still-eligible chimney.
      if (!deliver) {
        assert.ok(await page.isVisible('#aim'))
        assert.match(await page.innerText('#cue'), /deliver/i)
      }
      const s = await step(20)
      assert.deepEqual([s.hits,s.points,s.restored], deliver ? [1,150,1] : [0,0,0])
      console.log('First street',s.hits,s.points,s.restored)
      await page.close()
    }
  } finally { await browser.close() }
})()
