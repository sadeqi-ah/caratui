"use client"

import * as React from "react"

export type VoiceRecording = {
  /** The sound, to send to your server. */
  blob: Blob
  /** In seconds. */
  duration: number
  /** How loud it is along the way, from 0 to 1. */
  peaks: number[]
}

/** How often the loudness is measured, in milliseconds. */
const interval = 80

/** Puts many levels into a few, each the loudest of its part. */
export function toPeaks(levels: number[], count = 30) {
  if (levels.length === 0) return []
  const loudest = Math.max(...levels, 0.05)
  return Array.from({ length: count }, (_, index) => {
    const start = Math.floor((index * levels.length) / count)
    const end = Math.max(
      start + 1,
      Math.floor(((index + 1) * levels.length) / count)
    )
    return Math.max(...levels.slice(start, end)) / loudest
  })
}

/**
 * Records with the microphone. `start` asks for it, and gives false when people
 * say no or there is none.
 */
export function useVoiceRecorder() {
  const session = React.useRef<{
    recorder: MediaRecorder
    levels: number[]
    started: number
    close: () => void
  } | null>(null)
  // Someone can leave or cancel while the browser still asks.
  const attempt = React.useRef(0)
  const [state, setState] = React.useState<{
    seconds: number
    levels: number[]
  } | null>(null)

  const end = React.useCallback(() => {
    attempt.current += 1
    session.current?.close()
    session.current = null
    setState(null)
  }, [])

  React.useEffect(() => {
    return () => {
      attempt.current += 1
      session.current?.close()
      session.current = null
    }
  }, [])

  const start = async () => {
    if (session.current) return true
    const id = ++attempt.current
    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch {
      return false
    }
    const stopStream = () => stream.getTracks().forEach((track) => track.stop())
    if (id !== attempt.current) {
      stopStream()
      return true
    }

    try {
      const context = new AudioContext()
      const analyser = context.createAnalyser()
      analyser.fftSize = 1024
      context.createMediaStreamSource(stream).connect(analyser)
      const samples = new Float32Array(analyser.fftSize)
      const recorder = new MediaRecorder(stream)
      const levels: number[] = []
      const started = performance.now()
      const timer = setInterval(() => {
        analyser.getFloatTimeDomainData(samples)
        const power = samples.reduce((sum, value) => sum + value * value, 0)
        // A voice is quiet as a number, so it is raised to be seen.
        levels.push(Math.min(1, Math.sqrt(power / samples.length) * 5))
        setState({
          seconds: (performance.now() - started) / 1000,
          levels: levels.slice(-60),
        })
      }, interval)
      session.current = {
        recorder,
        levels,
        started,
        close: () => {
          clearInterval(timer)
          if (recorder.state !== "inactive") recorder.stop()
          stopStream()
          context.close()
        },
      }
      recorder.start()
      setState({ seconds: 0, levels: [] })
      return true
    } catch {
      stopStream()
      return false
    }
  }

  /** Gives what was recorded. */
  const stop = () =>
    new Promise<VoiceRecording | null>((resolve) => {
      const current = session.current
      if (!current) return resolve(null)
      const { recorder, levels, started } = current
      const parts: Blob[] = []
      const duration = (performance.now() - started) / 1000
      recorder.addEventListener("dataavailable", ({ data }) => parts.push(data))
      recorder.addEventListener("stop", () =>
        resolve({
          blob: new Blob(parts, { type: recorder.mimeType }),
          duration,
          peaks: toPeaks(levels),
        })
      )
      end()
    })

  return { recording: state, start, stop, cancel: end }
}
