"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { Button } from "@/registry/carat/ui/button"

type CarouselContextValue = {
  setScroller: (scroller: HTMLElement | null) => void
  index: number
  count: number
  scrollTo: (index: number) => void
}

const CarouselContext = React.createContext<CarouselContextValue | null>(null)

function useCarousel() {
  const context = React.useContext(CarouselContext)
  if (!context) throw new Error("This part must be used within a Carousel.")
  return context
}

// How far to scroll for each stop. The last slides may share one, when they are
// all in view at the end.
function getStops(scroller: HTMLElement) {
  const style = getComputedStyle(scroller)
  const isRtl = style.direction === "rtl"
  const padding = parseFloat(style.scrollPaddingInlineStart) || 0
  const view = scroller.getBoundingClientRect()
  const scrolled = Math.abs(scroller.scrollLeft)
  const end = scroller.scrollWidth - scroller.clientWidth

  const stops: number[] = []
  for (const slide of scroller.children) {
    const box = slide.getBoundingClientRect()
    const start = isRtl ? view.right - box.right : box.left - view.left
    const stop = Math.min(end, Math.max(0, start + scrolled - padding))
    if (!stops.length || stop - stops[stops.length - 1] > 1) stops.push(stop)
  }
  return { stops, scrolled, isRtl }
}

/**
 * Slides to swipe through. It never moves by itself. Name it with an
 * aria-label.
 */
function Carousel({ className, ...props }: React.ComponentProps<"section">) {
  const [scroller, setScroller] = React.useState<HTMLElement | null>(null)
  const [{ index, count }, setPosition] = React.useState({ index: 0, count: 0 })

  React.useEffect(() => {
    if (!scroller) return
    let frame = 0

    const update = () => {
      frame = 0
      const { stops, scrolled } = getStops(scroller)
      let index = 0
      stops.forEach((stop, i) => {
        if (Math.abs(stop - scrolled) < Math.abs(stops[index] - scrolled))
          index = i
      })
      setPosition((last) =>
        last.index === index && last.count === stops.length
          ? last
          : { index, count: stops.length }
      )
    }
    const schedule = () => {
      frame ||= requestAnimationFrame(update)
    }

    const resizes = new ResizeObserver(schedule)
    const observe = () => {
      resizes.disconnect()
      resizes.observe(scroller)
      for (const slide of scroller.children) resizes.observe(slide)
    }
    const slides = new MutationObserver(() => {
      observe()
      schedule()
    })
    observe()
    slides.observe(scroller, { childList: true })
    scroller.addEventListener("scroll", schedule, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      resizes.disconnect()
      slides.disconnect()
      scroller.removeEventListener("scroll", schedule)
    }
  }, [scroller])

  const context = React.useMemo(
    () => ({
      setScroller,
      index,
      count,
      scrollTo: (next: number) => {
        if (!scroller) return
        const { stops, isRtl } = getStops(scroller)
        const stop = stops[Math.min(stops.length - 1, Math.max(0, next))]
        if (stop === undefined) return
        scroller.scrollTo({
          left: isRtl ? -stop : stop,
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        })
      },
    }),
    [scroller, index, count]
  )

  return (
    <CarouselContext.Provider value={context}>
      <section
        data-slot="carousel"
        aria-roledescription="carousel"
        className={cn("flex w-full min-w-0 flex-col gap-3", className)}
        {...props}
      />
    </CarouselContext.Provider>
  )
}

const SlideContext = React.createContext("")

/**
 * Holds the slides. To let them run to the edge of the screen, give it a
 * negative margin with the same padding and scroll padding, such as
 * "-mx-4 scroll-px-4 px-4".
 */
function CarouselContent({
  className,
  children,
  onKeyDown,
  ...props
}: Omit<React.ComponentProps<"div">, "ref">) {
  const { setScroller, index, scrollTo } = useCarousel()
  const slides = React.Children.toArray(children)

  return (
    <div
      {...props}
      ref={setScroller}
      data-slot="carousel-content"
      tabIndex={0}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || event.target !== event.currentTarget)
          return
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
        const isRtl =
          getComputedStyle(event.currentTarget).direction === "rtl"
        event.preventDefault()
        scrollTo(index + ((event.key === "ArrowRight") !== isRtl ? 1 : -1))
      }}
      className={cn(
        "relative flex snap-x snap-mandatory [scrollbar-width:none] gap-3 overflow-x-auto overscroll-x-contain rounded-[var(--radius-card,24px)] outline-offset-2 outline-ring focus-visible:outline-2 [&::-webkit-scrollbar]:hidden",
        className
      )}
    >
      {slides.map((slide, i) => (
        <SlideContext.Provider
          key={React.isValidElement(slide) ? slide.key : i}
          value={`${i + 1} / ${slides.length}`}
        >
          {slide}
        </SlideContext.Provider>
      ))}
    </div>
  )
}

/** As wide as the carousel. Use "basis-5/6" to let the next one peek. */
function CarouselItem({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="carousel-item"
      role="group"
      aria-roledescription="slide"
      aria-label={React.useContext(SlideContext)}
      className={cn("min-w-0 shrink-0 grow-0 basis-full snap-start", className)}
      {...props}
    />
  )
}

/** The dots and the buttons. On touch screens only the dots, in the middle. */
function CarouselControls({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="carousel-controls"
      className={cn(
        "flex min-h-2 items-center gap-2 pointer-coarse:justify-center",
        className
      )}
      {...props}
    />
  )
}

/** Dots for up to six stops, and a number such as 3 / 9 for more. */
function CarouselDots({ className, ...props }: React.ComponentProps<"div">) {
  const { index, count } = useCarousel()
  if (count < 2) return null

  return (
    <div
      data-slot="carousel-dots"
      className={cn(
        "me-auto flex items-center gap-2 text-[13px]/[18px] font-semibold text-muted-foreground tabular-nums pointer-coarse:me-0",
        className
      )}
      {...props}
    >
      {count > 6
        ? `${index + 1} / ${count}`
        : Array.from({ length: count }, (_, i) => (
            <span
              key={i}
              aria-hidden
              className={cn(
                "h-2 rounded-full transition-[width,background-color] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] motion-reduce:transition-none",
                i === index ? "w-5 bg-primary" : "w-2 bg-secondary"
              )}
            />
          ))}
    </div>
  )
}

type StepButtonProps = Omit<React.ComponentProps<typeof Button>, "children">

function CarouselPrevious({ className, ...props }: StepButtonProps) {
  const { index, scrollTo } = useCarousel()

  return (
    <Button
      type="button"
      data-slot="carousel-previous"
      size="icon-sm"
      variant="secondary"
      aria-label="Previous"
      disabled={index === 0}
      onClick={() => scrollTo(index - 1)}
      className={cn("pointer-coarse:hidden", className)}
      {...props}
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
    </Button>
  )
}

function CarouselNext({ className, ...props }: StepButtonProps) {
  const { index, count, scrollTo } = useCarousel()

  return (
    <Button
      type="button"
      data-slot="carousel-next"
      size="icon-sm"
      variant="secondary"
      aria-label="Next"
      disabled={index >= count - 1}
      onClick={() => scrollTo(index + 1)}
      className={cn("pointer-coarse:hidden", className)}
      {...props}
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
    </Button>
  )
}

export {
  Carousel,
  CarouselContent,
  CarouselControls,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
}
