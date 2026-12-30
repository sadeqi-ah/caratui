"use client"

import * as React from "react"

import { Button } from "@/registry/carat/ui/button"
import { MediaViewer, type MediaItem } from "@/registry/carat/ui/media-viewer"

const items: MediaItem[] = [
  {
    id: "lake",
    type: "image",
    src: "/examples/lake.jpg",
    alt: "دریاچه زیر آفتاب عصر",
    title: "دریاچه",
    description: "سارا، امروز ساعت ۱۸:۰۸",
    downloadName: "lake.jpg",
  },
  {
    id: "hills",
    type: "video",
    src: "/examples/hills.webm",
    poster: "/examples/hills.jpg",
    alt: "خورشید روی تپه‌ها",
    title: "از هتل",
    description: "سارا، امروز ساعت ۱۸:۱۰",
    downloadName: "hills.webm",
  },
]

const number = new Intl.NumberFormat("fa-IR")
const two = new Intl.NumberFormat("fa-IR", { minimumIntegerDigits: 2 })

export default function MediaViewerPersianExample() {
  const [open, setOpen] = React.useState(false)

  return (
    <div dir="rtl" lang="fa">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        دیدن عکس‌ها
      </Button>
      <MediaViewer
        dir="rtl"
        items={items}
        open={open}
        onOpenChange={setOpen}
        formatTime={(seconds) =>
          `${number.format(Math.floor(seconds / 60))}:${two.format(Math.round(seconds) % 60)}`
        }
        labels={{
          title: "رسانه",
          close: "بستن",
          download: "دانلود",
          previous: "قبلی",
          next: "بعدی",
          count: (index, count) =>
            `${number.format(index)} از ${number.format(count)}`,
          loading: "در حال بارگذاری",
          imageFailed: "این عکس باز نشد",
          videoFailed: "این ویدئو باز نشد",
          retry: "دوباره",
          play: "پخش",
          pause: "توقف",
          position: "جای پخش",
          mute: "بی‌صدا",
          unmute: "با صدا",
          fullScreen: "تمام صفحه",
          exitFullScreen: "خروج از تمام صفحه",
        }}
      />
    </div>
  )
}
