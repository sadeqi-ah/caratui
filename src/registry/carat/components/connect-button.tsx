"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { Button } from "@/registry/carat/ui/button"
import { IconPlaceholder } from "@/components/icon-placeholder"

/**
 * Connects a wallet, and shows whose it is afterwards. Make it the trigger of a
 * menu once there is an address.
 */
function ConnectButton({
  className,
  address,
  name,
  connecting = false,
  connectingLabel = "Connecting",
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof Button>,
  "asChild" | "loading" | "size" | "variant"
> & {
  /** The connected wallet. Shortened to its first and last letters. */
  address?: string
  /** Shown instead of the address, such as "alex.ton". */
  name?: string
  connecting?: boolean
  connectingLabel?: React.ReactNode
}) {
  const isConnected = Boolean(address) && !connecting

  return (
    <Button
      type="button"
      data-slot="connect-button"
      size="sm"
      variant={isConnected || connecting ? "secondary" : "default"}
      loading={connecting}
      className={cn(
        "h-10 min-w-0 [&_svg:not([class*='size-'])]:size-5",
        isConnected && "ps-1.5 pe-3",
        className
      )}
      {...props}
    >
      {connecting ? (
        connectingLabel
      ) : address ? (
        <>
          <Avatar size="sm" aria-hidden>
            {/* Every address starts with the same two letters. */}
            <AvatarFallback>
              {(name ?? address.slice(2)).charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <bdi dir="ltr" translate="no" className="min-w-0 truncate">
            {name ?? `${address.slice(0, 4)}…${address.slice(-4)}`}
          </bdi>
          <IconPlaceholder
            hugeicons="ArrowDown01Icon"
            lucide="ChevronDownIcon"
            tabler="IconChevronDown"
            phosphor="CaretDownIcon"
            remixicon="RiArrowDownSLine"
            aria-hidden
            className="size-4"
          />
        </>
      ) : (
        <>
          <IconPlaceholder
            hugeicons="Wallet01Icon"
            lucide="WalletIcon"
            tabler="IconWallet"
            phosphor="WalletIcon"
            remixicon="RiWalletLine"
            aria-hidden
          />
          {children ?? (
            <span>
              Connect
              {/* A website on a phone has a menu beside it too. */}
              <span className="in-data-[slot=top-nav]:max-sm:hidden">
                {" "}
                wallet
              </span>
            </span>
          )}
        </>
      )}
    </Button>
  )
}

export { ConnectButton }
