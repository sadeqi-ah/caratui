import { TransactionHistory } from "@/registry/carat/blocks/transaction-history/components/transaction-history"
import {
  PageHeader,
  PageHeaderBack,
  PageHeaderContent,
  PageHeaderStart,
  PageHeaderTitle,
} from "@/registry/carat/ui/page-header"

/** The history on a page of a phone. */
export default function HistoryScene() {
  return (
    <>
      <PageHeader>
        <PageHeaderStart>
          <PageHeaderBack />
        </PageHeaderStart>
        <PageHeaderContent>
          <PageHeaderTitle>History</PageHeaderTitle>
        </PageHeaderContent>
      </PageHeader>
      <div className="px-4 pt-2 pb-8">
        <TransactionHistory />
      </div>
    </>
  )
}
