'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import ReactPlayer from 'react-player'
import { ChevronUp, ChevronDown } from 'lucide-react'
import VideoProtection from './VideoProtection'
import { createClient } from '@/lib/supabase/client'
import { getUserIdentifier, addWatchedVideoToStorage, getWatchedVideosFromStorage } from '@/lib/video-tracking'

interface Video {
  id: string
  title: string
  description: string | null
  video_url: string
  thumbnail_url: string | null
  created_at: string
}

interface TikTokFeedProps {
  videos: Video[]
}

export default function TikTokFeed({ videos }: TikTokFeedProps) {
  const [mounted, setMounted] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [touchStart, setTouchStart] = useState(0)
  const [touchEnd, setTouchEnd] = useState(0)
  const [availableVideos, setAvailableVideos] = useState<Video[]>(videos)
  const containerRef = useRef<HTMLDivElement>(null)
  const videoRefs = useRef<(HTMLDivElement | null)[]>([])
  const router = useRouter()
  const supabase = createClient()
  const watchedVideosRef = useRef<Set<string>>(new Set())

  // Set mounted after component mounts and filter watched videos
  useEffect(() => {
    setMounted(true)
    
    // Get watched videos from storage
    const watched = getWatchedVideosFromStorage()
    watchedVideosRef.current = new Set(watched)
    
    // Filter out watched videos
    const unwatched = videos.filter(video => !watchedVideosRef.current.has(video.id))
    
    // If all videos are watched, reset and show all
    if (unwatched.length === 0 && videos.length > 0) {
      // Reset watched videos
      localStorage.removeItem('watched_videos')
      watchedVideosRef.current.clear()
      setAvailableVideos([...videos].sort(() => Math.random() - 0.5))
    } else {
      // Shuffle unwatched videos
      setAvailableVideos([...unwatched].sort(() => Math.random() - 0.5))
    }
  }, [videos])

  // Handle scroll to video
  const scrollToVideo = useCallback((index: number) => {
    if (videoRefs.current[index]) {
      videoRefs.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      setCurrentIndex(index)
      setPlaying(true)
    }
  }, [])

  // Handle touch/swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientY)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientY)
  }

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return
    
    const distance = touchStart - touchEnd
    const minSwipeDistance = 50

    if (distance > minSwipeDistance && currentIndex < availableVideos.length - 1) {
      // Swipe up - next video
      scrollToVideo(currentIndex + 1)
    } else if (distance < -minSwipeDistance && currentIndex > 0) {
      // Swipe down - previous video
      scrollToVideo(currentIndex - 1)
    }
    
    setTouchStart(0)
    setTouchEnd(0)
  }

  // Handle wheel scroll
  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault()
    if (e.deltaY > 0 && currentIndex < availableVideos.length - 1) {
      scrollToVideo(currentIndex + 1)
    } else if (e.deltaY < 0 && currentIndex > 0) {
      scrollToVideo(currentIndex - 1)
    }
  }, [currentIndex, availableVideos.length, scrollToVideo])

  // Mark video as watched
  const markVideoAsWatched = useCallback(async (videoId: string) => {
    if (watchedVideosRef.current.has(videoId)) return
    
    watchedVideosRef.current.add(videoId)
    addWatchedVideoToStorage(videoId)
    
    // Also save to Supabase
    try {
      const userIdentifier = getUserIdentifier()
      await supabase.from('watched_videos').insert({
        video_id: videoId,
        user_identifier: userIdentifier,
      })
    } catch (error) {
      console.error('Error saving watched video:', error)
    }
  }, [supabase])

  // Handle intersection observer for auto-play and mark as watched
  useEffect(() => {
    if (!mounted) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = videoRefs.current.findIndex((ref) => ref === entry.target)
            if (index !== -1) {
              setCurrentIndex(index)
              setPlaying(true)
              
              // Mark video as watched after 3 seconds of viewing
              const videoId = availableVideos[index]?.id
              if (videoId) {
                setTimeout(() => {
                  markVideoAsWatched(videoId)
                }, 3000)
              }
            }
          }
        })
      },
      { threshold: 0.7 }
    )

    videoRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref)
    })

    return () => observer.disconnect()
  }, [availableVideos, mounted, markVideoAsWatched])

  // Add wheel event listener
  useEffect(() => {
    if (!mounted) return

    const container = containerRef.current
    if (container) {
      container.addEventListener('wheel', handleWheel, { passive: false })
      return () => container.removeEventListener('wheel', handleWheel)
    }
  }, [handleWheel, mounted])

  if (!mounted) {
    return (
      <div className="h-screen flex items-center justify-center bg-primary">
        <div className="text-text-secondary">جاري التحميل...</div>
      </div>
    )
  }

  if (availableVideos.length === 0) {
    return (
      <div className="h-screen flex items-center justify-center bg-primary">
        <div className="text-center">
          <p className="text-text-secondary text-xl mb-4">لا توجد فيديوهات جديدة</p>
          <button
            onClick={() => {
              localStorage.removeItem('watched_videos')
              window.location.reload()
            }}
            className="px-6 py-3 gold-gradient text-primary font-semibold rounded-lg transition-all duration-300 gold-glow hover:gold-glow-strong"
          >
            إعادة تعيين الفيديوهات المشاهدة
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      <VideoProtection />
      <div
        ref={containerRef}
        className="h-screen overflow-y-scroll snap-y snap-mandatory scrollbar-hide"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onContextMenu={(e) => e.preventDefault()}
        suppressHydrationWarning
        style={{ 
          scrollbarWidth: 'none', 
          msOverflowStyle: 'none',
          WebkitOverflowScrolling: 'touch',
          touchAction: 'pan-y',
        }}
      >
      {availableVideos.map((video, index) => (
        <div
          key={video.id}
          ref={(el) => {
            videoRefs.current[index] = el
          }}
          className="h-screen w-full snap-start snap-always relative bg-primary"
        >
          {/* Video Player */}
          <div 
            className="absolute inset-0 w-full h-full bg-black" 
            suppressHydrationWarning
            onContextMenu={(e) => e.preventDefault()}
          >
            {mounted && (
              <ReactPlayer
                url={video.video_url}
                playing={index === currentIndex && playing}
                loop
                muted={false}
                controls={false}
                width="100%"
                height="100%"
                playsinline
                pip={false}
                stopOnUnmount={false}
                config={{
                  file: {
                    attributes: {
                      controlsList: 'nodownload nofullscreen noremoteplayback',
                      playsInline: true,
                      preload: 'auto',
                      disablePictureInPicture: 'true',
                      disableRemotePlayback: 'true',
                    },
                  },
                }}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  pointerEvents: 'auto',
                }}
                onContextMenu={(e: React.MouseEvent) => e.preventDefault()}
              />
            )}
          </div>
          
          {/* Watermark Overlay */}
          <div 
            className="absolute inset-0 pointer-events-none z-20"
            style={{
              background: 'repeating-linear-gradient(45deg, transparent, transparent 100px, rgba(0,0,0,0.03) 100px, rgba(0,0,0,0.03) 200px)',
            }}
          />

          {/* Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />

          {/* Video Info */}
          <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 pointer-events-none z-10">
            <div className="max-w-md">
              <h2 className="text-white font-bold text-lg md:text-xl mb-2 drop-shadow-lg">
                {video.title}
              </h2>
              {video.description && (
                <p className="text-white/90 text-sm md:text-base line-clamp-2 mb-2 drop-shadow-lg">
                  {video.description}
                </p>
              )}
            </div>
          </div>

          {/* Navigation Buttons - Hidden on mobile, visible on desktop */}
          {index > 0 && (
            <button
              onClick={() => scrollToVideo(index - 1)}
              className="hidden md:flex absolute top-1/2 left-4 transform -translate-y-1/2 w-12 h-12 bg-black/50 hover:bg-black/70 rounded-full items-center justify-center text-white transition-all pointer-events-auto z-10"
            >
              <ChevronUp className="w-6 h-6" />
            </button>
          )}
          {index < availableVideos.length - 1 && (
            <button
              onClick={() => scrollToVideo(index + 1)}
              className="hidden md:flex absolute bottom-1/2 left-4 transform translate-y-1/2 w-12 h-12 bg-black/50 hover:bg-black/70 rounded-full items-center justify-center text-white transition-all pointer-events-auto z-10"
            >
              <ChevronDown className="w-6 h-6" />
            </button>
          )}
          
          {/* Video Counter */}
          <div className="absolute top-20 right-4 bg-black/50 px-3 py-1 rounded-full text-white text-sm pointer-events-none">
            {index + 1} / {availableVideos.length}
          </div>

          {/* Play/Pause Button */}
          <button
            onClick={() => {
              const newPlaying = !playing
              setPlaying(newPlaying)
              // Also toggle video playback
              const videoElement = videoRefs.current[index]?.querySelector('video')
              if (videoElement) {
                if (newPlaying) {
                  videoElement.play()
                } else {
                  videoElement.pause()
                }
              }
            }}
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center text-white transition-all opacity-0 hover:opacity-100 pointer-events-auto group"
          >
            {playing ? (
              <div className="flex items-center gap-1">
                <div className="w-2 h-6 bg-white rounded-sm" />
                <div className="w-2 h-6 bg-white rounded-sm" />
              </div>
            ) : (
              <div className="w-0 h-0 border-l-[16px] border-l-white border-t-[12px] border-t-transparent border-b-[12px] border-b-transparent mr-1" />
            )}
          </button>
        </div>
      ))}
      </div>
    </>
  )
}

