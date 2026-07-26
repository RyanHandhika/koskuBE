import dotenv from 'dotenv'
dotenv.config()
import supabase from '../src/lib/supabase.js'

const BUCKET_NAME = 'bukti-bayar'

async function createBucket() {
  const { data: buckets } = await supabase.storage.listBuckets()
  const exists = buckets?.find((b) => b.name === BUCKET_NAME)

  if (exists) {
    console.log(`Bucket "${BUCKET_NAME}" sudah ada`)
    return
  }

  const { error } = await supabase.storage.createBucket(BUCKET_NAME, {
    public: true,
    fileSizeLimit: 2 * 1024 * 1024,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp']
  })

  if (error) {
    console.error('Gagal membuat bucket:', error.message)
  } else {
    console.log(`Bucket "${BUCKET_NAME}" berhasil dibuat`)
  }
}

createBucket()
