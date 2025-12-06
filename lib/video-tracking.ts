// Utility functions for tracking watched videos

export function getUserIdentifier(): string {
  if (typeof window === 'undefined') return ''
  
  // Try to get existing identifier from localStorage
  let identifier = localStorage.getItem('user_identifier')
  
  if (!identifier) {
    // Generate new identifier
    identifier = `user_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`
    localStorage.setItem('user_identifier', identifier)
  }
  
  return identifier
}

export function getWatchedVideosFromStorage(): string[] {
  if (typeof window === 'undefined') return []
  
  const watched = localStorage.getItem('watched_videos')
  return watched ? JSON.parse(watched) : []
}

export function addWatchedVideoToStorage(videoId: string) {
  if (typeof window === 'undefined') return
  
  const watched = getWatchedVideosFromStorage()
  if (!watched.includes(videoId)) {
    watched.push(videoId)
    localStorage.setItem('watched_videos', JSON.stringify(watched))
  }
}

