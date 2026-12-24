import { AmountVisibility } from "@/registry/carat/components/amount-visibility"
import {
  Balance,
  BalanceAmount,
  BalanceChange,
  BalanceLabel,
} from "@/registry/carat/components/balance"

export default function AmountVisibilityExample() {
  return (
    <AmountVisibility defaultHidden>
      <Balance>
        <BalanceLabel>Total balance</BalanceLabel>
        <BalanceAmount value="$1,284.50" />
        <BalanceChange trend="up">+$12.40 (0.97%) today</BalanceChange>
      </Balance>
    </AmountVisibility>
  )
}
