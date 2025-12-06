'use client'

import Link from 'next/link'
import { Play } from 'lucide-react'

interface Video {
  id: string
  title: string
  description: string | null
  video_url: string
  thumbnail_url: string | null
  created_at: string
}

interface VideoGridProps {
  videos: Video[]
}

export default function VideoGrid({ videos }: VideoGridProps) {
  if (videos.length === 0) {
    return (
      <div className="text-center py-16 bg-secondary rounded-xl border border-border">
        <p className="text-text-secondary text-xl">لا توجد فيديوهات متاحة حالياً</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {videos.map((video) => (
        <Link
          key={video.id}
          href={`/watch/${video.id}`}
          className="group relative bg-secondary rounded-xl overflow-hidden border border-border hover:border-gold-soft transition-all duration-300 hover:gold-glow hover:scale-[1.02]"
        >
          <div className="relative aspect-video bg-secondary overflow-hidden">
            {video.thumbnail_url ? (
              <>
                <img
                  src={video.thumbnail_url}
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-secondary to-border">
                <Play className="w-16 h-16 text-text-secondary" />
              </div>
            )}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="w-16 h-16 gold-gradient rounded-full flex items-center justify-center gold-glow-strong">
                <Play className="w-8 h-8 text-primary ml-1" fill="currentColor" />
              </div>
            </div>
          </div>
          <div className="p-4">
            <h3 className="text-primary font-semibold text-lg mb-2 line-clamp-2 group-hover:text-gold-primary transition-colors">
              {video.title}
            </h3>
            {video.description && (
              <p className="text-text-secondary text-sm line-clamp-2">
                {video.description}
              </p>
            )}
          </div>
        </Link>
      ))}
    </div>
  )
}

