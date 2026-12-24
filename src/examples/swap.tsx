import { Swap } from "@/registry/carat/blocks/swap/components/swap"
import { Button } from "@/registry/carat/ui/button"
import {
  TopNav,
  TopNavActions,
  TopNavLink,
  TopNavLinks,
} from "@/registry/carat/ui/top-nav"

export default function SwapExample() {
  return (
    <>
      <Swap className="sm:hidden" defaultAmount="125.5" />
      <div className="max-sm:hidden">
        <TopNav brand={<a href="#home">Example Swap</a>}>
          <TopNavLinks>
            <TopNavLink href="#swap" active>
              Swap
            </TopNavLink>
            <TopNavLink href="#pools">Pools</TopNavLink>
          </TopNavLinks>
          <TopNavActions>
            <Button size="sm">Connect wallet</Button>
          </TopNavActions>
        </TopNav>
        <Swap wide className="py-6" defaultAmount="125.5" />
      </div>
    </>
  )
}
