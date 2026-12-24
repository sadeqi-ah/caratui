import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@/registry/carat/ui/avatar"

export default function AvatarExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <Avatar size="lg">
        <AvatarFallback>M</AvatarFallback>
        <AvatarBadge role="img" aria-label="Online" />
      </Avatar>
      <AvatarGroup size="lg">
        <Avatar>
          <AvatarFallback>A</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>M</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>S</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+5</AvatarGroupCount>
      </AvatarGroup>
    </div>
  )
}
