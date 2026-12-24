import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/registry/carat/ui/item"
import { NumberInput } from "@/registry/carat/ui/number-input"

const products = [
  { name: "Coffee beans", price: "$18.00", count: 2 },
  { name: "Paper filters", price: "$4.50", count: 1 },
]

export default function NumberInputListExample() {
  return (
    <div className="flex w-full max-w-sm flex-col">
      {products.map(({ name, price, count }) => (
        <Item key={name}>
          <ItemContent>
            <ItemTitle>{name}</ItemTitle>
            <ItemDescription>{price}</ItemDescription>
          </ItemContent>
          <ItemActions>
            <NumberInput
              size="sm"
              aria-label={name}
              defaultValue={count}
              min={1}
              max={99}
            />
          </ItemActions>
        </Item>
      ))}
    </div>
  )
}
