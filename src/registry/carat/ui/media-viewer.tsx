"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import {
  formatSeconds,
  getSourceKey,
  useMedia,
  useMediaSource,
  usePlayed,
  type MediaSource,
} from "@/registry/carat/lib/media"
import { useReturnFocus } from "@/registry/carat/ui/dialog"
import { Spinner } from "@/registry/carat/ui/spinner"

const defaultLabels = {
  /** The name of the window, for an item without a title. */
  title: "Media",
  close: "Close",
  download: "Download",
  previous: "Previous",
  next: "Next",
  /** Which one it is, for screen readers. */
  count: (index: number, count: number) => `${index} of ${count}`,
  loading: "Loading",
  imageFailed: "This image did not load",
  videoFailed: "This video did not load",
  retry: "Try again",
  play: "Play",
  pause: "Pause",
  position: "Position",
  mute: "Mute",
  unmute: "Unmute",
  fullScreen: "Full screen",
  exitFullScreen: "Leave full screen",
}

type MediaViewerLabels = typeof defaultLabels

type MediaItem = {
  id: string
  type: "image" | "video"
  /**
   * Its address, or a function that gets it when it is in view, as an address or
   * as a Blob.
   */
  src: MediaSource
  /** What it shows, for people who cannot see it. */
  alt: string
  /** A small picture until the image is there, or until the video plays. */
  poster?: string
  title?: string
  description?: string
  /** The name of the saved file. With it there is a button to download it. */
  downloadName?: string
}

type MediaViewerProps = {
  items: MediaItem[]
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Which item is in view. The first one is 0. */
  index?: number
  onIndexChange?: (index: number) => void
  /** Saves an item in your own way. With it every item can be downloaded. */
  onDownload?: (item: MediaItem) => void
  /** Where to render. The end of the body by default. */
  container?: React.ComponentProps<typeof DialogPrimitive.Portal>["container"]
  className?: string
  /**
   * Of the texts and the order of the items. That of the page by default, since
   * the window renders at the end of it.
   */
  dir?: "ltr" | "rtl"
  /** How the seconds are written. */
  formatTime?: (seconds: number) => string
  labels?: Partial<MediaViewerLabels>
}

const roundButton =
  "relative flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white outline-offset-2 outline-white transition-[background-color,opacity] duration-150 hover:bg-white/20 focus-visible:outline-2 aria-disabled:cursor-default aria-disabled:opacity-30 aria-disabled:hover:bg-black/50 pointer-coarse:after:absolute pointer-coarse:after:-inset-0.5 [&_svg]:size-5"

const maxZoom = 5
const pressable = "button,a,input"
const videoSlot = "[data-slot=media-viewer-video]"

/** Keeps a number between two others. */
const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

/**
 * Pictures and videos over the whole screen, from a chat, a gallery or a single
 * picture. It is dark in both themes, since that is where pictures look best.
 */
function MediaViewer({
  open,
  onOpenChange,
  container,
  className,
  dir,
  ...props
}: MediaViewerProps) {
  const contentRef = React.useRef<HTMLDivElement>(null)
  const returnFocus = useReturnFocus({
    // The arrow keys work at once, and no button looks pressed.
    onOpenAutoFocus: (event) => {
      event.preventDefault()
      contentRef.current?.focus()
    },
  })

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal container={container}>
        <DialogPrimitive.Overlay
          data-slot="media-viewer-overlay"
          className="fixed inset-0 z-50 bg-[#08080a] opacity-[var(--viewer-dim,1)] data-[state=closed]:animate-[window-fade-out_200ms_ease-out_forwards] data-[state=open]:animate-[window-fade-in_200ms_ease-out]"
        />
        <DialogPrimitive.Content
          ref={contentRef}
          dir={dir}
          data-slot="media-viewer"
          aria-describedby={undefined}
          onInteractOutside={(event) => {
            // Pressing a toast is not leaving the window.
            const target = event.target as Element
            if (target.closest("[data-sonner-toaster]")) event.preventDefault()
          }}
          {...returnFocus}
          className={cn(
            "fixed inset-0 z-50 touch-none overflow-clip text-white outline-hidden select-none [color-scheme:dark] data-[state=closed]:animate-[window-fade-out_200ms_ease-out_forwards] data-[state=open]:animate-[window-fade-in_200ms_ease-out]",
            className
          )}
        >
          <Viewer {...props} onClose={() => onOpenChange(false)} />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

// Inside the window, so all of it starts over each time it opens.
function Viewer({
  items,
  index: indexProp,
  onIndexChange,
  onDownload,
  onClose,
  formatTime = formatSeconds,
  labels: ownLabels,
}: Omit<
  MediaViewerProps,
  "open" | "onOpenChange" | "container" | "className" | "dir"
> & { onClose: () => void }) {
  const labels = { ...defaultLabels, ...ownLabels }
  const [ownIndex, setOwnIndex] = React.useState(0)
  const index = clamp(indexProp ?? ownIndex, 0, Math.max(0, items.length - 1))
  const item = items.at(index)
  const stageRef = React.useRef<HTMLDivElement>(null)
  const loadRef = React.useRef<(() => Promise<string | null>) | null>(null)
  const canGo = (by: 1 | -1) => index + by >= 0 && index + by < items.length
  const go = (by: 1 | -1) => {
    if (!canGo(by)) return
    setOwnIndex(index + by)
    onIndexChange?.(index + by)
  }
  const zoom = useGestures(stageRef, item, canGo, go, onClose)

  // What had the focus may have moved out of view with its video.
  React.useLayoutEffect(() => {
    const stage = stageRef.current
    const active = document.activeElement
    if (stage?.contains(active) && active?.closest("[inert]"))
      stage.closest<HTMLElement>("[role=dialog]")?.focus()
  }, [index])

  const onKey = React.useEffectEvent((event: KeyboardEvent) => {
    if (
      event.defaultPrevented ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    )
      return
    const target = event.target as Element
    // Its own keys move the video.
    if (target.closest(videoSlot)) return
    const isRtl = getComputedStyle(stageRef.current!).direction === "rtl"
    const pan = event.shiftKey && zoom.isZoomed
    const actions: Record<string, () => void> = {
      ArrowLeft: () => (pan ? zoom.pan(80, 0) : go(isRtl ? 1 : -1)),
      ArrowRight: () => (pan ? zoom.pan(-80, 0) : go(isRtl ? -1 : 1)),
      ArrowUp: () => zoom.pan(0, 80),
      ArrowDown: () => zoom.pan(0, -80),
      "+": () => zoom.by(1.5),
      "=": () => zoom.by(1.5),
      "-": () => zoom.by(1 / 1.5),
      "0": zoom.reset,
    }
    const action = actions[event.key]
    if (!action) return
    event.preventDefault()
    action()
  })
  React.useEffect(() => {
    const dialog = stageRef.current?.closest<HTMLElement>("[role=dialog]")
    dialog?.addEventListener("keydown", onKey)
    return () => dialog?.removeEventListener("keydown", onKey)
  }, [])

  const download = async () => {
    if (!item) return
    if (onDownload) return onDownload(item)
    // When it does not load, the picture itself says so.
    const address = await loadRef.current?.().catch(() => null)
    if (!address) return
    const link = document.createElement("a")
    link.href = address
    link.download = item.downloadName ?? ""
    link.click()
  }

  const name = item?.title ?? item?.alt ?? labels.title

  return (
    <>
      <div
        ref={stageRef}
        data-slot="media-viewer-stage"
        data-zoomed={zoom.isZoomed || undefined}
        className="group/stage absolute inset-0"
      >
        {items.map((item, place) => {
          const away = place - index
          if (Math.abs(away) > 1) return null
          const slideProps = {
            item,
            isCurrent: away === 0,
            labels,
            loadRef,
          }
          return (
            <div
              key={`${item.id} ${getSourceKey(item.src)}`}
              data-slot="media-viewer-slide"
              data-current={away === 0 || undefined}
              inert={away !== 0}
              style={{ "--away": away } as React.CSSProperties}
              // The one beside it is a screen and a bit away, and follows the
              // finger with it.
              className="absolute inset-0 flex translate-x-[calc(var(--away)*(100%+1rem)+var(--drag-x,0px))] translate-y-[var(--drag-y,0px)] flex-col items-center justify-center gap-3 px-4 pt-[calc(4.5rem+env(safe-area-inset-top,0px))] pb-[calc(1rem+env(safe-area-inset-bottom,0px))] duration-300 ease-[cubic-bezier(0.3,0.8,0.2,1)] in-data-dragging:transition-none motion-safe:transition-[translate] rtl:translate-x-[calc(var(--away)*(-100%-1rem)+var(--drag-x,0px))] sm:px-18"
            >
              {item.type === "image" ? (
                <ImageSlide {...slideProps} />
              ) : (
                <VideoSlide {...slideProps} formatTime={formatTime} />
              )}
            </div>
          )
        })}
      </div>

      <header className="pointer-events-none absolute inset-x-0 top-0 flex items-start gap-2 bg-linear-to-b from-black/50 to-transparent p-4 pt-[calc(1rem+env(safe-area-inset-top,0px))] *:pointer-events-auto">
        <div className="pointer-events-none! flex min-h-10 min-w-0 flex-1 flex-col justify-center">
          <DialogPrimitive.Title
            dir="auto"
            className={cn(
              "max-w-full self-start truncate text-base/5 font-bold",
              !item?.title && "sr-only"
            )}
          >
            {name}
          </DialogPrimitive.Title>
          {item?.description && (
            <p
              dir="auto"
              className="max-w-full self-start truncate text-[13px]/[18px] font-medium text-white/70"
            >
              {item.description}
            </p>
          )}
          {items.length > 1 && (
            <span role="status" className="sr-only">
              {labels.count(index + 1, items.length)}, {name}
            </span>
          )}
        </div>
        {item && (onDownload || item.downloadName) && (
          <button
            type="button"
            aria-label={labels.download}
            onClick={download}
            className={roundButton}
          >
            <IconPlaceholder
              hugeicons="Download01Icon"
              lucide="DownloadIcon"
              tabler="IconDownload"
              phosphor="DownloadSimpleIcon"
              remixicon="RiDownloadLine"
              aria-hidden
            />
          </button>
        )}
        <DialogPrimitive.Close
          aria-label={labels.close}
          className={roundButton}
        >
          <IconPlaceholder
            hugeicons="Cancel01Icon"
            lucide="XIcon"
            tabler="IconX"
            phosphor="XIcon"
            remixicon="RiCloseLine"
            aria-hidden
          />
        </DialogPrimitive.Close>
      </header>

      {items.length > 1 && (
        <>
          {/* On phones people swipe, and the buttons would be on the picture. */}
          <button
            type="button"
            aria-label={labels.previous}
            aria-disabled={index === 0 || undefined}
            onClick={() => go(-1)}
            className={cn(
              roundButton,
              "absolute! start-4 top-1/2 -translate-y-1/2 pointer-coarse:max-sm:sr-only"
            )}
          >
            <IconPlaceholder
              hugeicons="ArrowLeft01Icon"
              lucide="ChevronLeftIcon"
              tabler="IconChevronLeft"
              phosphor="CaretLeftIcon"
              remixicon="RiArrowLeftSLine"
              aria-hidden
              className="rtl:-scale-x-100"
            />
          </button>
          <button
            type="button"
            aria-label={labels.next}
            aria-disabled={index === items.length - 1 || undefined}
            onClick={() => go(1)}
            className={cn(
              roundButton,
              "absolute! end-4 top-1/2 -translate-y-1/2 pointer-coarse:max-sm:sr-only"
            )}
          >
            <IconPlaceholder
              hugeicons="ArrowRight01Icon"
              lucide="ChevronRightIcon"
              tabler="IconChevronRight"
              phosphor="CaretRightIcon"
              remixicon="RiArrowRightSLine"
              aria-hidden
              className="rtl:-scale-x-100"
            />
          </button>
        </>
      )}
    </>
  )
}

type SlideProps = {
  item: MediaItem
  isCurrent: boolean
  labels: MediaViewerLabels
  /** Where the item in view puts its load, for the download. */
  loadRef: React.RefObject<(() => Promise<string | null>) | null>
}

function ImageSlide({ item, isCurrent, labels, loadRef }: SlideProps) {
  const { load, forget } = useMediaSource(item.src)
  const [address, setAddress] = React.useState<string | null>(null)
  const [state, setState] = React.useState<"loading" | "ready" | "failed">(
    "loading"
  )

  const get = React.useCallback(
    () =>
      load().then(
        (address) => address !== null && setAddress(address),
        () => setState("failed")
      ),
    [load]
  )
  React.useEffect(() => void get(), [get])
  React.useLayoutEffect(() => {
    if (isCurrent) loadRef.current = load
  }, [isCurrent, load, loadRef])

  if (state === "failed")
    return (
      <Failed
        text={labels.imageFailed}
        retry={labels.retry}
        onRetry={() => {
          forget()
          setAddress(null)
          setState("loading")
          get()
        }}
      />
    )

  return (
    <div className="relative flex min-h-0 w-full flex-1 items-center justify-center">
      {state === "loading" && (
        <>
          {item.poster && (
            <img
              src={item.poster}
              alt=""
              draggable={false}
              className="max-h-full max-w-full rounded-2xl object-contain opacity-60"
            />
          )}
          <Waiting label={labels.loading} />
        </>
      )}
      {address !== null && (
        <img
          data-slot="media-viewer-image"
          src={address}
          alt={item.alt}
          draggable={false}
          onLoad={() => setState("ready")}
          onError={() => setState("failed")}
          className={cn(
            "max-h-full max-w-full cursor-zoom-in rounded-2xl object-contain transition-opacity duration-200 group-data-zoomed/stage:cursor-grab group-data-zoomed/stage:in-data-dragging:cursor-grabbing",
            state === "loading" && "absolute opacity-0"
          )}
        />
      )}
    </div>
  )
}

function VideoSlide({
  item,
  isCurrent,
  labels,
  loadRef,
  formatTime,
}: SlideProps & { formatTime: (seconds: number) => string }) {
  const frameRef = React.useRef<HTMLDivElement>(null)
  const {
    mediaRef,
    load,
    state,
    position,
    duration,
    play,
    pause,
    toggle,
    seek,
    handlers,
  } = useMedia<HTMLVideoElement>(item.src)
  // Of the poster first, and then of the video.
  const [ratio, setRatio] = React.useState(16 / 9)
  const measure = (width: number, height: number) => {
    if (width && height) setRatio(width / height)
  }
  const [isMuted, setMuted] = React.useState(false)
  const [isFull, setFull] = React.useState(false)
  const hasFailed = state === "failed"
  const isPlaying = state === "playing"
  const isOn = isPlaying || state === "loading"
  const trackRef = usePlayed<HTMLDivElement>(mediaRef, isPlaying, duration)

  const leave = React.useEffectEvent(pause)
  React.useEffect(() => {
    if (!isCurrent) leave()
  }, [isCurrent])
  React.useLayoutEffect(() => {
    if (isCurrent) loadRef.current = load
  }, [isCurrent, load, loadRef])

  React.useEffect(() => {
    const change = () =>
      setFull(document.fullscreenElement === frameRef.current)
    document.addEventListener("fullscreenchange", change)
    return () => document.removeEventListener("fullscreenchange", change)
  }, [])

  // The button that was pressed is hidden then, and the arrow keys go on.
  React.useLayoutEffect(() => {
    const frame = frameRef.current
    if (hasFailed && frame?.contains(document.activeElement))
      frame.closest<HTMLElement>("[role=dialog]")?.focus()
  }, [hasFailed])

  const switchFull = () => {
    if (document.fullscreenElement) return void document.exitFullscreen()
    const frame = frameRef.current
    if (frame?.requestFullscreen) return void frame.requestFullscreen()
    // iPhones only do this for the video itself.
    const video = mediaRef.current as
      (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null
    video?.webkitEnterFullscreen?.()
  }

  const small =
    "relative flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full outline-white transition-colors duration-150 hover:bg-white/20 focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5 [&_svg]:size-[18px]"

  return (
    <div
      ref={frameRef}
      data-slot="media-viewer-video"
      onKeyDown={(event) => {
        const moves: Record<string, number> = { ArrowLeft: -5, ArrowRight: 5 }
        const by = moves[event.key]
        if (!by) return
        event.preventDefault()
        // Until it has loaded, nobody knows where its end is.
        if (duration) seek(clamp(position + by, 0, duration))
      }}
      className="flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-3 [&:fullscreen]:bg-black [&:fullscreen]:p-4"
    >
      {hasFailed && (
        <Failed text={labels.videoFailed} retry={labels.retry} onRetry={play} />
      )}
      <div
        className={cn(
          "flex min-h-0 w-full flex-1 items-center justify-center [container-type:size]",
          // The video stays, so the next try has something to play in.
          hasFailed && "hidden"
        )}
      >
        <div
          // The button in the middle says the same, for the keyboard.
          onClick={toggle}
          style={{
            aspectRatio: ratio,
            width: `min(100cqw, ${ratio} * 100cqh)`,
          }}
          className="relative flex cursor-pointer items-center justify-center overflow-hidden rounded-2xl bg-white/5"
        >
          <video
            ref={mediaRef}
            {...handlers}
            onLoadedMetadata={(event) => {
              const { videoWidth, videoHeight } = event.currentTarget
              handlers.onLoadedMetadata(event)
              measure(videoWidth, videoHeight)
            }}
            muted={isMuted}
            playsInline
            aria-label={item.alt}
            tabIndex={-1}
            className="absolute inset-0 size-full object-contain"
          />
          {item.poster && (
            <img
              src={item.poster}
              alt=""
              draggable={false}
              onLoad={({ currentTarget: image }) =>
                measure(image.naturalWidth, image.naturalHeight)
              }
              className={cn(
                "absolute inset-0 size-full object-cover",
                (position > 0 || isPlaying) && "invisible"
              )}
            />
          )}
          <button
            type="button"
            aria-label={isOn ? labels.pause : labels.play}
            aria-busy={state === "loading" || undefined}
            onClick={(event) => {
              event.stopPropagation()
              toggle()
            }}
            className={cn(
              "absolute flex size-18 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white outline-offset-2 outline-white transition-[opacity,scale] duration-200 ease-out focus-visible:outline-2 [&_svg]:size-8",
              isPlaying &&
                "scale-75 opacity-0 focus-visible:scale-100 focus-visible:opacity-100"
            )}
          >
            {state === "loading" ? (
              <Spinner aria-label={labels.loading} />
            ) : (
              <PlayOrPause isPlaying={isPlaying} />
            )}
          </button>
        </div>
      </div>
      <div
        // Time goes from left to right in every language.
        dir="ltr"
        className={cn(
          "flex w-full max-w-2xl shrink-0 items-center gap-2 text-[13px]/[18px] font-semibold tabular-nums",
          hasFailed && "hidden"
        )}
      >
        <button
          type="button"
          aria-label={isOn ? labels.pause : labels.play}
          onClick={toggle}
          className={cn(small, "[&_svg]:size-[22px]")}
        >
          <PlayOrPause isPlaying={isOn} />
        </button>
        <span className="min-w-8">{formatTime(position)}</span>
        <div
          ref={trackRef}
          style={
            {
              "--played": duration ? Math.min(1, position / duration) : 0,
            } as React.CSSProperties
          }
          className="relative flex h-8 min-w-0 flex-1 items-center rounded-md outline-offset-2 outline-white has-focus-visible:outline-2"
        >
          <span className="h-1 w-full overflow-hidden rounded-full bg-white/25">
            <span className="block h-full w-[calc(var(--played)*100%)] rounded-full bg-primary" />
          </span>
          <input
            type="range"
            min={0}
            max={duration ?? 0}
            step="any"
            value={Math.min(position, duration ?? 0)}
            disabled={!duration}
            aria-label={labels.position}
            aria-valuetext={formatTime(position)}
            onChange={(event) => seek(event.target.valueAsNumber)}
            className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-default"
          />
        </div>
        {duration !== undefined && (
          <span className="min-w-8 text-end">{formatTime(duration)}</span>
        )}
        <button
          type="button"
          aria-label={isMuted ? labels.unmute : labels.mute}
          onClick={() => setMuted(!isMuted)}
          className={small}
        >
          {isMuted ? (
            <IconPlaceholder
              hugeicons="VolumeOffIcon"
              lucide="VolumeXIcon"
              tabler="IconVolumeOff"
              phosphor="SpeakerSlashIcon"
              remixicon="RiVolumeMuteLine"
              aria-hidden
            />
          ) : (
            <IconPlaceholder
              hugeicons="VolumeHighIcon"
              lucide="Volume2Icon"
              tabler="IconVolume"
              phosphor="SpeakerHighIcon"
              remixicon="RiVolumeUpLine"
              aria-hidden
            />
          )}
        </button>
        <button
          type="button"
          aria-label={isFull ? labels.exitFullScreen : labels.fullScreen}
          onClick={switchFull}
          className={small}
        >
          {isFull ? (
            <IconPlaceholder
              hugeicons="MinimizeScreenIcon"
              lucide="MinimizeIcon"
              tabler="IconMinimize"
              phosphor="CornersInIcon"
              remixicon="RiFullscreenExitLine"
              aria-hidden
            />
          ) : (
            <IconPlaceholder
              hugeicons="FullScreenIcon"
              lucide="MaximizeIcon"
              tabler="IconMaximize"
              phosphor="CornersOutIcon"
              remixicon="RiFullscreenLine"
              aria-hidden
            />
          )}
        </button>
      </div>
    </div>
  )
}

const PlayOrPause = ({ isPlaying }: { isPlaying: boolean }) =>
  isPlaying ? (
    <IconPlaceholder
      hugeicons="PauseIcon"
      lucide="PauseIcon"
      tabler="IconPlayerPauseFilled"
      phosphor="PauseIcon"
      remixicon="RiPauseFill"
      aria-hidden
      className="[&_path]:fill-current"
    />
  ) : (
    <IconPlaceholder
      hugeicons="PlayIcon"
      lucide="PlayIcon"
      tabler="IconPlayerPlayFilled"
      phosphor="PlayIcon"
      remixicon="RiPlayFill"
      aria-hidden
      className="[&_path]:fill-current"
    />
  )

const Waiting = ({ label }: { label: string }) => (
  // Most pictures are there before anyone would see it.
  <span className="absolute flex size-13 items-center justify-center rounded-full bg-black/50 transition-opacity delay-300 duration-200 starting:opacity-0">
    <Spinner aria-label={label} className="size-6" />
  </span>
)

function Failed({
  text,
  retry,
  onRetry,
}: {
  text: string
  retry: string
  onRetry: () => void
}) {
  return (
    <div
      data-slot="media-viewer-failed"
      className="flex flex-col items-center gap-3 rounded-2xl bg-white/10 px-8 py-6 text-center text-[15px]/5 font-semibold"
    >
      <span role="alert">{text}</span>
      <button
        type="button"
        onClick={(event) => {
          // This button goes away.
          event.currentTarget
            .closest<HTMLElement>("[role=dialog]")
            ?.focus({ preventScroll: true })
          onRetry()
        }}
        className="relative h-9 cursor-pointer rounded-full bg-white/15 px-4 text-sm/5 font-bold outline-offset-2 outline-white transition-colors duration-150 hover:bg-white/25 focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-1"
      >
        {retry}
      </button>
    </div>
  )
}

type Point = { x: number; y: number }

/**
 * Zoom and drag for the picture in view, and a swipe to the one beside it, or
 * down to close. It writes to the elements, not to the state, so a picture
 * follows the finger without a render.
 */
function useGestures(
  stageRef: React.RefObject<HTMLDivElement | null>,
  item: MediaItem | undefined,
  canGo: (by: 1 | -1) => boolean,
  go: (by: 1 | -1) => void,
  close: () => void
) {
  const viewRef = React.useRef({ scale: 1, x: 0, y: 0 })
  const [isZoomed, setZoomed] = React.useState(false)
  const id = item?.id
  const [lastId, setLastId] = React.useState(id)
  if (id !== lastId) {
    setLastId(id)
    setZoomed(false)
  }

  const getImage = () =>
    stageRef.current?.querySelector<HTMLElement>(
      "[data-current] [data-slot=media-viewer-image]"
    ) ?? null

  /** The middle of the picture without its zoom, and that of the screen. */
  const getMiddles = (image: HTMLElement, stage: HTMLElement) => {
    const around = image.offsetParent!.getBoundingClientRect()
    const box = stage.getBoundingClientRect()
    return {
      image: {
        x: around.left + image.offsetLeft + image.offsetWidth / 2,
        y: around.top + image.offsetTop + image.offsetHeight / 2,
      },
      stage: { x: box.left + box.width / 2, y: box.top + box.height / 2 },
    }
  }

  const show = (next: { scale: number } & Point, moves = false) => {
    const image = getImage()
    const stage = stageRef.current
    if (!image || !stage) return
    const scale = clamp(next.scale, 1, maxZoom)
    // Its edges stay outside of the screen, or it stays in the middle.
    const middles = getMiddles(image, stage)
    const keep = (axis: "x" | "y", size: number, room: number) => {
      const free = Math.max(0, (size * scale - room) / 2)
      const off = middles.image[axis] - middles.stage[axis]
      return scale === 1 ? 0 : clamp(next[axis], -free - off, free - off)
    }
    const view = {
      scale,
      x: keep("x", image.offsetWidth, stage.clientWidth),
      y: keep("y", image.offsetHeight, stage.clientHeight),
    }
    viewRef.current = view
    const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches
    image.style.transition = moves && !isCalm ? "transform 250ms ease-out" : ""
    image.style.transform =
      scale === 1
        ? ""
        : `translate(${view.x}px, ${view.y}px) scale(${view.scale})`
    setZoomed(scale > 1)
  }

  /** What is under the point stays under it. */
  const zoomTo = (scale: number, point?: Point, moves = true) => {
    const image = getImage()
    const stage = stageRef.current
    if (!image || !stage) return
    const view = viewRef.current
    const next = clamp(scale, 1, maxZoom)
    const middle = getMiddles(image, stage).image
    const at = point ?? middle
    const grown = next / view.scale
    show(
      {
        scale: next,
        x: at.x - middle.x - (at.x - middle.x - view.x) * grown,
        y: at.y - middle.y - (at.y - middle.y - view.y) * grown,
      },
      moves
    )
  }

  // The next picture starts at its own size, and so does this one later.
  React.useLayoutEffect(() => {
    const stage = stageRef.current
    viewRef.current = { scale: 1, x: 0, y: 0 }
    return () =>
      stage
        ?.querySelectorAll<HTMLElement>("[data-slot=media-viewer-image]")
        .forEach((image) => {
          image.style.transform = ""
          image.style.transition = ""
        })
  }, [id, stageRef])

  const finger = React.useRef({
    points: new Map<number, Point>(),
    start: { x: 0, y: 0 },
    drag: null as "pan" | "side" | "down" | null,
    last: { x: 0, y: 0, time: 0 },
    speed: { x: 0, y: 0 },
    tap: { x: 0, y: 0, time: 0 },
    isPinch: false,
  })

  const setDrag = (x: number, y: number) => {
    const stage = stageRef.current!
    stage.style.setProperty("--drag-x", `${x}px`)
    stage.style.setProperty("--drag-y", `${y}px`)
    // The page shows through while it is pulled down.
    const overlay = stage.closest("[role=dialog]")
      ?.previousElementSibling as HTMLElement | null
    overlay?.style.setProperty(
      "--viewer-dim",
      `${1 - Math.min(0.6, y / stage.clientHeight)}`
    )
  }

  const hasBeside = (toLeft: boolean) => {
    const isRtl = getComputedStyle(stageRef.current!).direction === "rtl"
    return canGo(toLeft !== isRtl ? 1 : -1)
  }

  const settle = () => {
    const stage = stageRef.current
    if (!stage) return
    delete stage.dataset.dragging
    setDrag(0, 0)
  }

  const onDown = React.useEffectEvent((event: PointerEvent) => {
    const hand = finger.current
    if (event.button !== 0 || (event.target as Element).closest(pressable))
      return
    const point = { x: event.clientX, y: event.clientY }
    if (hand.points.size === 0) {
      hand.start = point
      hand.last = { ...point, time: event.timeStamp }
      hand.speed = { x: 0, y: 0 }
      hand.drag = null
      hand.isPinch = false
    }
    hand.points.set(event.pointerId, point)
    if (hand.points.size === 2 && item?.type === "image") {
      hand.isPinch = true
      hand.drag = null
      settle()
    }
  })

  const onMove = React.useEffectEvent((event: PointerEvent) => {
    const hand = finger.current
    const before = hand.points.get(event.pointerId)
    const stage = stageRef.current
    if (!before || !stage) return
    const point = { x: event.clientX, y: event.clientY }

    if (hand.isPinch) {
      const other = [...hand.points].find(([id]) => id !== event.pointerId)?.[1]
      hand.points.set(event.pointerId, point)
      if (!other) return
      const getDistance = (a: Point, b: Point) =>
        Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
      const view = viewRef.current
      viewRef.current = {
        ...view,
        x: view.x + (point.x - before.x) / 2,
        y: view.y + (point.y - before.y) / 2,
      }
      show(viewRef.current)
      return zoomTo(
        (viewRef.current.scale * getDistance(point, other)) /
          getDistance(before, other),
        { x: (point.x + other.x) / 2, y: (point.y + other.y) / 2 },
        false
      )
    }

    hand.points.set(event.pointerId, point)
    const moved = { x: point.x - hand.start.x, y: point.y - hand.start.y }
    if (!hand.drag) {
      if (Math.hypot(moved.x, moved.y) < 8) return
      const isTouch = event.pointerType !== "mouse"
      const isSide = Math.abs(moved.x) > Math.abs(moved.y)
      hand.drag =
        viewRef.current.scale > 1
          ? "pan"
          : !isTouch
            ? null
            : isSide
              ? "side"
              : moved.y > 0
                ? "down"
                : null
      if (!hand.drag) return
      stage.dataset.dragging = ""
      stage.setPointerCapture(event.pointerId)
    }

    const time = event.timeStamp - hand.last.time
    if (time > 0)
      hand.speed = {
        x: (point.x - hand.last.x) / time,
        y: (point.y - hand.last.y) / time,
      }
    hand.last = { ...point, time: event.timeStamp }

    if (hand.drag === "pan") {
      const view = viewRef.current
      show({
        ...view,
        x: view.x + point.x - before.x,
        y: view.y + point.y - before.y,
      })
    } else if (hand.drag === "side")
      // At the first and the last one it holds back.
      setDrag(hasBeside(moved.x < 0) ? moved.x : moved.x / 4, 0)
    else setDrag(0, Math.max(0, moved.y))
  })

  const onUp = React.useEffectEvent((event: PointerEvent) => {
    const hand = finger.current
    const stage = stageRef.current
    if (!hand.points.delete(event.pointerId) || !stage) return
    // The finger that is left does not start something new.
    if (hand.points.size > 0) return
    const { drag, start, speed, isPinch } = hand
    hand.drag = null
    const moved = { x: event.clientX - start.x, y: event.clientY - start.y }
    const isGone = event.type === "pointercancel"

    if (!drag) {
      if (isPinch || isGone || Math.hypot(moved.x, moved.y) >= 8) return
      // Twice in the same place.
      const { tap } = hand
      const isSecond =
        event.timeStamp - tap.time < 300 &&
        Math.hypot(event.clientX - tap.x, event.clientY - tap.y) < 30
      hand.tap = isSecond
        ? { x: 0, y: 0, time: 0 }
        : { x: event.clientX, y: event.clientY, time: event.timeStamp }
      if (isSecond && item?.type === "image")
        zoomTo(viewRef.current.scale > 1 ? 1 : 2.5, {
          x: event.clientX,
          y: event.clientY,
        })
      return
    }

    const isFresh = event.timeStamp - hand.last.time < 100
    if (drag === "side" && !isGone) {
      const isRtl = getComputedStyle(stage).direction === "rtl"
      const isFlick = isFresh && Math.abs(speed.x) > 0.4
      if (isFlick || Math.abs(moved.x) > stage.clientWidth / 3) {
        const toLeft = (isFlick ? speed.x : moved.x) < 0
        go(toLeft !== isRtl ? 1 : -1)
      }
    }
    if (drag === "down" && !isGone) {
      const isFlick = isFresh && speed.y > 0.5
      if (isFlick || moved.y > stage.clientHeight / 5) {
        close()
        // It fades from where it is. The app may also keep it open.
        return void setTimeout(() => {
          if (stage.isConnected) settle()
        }, 300)
      }
    }
    settle()
  })

  const onWheel = React.useEffectEvent((event: WheelEvent) => {
    if (item?.type !== "image") return
    event.preventDefault()
    // A mouse says lines or a hundred pixels, a pinch on a trackpad only a few.
    const amount = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY
    const by = Math.exp(
      clamp(-amount, -100, 100) * (event.ctrlKey ? 0.01 : 0.003)
    )
    zoomTo(
      viewRef.current.scale * by,
      { x: event.clientX, y: event.clientY },
      false
    )
  })

  React.useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    stage.addEventListener("pointerdown", onDown)
    stage.addEventListener("pointermove", onMove)
    stage.addEventListener("pointerup", onUp)
    stage.addEventListener("pointercancel", onUp)
    // React's own listener cannot keep the page from zooming.
    stage.addEventListener("wheel", onWheel, { passive: false })
    return () => {
      stage.removeEventListener("pointerdown", onDown)
      stage.removeEventListener("pointermove", onMove)
      stage.removeEventListener("pointerup", onUp)
      stage.removeEventListener("pointercancel", onUp)
      stage.removeEventListener("wheel", onWheel)
    }
  }, [stageRef])

  return {
    isZoomed,
    by: (factor: number) => zoomTo(viewRef.current.scale * factor),
    reset: () => zoomTo(1),
    pan: (x: number, y: number) => {
      const view = viewRef.current
      show({ ...view, x: view.x + x, y: view.y + y }, true)
    },
  }
}

export {
  MediaViewer,
  type MediaItem,
  type MediaViewerLabels,
  type MediaViewerProps,
}
