import {
  RequestChange,
  RequestChanges,
  RequestFrom,
} from "@/registry/carat/components/app-request"

export default function AppRequestExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <RequestFrom name="Example Swap" site="swap.example" />
      <RequestChanges>
        <RequestChange token="Gram" amount="−125.5 GRAM" value="$62.75" />
        <RequestChange
          token="Tether"
          amount="+61.94 USDT"
          value="$61.94"
          incoming
        />
      </RequestChanges>
    </div>
  )
}
