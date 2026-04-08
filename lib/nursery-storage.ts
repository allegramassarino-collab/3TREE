import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export async function uploadImage(buffer: Buffer, folder: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: `3tree/${folder}`, resource_type: 'image', quality: 'auto', fetch_format: 'auto' },
      (err, result) => {
        if (err || !result) reject(err ?? new Error('Upload fallito'))
        else resolve(result.secure_url)
      }
    )
    stream.end(buffer)
  })
}

export async function deleteImage(url: string): Promise<void> {
  try {
    const parts = url.split('/')
    const file = parts[parts.length - 1].split('.')[0]
    const folder = parts[parts.length - 2]
    await cloudinary.uploader.destroy(`3tree/${folder}/${file}`)
  } catch { /* ignora errori delete */ }
}
