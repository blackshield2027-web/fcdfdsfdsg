'use client'

import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Upload, X, Video, Image } from 'lucide-react'

interface VideoUploadProps {
  onUploadComplete: (videoUrl: string, thumbnailUrl: string) => void
  onError: (error: string) => void
  existingVideoUrl?: string
  existingThumbnailUrl?: string
}

export default function VideoUpload({
  onUploadComplete,
  onError,
  existingVideoUrl,
  existingThumbnailUrl,
}: VideoUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [videoPreview, setVideoPreview] = useState<string | null>(existingVideoUrl || null)
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(existingThumbnailUrl || null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadError, setUploadError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const supabase = createClient()

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('video/')) {
      onError('الرجاء اختيار ملف فيديو')
      return
    }

    // Check file size (max 500MB)
    if (file.size > 500 * 1024 * 1024) {
      onError('حجم الملف كبير جداً. الحد الأقصى 500 ميجابايت')
      return
    }

    setSelectedFile(file)
    const previewUrl = URL.createObjectURL(file)
    setVideoPreview(previewUrl)
    setThumbnailPreview(null)
  }

  const generateThumbnail = (videoFile: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video')
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')

      if (!ctx) {
        reject(new Error('لا يمكن إنشاء canvas'))
        return
      }

      const videoUrl = URL.createObjectURL(videoFile)
      video.preload = 'metadata'
      video.muted = true
      video.playsInline = true
      video.src = videoUrl

      const cleanup = () => {
        URL.revokeObjectURL(videoUrl)
        video.remove()
        canvas.remove()
      }

      video.onloadedmetadata = () => {
        try {
          // Set canvas size (max 1280px width for performance)
          const maxWidth = 1280
          const aspectRatio = video.videoHeight / video.videoWidth
          canvas.width = Math.min(video.videoWidth, maxWidth)
          canvas.height = canvas.width * aspectRatio

          // Seek to 10% of video duration or 1 second, whichever is smaller
          const seekTime = Math.min(video.duration * 0.1, 1)
          video.currentTime = seekTime
        } catch (error) {
          cleanup()
          reject(new Error('خطأ في تحميل بيانات الفيديو'))
        }
      }

      video.onseeked = () => {
        try {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
          canvas.toBlob(
            (blob) => {
              if (blob) {
                const thumbnailUrl = URL.createObjectURL(blob)
                cleanup()
                resolve(thumbnailUrl)
              } else {
                cleanup()
                reject(new Error('فشل في إنشاء الصورة المصغرة'))
              }
            },
            'image/jpeg',
            0.85
          )
        } catch (error) {
          cleanup()
          reject(new Error('خطأ في رسم الصورة المصغرة'))
        }
      }

      video.onerror = (e) => {
        cleanup()
        reject(new Error('خطأ في تحميل الفيديو'))
      }

      // Timeout after 10 seconds
      setTimeout(() => {
        if (video.readyState < 2) {
          cleanup()
          reject(new Error('انتهت مهلة تحميل الفيديو'))
        }
      }, 10000)
    })
  }

  const uploadFile = async (file: File, bucket: string, path: string): Promise<string> => {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false,
      })

    if (error) throw error

    const {
      data: { publicUrl },
    } = supabase.storage.from(bucket).getPublicUrl(data.path)

    return publicUrl
  }

  const handleUpload = async () => {
    if (!selectedFile) {
      onError('الرجاء اختيار ملف فيديو')
      return
    }

    setUploading(true)
    setUploadProgress(0)
    setUploadError('')

    try {
      // Generate unique file names
      const timestamp = Date.now()
      const sanitizedFileName = selectedFile.name.replace(/[^a-zA-Z0-9.-]/g, '_')
      const videoFileName = `video_${timestamp}_${sanitizedFileName}`
      const thumbnailFileName = `thumb_${timestamp}.jpg`

      // Generate thumbnail
      setUploadProgress(10)
      const thumbnailBlobUrl = await generateThumbnail(selectedFile)

      // Convert blob URL to File
      setUploadProgress(20)
      const thumbnailResponse = await fetch(thumbnailBlobUrl)
      if (!thumbnailResponse.ok) {
        throw new Error('فشل في تحميل الصورة المصغرة')
      }
      const thumbnailBlob = await thumbnailResponse.blob()
      const thumbnailFile = new File([thumbnailBlob], thumbnailFileName, {
        type: 'image/jpeg',
      })

      // Upload video
      setUploadProgress(30)
      const videoUrl = await uploadFile(selectedFile, 'videos', videoFileName)
      setUploadProgress(70)

      // Upload thumbnail
      setUploadProgress(80)
      const thumbnailUrl = await uploadFile(thumbnailFile, 'thumbnails', thumbnailFileName)

      setUploadProgress(100)
      setThumbnailPreview(thumbnailUrl)
      onUploadComplete(videoUrl, thumbnailUrl)

      // Cleanup
      URL.revokeObjectURL(thumbnailBlobUrl)
      if (videoPreview && videoPreview.startsWith('blob:')) {
        URL.revokeObjectURL(videoPreview)
      }
    } catch (error: any) {
      console.error('Upload error:', error)
      const errorMessage = error.message || 'حدث خطأ أثناء رفع الملف'
      onError(errorMessage)
      setUploadError(errorMessage)
      setUploadProgress(0)
    } finally {
      setUploading(false)
      // Keep progress at 100 if successful
      if (uploadProgress < 100) {
        setUploadProgress(0)
      }
    }
  }

  const handleRemove = () => {
    setSelectedFile(null)
    setVideoPreview(null)
    setThumbnailPreview(null)
    setUploadError('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-text-secondary mb-2">
          رفع الفيديو *
        </label>
        {!videoPreview ? (
          <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-gold-soft transition-all duration-300 bg-primary/50">
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              onChange={handleFileSelect}
              className="hidden"
              id="video-upload"
            />
            <label
              htmlFor="video-upload"
              className="cursor-pointer flex flex-col items-center gap-4"
            >
              <div className="w-16 h-16 bg-secondary border border-gold-soft rounded-full flex items-center justify-center gold-glow hover:gold-glow-strong transition-all">
                <Upload className="w-8 h-8 text-gold-primary" />
              </div>
              <div>
                <p className="text-primary font-semibold mb-1">
                  اضغط لاختيار ملف فيديو
                </p>
                <p className="text-text-secondary text-sm">
                  MP4, MOV, AVI أو أي صيغة فيديو أخرى
                </p>
                <p className="text-text-secondary/70 text-xs mt-2">
                  الحد الأقصى: 500 ميجابايت
                </p>
              </div>
            </label>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative bg-secondary rounded-lg overflow-hidden border border-border">
              <video
                ref={videoRef}
                src={videoPreview}
                controls
                className="w-full max-h-64"
              />
              {selectedFile && (
                <button
                  onClick={handleRemove}
                  className="absolute top-2 left-2 p-2 bg-secondary border border-border hover:border-red-500 text-primary rounded-full transition-all hover:shadow-lg hover:shadow-red-500/20"
                  type="button"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {thumbnailPreview && (
              <div className="relative">
                <p className="text-sm text-text-secondary mb-2 flex items-center gap-2">
                  <span className="text-gold-primary">✨</span>
                  <span>الصورة المصغرة التلقائية:</span>
                </p>
                <div className="relative w-32 h-20 bg-secondary border border-gold-soft rounded-lg overflow-hidden gold-glow">
                  <img
                    src={thumbnailPreview}
                    alt="Thumbnail"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}

            {uploadError && (
              <div className="bg-error/10 border border-error text-error px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                <span>⚠</span>
                <span>{uploadError}</span>
              </div>
            )}

            {selectedFile && !uploading && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleUpload}
                  className="flex-1 px-4 py-2.5 gold-gradient text-primary font-semibold rounded-lg transition-all duration-300 flex items-center justify-center gap-2 gold-glow hover:gold-glow-strong hover:scale-105"
                >
                  <Upload className="w-4 h-4" />
                  رفع الفيديو
                </button>
                <button
                  type="button"
                  onClick={handleRemove}
                  className="px-4 py-2.5 bg-secondary border border-border hover:border-text-secondary text-primary rounded-lg transition-all duration-300"
                >
                  إلغاء
                </button>
              </div>
            )}

            {uploading && (
              <div className="space-y-2">
                <div className="w-full bg-secondary rounded-full h-2.5 border border-border overflow-hidden">
                  <div
                    className="gold-gradient h-full rounded-full transition-all duration-300 gold-glow"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <p className="text-sm text-text-secondary text-center flex items-center justify-center gap-2">
                  <span className="inline-block animate-spin">⏳</span>
                  <span>جاري الرفع... {uploadProgress}%</span>
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

