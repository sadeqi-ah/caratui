"use client"

import * as React from "react"

import { AppIcon } from "@/registry/carat/components/app-icon"
import {
  RequestStatus,
  RequestStatusIcon,
  useRequestFocus,
} from "@/registry/carat/components/app-request"
import { TimeLeft, useTimeLeft } from "@/registry/carat/components/time-left"
import { Button } from "@/registry/carat/ui/button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from "@/registry/carat/ui/dialog"

type ConfirmInWalletProps = {
  open: boolean
  /**
   * Closing it does not take the request back. The wallet still has it, so keep
   * waiting for the answer.
   */
  onOpenChange: (open: boolean) => void
  wallet: { name: string; icon?: string }
  /** The wallet is on a phone, and this page is not. */
  onPhone?: boolean
  /** What to look for in the wallet, such as "125.5 GRAM for 62 USDT". */
  summary: React.ReactNode
  /** When the request ends, in milliseconds. TON Connect calls it validUntil. */
  until?: number
  declined?: boolean
  /** Opens the wallet again. */
  onOpenWallet?: () => void
  onRetry: () => void
  container?: HTMLElement | null
}

/**
 * Stands in the app while someone looks at the transaction in their wallet.
 * Close it when the wallet has signed, and say so with a toast.
 */
export function ConfirmInWallet({
  open,
  onOpenChange,
  wallet,
  onPhone = false,
  summary,
  until,
  declined = false,
  onOpenWallet,
  onRetry,
  container,
}: ConfirmInWalletProps) {
  const isOver = useTimeLeft(until) === 0
  const hasEnded = declined || isOver
  const focusProps = useRequestFocus(hasEnded ? "ended" : "waiting")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        {...focusProps}
        container={container}
        // A press beside it would hide what the wallet is asked for.
        onInteractOutside={(event) => {
          if (!hasEnded) event.preventDefault()
        }}
      >
        <DialogHeader />
        <DialogBody>
          {hasEnded ? (
            <RequestStatus
              media={
                <RequestStatusIcon variant={declined ? "default" : "warning"} />
              }
              title={declined ? "You declined" : "The time ran out"}
            >
              {declined
                ? "Nothing was sent. You can change it and try again."
                : "Nothing was sent. The rate may be different now, so look at it again."}
            </RequestStatus>
          ) : (
            <RequestStatus
              loading
              media={<AppIcon size="lg" name={wallet.name} src={wallet.icon} />}
              title={
                onPhone ? "Confirm on your phone" : `Confirm in ${wallet.name}`
              }
            >
              {onPhone && `Open ${wallet.name} there. `}
              {summary}.
              {until !== undefined && (
                <>
                  {" "}
                  The request ends in <TimeLeft until={until} />.
                </>
              )}
            </RequestStatus>
          )}
        </DialogBody>
        <DialogFooter>
          <Button
            variant="secondary"
            className="px-3"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
          {hasEnded ? (
            <Button className="px-3" onClick={onRetry}>
              Try again
            </Button>
          ) : (
            !onPhone && (
              <Button className="px-3" onClick={onOpenWallet}>
                Open again
              </Button>
            )
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
