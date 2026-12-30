import { NextResponse } from "next/server"
import { put } from "@vercel/blob"
import { isAdminAuthenticated } from "@/lib/admin-auth"

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024 // 10MB per image

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json(
      {
        success: false,
        code: "BLOB_NOT_CONFIGURED",
        error:
          "BLOB_READ_WRITE_TOKEN is not configured. Add a Vercel Blob store to your project or set BLOB_READ_WRITE_TOKEN in your environment variables.",
      },
      { status: 503 }
    )
  }

  try {
    const formData = await request.formData()
    const file = formData.get("file")
    const folderRaw = formData.get("folder")
    const folder =
      typeof folderRaw === "string" && /^[a-z0-9/_-]+$/i.test(folderRaw)
        ? folderRaw.replace(/^\/+|\/+$/g, "")
        : "projects"

    if (!(file instanceof File)) {
      return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 })
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { success: false, error: "Only image files (JPG, PNG, WebP, SVG) are allowed" },
        { status: 400 }
      )
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, error: "Image exceeds 10MB size limit" },
        { status: 400 }
      )
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-")
    const pathname = `${folder}/${Date.now()}-${safeName}`

    const blob = await put(pathname, file, {
      access: "public",
      addRandomSuffix: true,
    })

    return NextResponse.json({
      success: true,
      url: blob.url,
      pathname: blob.pathname,
    })
  } catch (error) {
    console.error("Failed to upload file to Vercel Blob:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to upload to Vercel Blob",
      },
      { status: 500 }
    )
  }
}
