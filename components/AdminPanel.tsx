'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Plus, Trash2, Edit, LogOut, Video, Play } from 'lucide-react'
import Link from 'next/link'
import VideoUpload from './VideoUpload'

interface Video {
  id: string
  title: string
  description: string | null
  video_url: string
  thumbnail_url: string | null
  created_at: string
}

export default function AdminPanel() {
  const [videos, setVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingVideo, setEditingVideo] = useState<Video | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    video_url: '',
    thumbnail_url: '',
  })
  const [uploadError, setUploadError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    loadVideos()
  }, [])

  const loadVideos = async () => {
    const { data, error } = await supabase
      .from('videos')
      .select('*')
      .order('created_at', { ascending: false })

    if (data) {
      setVideos(data)
    }
    setLoading(false)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const handleVideoUpload = (videoUrl: string, thumbnailUrl: string) => {
    setFormData({
      ...formData,
      video_url: videoUrl,
      thumbnail_url: thumbnailUrl,
    })
    setUploadError('')
  }

  const handleUploadError = (error: string) => {
    setUploadError(error)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.video_url) {
      setUploadError('الرجاء رفع ملف فيديو')
      return
    }

    setLoading(true)
    setUploadError('')

    if (editingVideo) {
      const { error } = await supabase
        .from('videos')
        .update(formData)
        .eq('id', editingVideo.id)

      if (error) {
        setUploadError('حدث خطأ أثناء التحديث: ' + error.message)
      } else {
        setShowModal(false)
        setEditingVideo(null)
        setFormData({ title: '', description: '', video_url: '', thumbnail_url: '' })
        loadVideos()
      }
    } else {
      const { error } = await supabase.from('videos').insert([formData])

      if (error) {
        setUploadError('حدث خطأ أثناء الإضافة: ' + error.message)
      } else {
        setShowModal(false)
        setFormData({ title: '', description: '', video_url: '', thumbnail_url: '' })
        loadVideos()
      }
    }
    setLoading(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا الفيديو؟')) return

    const { error } = await supabase.from('videos').delete().eq('id', id)

    if (error) {
      alert('حدث خطأ أثناء الحذف: ' + error.message)
    } else {
      loadVideos()
    }
  }

  const handleEdit = (video: Video) => {
    setEditingVideo(video)
    setFormData({
      title: video.title,
      description: video.description || '',
      video_url: video.video_url,
      thumbnail_url: video.thumbnail_url || '',
    })
    setUploadError('')
    setShowModal(true)
  }

  const openAddModal = () => {
    setEditingVideo(null)
    setFormData({ title: '', description: '', video_url: '', thumbnail_url: '' })
    setUploadError('')
    setShowModal(true)
  }

  return (
    <div className="min-h-screen bg-primary">
      {/* Premium Header */}
      <header className="sticky top-0 z-50 bg-secondary/95 backdrop-blur-xl border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/" className="text-2xl font-bold text-primary flex items-center gap-2 group">
                <span className="text-gold-primary">🎬</span>
                <span className="group-hover:text-gold-primary transition-colors">منصة الفيديو</span>
              </Link>
              <div className="w-px h-6 bg-border" />
              <span className="text-text-secondary font-semibold">لوحة الإدارة</span>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="px-4 py-2 bg-secondary border border-border hover:border-gold-soft text-primary rounded-lg transition-all duration-300 hover:gold-glow"
              >
                عرض الموقع
              </Link>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-secondary border border-border hover:border-red-500 text-primary rounded-lg transition-all duration-300 flex items-center gap-2 hover:shadow-lg hover:shadow-red-500/20"
              >
                <LogOut className="w-4 h-4" />
                تسجيل الخروج
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Header Section with Gold Accent */}
        <div className="flex items-center justify-between mb-8 pb-6 border-b border-border">
          <div className="flex items-center gap-4">
            <div className="w-1 h-12 bg-gradient-to-b from-gold-primary to-gold-soft rounded-full" />
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-primary mb-2">
                إدارة الفيديوهات
              </h1>
              <div className="h-0.5 w-32 bg-gradient-to-r from-gold-primary to-transparent" />
            </div>
          </div>
          <button
            onClick={openAddModal}
            className="px-6 py-3 gold-gradient text-primary font-semibold rounded-lg transition-all duration-300 flex items-center gap-2 gold-glow hover:gold-glow-strong hover:scale-105"
          >
            <Plus className="w-5 h-5" />
            إضافة فيديو جديد
          </button>
        </div>

        {loading && videos.length === 0 ? (
          <div className="text-center py-16">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gold-primary border-t-transparent mb-4" />
            <p className="text-text-secondary text-xl">جاري التحميل...</p>
          </div>
        ) : videos.length === 0 ? (
          <div className="text-center py-16 bg-secondary rounded-xl border border-border">
            <div className="inline-block p-4 bg-secondary rounded-full border border-gold-soft mb-4">
              <Video className="w-12 h-12 text-gold-primary" />
            </div>
            <p className="text-text-secondary text-xl mb-6">لا توجد فيديوهات</p>
            <button
              onClick={openAddModal}
              className="px-6 py-3 gold-gradient text-primary font-semibold rounded-lg transition-all duration-300 gold-glow hover:gold-glow-strong hover:scale-105"
            >
              إضافة أول فيديو
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((video) => (
              <div
                key={video.id}
                className="bg-secondary rounded-xl overflow-hidden border border-border hover:border-gold-soft transition-all duration-300 hover:gold-glow group"
              >
                <div className="relative aspect-video bg-secondary overflow-hidden">
                  {video.thumbnail_url ? (
                    <>
                      <img
                        src={video.thumbnail_url}
                        alt={video.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-secondary to-border">
                      <Video className="w-16 h-16 text-text-secondary" />
                    </div>
                  )}
                  <div className="absolute top-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-10 h-10 bg-gold-primary rounded-full flex items-center justify-center gold-glow">
                      <Play className="w-5 h-5 text-primary ml-0.5" fill="currentColor" />
                    </div>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="text-primary font-semibold text-lg mb-2 line-clamp-2 group-hover:text-gold-primary transition-colors">
                    {video.title}
                  </h3>
                  {video.description && (
                    <p className="text-text-secondary text-sm mb-4 line-clamp-2">
                      {video.description}
                    </p>
                  )}
                  <div className="flex gap-2 pt-2 border-t border-border">
                    <button
                      onClick={() => handleEdit(video)}
                      className="flex-1 px-4 py-2.5 bg-secondary border border-gold-soft hover:gold-gradient text-primary font-medium rounded-lg transition-all duration-300 flex items-center justify-center gap-2 hover:gold-glow"
                    >
                      <Edit className="w-4 h-4" />
                      تعديل
                    </button>
                    <button
                      onClick={() => handleDelete(video.id)}
                      className="px-4 py-2.5 bg-secondary border border-border hover:border-red-500 text-primary rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-red-500/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {showModal && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-secondary rounded-xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-border shadow-2xl">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border">
              <div className="w-1 h-8 bg-gradient-to-b from-gold-primary to-gold-soft rounded-full" />
              <h2 className="text-2xl font-bold text-primary">
                {editingVideo ? 'تعديل فيديو' : 'إضافة فيديو جديد'}
              </h2>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  عنوان الفيديو *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  required
                  className="w-full px-4 py-3 bg-primary border border-border rounded-lg text-primary focus:outline-none focus:border-gold-soft focus:gold-glow transition-all"
                  placeholder="أدخل عنوان الفيديو"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  الوصف
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={4}
                  className="w-full px-4 py-3 bg-primary border border-border rounded-lg text-primary focus:outline-none focus:border-gold-soft focus:gold-glow transition-all resize-none"
                  placeholder="أدخل وصف الفيديو"
                />
              </div>

              <VideoUpload
                onUploadComplete={handleVideoUpload}
                onError={handleUploadError}
                existingVideoUrl={editingVideo?.video_url}
                existingThumbnailUrl={editingVideo?.thumbnail_url || undefined}
              />

              {uploadError && (
                <div className="bg-error/10 border border-error text-error px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                  <span>⚠</span>
                  <span>{uploadError}</span>
                </div>
              )}

              {formData.video_url && (
                <div className="bg-gold-primary/10 border border-gold-soft text-gold-primary px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                  <span className="text-lg">✓</span>
                  <span>تم رفع الفيديو بنجاح</span>
                </div>
              )}

              <div className="flex gap-4 pt-6 border-t border-border">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-6 py-3 gold-gradient text-primary font-semibold rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed gold-glow hover:gold-glow-strong hover:scale-105 disabled:hover:scale-100"
                >
                  {loading
                    ? 'جاري الحفظ...'
                    : editingVideo
                    ? 'تحديث'
                    : 'إضافة'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false)
                    setEditingVideo(null)
                    setFormData({
                      title: '',
                      description: '',
                      video_url: '',
                      thumbnail_url: '',
                    })
                  }}
                  className="px-6 py-3 bg-secondary border border-border hover:border-text-secondary text-primary rounded-lg transition-all duration-300"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

