#!/usr/bin/env node

/**
 * Create Placeholder PWA Icons
 *
 * This creates simple placeholder PNG icons for development.
 * For production, generate proper icons using:
 * - https://realfavicongenerator.net/
 * - https://www.pwabuilder.com/imageGenerator
 */

const fs = require('fs')
const path = require('path')

const iconSizes = [72, 96, 128, 144, 152, 192, 384, 512]

// Simple 1x1 blue pixel PNG (base64)
// This is a valid PNG file that browsers can scale
const bluePNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M/wHwAEBgIApD5fRAAAAABJRU5ErkJggg=='

// Better placeholder - 512x512 blue square with white icon
const placeholder512 = `
<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
  <rect width="512" height="512" fill="#3B82F6"/>
  <g transform="translate(128, 128)">
    <rect x="96" y="0" width="64" height="32" rx="6" fill="white" opacity="0.9"/>
    <rect x="32" y="32" width="192" height="48" rx="10" fill="white"/>
    <rect x="0" y="80" width="256" height="176" rx="12" fill="white"/>
  </g>
</svg>
`.trim()

const iconsDir = path.join(__dirname, '../public/icons')

// Ensure icons directory exists
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true })
}

// Create SVG placeholder for each size
iconSizes.forEach(size => {
  const svgContent = `
<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${size}" height="${size}" fill="#3B82F6"/>
  <g transform="translate(${size * 0.25}, ${size * 0.25})">
    <rect x="${size * 0.1875}" y="0" width="${size * 0.125}" height="${size * 0.0625}" rx="${size * 0.0117}" fill="white" opacity="0.9"/>
    <rect x="${size * 0.0625}" y="${size * 0.0625}" width="${size * 0.375}" height="${size * 0.09375}" rx="${size * 0.0195}" fill="white"/>
    <rect x="0" y="${size * 0.15625}" width="${size * 0.5}" height="${size * 0.34375}" rx="${size * 0.0234}" fill="white"/>
  </g>
  <text x="${size / 2}" y="${size - 20}" font-family="Arial" font-size="${size * 0.08}" fill="white" text-anchor="middle" opacity="0.5">${size}px</text>
</svg>
  `.trim()

  const fileName = `icon-${size}x${size}.svg`
  const filePath = path.join(iconsDir, fileName)

  fs.writeFileSync(filePath, svgContent)
  console.log(`✅ Created ${fileName}`)
})

// Create apple-touch-icon
const appleTouchIcon = placeholder512
fs.writeFileSync(path.join(iconsDir, 'apple-touch-icon.svg'), appleTouchIcon)
console.log('✅ Created apple-touch-icon.svg')

// Create favicon
const favicon = `
<svg width="32" height="32" xmlns="http://www.w3.org/2000/svg">
  <rect width="32" height="32" fill="#3B82F6"/>
  <rect x="8" y="8" width="16" height="16" rx="2" fill="white"/>
</svg>
`.trim()

fs.writeFileSync(path.join(__dirname, '../public/favicon.svg'), favicon)
console.log('✅ Created favicon.svg')

console.log('\n📱 Placeholder icons created successfully!')
console.log(
  '⚠️  These are SVG placeholders for development. For production, generate PNG icons using:'
)
console.log('   https://realfavicongenerator.net/')
