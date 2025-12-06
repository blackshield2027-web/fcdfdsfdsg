import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import VideoPlayer from '@/components/VideoPlayer'
import VideoProtection from '@/components/VideoProtection'
import Link from 'next/link'
import { ArrowRight, Play } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function WatchPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: video, error } = await supabase
    .from('videos')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !video) {
    notFound()
  }

  // Get other videos for suggestions
  const { data: otherVideos } = await supabase
    .from('videos')
    .select('*')
    .neq('id', id)
    .order('created_at', { ascending: false })
    .limit(6)

  return (
    <>
      <VideoProtection />
      <div className="min-h-screen bg-primary" onContextMenu={(e) => e.preventDefault()}>
        {/* Header with gold accent */}
        <header className="sticky top-0 z-50 bg-secondary/95 backdrop-blur-xl border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <Link
            href="/"
            className="text-text-secondary hover:text-gold transition-all duration-300 flex items-center gap-2 group"
          >
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            <span className="font-medium">العودة للصفحة الرئيسية</span>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Video Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Video Player with gold border */}
            <div className="relative rounded-xl overflow-hidden border-2 border-border bg-secondary">
              <div className="absolute inset-0 bg-gradient-to-br from-gold-primary/10 to-transparent pointer-events-none" />
              <VideoPlayer video={video} />
            </div>

            {/* Video Info */}
            <div className="bg-secondary rounded-xl p-6 border border-border">
              <div className="flex items-start justify-between mb-4">
                <h1 className="text-3xl md:text-4xl font-bold text-primary flex-1 pr-4">
                  {video.title}
                </h1>
                <div className="flex-shrink-0">
                  <div className="w-1 h-12 bg-gradient-to-b from-gold-primary to-gold-soft rounded-full" />
                </div>
              </div>
              
              {video.description && (
                <div className="mt-6 pt-6 border-t border-border">
                  <p className="text-text-secondary text-lg leading-relaxed">
                    {video.description}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar - Other Videos */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-primary mb-2 flex items-center gap-3">
                  <span className="w-1 h-8 bg-gradient-to-b from-gold-primary to-gold-soft rounded-full" />
                  <span>فيديوهات أخرى</span>
                </h2>
                <div className="h-0.5 w-20 bg-gradient-to-r from-gold-primary to-transparent mt-2" />
              </div>
              
              <div className="space-y-3">
                {otherVideos && otherVideos.length > 0 ? (
                  otherVideos.map((otherVideo) => (
                    <Link
                      key={otherVideo.id}
                      href={`/watch/${otherVideo.id}`}
                      className="block group"
                    >
                      <div className="flex gap-3 bg-secondary rounded-lg overflow-hidden border border-border hover:border-gold-soft transition-all duration-300 hover:gold-glow">
                        <div className="relative w-32 h-20 bg-secondary flex-shrink-0 overflow-hidden">
                          {otherVideo.thumbnail_url ? (
                            <img
                              src={otherVideo.thumbnail_url}
                              alt={otherVideo.title}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-secondary to-border">
                              <Play className="w-6 h-6 text-text-secondary" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="w-10 h-10 bg-gold-primary rounded-full flex items-center justify-center gold-glow">
                              <Play className="w-5 h-5 text-primary ml-0.5" fill="currentColor" />
                            </div>
                          </div>
                        </div>
                        <div className="p-3 flex-1 flex flex-col justify-center">
                          <h3 className="text-primary font-semibold text-sm line-clamp-2 group-hover:text-gold transition-colors">
                            {otherVideo.title}
                          </h3>
                        </div>
                      </div>
                    </Link>
                  ))
                ) : (
                  <div className="text-center py-8 text-text-secondary">
                    <p>لا توجد فيديوهات أخرى</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      </div>
    </>
  )
}

