"use client"

import * as React from "react"

import { IconPlaceholder } from "@/components/icon-placeholder"
import { Button } from "@/registry/carat/ui/button"
import { ButtonGroup, ButtonGroupText } from "@/registry/carat/ui/button-group"

export default function ButtonGroupValueExample() {
  const [zoom, setZoom] = React.useState(100)

  return (
    <ButtonGroup aria-label="Size of the page">
      <Button
        size="icon-sm"
        variant="secondary"
        aria-label="Smaller"
        disabled={zoom <= 50}
        onClick={() => setZoom(zoom - 10)}
      >
        <IconPlaceholder
          hugeicons="MinusSignIcon"
          lucide="MinusIcon"
          tabler="IconMinus"
          phosphor="MinusIcon"
          remixicon="RiSubtractLine"
          aria-hidden
        />
      </Button>
      <ButtonGroupText role="status" className="min-w-18">
        {zoom}%
      </ButtonGroupText>
      <Button
        size="icon-sm"
        variant="secondary"
        aria-label="Larger"
        disabled={zoom >= 200}
        onClick={() => setZoom(zoom + 10)}
      >
        <IconPlaceholder
          hugeicons="PlusSignIcon"
          lucide="PlusIcon"
          tabler="IconPlus"
          phosphor="PlusIcon"
          remixicon="RiAddLine"
          aria-hidden
        />
      </Button>
    </ButtonGroup>
  )
}
