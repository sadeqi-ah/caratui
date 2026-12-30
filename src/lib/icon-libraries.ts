// Each from its own file. The main file of the package holds every icon at once,
// and all of them would go to every page in development.
import Alert02Icon from "@hugeicons/core-free-icons/Alert02Icon"
import AlertCircleIcon from "@hugeicons/core-free-icons/AlertCircleIcon"
import ArrowDataTransferVerticalIcon from "@hugeicons/core-free-icons/ArrowDataTransferVerticalIcon"
import ArrowDown01Icon from "@hugeicons/core-free-icons/ArrowDown01Icon"
import ArrowDown02Icon from "@hugeicons/core-free-icons/ArrowDown02Icon"
import ArrowLeft01Icon from "@hugeicons/core-free-icons/ArrowLeft01Icon"
import ArrowLeft02Icon from "@hugeicons/core-free-icons/ArrowLeft02Icon"
import ArrowRight01Icon from "@hugeicons/core-free-icons/ArrowRight01Icon"
import ArrowUp01Icon from "@hugeicons/core-free-icons/ArrowUp01Icon"
import ArrowUp02Icon from "@hugeicons/core-free-icons/ArrowUp02Icon"
import Calendar03Icon from "@hugeicons/core-free-icons/Calendar03Icon"
import Cancel01Icon from "@hugeicons/core-free-icons/Cancel01Icon"
import CheckmarkCircle02Icon from "@hugeicons/core-free-icons/CheckmarkCircle02Icon"
import Clock01Icon from "@hugeicons/core-free-icons/Clock01Icon"
import ColorPickerIcon from "@hugeicons/core-free-icons/ColorPickerIcon"
import Copy01Icon from "@hugeicons/core-free-icons/Copy01Icon"
import CreditCardIcon from "@hugeicons/core-free-icons/CreditCardIcon"
import DashboardSquare01Icon from "@hugeicons/core-free-icons/DashboardSquare01Icon"
import Delete02Icon from "@hugeicons/core-free-icons/Delete02Icon"
import Download01Icon from "@hugeicons/core-free-icons/Download01Icon"
import Download04Icon from "@hugeicons/core-free-icons/Download04Icon"
import FaceIdIcon from "@hugeicons/core-free-icons/FaceIdIcon"
import File02Icon from "@hugeicons/core-free-icons/File02Icon"
import FilterHorizontalIcon from "@hugeicons/core-free-icons/FilterHorizontalIcon"
import Folder01Icon from "@hugeicons/core-free-icons/Folder01Icon"
import FullScreenIcon from "@hugeicons/core-free-icons/FullScreenIcon"
import Globe02Icon from "@hugeicons/core-free-icons/Globe02Icon"
import Image02Icon from "@hugeicons/core-free-icons/Image02Icon"
import InformationCircleIcon from "@hugeicons/core-free-icons/InformationCircleIcon"
import LayoutThreeColumnIcon from "@hugeicons/core-free-icons/LayoutThreeColumnIcon"
import Loading03Icon from "@hugeicons/core-free-icons/Loading03Icon"
import Logout03Icon from "@hugeicons/core-free-icons/Logout03Icon"
import Menu01Icon from "@hugeicons/core-free-icons/Menu01Icon"
import MinimizeScreenIcon from "@hugeicons/core-free-icons/MinimizeScreenIcon"
import MinusSignIcon from "@hugeicons/core-free-icons/MinusSignIcon"
import Moon02Icon from "@hugeicons/core-free-icons/Moon02Icon"
import MoreHorizontalIcon from "@hugeicons/core-free-icons/MoreHorizontalIcon"
import Notification03Icon from "@hugeicons/core-free-icons/Notification03Icon"
import PackageIcon from "@hugeicons/core-free-icons/PackageIcon"
import PencilEdit02Icon from "@hugeicons/core-free-icons/PencilEdit02Icon"
import PlusSignIcon from "@hugeicons/core-free-icons/PlusSignIcon"
import QrCodeIcon from "@hugeicons/core-free-icons/QrCodeIcon"
import RefreshIcon from "@hugeicons/core-free-icons/RefreshIcon"
import SparklesIcon from "@hugeicons/core-free-icons/SparklesIcon"
import ThumbsDownIcon from "@hugeicons/core-free-icons/ThumbsDownIcon"
import ThumbsUpIcon from "@hugeicons/core-free-icons/ThumbsUpIcon"
import Search01Icon from "@hugeicons/core-free-icons/Search01Icon"
import Settings02Icon from "@hugeicons/core-free-icons/Settings02Icon"
import Share08Icon from "@hugeicons/core-free-icons/Share08Icon"
import SidebarLeftIcon from "@hugeicons/core-free-icons/SidebarLeftIcon"
import SquareLock02Icon from "@hugeicons/core-free-icons/SquareLock02Icon"
import Tick02Icon from "@hugeicons/core-free-icons/Tick02Icon"
import UnfoldMoreIcon from "@hugeicons/core-free-icons/UnfoldMoreIcon"
import Upload04Icon from "@hugeicons/core-free-icons/Upload04Icon"
import UserMultiple02Icon from "@hugeicons/core-free-icons/UserMultiple02Icon"
import FingerPrintIcon from "@hugeicons/core-free-icons/FingerPrintIcon"
import LaptopIcon from "@hugeicons/core-free-icons/LaptopIcon"
import Mail01Icon from "@hugeicons/core-free-icons/Mail01Icon"
import SmartPhone01Icon from "@hugeicons/core-free-icons/SmartPhone01Icon"
import UserIcon from "@hugeicons/core-free-icons/UserIcon"
import ViewIcon from "@hugeicons/core-free-icons/ViewIcon"
import ViewOffSlashIcon from "@hugeicons/core-free-icons/ViewOffSlashIcon"
import VolumeHighIcon from "@hugeicons/core-free-icons/VolumeHighIcon"
import VolumeOffIcon from "@hugeicons/core-free-icons/VolumeOffIcon"
import Wallet01Icon from "@hugeicons/core-free-icons/Wallet01Icon"
import ArrowTurnBackwardIcon from "@hugeicons/core-free-icons/ArrowTurnBackwardIcon"
import Call02Icon from "@hugeicons/core-free-icons/Call02Icon"
import Mic01Icon from "@hugeicons/core-free-icons/Mic01Icon"
import NotificationOff01Icon from "@hugeicons/core-free-icons/NotificationOff01Icon"
import PauseIcon from "@hugeicons/core-free-icons/PauseIcon"
import PinIcon from "@hugeicons/core-free-icons/PinIcon"
import PlayIcon from "@hugeicons/core-free-icons/PlayIcon"
import SmileIcon from "@hugeicons/core-free-icons/SmileIcon"
import TickDouble02Icon from "@hugeicons/core-free-icons/TickDouble02Icon"

/** Shown in this order. The first one is the recommended default. */
export const iconLibraries = {
  hugeicons: "Hugeicons",
  lucide: "Lucide",
  tabler: "Tabler",
  phosphor: "Phosphor",
  remixicon: "Remix",
} as const

export type IconLibraryName = keyof typeof iconLibraries

/** Every icon this site renders. Add new ones here and to all four in other-icons. */
export const hugeicons = {
  Download01Icon,
  FingerPrintIcon,
  FullScreenIcon,
  LaptopIcon,
  Mail01Icon,
  MinimizeScreenIcon,
  SmartPhone01Icon,
  UserIcon,
  Upload04Icon,
  RefreshIcon,
  SparklesIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
  MinusSignIcon,
  Image02Icon,
  Folder01Icon,
  File02Icon,
  ColorPickerIcon,
  Clock01Icon,
  CreditCardIcon,
  QrCodeIcon,
  ViewIcon,
  ViewOffSlashIcon,
  DashboardSquare01Icon,
  Download04Icon,
  FilterHorizontalIcon,
  LayoutThreeColumnIcon,
  Logout03Icon,
  PackageIcon,
  UnfoldMoreIcon,
  UserMultiple02Icon,
  Alert02Icon,
  AlertCircleIcon,
  ArrowDataTransferVerticalIcon,
  ArrowDown01Icon,
  ArrowDown02Icon,
  ArrowLeft01Icon,
  ArrowLeft02Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  ArrowUp02Icon,
  Cancel01Icon,
  Calendar03Icon,
  CheckmarkCircle02Icon,
  Copy01Icon,
  Delete02Icon,
  FaceIdIcon,
  Globe02Icon,
  InformationCircleIcon,
  Loading03Icon,
  Menu01Icon,
  Moon02Icon,
  MoreHorizontalIcon,
  Notification03Icon,
  PencilEdit02Icon,
  PlusSignIcon,
  Search01Icon,
  Settings02Icon,
  Share08Icon,
  SidebarLeftIcon,
  SquareLock02Icon,
  Tick02Icon,
  VolumeHighIcon,
  VolumeOffIcon,
  Wallet01Icon,
  ArrowTurnBackwardIcon,
  Call02Icon,
  Mic01Icon,
  NotificationOff01Icon,
  PauseIcon,
  PinIcon,
  PlayIcon,
  SmileIcon,
  TickDouble02Icon,
}
