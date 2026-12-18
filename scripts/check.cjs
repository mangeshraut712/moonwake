const fs = require('node:fs')
const build = fs.readFileSync('Moonwake.html')
for (const path of ['index.html', 'hearth/index.html', 'the-last-christmas/index.html']) {
  if (process.argv.includes('--sync')) fs.writeFileSync(path, build)
  if (!fs.readFileSync(path).equals(build)) throw Error(path + ' differs from the build. Run npm run sync.')
}
fs.mkdirSync('preview', { recursive: true })
console.log('All three Pages routes match the standalone build.')
