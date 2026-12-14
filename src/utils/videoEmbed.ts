/** Convierte un enlace de YouTube o Instagram en su URL para insertar. */
export function getProjectEmbedUrl(videoUrl: string): string | null {
  try {
    const url = new URL(videoUrl)
    if (url.protocol !== 'https:') return null

    if (url.hostname === 'youtu.be') {
      const videoId = url.pathname.slice(1)
      return /^[\w-]{11}$/.test(videoId)
        ? `https://www.youtube-nocookie.com/embed/${videoId}`
        : null
    }

    if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)) {
      const videoId =
        url.searchParams.get('v') ?? url.pathname.match(/^\/embed\/([\w-]{11})$/)?.[1]
      return videoId && /^[\w-]{11}$/.test(videoId)
        ? `https://www.youtube-nocookie.com/embed/${videoId}`
        : null
    }

    if (url.hostname === 'www.instagram.com') {
      const match = url.pathname.match(/^\/(reel|p)\/([\w-]+)\/?$/)
      return match
        ? `https://www.instagram.com/${match[1]}/${match[2]}/embed`
        : null
    }
  } catch {
    return null
  }

  return null
}
