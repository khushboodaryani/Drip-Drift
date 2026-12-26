import { readFile, writeFile } from 'node:fs/promises'

const source = process.argv[2]
if (!source) throw new Error('Usage: node scripts/prepare-car.mjs /path/to/CarConcept.glb')
const file = await readFile(source)
if (file.readUInt32LE(0) !== 0x46546c67 || file.readUInt32LE(8) !== file.length) throw new Error('Incomplete GLB')
const jsonLength = file.readUInt32LE(12)
const document = JSON.parse(file.subarray(20, 20 + jsonLength).toString())
const binary = file.subarray(28 + jsonLength)
const brandedImages = new Set([3, 11, 12].map(index => document.textures[index].source))
const blank = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aF1sAAAAASUVORK5CYII=', 'base64')
const replacements = new Map([...brandedImages].map(index => [document.images[index].bufferView, blank]))
for (const node of document.nodes) {
  if (/emblem|license/i.test(node.name || '')) delete node.mesh
}
for (const material of document.materials) {
  if (material.emissiveTexture?.index === 3) {
    delete material.emissiveTexture
    delete material.emissiveFactor
  }
  if (material.name === 'License' || material.name === 'Tireside') {
    delete material.pbrMetallicRoughness.baseColorTexture
    delete material.normalTexture
    material.pbrMetallicRoughness.baseColorFactor = [0.012, 0.012, 0.016, 1]
    material.pbrMetallicRoughness.roughnessFactor = 0.65
  }
}
const chunks = []
let offset = 0
for (const [index, view] of document.bufferViews.entries()) {
  const bytes = replacements.get(index) || binary.subarray(view.byteOffset || 0, (view.byteOffset || 0) + view.byteLength)
  const padded = Buffer.alloc(Math.ceil(bytes.length / 4) * 4)
  bytes.copy(padded)
  view.byteOffset = offset
  view.byteLength = bytes.length
  chunks.push(padded)
  offset += padded.length
}
document.buffers[0].byteLength = offset
document.asset.extras = { modifications: 'Removed trademarked emblems, plate and tire-sidewall branding. Original model and texture attribution retained.' }
const serialized = Buffer.from(JSON.stringify(document))
const json = Buffer.alloc(Math.ceil(serialized.length / 4) * 4, 0x20)
serialized.copy(json)
const header = Buffer.alloc(20)
header.writeUInt32LE(0x46546c67, 0)
header.writeUInt32LE(2, 4)
header.writeUInt32LE(28 + json.length + offset, 8)
header.writeUInt32LE(json.length, 12)
header.writeUInt32LE(0x4e4f534a, 16)
const binaryHeader = Buffer.alloc(8)
binaryHeader.writeUInt32LE(offset, 0)
binaryHeader.writeUInt32LE(0x004e4942, 4)
await writeFile('src/renderer/public/assets/concept-car.glb', Buffer.concat([header, json, binaryHeader, ...chunks]))
console.log(`Prepared unbranded concept car: ${offset} binary bytes`)
