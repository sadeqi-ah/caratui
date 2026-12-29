"use client"

import * as React from "react"

import { RatingInput } from "@/registry/carat/ui/rating"
import { TextSwap } from "@/registry/carat/ui/text-swap"

const words = ["Bad", "Not good", "All right", "Good", "Very good"]

export default function RatingExample() {
  const [rating, setRating] = React.useState(4)
  const [direction, setDirection] = React.useState<1 | -1>(1)

  return (
    <div className="flex items-center gap-3">
      <RatingInput
        aria-label="Your rating"
        value={rating}
        onValueChange={(next) => {
          setDirection(next > rating ? 1 : -1)
          setRating(next)
        }}
      />
      <span role="status" className="min-w-20 text-[15px]/5 font-bold">
        <TextSwap direction={direction}>{words[rating - 1]}</TextSwap>
      </span>
    </div>
  )
}
