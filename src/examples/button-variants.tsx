import { Button } from "@/registry/carat/ui/button"

export default function ButtonVariantsExample() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button>Default</Button>
      <Button variant="soft">Soft</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="link">Link</Button>
      <Button variant="destructive">Destructive</Button>
    </div>
  )
}
