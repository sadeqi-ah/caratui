"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import type {
  MessengerChat,
  MessengerMessage,
  Person,
} from "@/registry/carat/blocks/messenger/components/messenger-sample"
import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { Button } from "@/registry/carat/ui/button"
import {
  ChatBubble,
  ChatFile,
  ChatMessage,
  ChatName,
  ChatPhoto,
  ChatQuote,
  ChatRetry,
  ChatText,
} from "@/registry/carat/ui/chat-bubble"
import { ChatMoney, ChatMoneyActions } from "@/registry/carat/ui/chat-money"
import {
  ConversationNew,
  ConversationNote,
} from "@/registry/carat/ui/conversation"
import {
  MessageMenu,
  MessageMenuContent,
  MessageMenuItem,
  MessageMenuReactions,
  MessageMenuTrigger,
} from "@/registry/carat/ui/message-menu"
import { Reactions } from "@/registry/carat/ui/reactions"
import { Reveal, RevealItem, RevealList } from "@/registry/carat/ui/reveal"
import { TypingDots } from "@/registry/carat/ui/typing"
import { VoiceMessage } from "@/registry/carat/ui/voice-message"

/** A message in a few words, for the list, a reply or a pinned message. */
export function getSummary(message: MessengerMessage | undefined) {
  if (!message) return ""
  const { text, photo, file, voice, money } = message
  if (text) return text
  if (photo) return "Photo"
  if (voice) return "Voice message"
  if (money) return money.amount
  return file?.name ?? ""
}

export const getName = (chat: MessengerChat, id: string) =>
  id === "me" ? "You" : chat.people.find((person) => person.id === id)?.name

export type MessageActions = {
  onReply: (message: MessengerMessage) => void
  onEdit: (message: MessengerMessage) => void
  onRemove: (message: MessengerMessage) => void
  onPin: (message: MessengerMessage) => void
  onReact: (message: MessengerMessage, emoji: string) => void
  onRetry: (message: MessengerMessage) => void
  onHeard: (message: MessengerMessage) => void
  onPay: (message: MessengerMessage) => void
  onDecline: (message: MessengerMessage) => void
  onGoTo: (id: string) => void
  /** The menu is gone, and the field may take the focus. */
  onWrite: () => void
}

type Container = HTMLElement | null

/** Everything that scrolls: the messages with their days, and who is typing. */
export function Messages({
  chat,
  newFrom,
  actions,
  container,
}: {
  chat: MessengerChat
  /** The id of the first message that was not seen before. */
  newFrom?: string
  actions: MessageActions
  container?: Container
}) {
  const { messages, people, typing } = chat
  const isGroup = people.length > 1
  // Who types stays there while their dots move away.
  const [typist, setTypist] = React.useState(typing)
  if (typing && typing !== typist) setTypist(typing)
  const last = messages.at(-1)

  return (
    <>
      <RevealList>
        {messages.flatMap((message, index) => {
          const before = messages[index - 1]
          const after = messages[index + 1]
          const isNewDay = message.day !== before?.day
          const isNew = message.id === newFrom
          const isJoined = before?.from === message.from && !isNewDay && !isNew
          const isEnd =
            after?.from !== message.from ||
            after.day !== message.day ||
            after.id === newFrom
          return [
            isNewDay && (
              <RevealItem key={`day-${message.day}`}>
                <ConversationNote>{message.day}</ConversationNote>
              </RevealItem>
            ),
            isNew && (
              <RevealItem key="new">
                <ConversationNew />
              </RevealItem>
            ),
            <RevealItem key={message.id}>
              {message.from === "note" ? (
                <ConversationNote>{message.text}</ConversationNote>
              ) : (
                <MessengerBubble
                  chat={chat}
                  message={message}
                  joined={isJoined}
                  withName={isGroup && !isJoined}
                  avatar={
                    isGroup && message.from !== "me"
                      ? isEnd && (typing !== message.from || after)
                        ? getAvatar(people, message.from)
                        : null
                      : undefined
                  }
                  actions={actions}
                  container={container}
                />
              )}
            </RevealItem>,
          ]
        })}
      </RevealList>
      <Reveal open={Boolean(typing)}>
        {typist && (
          <ChatMessage
            from="them"
            joined={last?.from === typist}
            avatar={isGroup ? getAvatar(people, typist) : undefined}
          >
            <ChatBubble>
              <TypingDots label={`${getName(chat, typist)} is typing`} />
            </ChatBubble>
          </ChatMessage>
        )}
      </Reveal>
    </>
  )
}

const getAvatar = (people: Person[], id: string) => (
  <Avatar size="sm">
    <AvatarFallback aria-hidden>
      {people.find((person) => person.id === id)?.name[0]}
    </AvatarFallback>
  </Avatar>
)

function MessengerBubble({
  chat,
  message,
  joined,
  withName,
  avatar,
  actions,
  container,
}: {
  chat: MessengerChat
  message: MessengerMessage
  joined: boolean
  withName: boolean
  avatar: React.ReactNode
  actions: MessageActions
  container?: Container
}) {
  const { from, text, photo, file, voice, money, status, time } = message
  const isMine = from === "me"
  const person = chat.people.find(({ id }) => id === from)
  const answered = chat.messages.find(({ id }) => id === message.replyTo)
  const when = { time, status, note: message.edited ? "Edited" : undefined }
  const reactions = message.reactions ?? []
  const isWriting = React.useRef(false)

  return (
    <ChatMessage
      data-message={message.id}
      from={isMine ? "me" : "them"}
      joined={joined}
      avatar={avatar}
      label={isMine ? "You" : person?.name}
    >
      <MessageMenu>
        <MessageMenuTrigger asChild>
          <ChatBubble>
            {withName && !isMine && (
              <ChatName className={person?.className}>{person?.name}</ChatName>
            )}
            {answered && (
              <ChatQuote
                name={getName(chat, answered.from) ?? ""}
                onClick={() => actions.onGoTo(answered.id)}
              >
                {getSummary(answered)}
              </ChatQuote>
            )}
            {photo && <ChatPhoto {...photo} {...(!text && when)} />}
            {voice && (
              <VoiceMessage
                {...voice}
                time={time}
                status={status}
                onPlay={() => voice.unheard && actions.onHeard(message)}
              />
            )}
            {file && <ChatFile {...file} time={time} status={status} />}
            {money && (
              <ChatMoney
                type={money.type}
                amount={money.amount}
                note={money.note}
                time={time}
                status={status}
              >
                {money.type === "request" && (
                  <ChatMoneyActions open={!money.answered}>
                    <Button
                      variant="secondary"
                      className="h-10 px-4 text-[15px]"
                      onClick={() => actions.onDecline(message)}
                    >
                      Decline
                    </Button>
                    <Button
                      className="h-10 px-4 text-[15px]"
                      onClick={() => actions.onPay(message)}
                    >
                      Pay
                    </Button>
                  </ChatMoneyActions>
                )}
              </ChatMoney>
            )}
            {text && <ChatText {...when}>{text}</ChatText>}
          </ChatBubble>
        </MessageMenuTrigger>
        <MessageMenuContent
          container={container}
          onCloseAutoFocus={(event) => {
            // To the field, and else back to the message.
            if (!isWriting.current) return
            isWriting.current = false
            event.preventDefault()
            actions.onWrite()
          }}
        >
          <MessageMenuReactions
            className="pb-1"
            chosen={reactions
              .filter(({ mine }) => mine)
              .map(({ emoji }) => emoji)}
            onPick={(emoji) => actions.onReact(message, emoji)}
          />
          {!chat.readOnly && (
            <MessageMenuItem
              onSelect={() => {
                isWriting.current = true
                actions.onReply(message)
              }}
            >
              <IconPlaceholder
                hugeicons="ArrowTurnBackwardIcon"
                lucide="ReplyIcon"
                tabler="IconArrowBackUp"
                phosphor="ArrowBendUpLeftIcon"
                remixicon="RiReplyLine"
                aria-hidden
              />
              Reply
            </MessageMenuItem>
          )}
          {text && (
            <MessageMenuItem
              onSelect={() => navigator.clipboard?.writeText(text)}
            >
              <IconPlaceholder
                hugeicons="Copy01Icon"
                lucide="CopyIcon"
                tabler="IconCopy"
                phosphor="CopyIcon"
                remixicon="RiFileCopyLine"
                aria-hidden
              />
              Copy
            </MessageMenuItem>
          )}
          {isMine && text && (
            <MessageMenuItem
              onSelect={() => {
                isWriting.current = true
                actions.onEdit(message)
              }}
            >
              <IconPlaceholder
                hugeicons="PencilEdit02Icon"
                lucide="PencilIcon"
                tabler="IconPencil"
                phosphor="PencilSimpleIcon"
                remixicon="RiPencilLine"
                aria-hidden
              />
              Edit
            </MessageMenuItem>
          )}
          {!chat.readOnly && (
            <>
              <MessageMenuItem onSelect={() => actions.onPin(message)}>
                <IconPlaceholder
                  hugeicons="PinIcon"
                  lucide="PinIcon"
                  tabler="IconPin"
                  phosphor="PushPinIcon"
                  remixicon="RiPushpinLine"
                  aria-hidden
                />
                {chat.pinnedMessage === message.id ? "Unpin" : "Pin"}
              </MessageMenuItem>
              <MessageMenuItem
                variant="destructive"
                onSelect={() => actions.onRemove(message)}
              >
                <IconPlaceholder
                  hugeicons="Delete02Icon"
                  lucide="Trash2Icon"
                  tabler="IconTrash"
                  phosphor="TrashIcon"
                  remixicon="RiDeleteBinLine"
                  aria-hidden
                />
                Delete
              </MessageMenuItem>
            </>
          )}
        </MessageMenuContent>
      </MessageMenu>
      <Reactions
        items={reactions}
        onToggle={(emoji) => actions.onReact(message, emoji)}
      />
      <Reveal
        open={status === "failed"}
        className={cn("w-auto", isMine && "text-end")}
      >
        <ChatRetry onClick={() => actions.onRetry(message)} />
      </Reveal>
    </ChatMessage>
  )
}
