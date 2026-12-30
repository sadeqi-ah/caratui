"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import {
  models,
  sampleAnswer,
  sampleTalks,
  type Answer,
  type ChatMessage,
  type ChatTalk,
  type GetAnswer,
} from "@/registry/carat/blocks/chat/components/chat-sample"
import {
  Approval,
  ApprovalActions,
  ApprovalDetail,
  ApprovalDetails,
  ApprovalHeader,
  ApprovalResult,
} from "@/registry/carat/ui/approval"
import { Attachment } from "@/registry/carat/ui/attachment"
import { Button } from "@/registry/carat/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/carat/ui/dropdown-menu"
import {
  Message,
  MessageActions,
  MessageBubble,
  MessageCopy,
  MessageError,
  MessageFeedback,
  MessageList,
  MessageNote,
  MessageRetry,
  MessageStatus,
  MessageText,
} from "@/registry/carat/ui/message"
import { ModelPicker } from "@/registry/carat/ui/model-picker"
import {
  PromptInput,
  PromptInputAdd,
  PromptInputField,
  PromptInputFile,
  PromptInputFiles,
  PromptInputSend,
  PromptInputTools,
} from "@/registry/carat/ui/prompt-input"
import {
  Reasoning,
  ReasoningContent,
  ReasoningStep,
  ReasoningSteps,
  ReasoningTrigger,
} from "@/registry/carat/ui/reasoning"
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/registry/carat/ui/sheet"
import { SourceNumber, Sources } from "@/registry/carat/ui/sources"
import {
  Suggestion,
  SuggestionCard,
  Suggestions,
} from "@/registry/carat/ui/suggestions"
import { ToolCall, ToolCallData } from "@/registry/carat/ui/tool-call"

type Container = HTMLElement | null

const starts = [
  {
    icon: <WalletGlyph />,
    title: "Where does my money go?",
    text: "This month, by category",
  },
  {
    icon: <ArrowUpGlyph />,
    title: "Send 25 USDT to Sara",
    text: "It asks you before it sends",
  },
  {
    icon: <SearchGlyph />,
    title: "Why did the rate change?",
    text: "With the pages it read",
  },
]

const stepIcons = {
  search: <SearchGlyph />,
  change: <SwapGlyph />,
  money: <WalletGlyph />,
}

/** A whole page, or a part of one that gives it a height. */
export function Chat({
  className,
  defaultTalks = sampleTalks,
  defaultTalkId = defaultTalks[0]?.id ?? null,
  answer = sampleAnswer,
  container,
}: {
  className?: string
  defaultTalks?: ChatTalk[]
  /** The chat that is open at first. Null for a new one. */
  defaultTalkId?: string | null
  /** Your model. The sample answers only know a few questions. */
  answer?: GetAnswer
  /** Where menus and windows render. The end of the body by default. */
  container?: Container
}) {
  const [talks, setTalks] = React.useState(defaultTalks)
  const [talkId, setTalkId] = React.useState(defaultTalkId)
  const [model, setModel] = React.useState("balanced")
  const [files, setFiles] = React.useState<File[]>([])
  const [isMenuOpen, setMenuOpen] = React.useState(false)
  const promptRef = React.useRef<HTMLTextAreaElement>(null)
  // The answers on their way, by the chat they are for.
  const running = React.useRef(new Map<string, AbortController>())

  React.useEffect(() => {
    const controllers = running.current
    return () => controllers.forEach((controller) => controller.abort())
  }, [])

  const current = talks.find(({ id }) => id === talkId)
  const messages = current?.messages ?? []
  const last = messages.at(-1)
  const isAnswering = last?.from === "assistant" && last.state === "writing"

  const changeMessages = (
    id: string,
    change: (messages: ChatMessage[]) => ChatMessage[]
  ) =>
    setTalks((talks) =>
      talks.map((talk) =>
        talk.id === id ? { ...talk, messages: change(talk.messages) } : talk
      )
    )

  const changeAnswer = (
    id: string,
    messageId: string,
    change: Partial<Extract<ChatMessage, { from: "assistant" }>>
  ) =>
    changeMessages(id, (messages) =>
      messages.map((message) =>
        message.id === messageId && message.from === "assistant"
          ? { ...message, ...change }
          : message
      )
    )

  const getAnswer = async (id: string, question: string, files: string[]) => {
    const controller = new AbortController()
    const { signal } = controller
    running.current.set(id, controller)
    const messageId = crypto.randomUUID()
    changeMessages(id, (messages) => [
      ...messages,
      { id: messageId, from: "assistant", state: "writing", answer: {} },
    ])
    try {
      for await (const part of answer({ question, files, model, signal })) {
        if (signal.aborted) break
        changeAnswer(id, messageId, { answer: part })
      }
      changeAnswer(id, messageId, {
        state: signal.aborted ? "stopped" : "done",
      })
    } catch {
      changeAnswer(id, messageId, {
        state: signal.aborted ? "stopped" : "failed",
      })
    } finally {
      if (running.current.get(id) === controller) running.current.delete(id)
    }
  }

  const ask = (text: string) => {
    if (isAnswering) return
    const names = files.map(({ name }) => name)
    const question: ChatMessage = {
      id: crypto.randomUUID(),
      from: "user",
      text,
      files: names,
    }
    const id = current?.id ?? crypto.randomUUID()
    if (current) changeMessages(id, (messages) => [...messages, question])
    else {
      const title = text || names[0]
      setTalks((talks) => [
        { id, title, group: "Today", messages: [question] },
        ...talks,
      ])
      setTalkId(id)
    }
    setFiles([])
    getAnswer(id, text, names)
  }

  const askAgain = () => {
    const question = messages.findLast(({ from }) => from === "user")
    if (!current || isAnswering || question?.from !== "user") return
    changeMessages(current.id, (messages) => messages.slice(0, -1))
    getAnswer(current.id, question.text, question.files)
  }

  const open = (id: string | null) => {
    setTalkId(id)
    setFiles([])
    setMenuOpen(false)
    // On phones this would open the keyboard.
    if (matchMedia("(pointer: fine)").matches) promptRef.current?.focus()
  }

  const remove = (id: string) => {
    running.current.get(id)?.abort()
    setTalks((talks) => talks.filter((talk) => talk.id !== id))
    if (id === talkId) setTalkId(null)
  }

  const list = (
    <TalkList
      talks={talks}
      talkId={current?.id ?? null}
      onOpen={open}
      onRemove={remove}
      container={container}
    />
  )

  return (
    <div
      className={cn(
        "flex h-dvh w-full min-w-0 bg-background text-foreground",
        className
      )}
    >
      <aside
        aria-label="Chats"
        className="relative flex w-62 shrink-0 flex-col gap-2 overflow-y-auto p-3 pt-4 max-md:hidden"
      >
        <div className="flex items-center justify-between ps-3">
          <h2 className="text-[17px]/5.5 font-bold">Chats</h2>
          <NewChatButton onClick={() => open(null)} />
        </div>
        {list}
      </aside>
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 px-3 pt-[calc(var(--tg-safe-area-inset-top,env(safe-area-inset-top,0px))+var(--tg-content-safe-area-inset-top,0px)+0.75rem)] pb-2 md:hidden">
          <Sheet open={isMenuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button
                size="icon-sm"
                variant="secondary"
                aria-label="Chats"
                className="size-9 bg-card [&_svg:not([class*='size-'])]:size-5"
              >
                <IconPlaceholder
                  hugeicons="Menu01Icon"
                  lucide="MenuIcon"
                  tabler="IconMenu2"
                  phosphor="ListIcon"
                  remixicon="RiMenuLine"
                  aria-hidden
                />
              </Button>
            </SheetTrigger>
            <SheetContent side="start" container={container}>
              <SheetHeader>
                <SheetTitle>Chats</SheetTitle>
              </SheetHeader>
              <SheetBody className="px-3 pb-4">{list}</SheetBody>
            </SheetContent>
          </Sheet>
          <h1 className="min-w-0 flex-1 truncate text-center text-[17px]/5.5 font-bold">
            {current?.title ?? "New chat"}
          </h1>
          <NewChatButton onClick={() => open(null)} className="size-9" />
        </header>
        {current ? (
          <MessageList
            // Each chat starts at its own end.
            key={current.id}
            aria-label={current.title}
            following={isAnswering}
            contentClassName="mx-auto w-full max-w-170 px-4 py-4 md:py-6"
          >
            {messages.map((message, index) =>
              message.from === "user" ? (
                <Message key={message.id} from="user">
                  {message.files.map((name, index) => (
                    <Attachment key={index} name={name} />
                  ))}
                  {message.text && (
                    <MessageBubble>{message.text}</MessageBubble>
                  )}
                </Message>
              ) : (
                <AnswerMessage
                  key={message.id}
                  message={message}
                  isLast={index === messages.length - 1}
                  onAsk={ask}
                  onAskAgain={askAgain}
                  onDecide={(allowed) => {
                    const { approval } = message.answer
                    if (!approval) return
                    // The time people answered, or what your server says.
                    const time = new Intl.DateTimeFormat("en-GB", {
                      timeStyle: "short",
                    }).format(new Date())
                    const text = allowed
                      ? `You allowed it, ${time}`
                      : "You said no. Nothing was sent."
                    changeAnswer(current.id, message.id, {
                      answer: {
                        ...message.answer,
                        approval: { ...approval, result: { allowed, text } },
                      },
                    })
                    // The button that was pressed is gone.
                    if (matchMedia("(pointer: fine)").matches)
                      promptRef.current?.focus()
                  }}
                  container={container}
                />
              )
            )}
          </MessageList>
        ) : (
          <NewChat onAsk={ask} />
        )}
        <div className="mx-auto flex w-full max-w-170 flex-col gap-2.5 px-3 pt-1 pb-[max(var(--tg-safe-area-inset-bottom,env(safe-area-inset-bottom,0px)),0.75rem)] md:px-4">
          <PromptInput
            onSend={ask}
            answering={isAnswering}
            onStop={() => current && running.current.get(current.id)?.abort()}
            hasFiles={files.length > 0}
            onFilesAdd={(added) => setFiles((files) => [...files, ...added])}
          >
            {files.length > 0 && (
              <PromptInputFiles>
                {files.map((file, index) => (
                  <PromptInputFile
                    key={index}
                    name={file.name}
                    onRemove={() =>
                      setFiles((files) =>
                        files.filter((other) => other !== file)
                      )
                    }
                  />
                ))}
              </PromptInputFiles>
            )}
            <PromptInputField
              ref={promptRef}
              aria-label="Your question"
              placeholder={
                current ? "Ask the next question" : "Ask about your money"
              }
            />
            <PromptInputTools>
              <PromptInputAdd />
              <ModelPicker
                models={models}
                value={model}
                onValueChange={setModel}
                container={container}
              />
              <PromptInputSend />
            </PromptInputTools>
          </PromptInput>
          <p className="text-center text-xs/4 font-semibold text-muted-foreground max-md:hidden">
            It can be wrong. Check what matters.
          </p>
        </div>
      </main>
    </div>
  )
}

function AnswerMessage({
  message: { state, answer },
  isLast,
  onAsk,
  onAskAgain,
  onDecide,
  container,
}: {
  message: Extract<ChatMessage, { from: "assistant" }>
  isLast: boolean
  onAsk: (question: string) => void
  onAskAgain: () => void
  onDecide: (allowed: boolean) => void
  container?: Container
}) {
  const { status, thought, tool, text, rows, sources, approval, next } = answer
  const isWriting = state === "writing"
  const isDone = state === "done"
  const isCut = tool?.status === "running" && !isWriting

  return (
    <Message from="assistant" writing={isWriting}>
      {thought && <Thought thought={thought} />}
      {tool && (
        <ToolCall
          name={tool.name}
          // What was running is not, once people press Stop.
          detail={isCut ? "Not finished" : tool.detail}
          status={isCut ? "failed" : tool.status}
          icon={<SearchGlyph />}
        >
          {tool.asked && (
            <>
              <ToolCallData label="Asked for">{tool.asked}</ToolCallData>
              <ToolCallData label="Came back">{tool.came}</ToolCallData>
            </>
          )}
        </ToolCall>
      )}
      {isWriting && !text && (
        <MessageStatus>{status ?? "Thinking"}</MessageStatus>
      )}
      {text &&
        (sources ? (
          <MessageText>
            <p>
              {text}
              {sources.map((source, index) => (
                <SourceNumber
                  key={source.href}
                  source={source}
                  container={container}
                >
                  {index + 1}
                </SourceNumber>
              ))}
            </p>
          </MessageText>
        ) : (
          <MessageText writing={isWriting}>{text}</MessageText>
        ))}
      {rows && (
        <ul className="flex w-full flex-col gap-1.5 text-[15px]/5 font-medium">
          {rows.map(({ name, value }) => (
            <li key={name} className="flex items-center gap-2.5">
              <span
                aria-hidden
                className="size-1.5 shrink-0 rounded-full bg-primary"
              />
              <span className="min-w-0 flex-1">{name}</span>
              <span className="font-bold tabular-nums">{value}</span>
            </li>
          ))}
        </ul>
      )}
      {approval &&
        (approval.result ? (
          <ApprovalResult allowed={approval.result.allowed}>
            {approval.result.text}
          </ApprovalResult>
        ) : (
          <Approval className="max-w-100">
            <ApprovalHeader
              icon={<ArrowUpGlyph />}
              description={`To ${approval.to}`}
            >
              {approval.title}
            </ApprovalHeader>
            <ApprovalDetails>
              <ApprovalDetail label="Fee">{approval.fee}</ApprovalDetail>
            </ApprovalDetails>
            <ApprovalActions>
              <Button variant="secondary" onClick={() => onDecide(false)}>
                No
              </Button>
              <Button onClick={() => onDecide(true)}>Send</Button>
            </ApprovalActions>
          </Approval>
        ))}
      {sources && <Sources sources={sources} container={container} />}
      {state === "stopped" && (
        <MessageNote>You stopped this answer.</MessageNote>
      )}
      {state === "failed" && (
        <MessageError onRetry={isLast ? onAskAgain : undefined}>
          The answer did not arrive.
        </MessageError>
      )}
      {(isDone || state === "stopped") && (
        <MessageActions>
          {text && <MessageCopy value={text} />}
          {isDone && <MessageFeedback />}
          {isLast && !approval?.result && <MessageRetry onClick={onAskAgain} />}
        </MessageActions>
      )}
      {isDone && isLast && next && (
        <Suggestions aria-label="Ask next" className="pt-1">
          {next.map((question) => (
            <Suggestion key={question} onClick={() => onAsk(question)}>
              {question}
            </Suggestion>
          ))}
        </Suggestions>
      )}
    </Message>
  )
}

function Thought({ thought }: { thought: NonNullable<Answer["thought"]> }) {
  return (
    <Reasoning>
      <ReasoningTrigger>{thought.label}</ReasoningTrigger>
      <ReasoningContent>
        <ReasoningSteps>
          {thought.steps.map(({ kind, title, text }) => (
            <ReasoningStep
              key={title}
              icon={stepIcons[kind]}
              description={text}
            >
              {title}
            </ReasoningStep>
          ))}
        </ReasoningSteps>
      </ReasoningContent>
    </Reasoning>
  )
}

/** Nobody starts with an empty page. */
function NewChat({ onAsk }: { onAsk: (question: string) => void }) {
  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="m-auto flex w-full max-w-100 flex-col items-center gap-5 px-4 py-6">
        <div className="flex flex-col items-center gap-1.5 text-center">
          <span
            aria-hidden
            className="mb-1 flex size-14 items-center justify-center rounded-full bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] text-[color:var(--primary-tint-foreground,var(--primary))] [&_svg]:size-7"
          >
            <IconPlaceholder
              hugeicons="SparklesIcon"
              lucide="SparklesIcon"
              tabler="IconSparkles"
              phosphor="SparkleIcon"
              remixicon="RiSparklingLine"
            />
          </span>
          <p className="text-[26px]/8 font-extrabold">What can I do?</p>
          <p className="text-[15px]/5 font-medium text-balance text-muted-foreground">
            Ask in your own words, or start here.
          </p>
        </div>
        <Suggestions className="w-full flex-col">
          {starts.map(({ icon, title, text }) => (
            <SuggestionCard
              key={title}
              icon={icon}
              description={text}
              onClick={() => onAsk(title)}
            >
              {title}
            </SuggestionCard>
          ))}
        </Suggestions>
      </div>
    </div>
  )
}

function TalkList({
  talks,
  talkId,
  onOpen,
  onRemove,
  container,
}: {
  talks: ChatTalk[]
  talkId: string | null
  onOpen: (id: string) => void
  onRemove: (id: string) => void
  container?: Container
}) {
  const groups = [...new Set(talks.map(({ group }) => group))]

  if (talks.length === 0)
    return (
      <p className="px-3 py-2 text-[15px]/5 font-medium text-muted-foreground">
        Your chats will be here.
      </p>
    )

  return groups.map((group) => (
    <section key={group} aria-label={group} className="flex flex-col pt-2">
      <h3 className="px-3 pb-1 text-[13px]/[18px] font-bold text-muted-foreground">
        {group}
      </h3>
      <ul className="flex flex-col gap-1">
        {talks
          .filter((talk) => talk.group === group)
          .map(({ id, title }) => (
            <li
              key={id}
              data-active={id === talkId || undefined}
              className="group/talk flex min-w-0 items-center rounded-[calc(var(--radius-row,18px)-4px)] transition-colors duration-150 hover:bg-accent data-active:bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] data-active:text-[color:var(--primary-tint-foreground,var(--primary))]"
            >
              <button
                type="button"
                aria-current={id === talkId ? "page" : undefined}
                onClick={() => onOpen(id)}
                className="min-w-0 flex-1 cursor-pointer truncate rounded-[calc(var(--radius-row,18px)-4px)] py-2.5 ps-3 text-start text-[15px]/5 font-bold -outline-offset-2 outline-ring focus-visible:outline-2"
              >
                {title}
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`More: ${title}`}
                    className="me-1 text-inherit opacity-0 group-hover/talk:opacity-100 group-data-active/talk:opacity-100 hover:bg-transparent hover:text-inherit focus-visible:opacity-100 data-[state=open]:opacity-100 pointer-coarse:opacity-100"
                  >
                    <IconPlaceholder
                      hugeicons="MoreHorizontalIcon"
                      lucide="EllipsisIcon"
                      tabler="IconDots"
                      phosphor="DotsThreeIcon"
                      remixicon="RiMoreLine"
                      aria-hidden
                    />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  container={container}
                  className="min-w-40"
                >
                  <DropdownMenuItem
                    variant="destructive"
                    onSelect={() => onRemove(id)}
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
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          ))}
      </ul>
    </section>
  ))
}

function NewChatButton({
  className,
  onClick,
}: {
  className?: string
  onClick: () => void
}) {
  return (
    <Button
      size="icon-sm"
      variant="secondary"
      aria-label="New chat"
      title="New chat"
      onClick={onClick}
      className={cn(
        "bg-card [&_svg:not([class*='size-'])]:size-[18px]",
        className
      )}
    >
      <IconPlaceholder
        hugeicons="PencilEdit02Icon"
        lucide="PencilIcon"
        tabler="IconPencil"
        phosphor="PencilSimpleIcon"
        remixicon="RiPencilLine"
        aria-hidden
      />
    </Button>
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
    />
  )
}

function SwapGlyph() {
  return (
    <IconPlaceholder
      hugeicons="ArrowDataTransferVerticalIcon"
      lucide="ArrowDownUpIcon"
      tabler="IconArrowsDownUp"
      phosphor="ArrowsDownUpIcon"
      remixicon="RiArrowUpDownLine"
      aria-hidden
    />
  )
}

function WalletGlyph() {
  return (
    <IconPlaceholder
      hugeicons="Wallet01Icon"
      lucide="WalletIcon"
      tabler="IconWallet"
      phosphor="WalletIcon"
      remixicon="RiWalletLine"
      aria-hidden
    />
  )
}

function ArrowUpGlyph() {
  return (
    <IconPlaceholder
      hugeicons="ArrowUp02Icon"
      lucide="ArrowUpIcon"
      tabler="IconArrowUp"
      phosphor="ArrowUpIcon"
      remixicon="RiArrowUpLine"
      aria-hidden
    />
  )
}
