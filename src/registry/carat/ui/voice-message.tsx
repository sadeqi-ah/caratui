"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import {
  formatSeconds,
  getSourceKey,
  useMedia,
  usePlayed,
  type MediaSource,
} from "@/registry/carat/lib/media"
import { ChatTime } from "@/registry/carat/ui/chat-bubble"
import { Reveal } from "@/registry/carat/ui/reveal"
import { TextSwap } from "@/registry/carat/ui/text-swap"

const speeds = [1, 1.5, 2]

// A calm line, for a sound without a wave.
const evenPeaks = Array.from({ length: 30 }, () => 0)

type VoiceMessageProps = Omit<
  React.ComponentProps<"div">,
  "children" | "onPlay"
> &
  Pick<React.ComponentProps<typeof ChatTime>, "time" | "status"> & {
    /**
     * The address of the sound, or a function that gets it at the first play,
     * as an address or as a Blob.
     */
    src: MediaSource
    /** In seconds. Without it the number is there once the sound has loaded. */
    duration?: number
    /** How loud it is along the way, from 0 to 1. About 30 of them. */
    peaks?: number[]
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
  }

/** A sound in a ChatBubble. The wave fills while it plays, and can be dragged. */
function VoiceMessage(props: VoiceMessageProps) {
  return <Voice key={getSourceKey(props.src)} {...props} />
}

function Voice({
  className,
  src,
  duration: said,
  peaks = evenPeaks,
  unheard = false,
  time,
  status,
  formatTime = formatSeconds,
  onPlay,
  labels = {},
  ...props
}: VoiceMessageProps) {
  const [speed, setSpeed] = React.useState(1)
  const { mediaRef, state, position, duration, toggle, seek, handlers } =
    useMedia<HTMLAudioElement>(src, { duration: said, onPlay })
  const isPlaying = state === "playing"
  // Pressing it again while it loads means people no longer want it.
  const isOn = isPlaying || state === "loading"
  const waveRef = usePlayed<HTMLDivElement>(mediaRef, isPlaying, duration)

  const played = duration ? Math.min(1, position / duration) : 0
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
        ref={mediaRef}
        {...handlers}
        // Loading a sound sets its speed back.
        onLoadedMetadata={(event) => {
          event.currentTarget.playbackRate = speed
          handlers.onLoadedMetadata(event)
        }}
      />
      <button
        type="button"
        aria-busy={state === "loading" || undefined}
        aria-label={isOn ? (labels.pause ?? "Pause") : (labels.play ?? "Play")}
        onClick={toggle}
        className="relative grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground outline-offset-2 outline-ring transition-[background-color,scale] duration-150 *:col-start-1 *:row-start-1 hover:bg-[var(--primary-hover,color-mix(in_oklab,var(--primary)_88%,black))] focus-visible:outline-2 motion-safe:active:scale-93 [&_svg]:size-[18px] [&_svg_path]:fill-current"
      >
        <span aria-hidden className={swapClasses(!isOn)}>
          <IconPlaceholder
            hugeicons="PlayIcon"
            lucide="PlayIcon"
            tabler="IconPlayerPlayFilled"
            phosphor="PlayIcon"
            remixicon="RiPlayFill"
          />
        </span>
        <span aria-hidden className={swapClasses(isOn)}>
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
          style={{ "--played": played } as React.CSSProperties}
          className="relative h-6 w-37 max-w-full rounded-md outline-offset-2 outline-ring has-focus-visible:outline-2"
        >
          {bars("opacity-35")}
          {bars("[clip-path:inset(0_calc(100%-var(--played)*100%)_0_0)]")}
          <input
            type="range"
            min={0}
            max={duration ?? 0}
            step="any"
            disabled={!duration}
            value={Math.min(position, duration ?? 0)}
            aria-label={labels.position ?? "Position"}
            aria-valuetext={formatTime(position)}
            onChange={(event) => seek(event.target.valueAsNumber)}
            // "any" gives the keys a step of one, which is right for seconds.
            className="absolute inset-0 size-full cursor-pointer touch-pan-y opacity-0 disabled:cursor-default"
          />
        </div>
        <div className="flex h-5 min-w-0 items-center gap-1.5 text-xs/4 font-semibold text-muted-foreground tabular-nums">
          {state === "failed" ? (
            <span
              role="alert"
              className="text-[color:var(--danger,var(--destructive))]"
            >
              {labels.failed ?? "It cannot be played"}
            </span>
          ) : (
            (isPlaying || position > 0 || duration) && (
              <span>
                {formatTime(isPlaying || position > 0 ? position : duration!)}
              </span>
            )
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
                if (mediaRef.current) mediaRef.current.playbackRate = next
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

export { VoiceMessage, type VoiceMessageProps }
