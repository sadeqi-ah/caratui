import {
  Timeline,
  TimelineDescription,
  TimelineItem,
  TimelineTitle,
} from "@/registry/carat/ui/timeline"

export default function TimelinePersianExample() {
  return (
    <Timeline dir="rtl" lang="fa" className="max-w-xs">
      <TimelineItem>
        <TimelineTitle>فاکتور فرستاده شد</TimelineTitle>
        <TimelineDescription>۲۱ آذر، ۰۹:۴۱</TimelineDescription>
      </TimelineItem>
      <TimelineItem status="failed" statusLabel="ناموفق">
        <TimelineTitle>پرداخت انجام نشد</TimelineTitle>
        <TimelineDescription>موجودی کافی نبود</TimelineDescription>
      </TimelineItem>
      <TimelineItem status="current" statusLabel="در حال انجام">
        <TimelineTitle>در انتظار پرداخت دوباره</TimelineTitle>
        <TimelineDescription>تا فردا فرصت هست</TimelineDescription>
      </TimelineItem>
    </Timeline>
  )
}
