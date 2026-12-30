/** What the registry does not say about its items: more examples and advice. */
export type Content = {
  /** Under the title of the page. The description of the item by default. */
  lead?: string
  /** Made smaller in the list of components, so more of it shows at once. */
  large?: boolean
  /** Without space around it, for what belongs at the edge of the screen. */
  bare?: boolean
  /** Changes its form on a computer, so its preview has the size of a screen. */
  screen?: boolean
  /** Shown in the list of components as a small page of this size. */
  picture?: { width: number; height: number }
  /** Of the preview, in pixels. */
  height?: number
  /** Files in src/examples, after the first one, which has the item's name. */
  examples?: { file: string; title: string; text?: string }[]
  /** Good to know. Text between backticks is shown as code. */
  notes?: string[]
}

/** Parts that only work inside other items, so they have no page. */
export const helpers = [
  "row-highlight",
  "hover-highlight",
  "blob-indicator",
  "chart-parts",
  "date-parts",
  "shimmer-text",
  "reveal",
]

export const content: Record<string, Content> = {
  button: {
    lead: "Starts an action: sending, swapping, connecting. One primary button on a screen is enough.",
    examples: [
      {
        file: "button-variants",
        title: "Variants",
        text: "Default for the main action, soft and secondary beside it, destructive for what cannot be undone.",
      },
      {
        file: "button-sizes",
        title: "Sizes",
        text: "On touch screens the small sizes keep a touch area of 44 pixels.",
      },
      {
        file: "button-loading",
        title: "Loading and disabled",
        text: "While loading, presses are blocked and a spinner takes the place of the icons.",
      },
    ],
    notes: [
      "A button with only an icon needs an `aria-label`.",
      "For a link that looks like a button, use `asChild` with your own link inside.",
    ],
  },
  input: {
    notes: [
      'It has no outline at rest, so its fill changes with the surface behind it. Mark raised surfaces of your own with `data-surface="card"`.',
      "The text is 16 pixels, so iOS does not zoom in on focus.",
    ],
  },
  "input-group": {
    notes: [
      "Set `aria-invalid` and `disabled` on the input. The group follows.",
    ],
  },
  field: {
    examples: [
      {
        file: "field-error",
        title: "Error",
        text: "Connect the message to the input with aria-describedby, so it is read out too.",
      },
    ],
    notes: [
      'Put a checkbox or a switch beside its text with `orientation="horizontal"`.',
      "`FieldCount` only shows the number, so set `aria-invalid` yourself when the text is too long.",
    ],
  },
  "amount-input": {
    notes: [
      'The amount is a string such as `"1204.5"`, because a JavaScript number changes long decimals. Pass that string to your token library.',
      "Both `.` and `,` start the decimals, since many keyboards have only one of them.",
    ],
  },
  "token-amount": { large: true, height: 400 },
  "token-list": {
    large: true,
    height: 460,
    notes: [
      "You decide which tokens match the search, so results can come from your server too.",
      "Anyone can make a token with the name of another one. Use the address as the `value`, and mark tokens you have not checked with a `Badge`.",
      "Nothing is highlighted until the pointer or an arrow key moves to it, so Enter never picks a token by surprise.",
    ],
  },
  passcode: {
    large: true,
    height: 640,
    notes: [
      "Check the digits, count the tries and lock on your server or in the secure storage of the device. The page can be changed by whoever holds the phone.",
      "After a wrong passcode the dots shake and empty by themselves. Keep the message until the next try.",
    ],
  },
  "qr-code": {
    notes: [
      "The code stays dark on white in the dark theme, since many scanners cannot read a light one.",
      "What you put in the middle should be no larger than an `Avatar` in size `lg`.",
    ],
  },
  "copy-button": {
    notes: ["`onCopied` gets `false` when the browser refused to copy."],
  },
  address: {
    notes: [
      "Show the whole address before anything is sent. A short one can be faked.",
    ],
  },
  transactions: {
    large: true,
    height: 400,
    notes: [
      "`type` and `status` set the icon and the color. Say the same in the description, for people who cannot see either.",
      "Scammers send tiny amounts from an address that looks like one you know. Mark those as `suspicious`.",
    ],
  },
  "amount-visibility": {
    notes: [
      "Hidden amounts are not in the page at all, so nothing leaks to a screen reader or a screenshot.",
    ],
  },
  "wallet-actions": { large: true, height: 240 },
  assets: { large: true, height: 360 },
  recipient: { large: true, height: 360 },
  quote: { large: true, height: 340 },
  "wallet-options": { large: true, height: 360 },
  "app-request": {
    height: 400,
    notes: [
      "`site` is where the request came from. Take it from the connection, never from the name in the manifest, which anyone can copy.",
    ],
  },
  receive: { height: 620 },
  "radio-group": { height: 260 },
  tabs: {
    notes: [
      "The active pill stretches toward the new tab, then settles. It jumps when the visitor prefers reduced motion.",
      'Use `variant="line"` for tabs without the bar.',
    ],
  },
  card: {
    large: true,
    height: 360,
    notes: [
      "The buttons in a `CardFooter` share its width. With `fit` they keep their own, which suits small ones.",
    ],
  },
  item: {
    large: true,
    notes: [
      "To make a whole row respond, give it a link, a button or a label with `asChild`.",
      "A second `ItemContent` becomes the trailing amount.",
    ],
  },
  dialog: {
    height: 480,
    notes: [
      "Below 640 pixels it is a sheet at the bottom, which closes when it is dragged down.",
      "Put long content in `DialogBody`, which scrolls between the header and the footer.",
      "In a Telegram mini app, call `Telegram.WebApp.disableVerticalSwipes()`, or Telegram minimizes the app on the same gesture.",
    ],
  },
  "alert-dialog": {
    height: 480,
    notes: [
      "For a question that has to be answered. Tapping outside does not close it.",
    ],
  },
  "dropdown-menu": {
    height: 400,
    notes: [
      "`DropdownMenuShortcut` holds a value or a shortcut at the end of a row.",
    ],
  },
  select: {
    height: 400,
    notes: [
      "Put what only belongs in the list in `detail`. The trigger does not repeat it.",
    ],
  },
  avatar: {
    notes: [
      "In a row the name is already there, so hide the avatar from screen readers with `aria-hidden`.",
    ],
  },
  skeleton: {
    notes: [
      'With `variant="text"` it takes its height from the text around it, so nothing moves when that arrives.',
    ],
  },
  sonner: {
    notes: [
      "Put `Toaster` once in your layout, inside the element that has your `.dark` class.",
      "A toast leaves after 4 seconds, and a loading toast stays until the work ends.",
    ],
  },
  toggle: { notes: ["For one view out of a few, use `Tabs`."] },
  combobox: {
    height: 420,
    notes: [
      "For results from a server, set `filter={false}`, search in `onSearchChange`, and set `loading` while you wait.",
    ],
  },
  command: {
    height: 420,
    notes: [
      'In a `CommandDialog`, `shortcut="k"` opens it with ⌘K or Ctrl K, and on phones it fills the page.',
    ],
  },
  tooltip: {
    notes: [
      "It never shows on touch screens, so never use it for something people have to know.",
    ],
  },
  popover: { height: 400 },
  "context-menu": {
    height: 400,
    notes: [
      "Nothing on the screen tells people that it is there, so offer the same actions in another place too.",
    ],
  },
  alert: {
    examples: [{ file: "alert-variants", title: "Variants" }],
    notes: [
      'Screen readers read a `destructive` one at once. Give it `role="status"` if it was there from the start.',
    ],
  },
  progress: {
    notes: ["Set `value={null}` while nobody can tell how much is done."],
  },
  accordion: { large: true, height: 340 },
  empty: { height: 360 },
  "scroll-area": {
    height: 340,
    notes: [
      'The bar shows while the pointer is over it. Set `type="always"` to keep it there.',
      'For a row that goes sideways, set `orientation="horizontal"`.',
    ],
  },
  "scroll-fade": { height: 360 },
  "bottom-bar": {
    bare: true,
    height: 360,
    notes: [
      "Give the page about `pb-28`, so its end is not under the bar.",
      "On wide screens, use `TopNav` for a website and `Sidebar` for an app.",
    ],
  },
  "page-header": {
    large: true,
    bare: true,
    height: 240,
    notes: [
      "Telegram has a back button of its own, so leave out `PageHeaderBack` in a mini app.",
    ],
  },
  carousel: {
    height: 340,
    notes: [
      'It never moves by itself. Give the slides `className="basis-5/6"` to let the next one peek.',
    ],
  },
  calendar: {
    height: 460,
    notes: [
      "The calendar is Gregorian in every language, so `fa-IR` has Persian names and digits but not the Persian calendar.",
    ],
  },
  "date-picker": {
    height: 520,
    notes: [
      "A form gets `2026-12-24`, or `2026-12-18/2026-12-24` for a range.",
    ],
  },
  "date-time-picker": {
    height: 640,
    examples: [
      {
        file: "date-time-picker-min",
        title: "Only what is still to come",
        text: "Pick today and type an hour that is over. The boxes turn red, and the field keeps what it had.",
      },
      { file: "date-time-picker-persian", title: "Right to left" },
    ],
    notes: [
      "Type the time without a colon: after the hour the minute is next. The up and down arrow keys change it, and Enter is the same as Done.",
      "A form gets `2026-12-14T18:30:00+03:30`. It has the time zone of the person, so your server can not read it as another moment.",
      "You always get a whole time that is allowed. What is not finished when the window closes is forgotten.",
      "`min` and `max` count to the minute. The time goes on while a page is open, so your server should look again.",
    ],
  },
  table: {
    large: true,
    height: 340,
    notes: [
      "On phones, show the same data as `Item` rows, or use the data table, which does that for you.",
    ],
  },
  "data-table": {
    large: true,
    screen: true,
    height: 640,
    examples: [
      {
        file: "data-table-cursor",
        title: "Pages without a total",
        text: "Many servers only say what comes next. With `cursor` the table has no count and no page numbers. This one is slow, so you see what loading looks like.",
      },
      {
        file: "data-table-open",
        title: "Rows that open",
        text: "Press a row, or reach it with the Tab key. Its checkbox and its menu do not open it.",
      },
      {
        file: "data-table-filters",
        title: "Days, and your own filter",
        text: "A range of days opens a calendar. A custom filter opens whatever you give it.",
      },
      { file: "data-table-persian", title: "Right to left" },
    ],
    notes: [
      "It turns into a list when it has less than 672 pixels, wherever you put it.",
      "When your server does the work, pass `rowCount`, or `cursor` when it does not know how many rows there are, and load what `onQueryChange` asks for.",
      "While it loads, keep passing the rows you have. They stay in their place, only fainter. The skeleton is for when there are none.",
      "The query has the days of a `date-range` filter as `2026-12-01` and `2026-12-14`. The state of a `custom` filter is yours.",
      "With `query`, `selectedIds` and `hiddenColumns` you keep the state yourself, such as in the address of the page.",
    ],
  },
  stat: { large: true, height: 260 },
  "line-chart": {
    lead: "How something changes over time. Point at it, drag a finger over it or use the arrow keys to see the number of a moment.",
    height: 340,
    examples: [
      {
        file: "line-chart-price",
        title: "From edge to edge",
        text: "On a phone, a price can take the whole width. The highest and the lowest number are on the line.",
      },
      {
        file: "line-chart-compare",
        title: "Compared with before",
        text: "A muted series is gray, so the new one stands out. A month that is not over yet just stops.",
      },
      {
        file: "line-chart-series",
        title: "Several lines",
        text: "Point at a name below, or press it, and the others step back.",
      },
      {
        file: "line-chart-states",
        title: "Loading and empty",
      },
    ],
    notes: [
      'In a right-to-left page time goes to the left. Many people read prices from left to right in Persian too: `dir="ltr"` keeps it so.',
      "It does not start at zero, so small changes can be seen. Set `min={0}` where the size of the number matters more.",
      "Set the height with `[--chart-height:8rem]` in `className`.",
      "Up to five series get a color of their own. With more, show the most important ones.",
    ],
  },
  "bar-chart": {
    height: 340,
    examples: [
      {
        file: "bar-chart-stacked",
        title: "In parts",
        text: "Each series is a part of the bar. Point at a name below, or press it, to follow one of them.",
      },
      {
        file: "bar-chart-states",
        title: "Loading and empty",
      },
    ],
    notes: [
      "Set `partial` on an item whose time is not over yet, such as today. Its bar gets stripes.",
      "Labels of up to three letters are under every bar. Of longer ones, the first and the last are shown.",
      "Set the height with `[--chart-height:8rem]` in `className`.",
    ],
  },
  "donut-chart": {
    height: 440,
    notes: [
      "It shows what most of the whole is. To compare parts that are nearly the same, use a `BarList`.",
      "The numbers are in the list below it, so nothing depends on the colors alone.",
    ],
  },
  "ring-chart": {
    notes: [
      "For work that is going on, use a `Progress`. This is for something that is measured, such as a limit.",
    ],
  },
  sparkline: {
    height: 340,
    notes: [
      "Green and red say up and down. Write the change beside it too, since not everyone can tell them apart.",
    ],
  },
  "code-input": {
    examples: [
      {
        file: "code-input-persian",
        title: "Right to left",
        text: "Digits go from left to right in Persian too. formatCharacter only changes how they look.",
      },
    ],
    notes: [
      "It is one field, so a code can be pasted, and phones offer the one from a message.",
      "Check the code in `onComplete`. After a wrong one, set `aria-invalid` and say so in a `FieldError`.",
      "For a code that people know, use a `Passcode`, which hides it.",
    ],
  },
  "number-input": {
    examples: [
      {
        file: "number-input-list",
        title: "In a list",
        text: "With size sm. At the least number, its button is off.",
      },
    ],
    notes: [
      "The arrow keys do the same as the buttons, and Page Up and Page Down go ten steps.",
      "A number past `max` can be typed, and goes back to it when people leave the field.",
    ],
  },
  "password-input": {
    height: 340,
    notes: [
      'Set `autoComplete="new-password"` where people choose one, so their password manager offers a strong one.',
      "Do not block pasting. It is how people use long passwords.",
    ],
  },
  "file-upload": {
    height: 480,
    examples: [
      {
        file: "file-upload-button",
        title: "In a small place",
        text: "A button that opens the files of the device.",
      },
    ],
    notes: [
      "It only gives you the files. Sending them is up to your app, which passes `progress` and `error` to each row.",
      "`accept` and `maxSize` are checked for dropped files too, but check them again on your server.",
    ],
  },
  "tag-input": {
    height: 340,
    examples: [
      {
        file: "tag-input-invalid",
        title: "Tags that are not right",
        text: "They stay in the field, so nobody has to type them again.",
      },
    ],
    notes: [
      "Backspace first picks the last tag, and removes it when it is pressed again.",
      "A list that is pasted, with commas or lines, becomes several tags.",
    ],
  },
  rating: {
    examples: [
      {
        file: "rating-show",
        title: "To show one",
        text: "Rating also shows a part of a star. Write the number beside it.",
      },
    ],
  },
  "color-picker": {
    height: 380,
    examples: [{ file: "color-picker-popover", title: "In a popover" }],
    notes: [
      "The button that picks from the screen only shows in browsers that can do that, such as Chrome on a computer.",
    ],
  },
  "button-group": {
    examples: [
      {
        file: "button-group-split",
        title: "One with more under it",
        text: "The main action, and a menu for the others.",
      },
      { file: "button-group-value", title: "With a value between" },
    ],
    notes: [
      "To pick one of several, use a `ToggleGroup` or `Tabs`.",
      "Do not put more than one primary button in a group, except for a menu that belongs to it.",
    ],
  },
  kbd: {
    examples: [
      {
        file: "kbd-menu",
        title: "In a menu",
        text: "With size sm. The menu does not listen to the keys, so your app has to.",
      },
    ],
  },
  "hover-card": {
    height: 300,
    notes: [
      "It does not open on touch screens, where the link just works. Everything on it should be on the page of the link too.",
    ],
  },
  collapsible: {
    height: 300,
    notes: ["For a list of questions, use an `Accordion`."],
  },
  timeline: {
    examples: [{ file: "timeline-persian", title: "Right to left" }],
    notes: ["For the pages of a form, use `Steps`, which numbers them."],
  },
  tree: {
    height: 340,
    notes: [
      "The arrow keys go through it and open folders. Typing the start of a name goes to it.",
    ],
  },
  resizable: {
    notes: [
      "It needs a width, and a height when it is vertical. For three panels, put a `Resizable` in a panel.",
      "On phones there is no room for two panels, so show one of them.",
    ],
  },
  sheet: {
    notes: [
      "For a short question, use a `Dialog`. A sheet is for details beside the page they belong to.",
      'It is at the end of the page: right in English, left in Persian. `side="start"` changes that.',
    ],
  },
  "side-cards": {
    large: true,
    screen: true,
    bare: true,
    picture: { width: 1024, height: 740 },
    height: 640,
  },
  "top-nav": {
    large: true,
    screen: true,
    bare: true,
    height: 440,
    notes: [
      "It looks at its own width. Where the links do not fit, they move into a menu that fills the page, so write them once.",
      "Links take `asChild` for the link of your router.",
    ],
  },
  sidebar: {
    large: true,
    screen: true,
    bare: true,
    picture: { width: 1024, height: 740 },
    height: 480,
    notes: [
      "It shows icons from 768 pixels, the whole of it from 1024, and slides in from the side on phones.",
    ],
  },
  breadcrumb: {
    notes: ["On phones only the way back to the page above is left."],
  },
  pagination: {
    examples: [
      {
        file: "pagination-pager",
        title: "Without a count",
        text: "`Pager` is for lists where the server only says whether more comes.",
      },
    ],
    notes: [
      "With `getHref` its pages are links that search engines can follow.",
    ],
  },
  message: {
    height: 560,
    examples: [
      {
        file: "message-states",
        title: "Answer on its way",
        text: "Before the first word, stopped by people, and not arrived.",
      },
      {
        file: "message-writing",
        title: "Being written",
        text: "New words fade in, and the list follows them until people scroll up.",
      },
      { file: "message-persian", title: "Right to left" },
    ],
    notes: [
      "Pass `following` to the `MessageList` and `writing` to the `Message` while an answer is being written.",
      "`MessageText` takes a string, or what your Markdown renderer gives. It styles lists, links, bold text and short code.",
      "The list scrolls on its own, so what is around it needs a height.",
    ],
  },
  "prompt-input": {
    examples: [
      {
        file: "prompt-input-files",
        title: "With files",
        text: "They can be chosen or pasted. Your app shows and sends them.",
      },
      {
        file: "prompt-input-answering",
        title: "While it answers",
        text: "The button stops the answer. The next question can already be typed.",
      },
    ],
    notes: [
      "On touch screens Enter starts a new line, as in other chat apps.",
      "It asks nothing by itself. `onSend` gets the text, and your app talks to the model.",
    ],
  },
  attachment: {
    notes: [
      "For files that are still being sent, with their progress, use a `FileUploadItem`.",
    ],
  },
  reasoning: {
    height: 340,
    notes: [
      "Set `thinking` on the trigger until the answer starts, then say how long it took.",
    ],
  },
  "tool-call": {
    height: 480,
    notes: [
      "Name what it does for people, such as “Search payments”, and not the name of the function.",
    ],
  },
  approval: {
    height: 420,
    examples: [{ file: "approval-result", title: "After the answer" }],
    notes: [
      "It only asks. Check on your server too that people allowed it, before anything happens.",
      "In a wallet, `AppRequest` shows what another app asks for.",
    ],
  },
  sources: {
    height: 420,
    notes: [
      "The card of a number opens for a pointer or the keyboard. On touch screens the number opens the source itself.",
    ],
  },
  "model-picker": { height: 340 },
  suggestions: {
    examples: [
      {
        file: "suggestions-start",
        title: "To start",
        text: "Larger, with an icon, for a chat that is still empty.",
      },
    ],
  },
  chat: {
    large: true,
    bare: true,
    notes: [
      "It has sample answers. `answer` is where your model goes: a function that gives the parts of an answer as they arrive.",
      "On phones the list of chats opens from the menu.",
    ],
  },
  "chat-bubble": {
    height: 520,
    examples: [
      {
        file: "chat-bubble-group",
        title: "In a group",
        text: "The name is on the first message of someone, and the picture beside the last.",
      },
      {
        file: "chat-bubble-media",
        title: "Photo and file",
        text: "A photo takes its time from the caption, or shows it on itself. Without `width` and `height` its place changes to the shape of the picture.",
      },
      { file: "chat-bubble-persian", title: "Right to left" },
    ],
    notes: [
      "Set `joined` on a message when the one before it is from the same person.",
      "The time takes the free end of the last line. When there is no room it gets a line of its own.",
      "For questions to a model and its answers, use `Message`.",
    ],
  },
  "chat-list": {
    height: 480,
    notes: [
      "Rows move to their new place when you change their order, so put the chat with the newest message first.",
      "The tint of the open chat only shows from 768px, where the chat is beside the list.",
    ],
  },
  conversation: {
    height: 560,
    notes: [
      "It scrolls on its own, so what is around it needs a height.",
      "It stays at the end when a message is added, unless people scrolled up. Pass `count` for the button that brings them back, and use `onEndChange` to mark messages as read.",
      "Give `jumpKey` the id of the last message people sent, and it goes to the end for each one.",
    ],
  },
  "chat-input": {
    height: 360,
    examples: [
      {
        file: "chat-input-reply",
        title: "Answer or change a message",
        text: "Keep the ChatInputReply in place and close it with open, so it can move away.",
      },
    ],
    notes: [
      "`useVoiceRecorder` comes with it. It asks for the microphone, and gives the sound with its loudness for a `VoiceMessage`.",
      "Browsers only allow the microphone on https and on localhost.",
      "On touch screens Enter starts a new line, and the button for emojis is not there, as the keyboard has them.",
    ],
  },
  "message-menu": {
    height: 460,
    notes: [
      "It is a `ContextMenu` with a row of emojis, so the other parts of that one also work here.",
      "With a keyboard, Enter on the message opens it.",
    ],
  },
  reactions: {
    notes: [
      "`toggleReaction` gives the new list after someone pressed an emoji.",
    ],
  },
  "voice-message": {
    height: 300,
    notes: [
      "`src` can be a function, for sounds that need a key from your server. It is called at the first play.",
      "Only one voice message plays at a time, and a video stops it too.",
      "Without `duration` and `peaks` there is a calm line, and the number comes once the sound has loaded.",
    ],
  },
  "chat-video": {
    height: 480,
    examples: [
      {
        file: "chat-video-round",
        title: "Round",
        text: "A video message, without a bubble. The ring shows how much is left.",
      },
      {
        file: "chat-video-loop",
        title: "A silent loop",
        text: "It plays while people see it. For those who want less motion it waits until they press it.",
      },
      {
        file: "chat-video-states",
        title: "Without a poster, and when it fails",
        text: "This one takes a moment and does not load the first time. Trying again asks your function once more.",
      },
      { file: "chat-video-persian", title: "Right to left" },
    ],
    notes: [
      "Nothing loads before people press play. Only a loop loads by itself, when it is in view.",
      "`src` can be a function that gives an address or a Blob, for files that need a key from your server.",
      "With `onOpen` it opens where you want, such as in a `MediaViewer`, instead of playing in the bubble.",
      "Only one voice message or video is heard at a time.",
    ],
  },
  "media-viewer": {
    height: 640,
    examples: [
      {
        file: "media-viewer-single",
        title: "A single picture",
        text: "It works without a chat too. With one item there are no arrows.",
      },
      {
        file: "media-viewer-states",
        title: "Loading, and what did not load",
        text: "Each item waits and fails on its own, so the others can still be seen.",
      },
      { file: "media-viewer-persian", title: "Right to left" },
    ],
    notes: [
      "Zoom with the wheel, two fingers, a double click, or the `+`, `-` and `0` keys. Then drag the picture, or move it with Shift and the arrow keys.",
      "The arrow keys go to the previous and the next item. While a video has the focus, left and right move the video.",
      "On phones, swipe to the next one, or down to close.",
      "It loads the item in view and the pictures beside it, and nothing else.",
      "An item with a `downloadName` can be saved. Browsers only save files from your own address, so use `onDownload` for others.",
      "It renders at the end of the page. In a part of the page with another direction, give it that `dir`.",
    ],
  },
  "chat-money": {
    height: 460,
    notes: [
      "It moves no money. Ask people once more before you do, with an `AlertDialog` or in their wallet.",
    ],
  },
  messenger: {
    large: true,
    bare: true,
    notes: [
      "It has sample chats. `send` is where your server goes: a function that sends a message, and gives what happens after it.",
      "Write a message with the word `offline` to see one that is not sent.",
      "On phones the list and the chat are two pages, one over the other.",
      "Photos and recordings only live in the browser until your `send` stores them.",
    ],
  },
  "sign-in": {
    large: true,
    bare: true,
    notes: [
      "`actions` is where your server goes. Each one gives nothing back when it worked, or a sentence to show.",
      "The sample code is `481920`, and the sample password `sunflower`.",
      "Leave out `signInWithPasskey` or `signInWithWallet`, and its button goes away.",
    ],
  },
  settings: {
    large: true,
    bare: true,
    notes: [
      "The profile is saved with the bar at the end. Switches save themselves, and go back when that fails.",
      "It tells you the theme with `onThemeChange`, and your app sets it.",
      "Plan and payments is an empty page for your own.",
    ],
  },
  dashboard: { large: true, bare: true },
  send: {
    large: true,
    bare: true,
    notes: [
      "`SendPage` is a page of its own for phones, and `SendDialog` shows the same steps in a window, for websites.",
    ],
  },
  swap: {
    large: true,
    bare: true,
    lead: "Changes one token for another, with a live rate, slippage and a warning for bad prices.",
    notes: [
      "`wide` is for a website with a top nav. Leave it out in a mini app.",
      "A rate that costs more than 5% opens the costs, says what is lost in dollars, and turns the button red.",
    ],
  },
  "wallet-home": { large: true, bare: true },
  "transaction-history": { large: true },
  "connect-wallet": {
    large: true,
    bare: true,
    notes: [
      "It does not talk to the network itself. `connect` is where the TON Connect SDK goes.",
    ],
  },
  "wallet-requests": {
    large: true,
    bare: true,
    notes: [
      "Confirm stays off until `preview`, a test run of the transaction, is there.",
      "The focus starts on the title, so pressing Enter by habit signs nothing.",
    ],
  },
}
