"use client"

import * as React from "react"

import { Bell, Swap, Wallet } from "@/components/example-icons"
import { BottomBar, BottomBarItem } from "@/registry/carat/ui/bottom-bar"

const places = [
  { name: "Wallet", icon: <Wallet /> },
  { name: "Swap", icon: <Swap /> },
  { name: "Activity", icon: <Bell />, badge: 3 },
]

export default function BottomBarExample() {
  const [place, setPlace] = React.useState("Wallet")

  return (
    <BottomBar aria-label="Main">
      {places.map(({ name, icon, badge }) => (
        <BottomBarItem
          key={name}
          icon={icon}
          badge={badge}
          active={name === place}
          onClick={() => setPlace(name)}
        >
          {name}
        </BottomBarItem>
      ))}
    </BottomBar>
  )
}
