"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { ChatTime } from "@/registry/carat/ui/chat-bubble"
import { Reveal } from "@/registry/carat/ui/reveal"
import { TextSwap } from "@/registry/carat/ui/text-swap"

const speeds = [1, 1.5, 2]

// Only one plays at a time.
let playing: HTMLAudioElement | null = null

/** 21 becomes "0:21". */
const formatSeconds = (seconds: number) => {
  const whole = Math.max(0, Math.round(seconds))
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`
}

/** A sound in a ChatBubble. The wave fills while it plays, and can be dragged. */
function VoiceMessage({
  className,
  src,
  duration,
  peaks,
  unheard = false,
  time,
  status,
  formatTime = formatSeconds,
  onPlay,
  labels = {},
  ...props
}: Omit<React.ComponentProps<"div">, "children" | "onPlay"> &
  Pick<React.ComponentProps<typeof ChatTime>, "time" | "status"> & {
    /** The address of the sound, or a function that gets it at the first play. */
    src: string | (() => string | Promise<string>)
    /** In seconds. */
    duration: number
    /** How loud it is along the way, from 0 to 1. About 30 of them. */
    peaks: number[]
    /** Shows a dot until people have played it. */
    unheard?: boolean
    /** How the seconds are written. */
    formatTime?: (seconds: number) => string
    onPlay?: () => void
    labels?: {
      play?: string
      pause?: string
      position?: string
      speed?: string
      unheard?: string
      failed?: string
    }
  }) {
  const audioRef = React.useRef<HTMLAudioElement>(null)
  const waveRef = React.useRef<HTMLDivElement>(null)
  const [isPlaying, setPlaying] = React.useState(false)
  const [position, setPosition] = React.useState(0)
  const [speed, setSpeed] = React.useState(1)
  const [hasFailed, setFailed] = React.useState(false)

  // Between the few times a second that the browser says where it is.
  React.useEffect(() => {
    if (!isPlaying) return
    let frame = 0
    const draw = () => {
      const audio = audioRef.current
      if (audio)
        waveRef.current?.style.setProperty(
          "--played",
          `${Math.min(100, (audio.currentTime / duration) * 100)}%`
        )
      frame = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(frame)
  }, [isPlaying, duration])

  // It stops when it leaves the page.
  React.useEffect(() => {
    const audio = audioRef.current
    return () => {
      audio?.pause()
      if (playing === audio) playing = null
    }
  }, [])

  const load = async (audio: HTMLAudioElement) => {
    if (audio.src) return
    audio.src = typeof src === "string" ? src : await src()
  }

  const toggle = async () => {
    const audio = audioRef.current
    if (!audio) return
    if (!audio.paused) return audio.pause()
    try {
      setFailed(false)
      await load(audio)
      if (playing !== audio) playing?.pause()
      playing = audio
      audio.currentTime = position
      audio.playbackRate = speed
      await audio.play()
      onPlay?.()
    } catch (error) {
      // Another one that starts at the same moment is no mistake.
      if (error instanceof DOMException && error.name === "AbortError") return
      audio.removeAttribute("src")
      setFailed(true)
    }
  }

  const seek = (seconds: number) => {
    setPosition(seconds)
    if (audioRef.current?.src) audioRef.current.currentTime = seconds
  }

  const played = Math.min(100, (position / duration) * 100)
  const bars = (className: string) => (
    <span
      aria-hidden
      className={cn("absolute inset-0 flex items-center gap-0.5", className)}
    >
      {peaks.map((peak, index) => (
        <span
          key={index}
          style={{ height: `${16 + peak * 84}%` }}
          className="min-w-px flex-1 rounded-full bg-primary"
        />
      ))}
    </span>
  )

  return (
    <div
      data-slot="voice-message"
      data-playing={isPlaying || undefined}
      className={cn(
        "-mx-1 flex min-w-0 items-center gap-2.5 py-0.5",
        className
      )}
      {...props}
    >
      <audio
        ref={audioRef}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(event) => {
          if (!event.currentTarget.paused)
            setPosition(event.currentTarget.currentTime)
        }}
        onEnded={() => {
          setPlaying(false)
          setPosition(0)
        }}
      />
      <button
        type="button"
        aria-label={
          isPlaying ? (labels.pause ?? "Pause") : (labels.play ?? "Play")
        }
        onClick={toggle}
        className="relative grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground outline-offset-2 outline-ring transition-[background-color,scale] duration-150 *:col-start-1 *:row-start-1 hover:bg-[var(--primary-hover,color-mix(in_oklab,var(--primary)_88%,black))] focus-visible:outline-2 motion-safe:active:scale-93 [&_svg]:size-[18px] [&_svg_path]:fill-current"
      >
        <span aria-hidden className={swapClasses(!isPlaying)}>
          <IconPlaceholder
            hugeicons="PlayIcon"
            lucide="PlayIcon"
            tabler="IconPlayerPlayFilled"
            phosphor="PlayIcon"
            remixicon="RiPlayFill"
          />
        </span>
        <span aria-hidden className={swapClasses(isPlaying)}>
          <IconPlaceholder
            hugeicons="PauseIcon"
            lucide="PauseIcon"
            tabler="IconPlayerPauseFilled"
            phosphor="PauseIcon"
            remixicon="RiPauseFill"
          />
        </span>
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div
          ref={waveRef}
          // Sound goes from left to right in every language.
          dir="ltr"
          style={{ "--played": `${played}%` } as React.CSSProperties}
          className="relative h-6 w-37 max-w-full rounded-md outline-offset-2 outline-ring has-focus-visible:outline-2"
        >
          {bars("opacity-35")}
          {bars("[clip-path:inset(0_calc(100%-var(--played))_0_0)]")}
          <input
            type="range"
            min={0}
            max={duration}
            step="any"
            value={Math.min(position, duration)}
            aria-label={labels.position ?? "Position"}
            aria-valuetext={formatTime(position)}
            onChange={(event) => seek(event.target.valueAsNumber)}
            // "any" gives the keys a step of one, which is right for seconds.
            className="absolute inset-0 size-full cursor-pointer touch-pan-y opacity-0"
          />
        </div>
        <div className="flex h-5 min-w-0 items-center gap-1.5 text-xs/4 font-semibold text-muted-foreground tabular-nums">
          {hasFailed ? (
            <span
              role="alert"
              className="text-[color:var(--danger,var(--destructive))]"
            >
              {labels.failed ?? "It cannot be played"}
            </span>
          ) : (
            <span>
              {formatTime(isPlaying || position > 0 ? position : duration)}
            </span>
          )}
          {unheard && (
            <span className="size-1.5 rounded-full bg-primary">
              <span className="sr-only">
                {labels.unheard ?? "Not heard yet"}
              </span>
            </span>
          )}
          <Reveal open={isPlaying || speed !== 1} horizontal>
            <button
              type="button"
              aria-label={`${labels.speed ?? "Speed"}, ${speed}×`}
              onClick={() => {
                const next = speeds[(speeds.indexOf(speed) + 1) % speeds.length]
                setSpeed(next)
                if (audioRef.current) audioRef.current.playbackRate = next
              }}
              className="relative cursor-pointer rounded-full bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] px-1.5 py-0.5 text-[color:var(--primary-tint-foreground,var(--primary))] -outline-offset-2 outline-ring focus-visible:outline-2"
            >
              <TextSwap>{`${speed}×`}</TextSwap>
            </button>
          </Reveal>
          <ChatTime time={time} status={status} className="ms-auto ps-2" />
        </div>
      </div>
    </div>
  )
}

const swapClasses = (isShown: boolean) =>
  cn(
    "flex transition-[opacity,scale] duration-200 ease-out",
    !isShown && "scale-50 opacity-0"
  )

export { VoiceMessage }
