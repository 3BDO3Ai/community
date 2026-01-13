import { api } from "../api/auth.api"

function extractSingleUrl(resData: any): string {
  return (
    resData?.data?.url ||
    (typeof resData?.data === "string" ? resData.data : "") ||
    ""
  )
}

function extractUrls(resData: any): string[] {
  const files = resData?.data?.files
  if (Array.isArray(files)) {
    return files.map((f) => f?.url).filter(Boolean)
  }
  return []
}

export async function uploadImage(file: File, folder = "slides") {
  const form = new FormData()
  form.append("file", file, file.name)
  form.append("folder", folder)

  const res = await api.post("/instructor/upload/image", form)
  const url = extractSingleUrl(res.data)
  if (!url) throw new Error("Upload image: could not extract url from response")
  return url
}

export async function uploadImages(files: File[], folder = "slides") {
  const form = new FormData()
  files.forEach((f) => form.append("files[]", f, f.name))
  form.append("folder", folder)

  const res = await api.post("/instructor/upload/images", form)

  const urls = extractUrls(res.data)
  if (!urls.length) throw new Error("Upload images: could not extract urls")

  return urls
}
