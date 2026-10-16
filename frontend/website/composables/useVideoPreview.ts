import { ref, computed, onMounted, onUnmounted, type Ref } from 'vue'

export interface UseVideoPreviewOptions {
  videoUrl: Ref<string | undefined>
  defaultVideoId?: string
  previewSeconds?: Ref<number | undefined> | number
}

export function useVideoPreview(options: UseVideoPreviewOptions) {
  const isFullMode = ref(false)
  const isInView = ref(false)
  const containerRef = ref<HTMLElement | null>(null)
  const iframeRef = ref<HTMLIFrameElement | null>(null)

  const previewDuration = computed(() => {
    const val = typeof options.previewSeconds === 'object' ? options.previewSeconds.value : options.previewSeconds
    return val || 20
  })

  const videoId = computed(() => {
    const url = options.videoUrl.value || ''
    const match = url.match(/(?:embed\/|v=|youtu\.be\/)([a-zA-Z0-9_-]+)/)
    return match ? match[1] : (options.defaultVideoId || '')
  })

  const previewSrc = computed(() => {
    if (!videoId.value) return ''
    return `https://www.youtube.com/embed/${videoId.value}?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&loop=1&playlist=${videoId.value}&start=0&end=${previewDuration.value}&enablejsapi=1`
  })

  const fullSrc = computed(() => {
    if (!videoId.value) return ''
    return `https://www.youtube.com/embed/${videoId.value}?autoplay=1&mute=0&controls=1&rel=0&playsinline=1`
  })

  const startFullVideo = () => {
    isFullMode.value = true
    stopLoopTimer()
  }

  let observer: IntersectionObserver | null = null
  let loopTimer: ReturnType<typeof setInterval> | null = null

  const restartPreview = () => {
    if (isFullMode.value || !iframeRef.value?.contentWindow) return
    iframeRef.value.contentWindow.postMessage(
      JSON.stringify({ event: 'command', func: 'seekTo', args: [0, true] }),
      '*'
    )
    iframeRef.value.contentWindow.postMessage(
      JSON.stringify({ event: 'command', func: 'playVideo', args: [] }),
      '*'
    )
  }

  const startLoopTimer = () => {
    stopLoopTimer()
    loopTimer = setInterval(() => {
      restartPreview()
    }, previewDuration.value * 1000)
  }

  const stopLoopTimer = () => {
    if (loopTimer) {
      clearInterval(loopTimer)
      loopTimer = null
    }
  }

  const handleMessage = (event: MessageEvent) => {
    if (isFullMode.value) return
    try {
      const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data
      if ((data?.event === 'onStateChange' && data.info === 0) || data?.info?.playerState === 0) {
        restartPreview()
      }
    } catch {
      // ignore non-json messages
    }
  }

  onMounted(() => {
    if (typeof window !== 'undefined') {
      window.addEventListener('message', handleMessage)

      if ('IntersectionObserver' in window && containerRef.value) {
        observer = new IntersectionObserver(
          (entries) => {
            const entry = entries[0]
            if (entry.isIntersecting) {
              isInView.value = true
              if (!isFullMode.value) {
                startLoopTimer()
              }
            } else {
              stopLoopTimer()
            }
          },
          { threshold: 0.25 }
        )
        observer.observe(containerRef.value)
      } else {
        isInView.value = true
        startLoopTimer()
      }
    }
  })

  onUnmounted(() => {
    stopLoopTimer()
    if (typeof window !== 'undefined') {
      window.removeEventListener('message', handleMessage)
    }
    if (observer) {
      observer.disconnect()
      observer = null
    }
  })

  return {
    isFullMode,
    isInView,
    containerRef,
    iframeRef,
    videoId,
    previewDuration,
    previewSrc,
    fullSrc,
    startFullVideo,
    restartPreview
  }
}

