import { encodeRef } from './storage.js?v=2'
import { traitsKO } from './chart.js'

export function shareLink(result) {
  const url = new URL(location.href)
  url.hash = 'ref=' + encodeRef(result)
  url.search = ''
  return url.href
}

async function loadImage(path) {
  const image = new Image()
  image.src = path
  await image.decode()
  return image
}

// Draw only the current person's profile, including when viewing an overlay.
export async function makeCard(result, title) {
  const [friends, mark] = await Promise.all([
    loadImage('./assets/friends.svg'),
    loadImage('./assets/mark.svg'),
    document.fonts.load('850 56px Suit'),
    document.fonts.load('850 136px Outfit'),
  ])
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1920
  const ctx = canvas.getContext('2d')
  const ink = '#1b1a1e',
    paper = '#fffdf7',
    purple = '#6946e9'
  function box(x, y, w, h, radius, color, border = false) {
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, radius)
    ctx.fillStyle = color
    ctx.fill()
    if (border) {
      ctx.strokeStyle = ink
      ctx.lineWidth = 4
      ctx.stroke()
    }
  }
  function text(value, x, y, size, align = 'center', color = ink, font = 'Suit') {
    ctx.font = `850 ${size}px ${font},sans-serif`
    ctx.textAlign = align
    ctx.fillStyle = color
    ctx.fillText(value, x, y)
  }
  box(0, 0, 1080, 1920, 0, '#eae4ff')
  box(64, 100, 974, 1754, 68, ink)
  box(51, 85, 974, 1754, 68, paper, true)
  ctx.drawImage(mark, 310, 175, 68, 68)
  text('K-Personality', 401, 225, 47, 'left', ink, 'Outfit')
  ctx.drawImage(friends, 140, 292, 800, 640)
  text(result.type, 540, 1090, 151, 'center', purple, 'Outfit')
  text(title, 540, 1184, title.length > 22 ? 46 : 62)
  box(134, 1268, 812, 2, 1, '#ddd8d2')
  const palette = ['#ac98ff', '#75dab9', '#ffce50', '#ffa28f', '#8bc4ff']
  result.big.forEach((v, i) => {
    const y = 1364 + i * 82
    text(traitsKO[i], 140, y, 29, 'left')
    box(480, y - 30, 330, 32, 16, '#ece9e4')
    if (v) box(480, y - 30, 3.3 * v, 32, 16, palette[i])
    text(v, 915, y, 39, 'right', ink, 'Outfit')
  })
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Failed to convert to PNG'))), 'image/png')
  })
}
