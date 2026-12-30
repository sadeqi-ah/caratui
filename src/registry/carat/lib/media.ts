"use client"

import * as React from "react"

/**
 * Where a picture, a video or a sound is: its address, or a function that gets
 * it, for files that need a key from your server.
 */
export type MediaSource =
  string | (() => string | Blob | Promise<string | Blob>)

export type MediaState = "ready" | "loading" | "playing" | "paused" | "failed"

// Only one of all the voices and videos on the page is heard at a time.
let playing: HTMLMediaElement | null = null

/** 21 becomes "0:21", and an hour "1:00:00". */
export const formatSeconds = (seconds: number) => {
  const whole = Math.max(0, Math.round(seconds))
  const two = (value: number) => String(value).padStart(2, "0")
  const hours = Math.floor(whole / 3600)
  const minutes = Math.floor(whole / 60) % 60
  return `${hours ? `${hours}:${two(minutes)}` : minutes}:${two(whole % 60)}`
}

/**
 * Gets a source once, however often it is asked for. The address it makes for a
 * Blob goes away with the component. Give the component `getSourceKey(src)` as
 * its key, so another source starts from the beginning.
 */
export function useMediaSource(src: MediaSource) {
  const srcRef = React.useRef(src)
  const loadingRef = React.useRef<Promise<string | null> | null>(null)
  const ownRef = React.useRef<string | null>(null)
  const turnRef = React.useRef(0)

  React.useLayoutEffect(() => {
    srcRef.current = src
  })

  /** The next load asks for the source again. */
  const forget = React.useCallback(() => {
    turnRef.current++
    loadingRef.current = null
    if (ownRef.current) URL.revokeObjectURL(ownRef.current)
    ownRef.current = null
  }, [])

  React.useEffect(() => forget, [forget])

  /** Gives null when nobody waits for it any more. */
  const load = React.useCallback(() => {
    if (loadingRef.current) return loadingRef.current
    const turn = turnRef.current
    const get = async () => {
      const src = srcRef.current
      const got = typeof src === "string" ? src : await src()
      if (turn !== turnRef.current) return null
      if (typeof got === "string") return got
      ownRef.current = URL.createObjectURL(got)
      return ownRef.current
    }
    loadingRef.current = get().catch((error) => {
      if (turn !== turnRef.current) return null
      loadingRef.current = null
      throw error
    })
    return loadingRef.current
  }, [])

  return { load, forget }
}

/** Functions are often written in place, so a new one is not a new source. */
export const getSourceKey = (src: MediaSource) =>
  typeof src === "string" ? src : "function"

type MediaOptions = {
  /** In seconds, until the file says it. */
  duration?: number
  /** Without sound, so it does not stop another one. */
  silent?: boolean
  onPlay?: () => void
}

/**
 * Plays a video or a sound. Nothing loads before the first play. Give
 * `handlers` and `mediaRef` to the element, without a src.
 */
export function useMedia<T extends HTMLMediaElement>(
  src: MediaSource,
  { duration: said, silent = false, onPlay }: MediaOptions = {}
) {
  const mediaRef = React.useRef<T>(null)
  const { load, forget } = useMediaSource(src)
  const [state, setState] = React.useState<MediaState>("ready")
  const [position, setPosition] = React.useState(0)
  const [found, setFound] = React.useState<number>()
  // Pressed again while it was loading, or gone.
  const isWantedRef = React.useRef(false)

  // It stops when it leaves the page.
  React.useEffect(() => {
    const media = mediaRef.current
    return () => {
      isWantedRef.current = false
      media?.pause()
      if (playing === media) playing = null
    }
  }, [])

  const fail = () => {
    const media = mediaRef.current
    isWantedRef.current = false
    forget()
    media?.removeAttribute("src")
    if (playing === media) playing = null
    setState("failed")
  }

  const play = async () => {
    const media = mediaRef.current
    if (!media) return
    isWantedRef.current = true
    setState("loading")
    try {
      if (!media.getAttribute("src")) {
        const address = await load()
        if (address === null || !isWantedRef.current) return
        media.src = address
        media.currentTime = position
      }
      if (!silent) {
        if (playing !== media) playing?.pause()
        playing = media
      }
      await media.play()
      onPlay?.()
    } catch (error) {
      const name = error instanceof DOMException ? error.name : ""
      // Another one that starts at the same moment is no mistake.
      if (name === "AbortError") return
      // The browser wants people to press it once more.
      if (name === "NotAllowedError") return setState("paused")
      fail()
    }
  }

  const pause = () => {
    isWantedRef.current = false
    mediaRef.current?.pause()
    setState((state) =>
      state === "loading" || state === "playing" ? "paused" : state
    )
  }

  const seek = (seconds: number) => {
    setPosition(seconds)
    const media = mediaRef.current
    if (media?.getAttribute("src")) media.currentTime = seconds
  }

  // A recording often says it is endless, until all of it was read.
  const measure = (event: React.SyntheticEvent<T>) => {
    const { duration } = event.currentTarget
    if (Number.isFinite(duration) && duration > 0) setFound(duration)
  }

  return {
    mediaRef,
    /** For a download: gives the same address that it plays. */
    load,
    state,
    position,
    /** Undefined while nobody knows it. Never endless. */
    duration: found ?? (said && Number.isFinite(said) ? said : undefined),
    play,
    pause,
    toggle: () =>
      state === "loading" || state === "playing" ? pause() : play(),
    seek,
    handlers: {
      preload: "none" as const,
      onPlaying: () => setState("playing"),
      onWaiting: (event: React.SyntheticEvent<T>) => {
        if (!event.currentTarget.paused) setState("loading")
      },
      onPause: () =>
        setState((state) => (state === "failed" ? state : "paused")),
      onEnded: () => {
        isWantedRef.current = false
        setState("ready")
        seek(0)
      },
      onTimeUpdate: (event: React.SyntheticEvent<T>) => {
        const media = event.currentTarget
        if (!media.paused) setPosition(media.currentTime)
      },
      onLoadedMetadata: measure,
      onDurationChange: measure,
      onError: (event: React.SyntheticEvent<T>) => {
        if (event.currentTarget.getAttribute("src")) fail()
      },
    },
  }
}

/**
 * Keeps --played of an element, from 0 to 1, between the few times a second that
 * the browser says where it is.
 */
export function usePlayed<T extends HTMLElement | SVGElement>(
  mediaRef: React.RefObject<HTMLMediaElement | null>,
  isPlaying: boolean,
  duration?: number
) {
  const ref = React.useRef<T>(null)

  React.useEffect(() => {
    if (!isPlaying || !duration) return
    let frame = 0
    const draw = () => {
      const media = mediaRef.current
      if (media)
        ref.current?.style.setProperty(
          "--played",
          `${Math.min(1, media.currentTime / duration)}`
        )
      frame = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(frame)
  }, [mediaRef, isPlaying, duration])

  return ref
}
