/** Local mock uploads live in IndexedDB, keeping large files out of localStorage. */
function openMedia(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('buhmol-media', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('files')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () =>
      reject(new Error('Browser storage is unavailable. Allow site storage and try again.'))
  })
}

export async function saveLocalMedia(key: string, file: Blob): Promise<void> {
  const db = await openMedia()
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('files', 'readwrite')
      tx.objectStore('files').put(file, key)
      tx.oncomplete = () => resolve()
      tx.onerror = () =>
        reject(new Error('Could not save the upload. Free some browser storage and try again.'))
      tx.onabort = () => reject(new Error('Upload storage was interrupted. Try again.'))
    })
  } finally {
    db.close()
  }
}

export async function readLocalMedia(key: string): Promise<Blob | null> {
  const db = await openMedia()
  try {
    return await new Promise<Blob | null>((resolve, reject) => {
      const request = db.transaction('files').objectStore('files').get(key)
      request.onsuccess = () => resolve(request.result instanceof Blob ? request.result : null)
      request.onerror = () =>
        reject(new Error('Could not read the saved artwork. Upload it again.'))
    })
  } finally {
    db.close()
  }
}

export const ALLOWED_MEDIA = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']

export async function inspectMedia(file: File) {
  if (!ALLOWED_MEDIA.includes(file.type))
    throw new Error('Choose a JPG, PNG, WebP, MP4 or WebM file.')
  if (!file.size || file.size > 50 * 1024 * 1024)
    throw new Error('Choose a non-empty file smaller than 50 MB.')
  const url = URL.createObjectURL(file)
  try {
    if (file.type.startsWith('image/')) {
      const image = new Image()
      image.src = url
      await image.decode().catch(() => {
        throw new Error('This image could not be opened. Choose another file.')
      })
      return { width: image.naturalWidth, height: image.naturalHeight, durationSeconds: 15 }
    }
    return await new Promise<{ width: number; height: number; durationSeconds: number }>(
      (resolve, reject) => {
        const video = document.createElement('video')
        const timer = setTimeout(
          () => done(new Error('Could not read this video. Choose another file.')),
          10_000,
        )
        const done = (error?: Error) => {
          clearTimeout(timer)
          video.removeAttribute('src')
          video.load()
          if (error) reject(error)
        }
        video.preload = 'metadata'
        video.onloadedmetadata = () => {
          const result = {
            width: video.videoWidth,
            height: video.videoHeight,
            durationSeconds: video.duration,
          }
          if (
            !Number.isFinite(result.durationSeconds) ||
            result.durationSeconds <= 0 ||
            result.durationSeconds > 15.1
          )
            return done(new Error('Videos must be 15 seconds or shorter.'))
          done()
          resolve(result)
        }
        video.onerror = () =>
          done(new Error('This video could not be opened. Choose another file.'))
        video.src = url
      },
    )
  } finally {
    URL.revokeObjectURL(url)
  }
}
