import {
  ArrowDown02Icon,
  ArrowRight01Icon,
  ArrowUp02Icon,
  Copy01Icon,
  Globe02Icon,
  Loading03Icon,
  Notification03Icon,
  Search01Icon,
  SquareLock02Icon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons"
import {
  ArrowDownIcon as PhosphorArrowDown,
  ArrowUpIcon as PhosphorArrowUp,
  BellIcon as PhosphorBell,
  CaretRightIcon,
  CopyIcon as PhosphorCopy,
  GlobeIcon as PhosphorGlobe,
  LockIcon as PhosphorLock,
  MagnifyingGlassIcon,
  SpinnerIcon,
  WalletIcon as PhosphorWallet,
} from "@phosphor-icons/react"
import {
  RiArrowDownLine,
  RiArrowRightSLine,
  RiArrowUpLine,
  RiFileCopyLine,
  RiGlobalLine,
  RiLoaderLine,
  RiLockLine,
  RiNotification3Line,
  RiSearchLine,
  RiWalletLine,
} from "@remixicon/react"
import {
  IconArrowDown,
  IconArrowUp,
  IconBell,
  IconChevronRight,
  IconCopy,
  IconLoader,
  IconLock,
  IconSearch,
  IconWallet,
  IconWorld,
} from "@tabler/icons-react"
import {
  ArrowDownIcon,
  ArrowUpIcon,
  BellIcon,
  ChevronRightIcon,
  CopyIcon,
  GlobeIcon,
  Loader2Icon,
  LockIcon,
  SearchIcon,
  WalletIcon,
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
  ArrowDown02Icon,
  ArrowRight01Icon,
  ArrowUp02Icon,
  Copy01Icon,
  Globe02Icon,
  Loading03Icon,
  Notification03Icon,
  Search01Icon,
  SquareLock02Icon,
  Wallet01Icon,
}

export const componentIcons = {
  lucide: {
    ArrowDownIcon,
    ArrowUpIcon,
    BellIcon,
    ChevronRightIcon,
    CopyIcon,
    GlobeIcon,
    Loader2Icon,
    LockIcon,
    SearchIcon,
    WalletIcon,
  },
  tabler: {
    IconArrowDown,
    IconArrowUp,
    IconBell,
    IconChevronRight,
    IconCopy,
    IconLoader,
    IconLock,
    IconSearch,
    IconWallet,
    IconWorld,
  },
  phosphor: {
    ArrowDownIcon: PhosphorArrowDown,
    ArrowUpIcon: PhosphorArrowUp,
    BellIcon: PhosphorBell,
    CaretRightIcon,
    CopyIcon: PhosphorCopy,
    GlobeIcon: PhosphorGlobe,
    LockIcon: PhosphorLock,
    MagnifyingGlassIcon,
    SpinnerIcon,
    WalletIcon: PhosphorWallet,
  },
  remixicon: {
    RiArrowDownLine,
    RiArrowRightSLine,
    RiArrowUpLine,
    RiFileCopyLine,
    RiGlobalLine,
    RiLoaderLine,
    RiLockLine,
    RiNotification3Line,
    RiSearchLine,
    RiWalletLine,
  },
}
