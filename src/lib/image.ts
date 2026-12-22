/** Réduit une image choisie (≤ 5 Mo) en carré 256×256 JPEG : léger à stocker et à envoyer. Renvoie une data-URL. */
export async function imageToAvatar(file: File, size = 256): Promise<string> {
  if (!/^image\/(png|jpe?g|webp|gif)$/.test(file.type)) throw new Error('Format non pris en charge : utilise une image PNG, JPEG, WebP ou GIF.')
  if (file.size > 5 * 1024 * 1024) throw new Error('Image trop lourde (5 Mo maximum).')
  const bmp = await createImageBitmap(file).catch(() => { throw new Error('Impossible de lire cette image.') })
  const side = Math.min(bmp.width, bmp.height)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, size, size)
  bmp.close?.()
  for (const q of [0.88, 0.75, 0.6]) {
    const url = canvas.toDataURL('image/jpeg', q)
    if (url.length <= 300_000) return url
  }
  throw new Error('Image trop complexe, essaie-en une autre.')
}
