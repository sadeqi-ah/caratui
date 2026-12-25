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
  - `blocks` has whole pages with sample data, such as `sign-in`, `settings`, `chat` and `dashboard`. Install one, then make it yours.
- The site around it documents every item. Its pages are made from these places, so a new item needs an example, and words of its own only where they help:
  - `src/examples` has one example for each item, with the same name. It is the preview, the picture in the list and the code to copy.
  - `src/docs/content.ts` has the notes and the size of each preview.
  - `src/docs/setup.ts` has the choices of the Themes page and the packages of the Install guide.
  - `src/docs/props.json` has the props. `pnpm run docs` writes it from the source, and `dev` and `build` do so on their own.
- `/showcase` shows every state of every component on one page, to check them while you work.
- `NEXT_PUBLIC_SITE_URL` is the address in the install instructions, such as `https://example.com`. Set it when you publish the site.
- `pnpm registry:build` writes the installable files to `public/r`.

## Icons

Carat has no icons of its own. Components use `IconPlaceholder`, and the shadcn CLI replaces it with the library named by `iconLibrary` in your `components.json`: `hugeicons` (recommended), `lucide`, `tabler`, `phosphor` or `remixicon`. The CLI does not install the icon package, so add it yourself:

```bash
pnpm add @hugeicons/react @hugeicons/core-free-icons
```

Other values, such as the older `radix`, are not supported and leave the placeholder in your code.

New icons need a name for all five libraries, and entries in `src/lib/icon-libraries.ts` and `src/lib/other-icons.ts` so this site can show them.

## Fields

Inputs have no outline at rest, so their fill changes with the surface behind them. Inside a card or popover this happens on its own. Dialogs and sheets count as pages. Mark any other raised surface yourself:

```tsx
<div data-surface="card">
  <Input />
</div>
```

`Textarea` grows with its text from three lines to eight, then scrolls. Put a `FieldCount` next to the description in a `FieldFooter`. It only shows the number, so set `aria-invalid` yourself when the text is too long.

`Slider` takes an array, so two values make a range. Name a range with `thumbLabels`, one for each end, and use `formatValue` for what screen readers say, such as `50%`.

`Toggle` turns one thing on. `ToggleGroup` holds filters, where `type="multiple"` lets people pick several. For one view out of a few, use `Tabs`.

## Long lists

`Combobox` is a `Select` to type in. It also finds words in `keywords`, and ignores accents:

```tsx
<Combobox
  aria-label="Country"
  placeholder="Country"
  name="country"
  options={[
    { value: "tr", label: "Türkiye", keywords: ["Turkey"], detail: "+90" },
  ]}
/>
```

For results from a server, set `filter={false}`, search in `onSearchChange`, and set `loading` while you wait.

`Command` searches the actions and places of an app. In a `CommandDialog`, `shortcut="k"` opens it with ⌘K or Ctrl K, and on phones it fills the page:

```tsx
<CommandDialog shortcut="k" open={open} onOpenChange={setOpen}>
  <Command>
    <CommandInput aria-label="Search" placeholder="Search or type a command" />
    <CommandList>
      <CommandGroup heading="Actions">
        <CommandItem value="Send" keywords={["transfer"]} onSelect={send}>
          Send
          <CommandShortcut>⌘S</CommandShortcut>
        </CommandItem>
      </CommandGroup>
    </CommandList>
    <CommandEmpty>Nothing found</CommandEmpty>
  </Command>
</CommandDialog>
```

`CommandShortcut` only shows the keys. Listening for them is up to your app. In both, Enter takes the best match once something is typed, although no row is highlighted before an arrow key or the pointer reaches it.

## Dates

`DatePicker` is a field that opens a `Calendar`: in a small window on computers, and in a sheet on phones. `locale` sets the names, the digits and the first day of the week:

```tsx
<DatePicker aria-label="Day" name="day" locale="en-GB" min={new Date()} />

<DatePicker
  mode="range"
  aria-label="Dates"
  value={range}
  onValueChange={setRange}
  presets={[{ label: "This year", value: { from: firstDay, to: today } }]}
/>
```

A form gets `2026-12-24`, or `2026-12-18/2026-12-24` for a range. While only the first day is picked, `to` is missing from the range. The calendar is Gregorian in every language, so `fa-IR` has Persian names and digits but not the Persian calendar.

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

## Wallets

Three blocks make the main pages of a wallet: `wallet-home`, `send` and `swap`. Each has sample data at the top of its file, under “Your data goes here”. Replace it, together with the timers that stand for the network.

`SendPage` is a page of its own for phones, and `SendDialog` shows the same steps in a window, for websites. Both take a `defaultValue`, so a link or a scanned code can fill them in. `Swap` is one page. Set `wide` on a website, where the costs are always open. With `onConnect` and `onSwap` it works with a connected wallet.

`AmountVisibility` hides all amounts inside it at once. A `Balance` has the button for it. Put `PrivateAmount` around amounts of your own. While hidden they are not in the page at all, so nothing leaks to a screen reader or a screenshot. Prices stay, since they say nothing about the person.

Three things in these pages keep people from losing money, so think twice before you remove them:

- The whole address is shown before anything is sent. A short one can be faked.
- An exchange needs a comment, or the money ends up with nobody. Your app has to know which addresses are exchanges.
- A rate that costs more than 5% opens the costs, says what is lost in dollars, and turns the button red.

The examples count with JavaScript numbers, to stay short. Use a decimal library for real amounts.

## TON Connect

Two blocks cover both ends of it. Neither talks to the network: they show what the SDK you use tells them.

`connect-wallet` is for an app. `ConnectWallet` is the button in the corner, with the list of wallets, the QR code and the menu of the connected one. `ConfirmInWallet` waits while someone looks at a transaction in their wallet:

```tsx
<ConnectWallet
  appName="Example Swap"
  account={account}
  onAccountChange={setAccount}
  connect={async (wallet, signal) => {
    const address = await openWithTonConnect(wallet, signal)
    return { address, wallet: wallet ?? walletThatAnswered }
  }}
/>
```

Closing `ConfirmInWallet` does not take the request back, since TON Connect cannot do that. Keep waiting for the answer, and show it in a toast. A signed transaction cannot be undone, so do not offer that in the toast.

`wallet-requests` is for a wallet: `ConnectRequest`, `TransactionRequest`, `MessageRequest` and the page `ConnectedApps`. Five things in there protect people, so think twice before you change them:

- `site` is where the request came from. Take it from the connection, never from the name in the manifest, which anyone can copy.
- `preview` comes from a test run of the transaction. Confirm stays off until it is there.
- When nothing comes back or the site is a fake, the main button is the safe one.
- When the effect is not clear, the window says so instead of guessing.
- The focus starts on the title, so pressing Enter by habit signs nothing.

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

## Getting around

Use `BottomBar` for the three to five main places of an app on a phone. Give the page about `pb-28`, so its end is not under the bar. On wide screens, use `TopNav` for a website and `Sidebar` for an app.

`TopNav` looks at its own width. Where the links do not fit, they move into a menu that fills the page, so write them once:

```tsx
<TopNav brand={<a href="/">Carat</a>}>
  <TopNavLinks footer={<Button>Connect wallet</Button>}>
    <TopNavMenu label="Products">
      <TopNavMenuItem href="/swap" icon={<Swap />} description="Change one token for another">
        Swap
      </TopNavMenuItem>
    </TopNavMenu>
    <TopNavLink href="/explore" active>Explore</TopNavLink>
  </TopNavLinks>
  <TopNavActions>
    <Button size="sm">Connect</Button>
  </TopNavActions>
</TopNav>
```

Put a long list of pages, such as those of your docs, in a `TopNavMore` after the links. It only shows in the menu that fills the page.

With several `TopNavMenu`s, one panel moves and changes its size from one to the next instead of closing. Give a short one `columns={1}`. From right to left, pass `dir="rtl"` to `TopNavLinks` if you have no `DirectionProvider`.

`Sidebar` shows icons from 768px, the whole of it from 1024px, and slides in from the side on phones. For phones, put a second `SidebarTrigger` in the page, with `className="md:hidden"`:

```tsx
<SidebarLayout defaultOpen={saved} onOpenChange={save}>
  <Sidebar>
    <SidebarHeader>
      <SidebarExpanded>Carat</SidebarExpanded>
      <SidebarTrigger />
    </SidebarHeader>
    <SidebarContent>
      <SidebarGroup label="Account">
        <SidebarItem href="/activity" icon={<Bell />} badge={3} active>
          Activity
        </SidebarItem>
      </SidebarGroup>
    </SidebarContent>
  </Sidebar>
  <main>…</main>
</SidebarLayout>
```

What is in `SidebarExpanded` goes away when only the icons are left. To remember the choice, save it in a cookie and pass it as `defaultOpen`, or the sidebar jumps when the page loads.

All links take `asChild` for the link of your router.

`PageHeader` names a page. With `size="lg"` it scrolls away with the page, and its actions are next to the title on wide screens. Telegram has a back button of its own, so leave out `PageHeaderBack` in a mini app.

`Breadcrumb` draws its own arrows, and on phones only the way back to the page above is left. `BreadcrumbMenu` holds the pages in the middle of a long path. `Pagination` counts from 1. With `getHref` its pages are links that search engines can follow. On phones it says “Page 8 of 24”, so translate `formatStatus` along with the other labels.

## Steps

`StepsBar` says how far someone is in a form. `Steps` lists what happens to something, such as a transfer:

```tsx
<Steps>
  <Step status="done"><StepTitle>Signed</StepTitle></Step>
  <Step status="working"><StepTitle>Confirming</StepTitle></Step>
  <Step status="upcoming"><StepTitle>Received</StepTitle></Step>
</Steps>
```

A step can also be `current`, when it waits for the person, or `failed`. For a history without numbers, joined by a line, use a `Timeline`.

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

## Tables

`Table` is for numbers to compare on a wide screen. On phones, show the same data as `Item` rows. You sort the data, and the table shows how:

```tsx
<TableHead numeric sort={key === "price" && direction} onSort={sortByPrice}>
  Price
</TableHead>
```

Use `numeric` on the cells too. Mark a row with `selected`.

### Data table

`DataTable` adds search, filters, sorting, picking rows, export to CSV and pages. It turns into a list when it has less than 672px, wherever you put it:

```tsx
<DataTable
  label="Payments"
  data={payments}
  columns={columns}
  getRowId={(payment) => payment.id}
  getSearchText={(payment) => payment.name}
  renderItem={(payment) => ({ title: payment.name, value: payment.amount })}
  bulkActions={(rows, clear) => <Button size="sm">Refund</Button>}
  exportName="payments"
/>
```

- A column with a `value` can be sorted and exported. Keep `columns` and `filters` outside your component, or in `useMemo`.
- In the list, a tap on a row opens its `rowActions`. A tap on its picture, or a long press, picks it.
- A new search or filter clears the picked rows, so nobody changes rows they no longer see.
- When your server does the work, pass `rowCount` and load what `onQueryChange` asks for. It is called for each letter of a search, so wait a moment before you load. Export then needs `onExport`, or it only has the rows of this page.
- Hide a button of `bulkActions` on phones with `className="@max-2xl/data-table:hidden"`.

## Dashboards

`SideCardsLayout` puts floating cards beside the page. With less than 960px, the first card goes on top, and the menu becomes a bar of tabs with the account at its end. The `dashboard` block is a whole example.

```tsx
<SideCardsLayout>
  <SideCards footer={<AccountCard name="Sara Lind" description="Owner" />}>
    <SummaryCard>
      <SummaryCardValue>$12,480.50</SummaryCardValue>
      <SummaryCardCaption>Received this month</SummaryCardCaption>
      <SummaryCardPicker media="N" value="$12,480.50">Nova Shop</SummaryCardPicker>
    </SummaryCard>
    <SideMenu>
      <SideMenuItem href="/payments" icon={<Wallet />} value="248" active>
        Payments
      </SideMenuItem>
    </SideMenu>
  </SideCards>
  <SideCardsMain>…</SideCardsMain>
</SideCardsLayout>
```

The summary card folds to its picker while the menu or the page scrolls. Use `folded` on pages with a long list.

## Charts

`LineChart`, `BarChart`, `DonutChart`, `RingChart`, `BarList` and `Sparkline` are drawn without a chart library. They take the size of their place, and are complete in the HTML of the server.

```tsx
<LineChart
  area
  label="Balance in December"
  data={[{ label: "1 Dec", value: 1188 }, { label: "2 Dec", value: 1170 }]}
  formatValue={formatMoney}
/>

<BarChart
  label="Paid each month"
  data={[{ label: "Nov", gram: 70, tether: 46 }, { label: "Dec", gram: 78, tether: 52 }]}
  series={[{ key: "gram", label: "Gram" }, { key: "tether", label: "Tether" }]}
/>
```

- Colors come from `--chart-1` to `--chart-5`. The first one is your main color. Neighbors in this order can also be told apart by people who are color-blind, so keep the order if you change them.
- Give a series `muted` if it is only there to compare with, and an item of a `BarChart` `partial` if its time is not over yet.
- `loading` shows a gray shape. `empty` is what to say while there is no data.
- In a right-to-left page time goes to the left. `dir="ltr"` on a chart keeps it going to the right.

## Carousels

A `Carousel` never moves by itself. Slides are as wide as the carousel. Give them `className="basis-5/6"` to let the next one peek. The buttons are hidden on touch screens, and the dots are only a sign of where you are.

```tsx
<Carousel aria-label="Offers">
  <CarouselContent>
    <CarouselItem>…</CarouselItem>
  </CarouselContent>
  <CarouselControls>
    <CarouselDots />
    <CarouselPrevious />
    <CarouselNext />
  </CarouselControls>
</Carousel>
```

## Accordions

`Accordion` is a card on a page, and part of the card inside one. Use `type="single" collapsible` for one open answer at a time, or `type="multiple"`.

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

## More fields

`CodeInput` is one field that looks like several boxes, so codes can be pasted and filled in from a message. `NumberInput` is for small numbers, `PasswordInput` shows and hides what is typed, `TagInput` takes several short words, and `ColorPicker` gives a hex:

```tsx
<CodeInput aria-label="Code" onComplete={check} />
<NumberInput aria-label="Guests" defaultValue={2} min={1} max={12} />
<TagInput aria-label="Topics" suggestions={topics} />
```

`FileUpload` takes files that are dropped, pasted or chosen, and gives them to your app. Show each of them in a `FileUploadItem`, with its `progress` and its `error`.

## Chats with an assistant

The parts of a chat stand on their own and know nothing of a model. Your app talks to it, and passes on what arrives:

```tsx
<MessageList aria-label="Chat" following={isWriting}>
  <Message from="user">
    <MessageBubble>{question}</MessageBubble>
  </Message>
  <Message from="assistant" writing={isWriting}>
    <MessageText writing={isWriting}>{answer}</MessageText>
  </Message>
</MessageList>
<PromptInput answering={isWriting} onSend={ask} onStop={stop}>
  <PromptInputField placeholder="Ask anything" />
  <PromptInputTools>
    <PromptInputSend />
  </PromptInputTools>
</PromptInput>
```

`Reasoning`, `ToolCall`, `Sources` and `Approval` go in a `Message`. The `chat` block has all of them on one page, with sample answers. Its `answer` is where your model goes.

## Sign in and settings

Two blocks for the pages that every app has. Both come with a sample server in a file of its own. Replace it with `actions`: each one gives nothing back when it worked, or a sentence to show.

```tsx
<SignIn
  className="min-h-dvh"
  appName="Nova Shop"
  actions={{ ...actions, sendCode: (email, reason) => api.sendCode(email, reason) }}
  onDone={() => router.push("/")}
/>
```

- `sign-in` starts with the email and a code. A password, a new account and a forgotten password are steps of the same page.
- `settings` has a menu beside the page on a computer. On a phone it is a list, and each row opens a page. What was typed stays while people look at another one.
- Check on your server too: how often a code is asked for and tried, and who may change what.

## Side sheets

`Sheet` has the parts of a `Dialog`. On a wide screen it stands at the end of the page, and on a phone it comes from the bottom.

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

`ContextMenu` opens with a right click, or by holding on a touch screen, where the rest of the page dims. Nothing on the screen tells people that it is there, so offer the same actions in another place too.

## Tooltips and popovers

Put one `TooltipProvider` around the app. A `Tooltip` never shows on touch screens, so use it for the name of an icon button, which also needs an `aria-label`, and never for something people have to know:

```tsx
<Tooltip>
  <TooltipTrigger asChild>
    <Button size="icon" variant="secondary" aria-label="Copy"><Copy /></Button>
  </TooltipTrigger>
  <TooltipContent>Copy <TooltipShortcut>⌘C</TooltipShortcut></TooltipContent>
</Tooltip>
```

`Popover` opens on a press and works everywhere. Use it for explanations and small settings.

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

`Progress` and `ProgressCircle` show how much is done. Set `value={null}` while nobody can tell.

## Messages in the page

`Alert` stays in the page, and a toast leaves by itself. Its `variant` is `default`, `info`, `success`, `warning` or `destructive`. Screen readers read a `destructive` one at once, so give it `role="status"` if it was there from the start.

`Empty` stands where a list has nothing yet. Say what will be there, and give a button for the first one.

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

## Right to left

Set `dir="rtl"` on the `html` element, and wrap the app in `DirectionProvider`, so arrow keys and menus follow it. `shadcn add direction` brings it, in projects made with `--base radix`. For Persian and Arabic text there is `@carat/font-vazirmatn`. Windows render at the end of the body. If only a part of the page is right to left, give their content its own `dir`. `DatePicker` and `Combobox` take it from the field.
