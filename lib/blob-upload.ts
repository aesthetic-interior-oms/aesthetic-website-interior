/**
 * Uploads an image file to Vercel Blob via `/api/upload` and returns the public CDN URL.
 */
export async function uploadImageToBlob(file: File, folder: string): Promise<string> {
  const formData = new FormData()
  formData.append("file", file)
  formData.append("folder", folder)

  const res = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  })

  const json = await res.json().catch(() => null)
  if (!res.ok || !json?.success || !json?.url) {
    throw new Error(json?.error || "Failed to upload image to Vercel Blob")
  }

  return json.url as string
}
