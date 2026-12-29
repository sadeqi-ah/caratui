import { basePath } from "@/lib/base-path"

/** The mark and the name. The mark is the same file as the icon of the site. */
export function Logo() {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- an SVG has nothing to optimize */}
      <img
        src={`${basePath}/icon.svg`}
        alt=""
        width={28}
        height={28}
        className="size-7"
      />
      CaratUI
    </>
  )
}
