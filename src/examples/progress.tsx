import { Progress, ProgressCircle } from "@/registry/carat/ui/progress"

export default function ProgressExample() {
  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-8">
      <Progress aria-label="Download" value={75} className="w-full" />
      <ProgressCircle aria-label="Download" size="lg" value={75} />
    </div>
  )
}
