"use client"

import * as React from "react"

import {
  TokenList,
  TokenListContent,
  TokenListGroup,
  TokenListMessage,
  TokenListMessageTitle,
  TokenListOptions,
  TokenListSearch,
  TokenOption,
  TokenOptionContent,
  TokenOptionDescription,
  TokenOptionTitle,
} from "@/registry/carat/components/token-list"
import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"

const tokens = [
  { symbol: "GRAM", name: "Gram", balance: "1,204.5", value: "$602.25" },
  { symbol: "USDT", name: "Tether", balance: "540", value: "$540.00" },
  { symbol: "NOT", name: "Notcoin", balance: "12,000", value: "$96.00" },
]

export default function TokenListExample() {
  const [query, setQuery] = React.useState("")
  const [token, setToken] = React.useState("GRAM")
  const found = tokens.filter(({ name }) =>
    name.toLowerCase().includes(query.trim().toLowerCase())
  )

  return (
    <TokenList
      className="h-96 w-full max-w-sm"
      value={token}
      onValueChange={setToken}
    >
      <TokenListSearch
        aria-label="Search tokens"
        placeholder="Name or address"
        value={query}
        onValueChange={setQuery}
      />
      <TokenListContent>
        {found.length ? (
          <TokenListOptions aria-label="Tokens">
            <TokenListGroup label="Your tokens">
              {found.map((token) => (
                <TokenOption key={token.symbol} value={token.symbol}>
                  <Avatar aria-hidden>
                    <AvatarFallback>{token.name[0]}</AvatarFallback>
                  </Avatar>
                  <TokenOptionContent>
                    <TokenOptionTitle>{token.name}</TokenOptionTitle>
                    <TokenOptionDescription>
                      {token.symbol}
                    </TokenOptionDescription>
                  </TokenOptionContent>
                  <TokenOptionContent align="end">
                    <TokenOptionTitle>{token.balance}</TokenOptionTitle>
                    <TokenOptionDescription>
                      {token.value}
                    </TokenOptionDescription>
                  </TokenOptionContent>
                </TokenOption>
              ))}
            </TokenListGroup>
          </TokenListOptions>
        ) : (
          <TokenListMessage>
            <TokenListMessageTitle>
              No token has this name
            </TokenListMessageTitle>
            <p>Check the spelling, or paste its address.</p>
          </TokenListMessage>
        )}
      </TokenListContent>
    </TokenList>
  )
}
