import {
  ArrowRight01Icon,
  ArrowUp02Icon,
  Copy01Icon,
  Loading03Icon,
} from "@hugeicons/core-free-icons"
import {
  ArrowUpIcon as PhosphorArrowUp,
  CaretRightIcon,
  CopyIcon as PhosphorCopy,
  SpinnerIcon,
} from "@phosphor-icons/react"
import {
  RiArrowRightSLine,
  RiArrowUpLine,
  RiFileCopyLine,
  RiLoaderLine,
} from "@remixicon/react"
import {
  IconArrowUp,
  IconChevronRight,
  IconCopy,
  IconLoader,
} from "@tabler/icons-react"
import {
  ArrowUpIcon,
  ChevronRightIcon,
  CopyIcon,
  Loader2Icon,
} from "lucide-react"

/** Shown in this order. The first one is the recommended default. */
export const iconLibraries = {
  hugeicons: "Hugeicons",
  lucide: "Lucide",
  tabler: "Tabler",
  phosphor: "Phosphor",
  remixicon: "Remix",
} as const

export type IconLibraryName = keyof typeof iconLibraries

/** Every icon this site renders, by library. Add new ones to all five. */
export const hugeicons = {
  ArrowRight01Icon,
  ArrowUp02Icon,
  Copy01Icon,
  Loading03Icon,
}

export const componentIcons = {
  lucide: { ArrowUpIcon, ChevronRightIcon, CopyIcon, Loader2Icon },
  tabler: { IconArrowUp, IconChevronRight, IconCopy, IconLoader },
  phosphor: {
    ArrowUpIcon: PhosphorArrowUp,
    CaretRightIcon,
    CopyIcon: PhosphorCopy,
    SpinnerIcon,
  },
  remixicon: { RiArrowRightSLine, RiArrowUpLine, RiFileCopyLine, RiLoaderLine },
}
