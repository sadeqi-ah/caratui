import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/carat/ui/accordion"

export default function AccordionExample() {
  return (
    <Accordion
      type="single"
      collapsible
      defaultValue="fee"
      className="w-full max-w-md"
    >
      <AccordionItem value="fee">
        <AccordionTrigger>What does a transfer cost?</AccordionTrigger>
        <AccordionContent>
          About 0.05 GRAM, whatever the amount is.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="time">
        <AccordionTrigger>How long does it take?</AccordionTrigger>
        <AccordionContent>Around five seconds.</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
