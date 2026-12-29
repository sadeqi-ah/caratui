import { readFile } from "node:fs/promises"
import path from "node:path"
import { ImageResponse } from "next/og"

import { links } from "@/docs/pages"
import { siteName } from "@/lib/site"

// The name has to end in .png: a host for files finds out from it what the file
// is, and chats only show what is sent to them as a picture.
export const dynamic = "force-static"
export const dynamicParams = false

type Card = { title: string; label?: string; text: string }

const cards: Record<string, Card> = {
  home: {
    title: "Components for wallets, mini apps and websites",
    text: "A shadcn registry, made for TON and Telegram.",
  },
  components: {
    title: "Components",
    text: "Every part of Carat, for any app and for wallets.",
  },
  blocks: {
    title: "Blocks",
    text: "Whole pages with sample data, for wallets, assistants, shops and other apps.",
  },
  ...Object.fromEntries(
    links.map(({ name, title, description, group, kind }) => [
      name,
      {
        title,
        label: kind === "Start" ? undefined : group,
        text: description,
      },
    ])
  ),
}

export const generateStaticParams = () =>
  Object.keys(cards).map((name) => ({ file: `${name}.png` }))

/** Google sends a format that pictures can use when nothing says who asks. */
async function getFont(weight: 600 | 800) {
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@${weight}`,
    { headers: { "User-Agent": "" } }
  ).then((response) => response.text())
  const url = /url\((.+?\.ttf)\)/.exec(css)?.[1]
  if (!url) throw new Error("Google Fonts sent no font for the pictures")
  const data = await fetch(url).then((response) => response.arrayBuffer())
  return { name: "Nunito Sans", data, weight, style: "normal" as const }
}

const getPicture = async (type: string, ...file: string[]) =>
  `data:${type};base64,${await readFile(path.join(process.cwd(), "src", ...file), "base64")}`

// Once for all of the pictures.
let assets: ReturnType<typeof loadAssets> | undefined
const loadAssets = async () => ({
  fonts: await Promise.all([getFont(600), getFont(800)]),
  mark: await getPicture("image/svg+xml", "app", "icon.svg"),
  phones: await Promise.all(
    ["wallet-home", "swap"].map((name) =>
      getPicture("image/png", "assets", "og", `${name}.png`)
    )
  ),
})

export async function GET(
  _: Request,
  { params }: { params: Promise<{ file: string }> }
) {
  const name = (await params).file.replace(/\.png$/, "")
  const { title, label, text } = cards[name]
  const { fonts, mark, phones } = await (assets ??= loadAssets())
  const isHome = name === "home"

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        backgroundColor: "#000000",
        color: "#F6F7F8",
        fontFamily: "Nunito Sans",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: isHome ? 620 : 800,
          padding: "64px 0 64px 72px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            fontSize: 38,
            fontWeight: 800,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mark} alt="" width={60} height={60} />
          {siteName}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {label && (
            <div
              style={{
                display: "flex",
                marginBottom: 12,
                fontSize: 32,
                fontWeight: 800,
                color: "#5CB8F7",
              }}
            >
              {label}
            </div>
          )}
          <div
            style={{
              display: "flex",
              fontSize: isHome ? 62 : title.length > 14 ? 84 : 104,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 24,
              fontSize: isHome ? 30 : 36,
              fontWeight: 600,
              lineHeight: 1.35,
              color: "#9A9A9E",
            }}
          >
            {text}
          </div>
        </div>
      </div>
      {isHome ? (
        <div
          style={{
            display: "flex",
            position: "absolute",
            top: 36,
            right: 36,
            width: 500,
            height: 558,
            overflow: "hidden",
            borderRadius: 48,
            backgroundColor: "#072435",
          }}
        >
          {phones.map((phone, index) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={index}
              src={phone}
              alt=""
              width={270}
              height={540}
              style={{
                position: "absolute",
                left: 36 + index * 294,
                top: 44 + index * 56,
                borderRadius: 36,
              }}
            />
          ))}
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            position: "absolute",
            top: 36,
            right: 36,
            width: 250,
            height: 558,
            overflow: "hidden",
            borderRadius: 48,
            backgroundColor: "#072435",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={mark}
            alt=""
            width={400}
            height={400}
            style={{ position: "absolute", left: 64, top: 79 }}
          />
        </div>
      )}
    </div>,
    { width: 1200, height: 630, fonts }
  )
}
