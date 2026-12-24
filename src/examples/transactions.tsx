import {
  Transaction,
  TransactionAmount,
  TransactionAmounts,
  TransactionComment,
  TransactionContent,
  TransactionDescription,
  TransactionGroup,
  TransactionList,
  TransactionTitle,
  TransactionValue,
} from "@/registry/carat/components/transactions"

export default function TransactionsExample() {
  return (
    <TransactionList className="w-full max-w-md">
      <TransactionGroup label="Today">
        <Transaction type="received">
          <TransactionContent>
            <TransactionTitle>maria.ton</TransactionTitle>
            <TransactionDescription>Received, 14:32</TransactionDescription>
            <TransactionComment>Thanks for lunch!</TransactionComment>
          </TransactionContent>
          <TransactionAmounts>
            <TransactionAmount>+25 GRAM</TransactionAmount>
            <TransactionValue>$12.50</TransactionValue>
          </TransactionAmounts>
        </Transaction>
        <Transaction type="sent" status="pending">
          <TransactionContent>
            <TransactionTitle>alex.ton</TransactionTitle>
            <TransactionDescription>Sending</TransactionDescription>
          </TransactionContent>
          <TransactionAmounts>
            <TransactionAmount>−3 GRAM</TransactionAmount>
            <TransactionValue>$1.50</TransactionValue>
          </TransactionAmounts>
        </Transaction>
        <Transaction type="swapped" status="failed">
          <TransactionContent>
            <TransactionTitle>Swap</TransactionTitle>
            <TransactionDescription>Failed, 10:15</TransactionDescription>
          </TransactionContent>
          <TransactionAmounts>
            <TransactionAmount>+60 USDT</TransactionAmount>
            <TransactionValue>Not received</TransactionValue>
          </TransactionAmounts>
        </Transaction>
      </TransactionGroup>
    </TransactionList>
  )
}
