import { AppIcon } from "@/registry/carat/components/app-icon"

export default function AppIconExample() {
  return (
    <div className="flex items-center gap-4">
      <AppIcon name="Example Swap" />
      <AppIcon name="Example Gift" size="lg" />
    </div>
  )
}
