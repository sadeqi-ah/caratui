type Transfer = {
  address: string
  /** Digits and a point, such as "12.5". Leave it out to let the sender choose. */
  amount?: string
  /** How many decimals the token has. Gram has 9, and Tether 6. */
  decimals?: number
  /** Public, and stays on the chain. */
  comment?: string
  /** The address of the token itself, for tokens other than Gram. */
  jetton?: string
}

/** A link that opens a wallet with the transfer filled in. Goes in a QR code. */
export function transferLink({
  address,
  amount,
  decimals = 9,
  comment,
  jetton,
}: Transfer) {
  const units = amount ? toUnits(amount, decimals) : "0"
  // Not URLSearchParams: it writes spaces as +, which wallets show as they are.
  const query = [
    ["jetton", jetton],
    ["amount", units === "0" ? "" : units],
    ["text", comment],
  ]
    .filter(([, value]) => value)
    .map(([name, value]) => `${name}=${encodeURIComponent(value!)}`)
    .join("&")
  return `ton://transfer/${address}${query && `?${query}`}`
}

/** "12.5" to "12500000000", without a number in between that would round it. */
function toUnits(amount: string, decimals: number) {
  const [whole, fraction = ""] = amount.split(".")
  if (!/^\d*\.?\d*$/.test(amount) || fraction.length > decimals) {
    throw new Error(`"${amount}" is not an amount with ${decimals} decimals`)
  }
  return (whole + fraction.padEnd(decimals, "0")).replace(/^0+(?=\d)/, "")
}
