"use client"

import * as React from "react"

import {
  Bell,
  Copy,
  Info,
  Pencil,
  Settings,
  Share,
  Trash,
} from "@/components/example-icons"
import { Example, ExampleSection } from "@/components/example-section"
import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { Button } from "@/registry/carat/ui/button"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/registry/carat/ui/context-menu"
import { Input } from "@/registry/carat/ui/input"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/registry/carat/ui/item"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/carat/ui/popover"
import { Slider } from "@/registry/carat/ui/slider"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipShortcut,
  TooltipTrigger,
} from "@/registry/carat/ui/tooltip"

export function PopoverShowcase() {
  return (
    <ExampleSection title="Tooltip, Popover, Context menu">
      {(container) => (
        <TooltipProvider>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <Example title="Tooltip">
              <div className="flex flex-wrap gap-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button size="icon" variant="secondary" aria-label="Copy">
                      <Copy />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent container={container}>
                    Copy <TooltipShortcut>⌘C</TooltipShortcut>
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button size="icon" variant="secondary" aria-label="Share">
                      <Share />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent container={container}>Share</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button size="icon" variant="ghost" aria-label="About fees">
                      <Info />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" container={container}>
                    The network takes a fee for every transfer. It goes to the
                    validators, not to us.
                  </TooltipContent>
                </Tooltip>
              </div>
            </Example>

            <Example title="Popover">
              <div className="flex flex-wrap gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="secondary">
                      <Settings />
                      Slippage
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent container={container} align="start">
                    <PopoverHeader>
                      <PopoverTitle>Slippage</PopoverTitle>
                      <PopoverDescription>
                        How far the price may move before the swap stops.
                      </PopoverDescription>
                    </PopoverHeader>
                    <Slider aria-label="Slippage" defaultValue={[20]} />
                    <Input aria-label="Slippage in percent" defaultValue="1%" />
                    <div className="flex gap-2">
                      <PopoverClose asChild>
                        <Button size="sm" variant="secondary">
                          Reset
                        </Button>
                      </PopoverClose>
                      <PopoverClose asChild>
                        <Button size="sm">Save</Button>
                      </PopoverClose>
                    </div>
                  </PopoverContent>
                </Popover>
                <div dir="rtl" lang="fa">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="secondary">کارمزد</Button>
                    </PopoverTrigger>
                    <PopoverContent container={container} dir="rtl">
                      <PopoverHeader>
                        <PopoverTitle>کارمزد شبکه</PopoverTitle>
                        <PopoverDescription>
                          برای هر انتقال کمی گرم به شبکه می‌رسد.
                        </PopoverDescription>
                      </PopoverHeader>
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            </Example>

            <Example title="Context menu: right-click, or hold on a phone">
              <ItemGroup>
                {["alex.ton", "maria.ton", "sam.ton"].map((name) => (
                  <Contact key={name} name={name} container={container} />
                ))}
              </ItemGroup>
            </Example>
            <Example title="From right to left">
              <div dir="rtl" lang="fa">
                <ItemGroup>
                  <Contact name="علی" container={container} dir="rtl" />
                </ItemGroup>
              </div>
            </Example>
          </div>
        </TooltipProvider>
      )}
    </ExampleSection>
  )
}

function Contact({
  name,
  container,
  dir,
}: {
  name: string
  container: HTMLElement | null
  dir?: "rtl"
}) {
  const fa = dir === "rtl"

  return (
    <ContextMenu dir={dir}>
      <ContextMenuTrigger asChild>
        <Item asChild>
          <button type="button">
            <ItemMedia>
              <Avatar className="size-9">
                <AvatarFallback>{name[0].toUpperCase()}</AvatarFallback>
              </Avatar>
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{name}</ItemTitle>
              <ItemDescription>UQAb…x7Qe</ItemDescription>
            </ItemContent>
          </button>
        </Item>
      </ContextMenuTrigger>
      <ContextMenuContent container={container}>
        <ContextMenuItem>
          <Copy />
          {fa ? "کپی نشانی" : "Copy address"}
          {!fa && <ContextMenuShortcut>⌘C</ContextMenuShortcut>}
        </ContextMenuItem>
        <ContextMenuItem>
          <Pencil />
          {fa ? "ویرایش" : "Edit"}
        </ContextMenuItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger>
            <Bell />
            {fa ? "اعلان‌ها" : "Alerts"}
          </ContextMenuSubTrigger>
          <ContextMenuSubContent container={container}>
            <ContextMenuItem>{fa ? "همه" : "All"}</ContextMenuItem>
            <ContextMenuItem>{fa ? "هیچ‌کدام" : "None"}</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">
          <Trash />
          {fa ? "حذف" : "Delete"}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}
