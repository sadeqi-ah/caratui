import {
  ArrowRight01Icon,
  ArrowUp02Icon,
  Copy01Icon,
  Loading03Icon,
  Search01Icon,
} from "@hugeicons/core-free-icons"
import {
  ArrowUpIcon as PhosphorArrowUp,
  CaretRightIcon,
  CopyIcon as PhosphorCopy,
  MagnifyingGlassIcon,
  SpinnerIcon,
} from "@phosphor-icons/react"
import {
  RiArrowRightSLine,
  RiArrowUpLine,
  RiFileCopyLine,
  RiLoaderLine,
  RiSearchLine,
} from "@remixicon/react"
import {
  IconArrowUp,
  IconChevronRight,
  IconCopy,
  IconLoader,
  IconSearch,
} from "@tabler/icons-react"
import {
  ArrowUpIcon,
  ChevronRightIcon,
  CopyIcon,
  Loader2Icon,
  SearchIcon,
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
  Search01Icon,
}

export const componentIcons = {
  lucide: {
    ArrowUpIcon,
    ChevronRightIcon,
    CopyIcon,
    Loader2Icon,
    SearchIcon,
  },
  tabler: {
    IconArrowUp,
    IconChevronRight,
    IconCopy,
    IconLoader,
    IconSearch,
  },
  phosphor: {
    ArrowUpIcon: PhosphorArrowUp,
    CaretRightIcon,
    CopyIcon: PhosphorCopy,
    MagnifyingGlassIcon,
    SpinnerIcon,
  },
  remixicon: {
    RiArrowRightSLine,
    RiArrowUpLine,
    RiFileCopyLine,
    RiLoaderLine,
    RiSearchLine,
  },
}
