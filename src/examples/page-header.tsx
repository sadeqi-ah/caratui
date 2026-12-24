import { Button } from "@/registry/carat/ui/button"
import {
  PageHeader,
  PageHeaderActions,
  PageHeaderContent,
  PageHeaderDescription,
  PageHeaderTitle,
} from "@/registry/carat/ui/page-header"

export default function PageHeaderExample() {
  return (
    <PageHeader size="lg" className="w-full">
      <PageHeaderContent>
        <PageHeaderTitle>Activity</PageHeaderTitle>
        <PageHeaderDescription>All your wallets</PageHeaderDescription>
      </PageHeaderContent>
      <PageHeaderActions>
        <Button size="sm" variant="secondary">
          Export
        </Button>
      </PageHeaderActions>
    </PageHeader>
  )
}
