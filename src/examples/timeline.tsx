import {
  Timeline,
  TimelineDescription,
  TimelineItem,
  TimelineTitle,
} from "@/registry/carat/ui/timeline"

export default function TimelineExample() {
  return (
    <Timeline className="max-w-xs">
      <TimelineItem>
        <TimelineTitle>Invoice sent</TimelineTitle>
        <TimelineDescription>12 Dec, 09:41</TimelineDescription>
      </TimelineItem>
      <TimelineItem>
        <TimelineTitle>Paid by Sara Lind</TimelineTitle>
        <TimelineDescription>12 Dec, 14:20, 540 USDT</TimelineDescription>
      </TimelineItem>
      <TimelineItem status="current">
        <TimelineTitle>Waiting for the network</TimelineTitle>
        <TimelineDescription>About 10 seconds left</TimelineDescription>
      </TimelineItem>
      <TimelineItem status="upcoming">
        <TimelineTitle>In your wallet</TimelineTitle>
      </TimelineItem>
    </Timeline>
  )
}
