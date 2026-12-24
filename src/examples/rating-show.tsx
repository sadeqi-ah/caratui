import { Rating } from "@/registry/carat/ui/rating"

export default function RatingShowExample() {
  return (
    <div className="flex items-center gap-2 text-[13px]/[18px] font-medium text-muted-foreground">
      <Rating value={4.6} />
      <span className="text-[15px]/5 font-bold text-foreground">4.6</span>
      128 reviews
    </div>
  )
}
