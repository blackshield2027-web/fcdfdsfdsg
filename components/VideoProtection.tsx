'use client'

import { useEffect } from 'react'

export default function VideoProtection() {
  useEffect(() => {
    // Disable right-click
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()
      return false
    }

    // Disable keyboard shortcuts
    const handleKeyDown = (e: KeyboardEvent) => {
      // Disable F12 (DevTools)
      if (e.key === 'F12') {
        e.preventDefault()
        return false
      }

      // Disable Ctrl+Shift+I (DevTools)
      if (e.ctrlKey && e.shiftKey && e.key === 'I') {
        e.preventDefault()
        return false
      }

      // Disable Ctrl+Shift+J (Console)
      if (e.ctrlKey && e.shiftKey && e.key === 'J') {
        e.preventDefault()
        return false
      }

      // Disable Ctrl+Shift+C (Inspect)
      if (e.ctrlKey && e.shiftKey && e.key === 'C') {
        e.preventDefault()
        return false
      }

      // Disable Ctrl+U (View Source)
      if (e.ctrlKey && e.key === 'u') {
        e.preventDefault()
        return false
      }

      // Disable Ctrl+S (Save)
      if (e.ctrlKey && e.key === 's') {
        e.preventDefault()
        return false
      }

      // Disable Ctrl+P (Print)
      if (e.ctrlKey && e.key === 'p') {
        e.preventDefault()
        return false
      }

      // Disable Ctrl+A (Select All)
      if (e.ctrlKey && e.key === 'a') {
        e.preventDefault()
        return false
      }

      // Disable Ctrl+C (Copy)
      if (e.ctrlKey && e.key === 'c') {
        e.preventDefault()
        return false
      }

      // Disable Ctrl+X (Cut)
      if (e.ctrlKey && e.key === 'x') {
        e.preventDefault()
        return false
      }

      // Disable Ctrl+V (Paste) - optional, can be removed if needed
      if (e.ctrlKey && e.key === 'v') {
        e.preventDefault()
        return false
      }

      // Disable Print Screen
      if (e.key === 'PrintScreen') {
        e.preventDefault()
        return false
      }

      // Disable Ctrl+Shift+P (Command Palette in DevTools)
      if (e.ctrlKey && e.shiftKey && e.key === 'P') {
        e.preventDefault()
        return false
      }
    }

    // Disable text selection
    const handleSelectStart = (e: Event) => {
      e.preventDefault()
      return false
    }

    // Disable drag
    const handleDragStart = (e: DragEvent) => {
      e.preventDefault()
      return false
    }

    // Detect DevTools opening
    const detectDevTools = (): (() => void) => {
      const threshold = 160
      let devToolsOpen = false
      let warningElement: HTMLDivElement | null = null
      
      const checkDevTools = setInterval(() => {
        if (
          window.outerHeight - window.innerHeight > threshold ||
          window.outerWidth - window.innerWidth > threshold
        ) {
          if (!devToolsOpen) {
            devToolsOpen = true
            // Clear page content
            document.body.style.display = 'none'
            // Show warning
            warningElement = document.createElement('div')
            warningElement.style.cssText = 'display:flex;align-items:center;justify-content:center;height:100vh;width:100vw;background:#000;color:#fff;font-size:24px;position:fixed;top:0;left:0;z-index:999999;'
            warningElement.textContent = '⚠️ تم اكتشاف محاولة فتح أدوات المطور'
            document.body.appendChild(warningElement)
          }
        } else {
          if (devToolsOpen) {
            devToolsOpen = false
            document.body.style.display = ''
            if (warningElement) {
              warningElement.remove()
              warningElement = null
            }
          }
        }
      }, 500)
      
      return () => {
        clearInterval(checkDevTools)
        if (warningElement) {
          warningElement.remove()
        }
        document.body.style.display = ''
      }
    }

    // Add event listeners
    document.addEventListener('contextmenu', handleContextMenu)
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('selectstart', handleSelectStart)
    document.addEventListener('dragstart', handleDragStart)

    // Disable DevTools detection
    const devToolsCleanup = detectDevTools()

    // Disable video download via right-click and protect videos
    const protectVideos = () => {
      const videos = document.querySelectorAll('video')
      videos.forEach((video) => {
        video.addEventListener('contextmenu', handleContextMenu)
        video.setAttribute('controlsList', 'nodownload nofullscreen noremoteplayback')
        video.setAttribute('disablePictureInPicture', 'true')
        video.setAttribute('disableRemotePlayback', 'true')
        // Prevent video download
        video.addEventListener('loadstart', () => {
          video.setAttribute('controlsList', 'nodownload nofullscreen noremoteplayback')
        })
      })
    }
    
    protectVideos()
    
    // Watch for new videos added dynamically
    const videoObserver = new MutationObserver(() => {
      protectVideos()
    })
    
    videoObserver.observe(document.body, {
      childList: true,
      subtree: true,
    })

    // Prevent image/video saving
    const preventSave = (e: Event) => {
      e.preventDefault()
      return false
    }

    document.addEventListener('dragstart', preventSave)
    document.addEventListener('drop', preventSave)

    // Cleanup
    return () => {
      document.removeEventListener('contextmenu', handleContextMenu)
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('selectstart', handleSelectStart)
      document.removeEventListener('dragstart', handleDragStart)
      document.removeEventListener('dragstart', preventSave)
      document.removeEventListener('drop', preventSave)
      if (devToolsCleanup) devToolsCleanup()
      videoObserver.disconnect()
    }
  }, [])

  return null
}

