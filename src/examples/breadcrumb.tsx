import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbMenu,
  BreadcrumbPage,
} from "@/registry/carat/ui/breadcrumb"
import { DropdownMenuItem } from "@/registry/carat/ui/dropdown-menu"

export default function BreadcrumbExample() {
  return (
    <Breadcrumb>
      <BreadcrumbItem>
        <BreadcrumbLink href="#wallet">Wallet</BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbItem>
        <BreadcrumbMenu>
          <DropdownMenuItem>Main account</DropdownMenuItem>
          <DropdownMenuItem>Savings</DropdownMenuItem>
        </BreadcrumbMenu>
      </BreadcrumbItem>
      <BreadcrumbItem>
        <BreadcrumbPage>Gram</BreadcrumbPage>
      </BreadcrumbItem>
    </Breadcrumb>
  )
}
