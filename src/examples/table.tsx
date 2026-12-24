import { Card } from "@/registry/carat/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/carat/ui/table"

const tokens = [
  { name: "Gram", price: "$0.50", balance: "1,204.5" },
  { name: "Tether", price: "$1.00", balance: "540" },
  { name: "Notcoin", price: "$0.008", balance: "12,000" },
]

export default function TableExample() {
  return (
    <Card className="w-full">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Token</TableHead>
            <TableHead numeric>Price</TableHead>
            <TableHead numeric>Balance</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tokens.map((token) => (
            <TableRow key={token.name}>
              <TableCell className="font-semibold">{token.name}</TableCell>
              <TableCell numeric>{token.price}</TableCell>
              <TableCell numeric>{token.balance}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}
