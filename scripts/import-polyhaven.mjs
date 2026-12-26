import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { createHash } from 'node:crypto'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const root = 'src/renderer/public/assets'
const execute = promisify(execFile)
async function request(url) {
  if (!/^https:\/\/(api\.polyhaven\.com|dl\.polyhaven\.org)\//.test(url)) throw new Error('Unexpected asset host')
  const { stdout } = await execute('curl', ['--fail', '--location', '--max-time', '240', '--silent', '--show-error', url], { encoding: 'buffer', maxBuffer: 64 * 1024 * 1024 })
  return stdout
}
async function json(url) {
  return JSON.parse((await request(url)).toString())
}
async function download(asset, destination) {
  const existing = await readFile(destination).catch(() => null)
  if (existing && createHash('md5').update(existing).digest('hex') === asset.md5) return
  const bytes = await request(asset.url)
  if (bytes.length !== asset.size || createHash('md5').update(bytes).digest('hex') !== asset.md5) throw new Error(`Asset verification failed: ${destination}`)
  await mkdir(dirname(destination), { recursive: true })
  await writeFile(destination, bytes)
}
for (const name of process.argv.slice(2)) {
  const metadata = await json(`https://api.polyhaven.com/files/${name}`)
  if (['asphalt_02', 'marble_01'].includes(name)) {
    for (const [channel, filename] of [['Diffuse', 'color'], ['nor_gl', 'normal'], ['Rough', 'roughness']]) {
      await download(metadata[channel]['1k'].jpg, join(root, `${name}-${filename}.jpg`))
    }
  } else {
    const model = metadata.gltf['1k'].gltf
    await download(model, join(root, name, 'model.gltf'))
    const dependencies = Object.entries(model.include)
    for (let offset = 0; offset < dependencies.length; offset += 3) {
      await Promise.all(dependencies.slice(offset, offset + 3).map(([path, asset]) => download(asset, join(root, name, path))))
    }
  }
  await writeFile(join(root, `${name}.source.json`), JSON.stringify({ source: `https://polyhaven.com/a/${name}`, license: 'CC0-1.0', files: metadata.gltf?.['1k'] }, null, 2))
  console.log(`Verified ${name}`)
}
