import { api } from "../api/auth.api"

export type UploadVideoResponse = {
  success: boolean
  status: string
  message: string
  data: {
    file_id: number
    filename: string
    size: number
    storage: string
    file_type: string
    volume: string
  }
}

export type GetVideoUrlResponse = {
  success: boolean
  status: string
  message: string
  data: {
    file_id: number
    video_url: string
    title: string
    description: string
    file_type: string
    volume: string
    storage: string
    webinar_id: number
    chapter_id: number
    created_at: number
    status: string
  }
}

export async function uploadVideo(
  file: File,
  courseId: number,
  title: string,
  onUploadProgress?: (progressEvent: any) => void
): Promise<UploadVideoResponse> {
  const formData = new FormData()
  formData.append("file", file)
  formData.append("title", title)
  formData.append("webinar_id", String(courseId))

  const res = await api.post("/instructor/upload/video", formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    },
    onUploadProgress
  })
  return res.data
}

export async function getVideoUrl(fileId: number): Promise<GetVideoUrlResponse> {
  const res = await api.get(`/instructor/upload/video/${fileId}`)
  return res.data
}
