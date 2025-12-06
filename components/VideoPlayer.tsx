'use client'

import ReactPlayer from 'react-player'

interface Video {
  id: string
  title: string
  video_url: string
}

export default function VideoPlayer({ video }: { video: Video }) {
  return (
    <div 
      className="relative bg-black rounded-lg overflow-hidden aspect-video"
      onContextMenu={(e) => e.preventDefault()}
    >
      <ReactPlayer
        url={video.video_url}
        width="100%"
        height="100%"
        controls={true}
        config={{
          file: {
            attributes: {
              controlsList: 'nodownload nofullscreen noremoteplayback',
              disablePictureInPicture: 'true',
              disableRemotePlayback: 'true',
            },
          },
        }}
        onContextMenu={(e: React.MouseEvent) => e.preventDefault()}
      />
    </div>
  )
}

