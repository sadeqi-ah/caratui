import { Tree } from "@/registry/carat/ui/tree"

const files = [
  {
    id: "invoices",
    label: "Invoices",
    children: [
      {
        id: "2026",
        label: "2026",
        children: [
          { id: "december", label: "december.pdf" },
          { id: "november", label: "november.pdf" },
        ],
      },
      {
        id: "2025",
        label: "2025",
        children: [{ id: "last-year", label: "whole-year.pdf" }],
      },
    ],
  },
  {
    id: "pictures",
    label: "Pictures",
    children: [{ id: "shop", label: "shop-front.jpg" }],
  },
  { id: "readme", label: "readme.txt" },
]

export default function TreeExample() {
  return (
    <Tree
      aria-label="Files"
      items={files}
      defaultValue="december"
      defaultExpanded={["invoices", "2026"]}
      className="max-w-xs"
    />
  )
}
