import { ref } from 'vue'

export interface SwipeState {
  /** Current horizontal drag offset in pixels */
  offsetX: number
  /** Whether a swipe gesture is in progress */
  isSwiping: boolean
  /** Direction of completed swipe */
  direction: 'left' | 'right' | null
}

export function useSwipe(options: {
  /** Minimum distance in px to register a swipe */
  threshold?: number
  /** Called when swipe left completes (discard) */
  onSwipeLeft?: () => void
  /** Called when swipe right completes (play) */
  onSwipeRight?: () => void
}) {
  const { threshold = 80, onSwipeLeft, onSwipeRight } = options

  const state = ref<SwipeState>({
    offsetX: 0,
    isSwiping: false,
    direction: null,
  })

  let startX = 0
  let startY = 0
  let isTracking = false

  function onTouchStart(e: TouchEvent) {
    const touch = e.touches[0]
    startX = touch.clientX
    startY = touch.clientY
    isTracking = true
    state.value.isSwiping = false
    state.value.offsetX = 0
    state.value.direction = null
  }

  function onTouchMove(e: TouchEvent) {
    if (!isTracking) return

    const touch = e.touches[0]
    const dx = touch.clientX - startX
    const dy = touch.clientY - startY

    // If vertical movement dominates, stop tracking (user is scrolling)
    if (!state.value.isSwiping && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) {
      isTracking = false
      return
    }

    // Start swiping after small horizontal movement
    if (Math.abs(dx) > 10) {
      state.value.isSwiping = true
      e.preventDefault() // Prevent scroll while swiping
    }

    state.value.offsetX = dx
  }

  function onTouchEnd() {
    if (!isTracking) return
    isTracking = false

    const dx = state.value.offsetX

    if (dx > threshold) {
      state.value.direction = 'right'
      onSwipeRight?.()
    } else if (dx < -threshold) {
      state.value.direction = 'left'
      onSwipeLeft?.()
    }

    // Reset after a brief delay for exit animation
    setTimeout(() => {
      state.value.offsetX = 0
      state.value.isSwiping = false
      state.value.direction = null
    }, 300)
  }

  // Mouse support for desktop
  let mouseDown = false

  function onMouseDown(e: MouseEvent) {
    startX = e.clientX
    startY = e.clientY
    mouseDown = true
    isTracking = true
    state.value.isSwiping = false
    state.value.offsetX = 0
    state.value.direction = null
  }

  function onMouseMove(e: MouseEvent) {
    if (!mouseDown || !isTracking) return

    const dx = e.clientX - startX
    state.value.isSwiping = Math.abs(dx) > 10
    state.value.offsetX = dx
  }

  function onMouseUp() {
    if (!mouseDown) return
    mouseDown = false
    onTouchEnd()
  }

  return {
    state,
    handlers: {
      onTouchstart: onTouchStart,
      onTouchmove: onTouchMove,
      onTouchend: onTouchEnd,
      onMousedown: onMouseDown,
      onMousemove: onMouseMove,
      onMouseup: onMouseUp,
      onMouseleave: onMouseUp,
    },
  }
}
