"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Avatar as AvatarPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

// What sits on an avatar is separated from it by a real cut, not by a line in
// the color of the page, so it works on any surface. The picture and the
// fallback are masked with --cut, and the badge is not.
const avatarVariants = cva(
  [
    "relative inline-flex shrink-0 rounded-full align-middle select-none",
    "[--cut:none] [--end:85.36%] [--gap:2px] rtl:[--end:14.64%]",
    "has-[>[data-slot=avatar-badge]:empty]:[--badge:var(--dot)]",
    "has-[>[data-slot=avatar-badge]]:[--cut:radial-gradient(circle_calc(var(--badge)/2)_at_var(--end)_85.36%,transparent_calc(100%+var(--gap)-0.5px),black_calc(100%+var(--gap)))]",
  ],
  {
    variants: {
      size: {
        xs: "size-5 text-[10px]/3 font-bold [--badge:10px] [--dot:6px] [--icon:12px] [--overlap:4px]",
        sm: "size-7 text-[13px]/4 font-bold [--badge:14px] [--dot:8px] [--icon:16px] [--overlap:6px]",
        default:
          "size-9 text-base/5 font-semibold [--badge:16px] [--dot:10px] [--icon:20px] [--overlap:8px]",
        lg: "size-12 text-xl/6 font-semibold [--badge:20px] [--dot:12px] [--icon:24px] [--overlap:11px]",
        xl: "size-20 text-[34px]/10 font-semibold [--badge:30px] [--dot:18px] [--gap:3px] [--icon:40px] [--overlap:18px]",
      },
    },
    defaultVariants: { size: "default" },
  }
)

type AvatarSize = VariantProps<typeof avatarVariants>["size"]

const AvatarGroupContext = React.createContext<AvatarSize>(undefined)

/** Inside a group, the size comes from the group. */
function Avatar({
  className,
  size,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root> & { size?: AvatarSize }) {
  const groupSize = React.useContext(AvatarGroupContext)
  const actualSize = size ?? groupSize ?? "default"

  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={actualSize}
      className={cn(avatarVariants({ size: actualSize }), className)}
      {...props}
    />
  )
}

function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn(
        "size-full rounded-full object-cover mask-[image:var(--cut)]",
        className
      )}
      {...props}
    />
  )
}

/** A letter or an icon, shown until the picture loads or when there is none. */
function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center rounded-full mask-[image:var(--cut)] pe-[var(--inset,0px)]",
        "bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] text-[color:var(--primary-tint-foreground,var(--primary))]",
        // Important, because a button or a row around it sizes its icons too.
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon)!",
        className
      )}
      {...props}
    />
  )
}

/** A dot when it is empty. With an icon, a letter or a picture it is larger. */
function AvatarBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-badge"
      className={cn(
        "absolute top-[85.36%] left-(--end) flex size-(--badge) -translate-1/2 items-center justify-center overflow-hidden rounded-full bg-primary text-[length:calc(var(--badge)*0.6)]/none font-bold text-primary-foreground",
        "[&_img]:size-full [&_img]:object-cover [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[60%]!",
        className
      )}
      {...props}
    />
  )
}

/** Overlapping avatars, each cut out around the next one. */
function AvatarGroup({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & { size?: AvatarSize }) {
  return (
    <AvatarGroupContext.Provider value={size}>
      <div
        data-slot="avatar-group"
        data-size={size}
        className={cn(
          "flex w-fit items-center *:not-first:-ms-(--overlap)",
          // The letter moves to the middle of what stays visible.
          "*:not-last:[--inset:calc(var(--overlap)/2)]",
          "*:not-last:[--cut:radial-gradient(50%_50%_at_calc(150%-var(--overlap))_50%,transparent_calc(100%+var(--gap)-0.5px),black_calc(100%+var(--gap)))] rtl:*:not-last:[--cut:radial-gradient(50%_50%_at_calc(var(--overlap)-50%)_50%,transparent_calc(100%+var(--gap)-0.5px),black_calc(100%+var(--gap)))]",
          className
        )}
        {...props}
      />
    </AvatarGroupContext.Provider>
  )
}

/** The rest of the group, such as "+5". */
function AvatarGroupCount({
  className,
  ...props
}: React.ComponentProps<"span">) {
  const size = React.useContext(AvatarGroupContext)

  return (
    <span
      data-slot="avatar-group-count"
      className={cn(
        avatarVariants({ size }),
        "items-center justify-center bg-secondary font-bold text-secondary-foreground tabular-nums [unicode-bidi:plaintext]",
        {
          xs: "text-[8px]/none",
          sm: "text-[10px]/3",
          default: "text-[13px]/4",
          lg: "text-base/5",
          xl: "text-2xl/7",
        }[size ?? "default"],
        className
      )}
      {...props}
    />
  )
}

export {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
}
