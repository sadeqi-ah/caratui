import * as React from "react"

import {
  Bell,
  Copy,
  Globe,
  Moon,
  More,
  Pencil,
  Share,
  Trash,
} from "@/components/example-icons"
import { Button } from "@/registry/carat/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuDescription,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/registry/carat/ui/dropdown-menu"

export function MenuShowcase() {
  return (
    <section aria-label="Menu" className="flex flex-col gap-8">
      <h2 className="text-2xl font-extrabold">Menu</h2>
      {["Light", "Dark"].map((mode) => (
        <Examples key={mode} mode={mode} />
      ))}
    </section>
  )
}

// The menus render inside their example, to take its colors.
function Examples({ mode }: { mode: string }) {
  const [container, setContainer] = React.useState<HTMLElement | null>(null)
  const [sort, setSort] = React.useState("value")
  const [speed, setSpeed] = React.useState("fast")
  const [language, setLanguage] = React.useState("English")
  const [notifications, setNotifications] = React.useState(true)
  const [dark, setDark] = React.useState(false)

  return (
    <section
      ref={setContainer}
      aria-label={`Menu ${mode}`}
      className={`${mode.toLowerCase()} flex flex-col gap-8 rounded-3xl border border-border bg-background p-5 text-foreground sm:p-10`}
    >
      <h3 className="text-[17px]/5 font-bold">{mode}</h3>
      <div className="flex flex-wrap items-center gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="icon" variant="secondary" aria-label="More">
              <More />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent container={container}>
            <DropdownMenuItem>
              <Copy />
              Copy address
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Pencil />
              Edit name
            </DropdownMenuItem>
            <DropdownMenuItem disabled>
              <Share />
              Share
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">
              <Trash />
              Delete contact
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary">Sort</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent container={container}>
            <DropdownMenuLabel>Sort by</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
              <DropdownMenuRadioItem value="value">Value</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="newest">
                Newest first
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary">Settings</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent container={container} className="w-65">
            <DropdownMenuCheckboxItem
              checked={notifications}
              onCheckedChange={setNotifications}
              // Keeps the menu open.
              onSelect={(event) => event.preventDefault()}
            >
              <Bell />
              Notifications
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={dark}
              onCheckedChange={setDark}
              onSelect={(event) => event.preventDefault()}
            >
              <Moon />
              Dark mode
            </DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Globe />
                Language
                <DropdownMenuShortcut>{language}</DropdownMenuShortcut>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent container={container}>
                <DropdownMenuRadioGroup
                  value={language}
                  onValueChange={setLanguage}
                >
                  <DropdownMenuRadioItem value="English">
                    English
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="Español">
                    Español
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary">Speed</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent container={container} className="w-75">
            <DropdownMenuRadioGroup value={speed} onValueChange={setSpeed}>
              <DropdownMenuRadioItem value="fast">
                <span>
                  Fast
                  <DropdownMenuDescription>
                    About 5 seconds, 0.05 GRAM
                  </DropdownMenuDescription>
                </span>
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="normal">
                <span>
                  Normal
                  <DropdownMenuDescription>
                    About 30 seconds, 0.01 GRAM
                  </DropdownMenuDescription>
                </span>
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="free" disabled>
                <span>
                  Free
                  <DropdownMenuDescription>
                    Not available for this token
                  </DropdownMenuDescription>
                </span>
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </section>
  )
}
