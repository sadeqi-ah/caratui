# Carat

Soft, precise components for wallets, mini apps and beyond. Carat is a shadcn registry: components are copied into your project and are yours to edit.

## Develop

```bash
pnpm install
pnpm dev
```

- `registry.json` lists every item and holds the theme colors. `src/app/theme.css` is generated from it.
- `src/registry/carat` holds the source, in three layers. Each one only uses the layers above it:
  - `ui` has the base components, for any app. They install to `components/ui`.
  - `components` has the parts for wallets, such as amounts, addresses and transactions. They install to `components`.
  - `blocks` has whole pages with sample data, such as `transaction-history`. Install one, then make it yours.
- `pnpm registry:build` writes the installable files to `public/r`.

## Icons

Carat has no icons of its own. Components use `IconPlaceholder`, and the shadcn CLI replaces it with the library named by `iconLibrary` in your `components.json`: `hugeicons` (recommended), `lucide`, `tabler`, `phosphor` or `remixicon`. The CLI does not install the icon package, so add it yourself:

```bash
pnpm add @hugeicons/react @hugeicons/core-free-icons
```

Other values, such as the older `radix`, are not supported and leave the placeholder in your code.

New icons need a name for all five libraries, and an entry in `src/lib/icon-libraries.ts` so this site can show them.

## Fields

Inputs have no outline at rest, so their fill changes with the surface behind them. Inside a card or popover this happens on its own. Dialogs and sheets count as pages. Mark any other raised surface yourself:

```tsx
<div data-surface="card">
  <Input />
</div>
```

## Amounts

`AmountInput` is for the one amount a screen is about, and `TokenAmount` for each side of a swap. Both keep the amount as a string such as `"1204.5"`, because a JavaScript number changes long decimals. Pass that string to your token library, not to `Number`.

```tsx
<AmountField>
  <AmountInput
    aria-label="Amount"
    aria-invalid={tooMuch}
    value={amount}
    onValueChange={setAmount}
    decimals={9}
    symbol="GRAM"
  />
  <AmountToggle aria-label="Type in dollars">≈ $62.75</AmountToggle>
  <AmountError>{tooMuch && "You have 40 GRAM."}</AmountError>
</AmountField>
```

Commas are added while typing, and long amounts shrink to fit. Both `.` and `,` start the decimals, since many keyboards have only one of them. Pasted text works when it holds a single amount, such as `1 204,50 ₽`. In a pasted amount, a single comma before three digits groups them: `1,204` is one thousand two hundred and four.

## Token lists

`TokenList` picks one token. You decide which tokens match the search, so results can come from your server too. Render only those, as `TokenOption` rows:

```tsx
<Dialog open={open} onOpenChange={setOpen}>
  <DialogTrigger asChild>
    <TokenPicker>GRAM</TokenPicker>
  </DialogTrigger>
  <TokenListDialogContent>
    <DialogHeader>
      <DialogTitle>Choose a token</DialogTitle>
    </DialogHeader>
    <TokenList
      value={token}
      onValueChange={(token) => {
        setToken(token)
        setOpen(false)
      }}
    >
      <TokenListSearch
        aria-label="Search tokens"
        placeholder="Name or address"
        value={query}
        onValueChange={setQuery}
      />
      <TokenListContent>
        <TokenListOptions aria-label="Tokens">
          <TokenListGroup label="Your tokens">
            <TokenOption value="GRAM">
              <Avatar aria-hidden>
                <AvatarFallback>G</AvatarFallback>
              </Avatar>
              <TokenOptionContent>
                <TokenOptionTitle>Gram</TokenOptionTitle>
                <TokenOptionDescription>GRAM</TokenOptionDescription>
              </TokenOptionContent>
              <TokenOptionContent align="end">
                <TokenOptionTitle>1,204.50</TokenOptionTitle>
                <TokenOptionDescription>$602.25</TokenOptionDescription>
              </TokenOptionContent>
            </TokenOption>
          </TokenListGroup>
        </TokenListOptions>
      </TokenListContent>
    </TokenList>
  </TokenListDialogContent>
</Dialog>
```

When there are no options, put `TokenListLoading` or `TokenListMessage` in the place of `TokenListOptions`. Enter picks the highlighted token. Nothing is highlighted until the pointer or an arrow key moves to it, so Enter never picks a token by surprise.

Anyone can make a token with the name of another one. Use the token's address as the `value`, not its symbol, mark tokens you have not checked with a `Badge`, and explain it with `TokenListWarning`. Clear the search when the dialog closes.

## Passcodes

`Passcode` collects the digits and shows the result. Checking them, counting the tries and locking belong on your server or in the secure storage of the device, since anything in the page can be changed by whoever holds the phone.

```tsx
<Passcode
  aria-label="Passcode"
  value={passcode}
  onValueChange={setPasscode}
  onComplete={async (passcode) => {
    setWrong(false)
    setChecking(true)
    setWrong(!(await unlock(passcode)))
    setChecking(false)
  }}
  checking={checking}
  invalid={wrong}
  autoFocus
>
  <PasscodeHeader>
    <PasscodeTitle>Enter your passcode</PasscodeTitle>
    <PasscodeDescription>To open your wallet</PasscodeDescription>
  </PasscodeHeader>
  <PasscodeDots />
  <PasscodeMessage variant={wrong ? "error" : "default"}>
    {wrong ? "Wrong passcode. Try again." : checking && "Checking…"}
  </PasscodeMessage>
  <PasscodeKeypad>
    <PasscodeBiometrics onClick={unlockWithFaceId} />
  </PasscodeKeypad>
  <PasscodeFooter>
    <Button variant="link" size="sm">Forgot passcode?</Button>
  </PasscodeFooter>
</Passcode>
```

After a wrong passcode the dots shake and empty by themselves. Keep the message until the next try is complete. Set `length` for another number of digits, and `disabled` while it is locked. If the message counts down, put the ticking time in an `aria-hidden` element, or screen readers read every second.

For a fingerprint, give `PasscodeBiometrics` another icon as its child and its own `aria-label`. `autoFocus` lets a physical keyboard type at once. It never opens the keyboard of a phone.

Hugeicons has no backspace icon, so there the delete key is an arrow.

## Receiving

`Receive` holds a `QRCode` and what belongs to it. `transferLink` makes the link inside the code, so the sender’s wallet opens with everything filled in:

```tsx
<Receive>
  <QRCode
    aria-label="QR code of your address"
    value={address && transferLink({ address, amount, comment })}
  >
    <Avatar size="lg">
      <AvatarFallback>G</AvatarFallback>
    </Avatar>
  </QRCode>
  <CopyField label="Comment, required" copyLabel="Copy comment" value={comment} />
  <Address address={address} />
  <ReceiveNote>Only tokens on TON. Anything sent from another network is lost.</ReceiveNote>
  <ReceiveActions>
    <Button variant="secondary">Share</Button>
    <CopyButton value={address}>Copy address</CopyButton>
  </ReceiveActions>
</Receive>
```

`QRCode` and `Address` show a placeholder until they have a value. The code stays dark on white in the dark theme, since many scanners cannot read a light one. What you put in the middle should be no larger than an `Avatar` in size `lg`, or the code may stop working. Scan your own codes before you publish them.

The amount is a string such as `"12.5"`, as in `AmountInput`. For a token other than Gram, give `transferLink` its address as `jetton`, and its `decimals`: Tether has 6.

`CopyButton` says “Copied” for a moment. `onCopied` gets `false` when the browser refused to copy.

## Transactions

One `TransactionGroup` for each day, and a `Transaction` for each row. A row is a button that opens the details, or a link with `asChild`:

```tsx
<TransactionList>
  <TransactionGroup label="Today">
    <Transaction type="received" onClick={openDetails}>
      <TransactionContent>
        <TransactionTitle>maria.ton</TransactionTitle>
        <TransactionDescription>Received, 14:32</TransactionDescription>
        <TransactionComment>Thanks for lunch!</TransactionComment>
      </TransactionContent>
      <TransactionAmounts>
        <TransactionAmount>+25 GRAM</TransactionAmount>
        <TransactionValue>$12.50</TransactionValue>
      </TransactionAmounts>
    </Transaction>
  </TransactionGroup>
</TransactionList>
```

`type` is `received`, `sent` or `swapped`, and `status` is `pending`, `failed` or `suspicious` when it is not simply done. They set the icon and the color of the amount, so say the same in the description, for people who cannot see either.

Scammers send tiny amounts from an address that looks like one you know, and hope that you copy it from the history. Finding those is up to your app. Mark them as `suspicious` with a warning `Badge`. Their comment is hidden, since it is often a link to a scam.

Put the details in a dialog: `TransactionSummary`, a `TransactionReason` if it failed, the whole `Address`, and `TransactionDetails`. Give a `TransactionDetail` the full ID in `copy`, and show a short one.

## Checkboxes and radios

Put the text beside the control with a horizontal `Field`. Set `checked="indeterminate"` on a checkbox whose children are only partly checked.

```tsx
<Field orientation="horizontal">
  <Checkbox id="saved" aria-describedby="saved-hint" />
  <FieldContent>
    <FieldLabel htmlFor="saved">I wrote down my secret phrase</FieldLabel>
    <FieldDescription id="saved-hint">Nobody can restore it.</FieldDescription>
  </FieldContent>
</Field>
```

In a list, give `Item` a label so the whole row responds. For a few choices that need explaining, use cards:

```tsx
<RadioGroup defaultValue="fast" aria-label="Network fee">
  <RadioGroupCard value="fast">
    <RadioGroupCardTitle>Fast</RadioGroupCardTitle>
    <RadioGroupCardDescription>About 5 seconds</RadioGroupCardDescription>
  </RadioGroupCard>
</RadioGroup>
```

## Tabs

The active pill stretches toward the new tab, then settles. It jumps instead when the visitor prefers reduced motion. The default list is a filled bar that adapts to pages and cards the same way inputs do. Use `variant="line"` for tabs without the bar, and `className="w-full"` for equal tabs across the full width.

## Lists

Put `Item` rows in an `ItemGroup`. Lines between rows are drawn for you and start where the text starts. To make a whole row respond, give it a link, a button or a label:

```tsx
<ItemGroup>
  <Item asChild>
    <a href="/language">
      <ItemContent>
        <ItemTitle>Language</ItemTitle>
      </ItemContent>
      <ItemActions>English</ItemActions>
    </a>
  </Item>
</ItemGroup>
```

A second `ItemContent` becomes the trailing amount. Inside a `Card`, place the group next to `CardHeader` and it goes edge to edge.

## Dialogs

`Dialog` is centered on wide screens and becomes a bottom sheet below 640px. Put long content in `DialogBody`, which scrolls between the header and the footer:

```tsx
<Dialog>
  <DialogTrigger asChild>
    <Button>Send</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Confirm transfer</DialogTitle>
    </DialogHeader>
    <DialogBody>…</DialogBody>
    <DialogFooter>
      <DialogClose asChild>
        <Button variant="secondary">Cancel</Button>
      </DialogClose>
      <Button>Send</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

The sheet closes when its handle or header is dragged down. Set `showGrabber={false}` to turn this off. In a Telegram mini app, call `Telegram.WebApp.disableVerticalSwipes()`, or Telegram minimizes the app on the same gesture.

Use `AlertDialog` for a question that has to be answered. Tapping outside does not close it. It focuses `AlertDialogCancel` first, so use that for a single answer too:

```tsx
<AlertDialogCancel variant="default">OK</AlertDialogCancel>
```

In the dark, windows use their own `surface-card` and `surface-accent` colors for the cards and fields inside them.

## Menus

`DropdownMenu` has the same parts as the one in shadcn. `DropdownMenuShortcut` holds a value or a shortcut at the end of a row, and `DropdownMenuDescription` a second line, in one span with its text:

```tsx
<DropdownMenuRadioItem value="fast">
  <span>
    Fast
    <DropdownMenuDescription>About 5 seconds</DropdownMenuDescription>
  </span>
</DropdownMenuRadioItem>
```

A submenu opens beside its row. Where there is no room, as on a phone, it opens over the menu, below the row.

`Select` is a field, so it goes in a `Field` like an input. The trigger repeats the chosen row. Put what only belongs in the list in `detail`, and use `Avatar` in size `xs`:

```tsx
<SelectItem value="gram" detail="1,204.50">
  <Avatar size="xs" aria-hidden>
    <AvatarFallback>G</AvatarFallback>
  </Avatar>
  Gram
</SelectItem>
```

## Badges

`Badge` is a short status or label. Next to a title, use `size="sm"` and let the name shorten first:

```tsx
<ItemTitle>
  <span className="truncate">Tether</span>
  <Badge size="sm" variant="success">Verified</Badge>
</ItemTitle>
```

`BadgeCount` and `BadgeDot` mark new things. Say the same in the label of the button they sit on, since a dot is not read out.

## Avatars

`Avatar` shows a picture, and the fallback until it loads or when there is none. In a row the name is already there, so hide the avatar from screen readers:

```tsx
<ItemMedia aria-hidden>
  <Avatar>
    <AvatarImage src={token.logo} alt="" />
    <AvatarFallback>{token.name[0]}</AvatarFallback>
    <AvatarBadge className="bg-foreground text-background">T</AvatarBadge>
  </Avatar>
</ItemMedia>
```

An empty `AvatarBadge` is a dot. If it says something the page does not, name it with `role="img"` and `aria-label="Online"`. Inside an `AvatarGroup`, set the size on the group, and leave out the badges, since the avatars are already cut out around each other.

## Loading

`Skeleton` takes the size of what it stands for. With `variant="text"` it takes its height from the text around it, so put it inside the same parts as the real text and nothing moves when that arrives:

```tsx
<ItemTitle>
  {token ? token.name : <Skeleton variant="text" className="w-24" />}
</ItemTitle>
```

It is hidden from screen readers. Set `aria-busy` on the part of the page that is loading.

## Toasts

Put `Toaster` once in your layout, inside the element that has your `.dark` class. Then call `toast` from Sonner anywhere:

```tsx
import { toast } from "sonner"

toast("Address copied")
toast.success("Sent 12.50 GRAM", { description: "To bob.ton" })
toast("Contact removed", { action: { label: "Undo", onClick: undo } })
toast.promise(send(), {
  loading: "Sending…",
  success: "Sent",
  error: "Could not send",
})
```

A toast leaves after 4 seconds, and a loading toast stays until the work ends. Up to three stack, and spread out on hover or touch. Set `visibleToasts` to change that.

Toasts sit above dialogs, and pressing one keeps the dialog open. For that, no parent of `Toaster` may have its own layer, such as `fixed`, `isolate` or a `z-index`.
