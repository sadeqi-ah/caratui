import { Pencil, Swap, Wallet } from "@/components/example-icons"
import { Button } from "@/registry/carat/ui/button"
import {
  TopNav,
  TopNavActions,
  TopNavLink,
  TopNavLinks,
  TopNavMenu,
  TopNavMenuItem,
} from "@/registry/carat/ui/top-nav"

export default function TopNavExample() {
  return (
    <TopNav brand={<a href="#home">Carat</a>}>
      <TopNavLinks footer={<Button>Connect wallet</Button>}>
        <TopNavMenu label="Products">
          <TopNavMenuItem
            href="#wallet"
            icon={<Wallet />}
            description="Keep and send your tokens"
          >
            Wallet
          </TopNavMenuItem>
          <TopNavMenuItem
            href="#swap"
            icon={<Swap />}
            description="Change one token for another"
          >
            Swap
          </TopNavMenuItem>
        </TopNavMenu>
        <TopNavMenu label="Developers" columns={1}>
          <TopNavMenuItem
            href="#docs"
            icon={<Pencil />}
            description="Start in five minutes"
          >
            Docs
          </TopNavMenuItem>
        </TopNavMenu>
        <TopNavLink href="#explore" active>
          Explore
        </TopNavLink>
      </TopNavLinks>
      <TopNavActions>
        <Button size="sm">Connect</Button>
      </TopNavActions>
    </TopNav>
  )
}
