"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import {
  Messages,
  getName,
  getSummary,
  type MessageActions,
} from "@/registry/carat/blocks/messenger/components/messenger-messages"
import {
  getTime,
  sampleChats,
  sampleSend,
  type MessengerChat,
  type MessengerMessage,
  type SendMessage,
} from "@/registry/carat/blocks/messenger/components/messenger-sample"
import { useVoiceRecorder } from "@/registry/carat/lib/use-voice-recorder"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/registry/carat/ui/alert-dialog"
import { Attachment } from "@/registry/carat/ui/attachment"
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/registry/carat/ui/avatar"
import { Button } from "@/registry/carat/ui/button"
import {
  ChatInput,
  ChatInputPhoto,
  ChatInputPhotos,
  ChatInputReply,
} from "@/registry/carat/ui/chat-input"
import { ChatList, ChatRow } from "@/registry/carat/ui/chat-list"
import {
  Conversation,
  ConversationHeader,
  ConversationTitle,
  PinnedMessage,
} from "@/registry/carat/ui/conversation"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/carat/ui/dropdown-menu"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/registry/carat/ui/input-group"
import { toggleReaction } from "@/registry/carat/ui/reactions"
import { ScrollArea } from "@/registry/carat/ui/scroll-area"
import { Reveal } from "@/registry/carat/ui/reveal"

type Container = HTMLElement | null

type Picked = {
  id: string
  photo?: MessengerMessage["photo"]
  file?: MessengerMessage["file"]
}

const isWide = () => matchMedia("(min-width: 768px)").matches
const canType = () => matchMedia("(pointer: fine)").matches

/** A whole page, or a part of one that gives it a height. */
export function Messenger({
  className,
  defaultChats = sampleChats,
  defaultChatId = "sara",
  send = sampleSend,
  onCall,
  container,
}: {
  className?: string
  defaultChats?: MessengerChat[]
  /** The chat that is open at first on wide screens. Phones start at the list. */
  defaultChatId?: string
  /** Your server. The sample one reads, types and answers. */
  send?: SendMessage
  /** Shows the button for a call. */
  onCall?: (chat: MessengerChat) => void
  /** Where menus and windows render. The end of the body by default. */
  container?: Container
}) {
  const [chats, setChats] = React.useState(defaultChats)
  const [chatId, setChatId] = React.useState(defaultChatId)
  // On a phone there is one page at a time.
  const [isOpenOnPhone, setOpenOnPhone] = React.useState(false)
  const [newFrom, setNewFrom] = React.useState<string>()
  const [query, setQuery] = React.useState("")
  const [payment, setPayment] = React.useState<MessengerMessage | null>(null)
  const [isPaying, setPaying] = React.useState(false)
  const listRef = React.useRef<HTMLUListElement>(null)
  // What people see right now, for answers that arrive later.
  const seen = React.useRef({ chatId, isOpenOnPhone, isAtEnd: true })
  React.useEffect(() => {
    seen.current = { ...seen.current, chatId, isOpenOnPhone }
  }, [chatId, isOpenOnPhone])
  const isGone = React.useRef(false)
  React.useEffect(() => {
    isGone.current = false
    return () => {
      isGone.current = true
    }
  }, [])

  const chat = chats.find(({ id }) => id === chatId)

  const changeChat = (
    id: string,
    change: (chat: MessengerChat) => Partial<MessengerChat>
  ) =>
    setChats((chats) =>
      chats.map((chat) =>
        chat.id === id ? { ...chat, ...change(chat) } : chat
      )
    )

  const changeMessage = (
    id: string,
    messageId: string,
    change: (message: MessengerMessage) => Partial<MessengerMessage>
  ) =>
    changeChat(id, ({ messages }) => ({
      messages: messages.map((message) =>
        message.id === messageId ? { ...message, ...change(message) } : message
      ),
    }))

  // The chat with the newest message goes to the top.
  const addMessage = (id: string, message: MessengerMessage, unread = 0) =>
    setChats((chats) => {
      const chat = chats.find((chat) => chat.id === id)
      if (!chat) return chats
      return [
        {
          ...chat,
          unread: (chat.unread ?? 0) + unread,
          messages: [...chat.messages, message],
        },
        ...chats.filter((other) => other !== chat),
      ]
    })

  const deliver = async (chat: MessengerChat, message: MessengerMessage) => {
    const setStatus = (status: MessengerMessage["status"]) =>
      changeMessage(chat.id, message.id, () => ({ status }))
    try {
      for await (const update of send({ chat, message })) {
        if (isGone.current) return
        if (update.status) setStatus(update.status)
        if (update.typing !== undefined)
          changeChat(chat.id, () => ({ typing: update.typing ?? undefined }))
        if (update.message) {
          const now = seen.current
          const isSeen =
            now.chatId === chat.id &&
            now.isAtEnd &&
            (now.isOpenOnPhone || isWide())
          addMessage(chat.id, update.message, isSeen ? 0 : 1)
        }
      }
    } catch {
      if (!isGone.current) setStatus("failed")
    }
  }

  const post = (chat: MessengerChat, content: Partial<MessengerMessage>) => {
    const message: MessengerMessage = {
      id: crypto.randomUUID(),
      from: "me",
      day: "Today",
      time: getTime(),
      status: "sending",
      ...content,
    }
    setNewFrom(undefined)
    addMessage(chat.id, message)
    deliver(chat, message)
  }

  const open = (next: MessengerChat) => {
    const unread = next.unread ?? 0
    if (next.id !== chatId || unread > 0)
      setNewFrom(unread > 0 ? next.messages.at(-unread)?.id : undefined)
    seen.current.isAtEnd = true
    changeChat(next.id, () => ({ unread: 0 }))
    setChatId(next.id)
    setOpenOnPhone(true)
  }

  const words = query.trim().toLowerCase()
  const found = chats
    .filter(
      ({ name, messages }) =>
        !words ||
        name.toLowerCase().includes(words) ||
        messages.some(({ text }) => text?.toLowerCase().includes(words))
    )
    // Sorting keeps the order of the others.
    .sort((a, b) => Number(b.pinned ?? false) - Number(a.pinned ?? false))

  const pay = async () => {
    if (!chat || !payment?.money) return
    // Your wallet moves the money here, and says when it has.
    setPaying(true)
    await new Promise((resolve) => setTimeout(resolve, 900))
    if (isGone.current) return
    const { amount } = payment.money
    changeMessage(chat.id, payment.id, ({ money }) => ({
      money: money && { ...money, answered: true, note: "You paid" },
    }))
    post(chat, { money: { type: "sent", amount, note: payment.money.note } })
    setPaying(false)
    setPayment(null)
  }

  return (
    <div
      className={cn(
        "relative flex h-dvh w-full min-w-0 overflow-hidden bg-background text-foreground",
        className
      )}
    >
      <aside
        aria-label="Chats"
        className={cn(
          "flex w-76 shrink-0 flex-col gap-3 px-3 pt-[calc(var(--tg-safe-area-inset-top,env(safe-area-inset-top,0px))+var(--tg-content-safe-area-inset-top,0px)+0.75rem)] max-md:absolute max-md:inset-0 max-md:w-full",
          paneClasses,
          isOpenOnPhone &&
            "max-md:invisible max-md:-translate-x-1/4 max-md:opacity-0 rtl:max-md:translate-x-1/4"
        )}
      >
        <h1 className="flex h-9 items-center ps-2 text-[17px]/5.5 font-bold">
          Chats
        </h1>
        <InputGroup className="h-10 shrink-0 px-3">
          <InputGroupAddon>
            <SearchGlyph />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            aria-label="Search chats"
            placeholder="Search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="[&::-webkit-search-cancel-button]:hidden"
          />
        </InputGroup>
        <ScrollArea
          className="-mx-1 flex-1"
          viewportClassName="overscroll-contain px-1 pb-[max(var(--tg-safe-area-inset-bottom,env(safe-area-inset-bottom,0px)),0.75rem)]"
        >
          <ChatList ref={listRef}>
            {found.map((item) => (
              <MessengerRow
                key={item.id}
                chat={item}
                active={item.id === chat?.id}
                onClick={() => open(item)}
              />
            ))}
          </ChatList>
          {found.length === 0 && (
            <p className="px-3 py-6 text-center text-[15px]/5 font-medium text-muted-foreground transition-opacity duration-300 starting:opacity-0">
              Nothing found for “{query.trim()}”
            </p>
          )}
        </ScrollArea>
      </aside>
      <main
        className={cn(
          "flex min-w-0 flex-1 flex-col max-md:absolute max-md:inset-0",
          paneClasses,
          !isOpenOnPhone &&
            "max-md:invisible max-md:translate-x-full rtl:max-md:-translate-x-full"
        )}
      >
        {chat && (
          <Talk
            key={chat.id}
            chat={chat}
            newFrom={newFrom}
            onBack={() => {
              setOpenOnPhone(false)
              setNewFrom(undefined)
              // The button that was pressed is gone.
              listRef.current
                ?.querySelector<HTMLElement>("[aria-current=true]")
                ?.focus({ preventScroll: true })
            }}
            onChange={(change) => changeChat(chat.id, change)}
            onChangeMessage={(id, change) => changeMessage(chat.id, id, change)}
            onPost={(content) => post(chat, content)}
            onRetry={(message) => {
              changeMessage(chat.id, message.id, () => ({ status: "sending" }))
              deliver(chat, message)
            }}
            onPay={setPayment}
            onEndChange={(isAtEnd) => {
              seen.current.isAtEnd = isAtEnd
              if (isAtEnd && (isOpenOnPhone || isWide()))
                changeChat(chat.id, () => ({ unread: 0 }))
            }}
            onCall={onCall && (() => onCall(chat))}
            container={container}
          />
        )}
      </main>
      <AlertDialog
        open={payment !== null}
        onOpenChange={(open) => !open && !isPaying && setPayment(null)}
      >
        <AlertDialogContent container={container}>
          <AlertDialogHeader>
            <AlertDialogTitle>Pay {payment?.money?.amount}?</AlertDialogTitle>
            <AlertDialogDescription>
              {chat?.name} gets it at once. It cannot be taken back.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPaying}>Not now</AlertDialogCancel>
            {/* It closes by itself, once the money is on its way. */}
            <Button loading={isPaying} onClick={pay}>
              Pay
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

// On a phone one page slides over the other.
const paneClasses =
  "max-md:transition-[translate,opacity,visibility] max-md:duration-350 max-md:ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none"

function ChatAvatar({
  chat,
  size,
}: {
  chat: MessengerChat
  size?: React.ComponentProps<typeof Avatar>["size"]
}) {
  return (
    <Avatar size={size}>
      {chat.picture && <AvatarImage src={chat.picture} alt="" />}
      <AvatarFallback aria-hidden>{chat.name[0]}</AvatarFallback>
      {chat.online && <AvatarBadge />}
    </Avatar>
  )
}

function MessengerRow({
  chat,
  active,
  onClick,
}: {
  chat: MessengerChat
  active: boolean
  onClick: () => void
}) {
  const last = chat.messages.at(-1)
  const isGroup = chat.people.length > 1
  const typist = chat.typing && getName(chat, chat.typing)

  return (
    <ChatRow
      avatar={<ChatAvatar chat={chat} size="lg" />}
      name={chat.name}
      message={getSummary(last)}
      sender={
        isGroup && last && last.from !== "note"
          ? getName(chat, last.from)
          : undefined
      }
      // While it is open, people see it in the field.
      draft={active ? undefined : chat.draft}
      typing={typist && (isGroup ? `${typist} is typing` : "Typing")}
      time={last && (last.day === "Today" ? last.time : last.day.slice(0, 3))}
      status={last?.from === "me" ? last.status : undefined}
      unread={chat.unread}
      muted={chat.muted}
      pinned={chat.pinned}
      active={active}
      onClick={onClick}
    />
  )
}

/** One chat: its header, its messages and the field. */
function Talk({
  chat,
  newFrom,
  onBack,
  onChange,
  onChangeMessage,
  onPost,
  onRetry,
  onPay,
  onEndChange,
  onCall,
  container,
}: {
  chat: MessengerChat
  newFrom?: string
  onBack: () => void
  onChange: (change: (chat: MessengerChat) => Partial<MessengerChat>) => void
  onChangeMessage: (
    id: string,
    change: (message: MessengerMessage) => Partial<MessengerMessage>
  ) => void
  onPost: (content: Partial<MessengerMessage>) => void
  onRetry: (message: MessengerMessage) => void
  onPay: (message: MessengerMessage) => void
  onEndChange: (isAtEnd: boolean) => void
  onCall?: () => void
  container?: Container
}) {
  const [context, setContext] = React.useState<{
    type: "reply" | "edit"
    message: MessengerMessage
  } | null>(null)
  const [picked, setPicked] = React.useState<Picked[]>([])
  const [note, setNote] = React.useState("")
  const recorder = useVoiceRecorder()
  const fieldRef = React.useRef<HTMLTextAreaElement>(null)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  // Apart from the draft, which is there again after the change.
  const [editText, setEditText] = React.useState("")
  const isEditing = context?.type === "edit"
  const isGroup = chat.people.length > 1
  const draft = chat.draft ?? ""
  const setDraft = (draft: string) => onChange(() => ({ draft }))
  const typist = chat.typing && getName(chat, chat.typing)

  const pinned = chat.messages.find(({ id }) => id === chat.pinnedMessage)
  // What it said stays readable while it closes.
  const [keptPin, setKeptPin] = React.useState(pinned)
  if (pinned && pinned !== keptPin) setKeptPin(pinned)

  // Opening another chat is for writing, where that opens no keyboard. The
  // page itself does not take the focus when it is first there.
  React.useEffect(() => {
    if (canType() && document.activeElement !== document.body)
      fieldRef.current?.focus({ preventScroll: true })
  }, [])

  const closeContext = () => setContext(null)

  const goTo = (id: string) => {
    const element = scrollRef.current?.querySelector(
      `[data-message="${CSS.escape(id)}"]`
    )
    if (!element) return
    const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches
    element.scrollIntoView({
      block: "center",
      behavior: isCalm ? "instant" : "smooth",
    })
    // So people see which one it is.
    element
      .querySelector("[data-slot=context-menu-trigger]")
      ?.animate([{}, { opacity: 0.35 }, {}, { opacity: 0.35 }, {}], {
        duration: 1100,
        delay: isCalm ? 0 : 250,
        easing: "ease-in-out",
      })
  }

  const actions: MessageActions = {
    onReply: (message) => {
      setContext({ type: "reply", message })
    },
    onEdit: (message) => {
      setContext({ type: "edit", message })
      setEditText(message.text ?? "")
    },
    onRemove: (message) => {
      if (context?.message.id === message.id) closeContext()
      onChange(({ messages, pinnedMessage }) => ({
        messages: messages.filter(({ id }) => id !== message.id),
        pinnedMessage: pinnedMessage === message.id ? undefined : pinnedMessage,
      }))
    },
    onPin: (message) =>
      onChange(({ pinnedMessage }) => ({
        pinnedMessage: pinnedMessage === message.id ? undefined : message.id,
      })),
    onReact: (message, emoji) =>
      onChangeMessage(message.id, ({ reactions = [] }) => ({
        reactions: toggleReaction(reactions, emoji),
      })),
    onRetry,
    onHeard: (message) =>
      onChangeMessage(message.id, ({ voice }) => ({
        voice: voice && { ...voice, unheard: false },
      })),
    onPay,
    onDecline: (message) =>
      onChangeMessage(message.id, ({ money }) => ({
        money: money && { ...money, answered: true, note: "You declined" },
      })),
    onGoTo: goTo,
    onWrite: () => {
      const field = fieldRef.current
      field?.focus()
      field?.setSelectionRange(field.value.length, field.value.length)
    },
  }

  const write = (text: string) => {
    if (isEditing) {
      onChangeMessage(context.message.id, (message) =>
        message.text === text ? {} : { text, edited: true }
      )
      setContext(null)
      return
    }
    const replyTo = context?.message.id
    picked.forEach(({ photo, file }, index) => {
      // The words go under the last picture.
      const isLast = index === picked.length - 1
      onPost({
        photo,
        file,
        text: isLast && photo ? text || undefined : undefined,
        replyTo: index === 0 ? replyTo : undefined,
      })
    })
    if (text && !picked.at(-1)?.photo)
      onPost({ text, replyTo: picked.length ? undefined : replyTo })
    setPicked([])
    setContext(null)
  }

  const addFiles = async (files: File[]) => {
    const added = await Promise.all(files.map(readFile))
    setPicked((picked) => [...picked, ...added])
    fieldRef.current?.focus()
  }

  const record = async () => {
    setNote("")
    if (!(await recorder.start()))
      setNote("The microphone is off. Allow it in your browser.")
  }

  const sendRecording = async () => {
    const recording = await recorder.stop()
    // Shorter ones are a press by mistake.
    if (!recording || recording.duration < 0.5) return
    const { blob, duration, peaks } = recording
    onPost({
      voice: { src: URL.createObjectURL(blob), duration, peaks },
      replyTo: context?.message.id,
    })
    setContext(null)
  }

  const lastMine = chat.messages.findLast(({ from }) => from === "me")

  return (
    <div className="flex min-h-0 flex-1 flex-col transition-opacity duration-300 starting:opacity-0">
      <ConversationHeader className="pt-[calc(var(--tg-safe-area-inset-top,env(safe-area-inset-top,0px))+var(--tg-content-safe-area-inset-top,0px)+0.75rem)] md:ps-5">
        <HeaderButton aria-label="Back" onClick={onBack} className="md:hidden">
          <IconPlaceholder
            hugeicons="ArrowLeft01Icon"
            lucide="ChevronLeftIcon"
            tabler="IconChevronLeft"
            phosphor="CaretLeftIcon"
            remixicon="RiArrowLeftSLine"
            aria-hidden
            className="size-5 rtl:rotate-180"
          />
        </HeaderButton>
        <ChatAvatar chat={chat} />
        <ConversationTitle
          live={Boolean(typist) || chat.online}
          detail={
            <span
              key={typist ?? "rest"}
              className="truncate transition-opacity duration-300 starting:opacity-0"
            >
              {typist
                ? isGroup
                  ? `${typist} is typing`
                  : "Typing"
                : chat.online
                  ? "Online"
                  : chat.detail}
            </span>
          }
        >
          {chat.name}
        </ConversationTitle>
        {onCall && (
          <HeaderButton aria-label="Call" onClick={onCall}>
            <IconPlaceholder
              hugeicons="Call02Icon"
              lucide="PhoneIcon"
              tabler="IconPhone"
              phosphor="PhoneIcon"
              remixicon="RiPhoneLine"
              aria-hidden
            />
          </HeaderButton>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <HeaderButton aria-label="More">
              <IconPlaceholder
                hugeicons="MoreHorizontalIcon"
                lucide="EllipsisIcon"
                tabler="IconDots"
                phosphor="DotsThreeIcon"
                remixicon="RiMoreLine"
                aria-hidden
              />
            </HeaderButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" container={container}>
            <DropdownMenuItem
              onSelect={() => onChange(({ muted }) => ({ muted: !muted }))}
            >
              <IconPlaceholder
                hugeicons="NotificationOff01Icon"
                lucide="BellOffIcon"
                tabler="IconBellOff"
                phosphor="BellSlashIcon"
                remixicon="RiNotificationOffLine"
                aria-hidden
              />
              {chat.muted ? "Turn sound on" : "Mute"}
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => onChange(({ pinned }) => ({ pinned: !pinned }))}
            >
              <IconPlaceholder
                hugeicons="PinIcon"
                lucide="PinIcon"
                tabler="IconPin"
                phosphor="PushPinIcon"
                remixicon="RiPushpinLine"
                aria-hidden
              />
              {chat.pinned ? "Unpin chat" : "Pin chat"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </ConversationHeader>
      <Reveal open={Boolean(pinned)}>
        <div className="mx-auto w-full max-w-180 px-3 pb-2 md:px-5">
          {keptPin && (
            <PinnedMessage
              onOpen={() => goTo(keptPin.id)}
              onClose={() => onChange(() => ({ pinnedMessage: undefined }))}
            >
              {getSummary(keptPin)}
            </PinnedMessage>
          )}
        </div>
      </Reveal>
      <Conversation
        ref={scrollRef}
        aria-label={`Messages with ${chat.name}`}
        jumpKey={lastMine?.id}
        count={chat.unread}
        onEndChange={onEndChange}
        contentClassName="mx-auto w-full max-w-180 md:px-5"
      >
        <Messages
          chat={chat}
          newFrom={newFrom}
          actions={actions}
          container={container}
        />
      </Conversation>
      <div
        className="mx-auto w-full max-w-180 px-3 pb-[max(var(--tg-safe-area-inset-bottom,env(safe-area-inset-bottom,0px)),0.75rem)] md:px-5"
        onKeyDown={(event) => {
          // An open window with emojis closes first.
          if (event.key !== "Escape" || event.defaultPrevented || !context)
            return
          event.preventDefault()
          closeContext()
        }}
      >
        <Reveal open={note !== ""}>
          <p
            role="alert"
            className="px-3 pb-2 text-[13px]/[18px] font-bold text-[color:var(--danger,var(--destructive))]"
          >
            {note}
          </p>
        </Reveal>
        {chat.readOnly ? (
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => onChange(({ muted }) => ({ muted: !muted }))}
          >
            {chat.muted ? "Turn sound on" : "Mute"}
          </Button>
        ) : (
          <ChatInput
            ref={fieldRef}
            value={isEditing ? editText : draft}
            onValueChange={isEditing ? setEditText : setDraft}
            onSend={write}
            editing={isEditing}
            hasFiles={picked.length > 0}
            onFilesAdd={isEditing ? undefined : addFiles}
            placeholder={picked.at(-1)?.photo ? "Add a caption" : "Message"}
            recording={recorder.recording}
            onRecordStart={record}
            onRecordCancel={recorder.cancel}
            onRecordSend={sendRecording}
            container={container}
          >
            <ChatInputReply
              open={context !== null}
              type={context?.type}
              title={
                isEditing
                  ? "Edit message"
                  : context
                    ? getName(chat, context.message.from)
                    : undefined
              }
              text={getSummary(context?.message)}
              onClose={closeContext}
            />
            <Reveal open={picked.length > 0}>
              <ChatInputPhotos>
                {picked.map(({ id, photo, file }) => {
                  const remove = () =>
                    setPicked((picked) =>
                      picked.filter((item) => item.id !== id)
                    )
                  return photo ? (
                    <ChatInputPhoto
                      key={id}
                      src={photo.src}
                      name={photo.alt}
                      onRemove={remove}
                    />
                  ) : (
                    <Attachment
                      key={id}
                      name={file?.name ?? ""}
                      detail={file?.detail}
                      onRemove={remove}
                      className="me-1.5 mb-1.5 h-16 rounded-[var(--radius-row,18px)]"
                    />
                  )
                })}
              </ChatInputPhotos>
            </Reveal>
          </ChatInput>
        )}
      </div>
    </div>
  )
}

async function readFile(file: File): Promise<Picked> {
  const id = crypto.randomUUID()
  const src = URL.createObjectURL(file)
  if (file.type.startsWith("image/")) {
    const image = new Image()
    image.src = src
    try {
      await image.decode()
      const { naturalWidth: width, naturalHeight: height } = image
      return { id, photo: { src, alt: file.name, width, height } }
    } catch {
      // A picture that this browser cannot show goes as a file.
    }
  }
  const size =
    file.size < 1e6
      ? `${Math.ceil(file.size / 1000)} KB`
      : `${(file.size / 1e6).toFixed(1)} MB`
  return { id, file: { name: file.name, detail: size, href: src } }
}

function HeaderButton({
  className,
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      type="button"
      size="icon-sm"
      variant="ghost"
      className={cn(
        "size-9 bg-card [&_svg:not([class*='size-'])]:size-[18px]",
        className
      )}
      {...props}
    />
  )
}

function SearchGlyph() {
  return (
    <IconPlaceholder
      hugeicons="Search01Icon"
      lucide="SearchIcon"
      tabler="IconSearch"
      phosphor="MagnifyingGlassIcon"
      remixicon="RiSearchLine"
      aria-hidden
      className="size-[18px]"
    />
  )
}
