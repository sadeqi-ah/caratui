"use client"

import { toast } from "sonner"

import { Button } from "@/registry/carat/ui/button"
import { Toaster } from "@/registry/carat/ui/sonner"

export default function SonnerExample() {
  return (
    <>
      <Button
        variant="secondary"
        onClick={() =>
          toast.success("Sent 12.50 GRAM", { description: "To maria.ton" })
        }
      >
        Send
      </Button>
      <Toaster />
    </>
  )
}
