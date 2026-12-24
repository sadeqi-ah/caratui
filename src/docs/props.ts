import json from "@/docs/props.json"

export type Prop = {
  name: string
  type: string
  required?: boolean
  default?: string
  text?: string
}

export type Part = {
  name: string
  /** The element whose own props it takes too. */
  element?: string
  text?: string
  props: Prop[]
}

/** Made by scripts/build-docs.mjs from the source of the components. */
export const parts = json as Record<string, Part[]>
