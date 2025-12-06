import { createClient } from '@/lib/supabase/server'
import TikTokFeed from '@/components/TikTokFeed'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const supabase = await createClient()
  
  // Get all videos
  const { data: allVideos, error } = await supabase
    .from('videos')
    .select('*')

  if (error || !allVideos) {
    return (
      <div className="h-screen overflow-hidden bg-primary">
        <main className="h-full">
          <div className="h-full flex items-center justify-center">
            <div className="text-error text-xl">⚠ خطأ في تحميل الفيديوهات</div>
          </div>
        </main>
      </div>
    )
  }

  // Shuffle videos randomly
  const shuffledVideos = [...allVideos].sort(() => Math.random() - 0.5)

  return (
    <div className="h-screen overflow-hidden bg-primary">
      {/* TikTok-style Feed */}
      <main className="h-full">
        <TikTokFeed videos={shuffledVideos} />
      </main>
    </div>
  )
}

