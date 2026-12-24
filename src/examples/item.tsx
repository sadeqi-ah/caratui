import { Bell, Globe } from "@/components/example-icons"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/registry/carat/ui/item"
import { Switch } from "@/registry/carat/ui/switch"

export default function ItemExample() {
  return (
    <ItemGroup className="w-full max-w-sm">
      <Item asChild>
        <a href="#language">
          <ItemMedia variant="icon">
            <Globe />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Language</ItemTitle>
          </ItemContent>
          <ItemActions>English</ItemActions>
        </a>
      </Item>
      <Item asChild>
        <label>
          <ItemMedia variant="icon">
            <Bell />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Notifications</ItemTitle>
            <ItemDescription>When money arrives</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Switch defaultChecked />
          </ItemActions>
        </label>
      </Item>
    </ItemGroup>
  )
}
