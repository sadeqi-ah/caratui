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
import {
  ChatTime,
  mediaClasses,
  mediaTimeClasses,
  useMediaShape,
} from "@/registry/carat/ui/chat-bubble"
import { Spinner } from "@/registry/carat/ui/spinner"

const defaultLabels = {
  play: "Play",
  pause: "Pause",
  open: "Open",
  loading: "Loading",
  failed: "This video did not load",
  retry: "Try again",
}

type ChatVideoLabels = typeof defaultLabels

type ChatVideoProps = Omit<
  React.ComponentProps<"button">,
  "children" | "onClick" | "onPlay"
> &
  Pick<React.ComponentProps<typeof ChatTime>, "time" | "status"> & {
    /**
     * The address of the video, or a function that gets it at the first play, as
     * an address or as a Blob.
     */
    src: MediaSource
    /** What it shows, for people who cannot see it. */
    alt: string
    /** A picture to show until it plays. Without it there is a calm surface. */
    poster?: string
    /** Of the video, so its place is kept. */
    width?: number
    height?: number
    /** In seconds. */
    duration?: number
    /** Of the file, as people read it, such as "8.1 MB". */
    size?: string
    /**
     * "round" is a video message, and "loop" a short one without sound that
     * repeats while people see it, like a GIF.
     */
    variant?: "video" | "round" | "loop"
    /** Opens it instead of playing it here, such as in a MediaViewer. */
    onOpen?: () => void
    onPlay?: () => void
    /** How the seconds are written. */
    formatTime?: (seconds: number) => string
    labels?: Partial<ChatVideoLabels>
  }

/** A video in a ChatBubble. Without a bubble when it is round. */
function ChatVideo(props: ChatVideoProps) {
  return <Video key={getSourceKey(props.src)} {...props} />
}

function Video({
  className,
  style,
  src,
  alt,
  poster,
  width,
  height,
  duration: said,
  size,
  variant = "video",
  time,
  status,
  onOpen,
  onPlay,
  formatTime = formatSeconds,
  labels: ownLabels,
  ...props
}: ChatVideoProps) {
  const labels = { ...defaultLabels, ...ownLabels }
  const isLoop = variant === "loop"
  const isRound = variant === "round"
  const { mediaRef, state, position, duration, play, pause, toggle, handlers } =
    useMedia<HTMLVideoElement>(src, { duration: said, silent: isLoop, onPlay })
  const shape = useMediaShape(width, height)
  const isPlaying = state === "playing"
  const isOn = isPlaying || state === "loading"
  const hasFailed = state === "failed"
  const ringRef = usePlayed<HTMLSpanElement>(
    mediaRef,
    isRound && isPlaying,
    duration
  )

  // People who stopped a loop do not want it to start again.
  const isStoppedRef = React.useRef(false)
  const see = React.useEffectEvent((isSeen: boolean) => {
    if (!isSeen) return pause()
    const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!isCalm && !isStoppedRef.current && !hasFailed) play()
  })
  React.useEffect(() => {
    const media = mediaRef.current
    if (!isLoop || !media) return
    const observer = new IntersectionObserver(([entry]) =>
      see(entry.isIntersecting)
    )
    observer.observe(media)
    return () => observer.disconnect()
  }, [isLoop, mediaRef])

  const press = () => {
    if (hasFailed) return play()
    if (onOpen) {
      if (!isLoop) pause()
      return onOpen()
    }
    isStoppedRef.current = isOn
    toggle()
  }

  const isStarted = position > 0 || isPlaying
  const seconds =
    duration === undefined
      ? isStarted
        ? position
        : undefined
      : isStarted
        ? duration - position
        : duration
  const detail = [
    seconds !== undefined && !isLoop && formatTime(seconds),
    !isStarted && !isRound && size,
  ].filter(Boolean)
  const action = hasFailed
    ? labels.retry
    : onOpen
      ? labels.open
      : isOn
        ? labels.pause
        : labels.play

  const inside = (
    <>
      <video
        ref={mediaRef}
        {...handlers}
        onLoadedMetadata={(event) => {
          const { videoWidth, videoHeight } = event.currentTarget
          handlers.onLoadedMetadata(event)
          shape.measure(videoWidth, videoHeight)
        }}
        poster={poster}
        playsInline
        muted={isLoop}
        loop={isLoop}
        aria-hidden
        tabIndex={-1}
        className={cn(
          "pointer-events-none absolute inset-0 size-full object-cover",
          hasFailed && "invisible"
        )}
      />
      {hasFailed ? (
        <span
          className={cn(
            "absolute inset-0 flex flex-col items-center justify-center gap-2.5 px-3 text-center text-[13px]/[18px] font-semibold text-muted-foreground",
            isRound && "px-7"
          )}
        >
          {labels.failed}
          <span
            aria-hidden
            className="flex h-8 items-center rounded-full bg-secondary px-3.5 text-[13px]/4 font-bold text-foreground"
          >
            {labels.retry}
          </span>
        </span>
      ) : (
        <span
          aria-hidden
          className={cn(
            "absolute top-1/2 left-1/2 flex size-13 -translate-1/2 items-center justify-center rounded-full bg-black/50 text-white transition-[opacity,scale] duration-200 ease-out [&_svg]:size-6",
            isPlaying && "scale-75 opacity-0"
          )}
        >
          {state === "loading" ? (
            <Spinner role={undefined} aria-label={undefined} />
          ) : (
            <IconPlaceholder
              hugeicons="PlayIcon"
              lucide="PlayIcon"
              tabler="IconPlayerPlayFilled"
              phosphor="PlayIcon"
              remixicon="RiPlayFill"
              className="[&_path]:fill-current"
            />
          )}
        </span>
      )}
      {!hasFailed && detail.length > 0 && (
        <span
          className={cn(
            "absolute flex h-6 items-center gap-1 rounded-full bg-black/50 px-2.5 text-xs/4 font-bold whitespace-nowrap text-white tabular-nums [&_svg]:size-3.5",
            isRound ? "bottom-2.5 left-1/2 -translate-x-1/2" : "start-2 top-2"
          )}
        >
          {isRound && (
            <IconPlaceholder
              hugeicons="VolumeHighIcon"
              lucide="Volume2Icon"
              tabler="IconVolume"
              phosphor="SpeakerHighIcon"
              remixicon="RiVolumeUpLine"
              aria-hidden
            />
          )}
          {detail.join(" · ")}
        </span>
      )}
    </>
  )

  // It covers the whole video, and stays the same one, so it keeps the focus.
  const button = (className?: string) => (
    <button
      type="button"
      aria-label={`${action}: ${alt}`}
      aria-busy={state === "loading" || undefined}
      onClick={press}
      className={cn("absolute cursor-pointer outline-hidden", className)}
      {...props}
    >
      {inside}
    </button>
  )
  const message = (
    <span role="status" className="sr-only">
      {hasFailed ? labels.failed : state === "loading" && labels.loading}
    </span>
  )

  if (isRound)
    return (
      <div
        data-slot="chat-video"
        data-variant={variant}
        data-state={state}
        style={style}
        className={cn(
          "flex w-48 max-w-full flex-col items-end gap-1",
          className
        )}
      >
        <div className="relative aspect-square w-full rounded-full outline-offset-2 outline-ring has-focus-visible:outline-2">
          {button(
            "inset-1.5 overflow-hidden rounded-full bg-[var(--field,var(--muted))]"
          )}
          <span
            ref={ringRef}
            aria-hidden
            style={
              {
                "--played": duration ? position / duration : 0,
              } as React.CSSProperties
            }
            className="pointer-events-none absolute inset-0"
          >
            <svg viewBox="0 0 192 192" className="size-full -rotate-90">
              <circle
                cx={96}
                cy={96}
                r={94.5}
                fill="none"
                strokeWidth={3}
                strokeLinecap="round"
                pathLength={1}
                // Its round end would show as a dot before it starts.
                className={cn(
                  "stroke-[color:var(--link,var(--primary))] transition-opacity duration-200 [stroke-dasharray:var(--played)_2]",
                  !isStarted && "opacity-0"
                )}
              />
            </svg>
          </span>
        </div>
        {(time || status) && (
          <ChatTime time={time} status={status} className="px-1" />
        )}
        {message}
      </div>
    )

  return (
    <div
      data-slot="chat-video"
      data-variant={variant}
      data-state={state}
      style={hasFailed ? style : { ...shape.style, ...style }}
      className={cn(
        mediaClasses,
        "has-focus-visible:outline-2",
        shape.className,
        hasFailed && "h-27.5",
        className
      )}
    >
      {button("inset-0 size-full")}
      {time && (
        <ChatTime
          time={time}
          status={status}
          className={cn(mediaTimeClasses, "pointer-events-none")}
        />
      )}
      {message}
    </div>
  )
}

export { ChatVideo, type ChatVideoLabels, type ChatVideoProps }
