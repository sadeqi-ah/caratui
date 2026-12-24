"use client"

import * as React from "react"

import { RatingInput } from "@/registry/carat/ui/rating"

const words = ["Bad", "Not good", "All right", "Good", "Very good"]

export default function RatingExample() {
  const [rating, setRating] = React.useState(4)

  return (
    <div className="flex items-center gap-3">
      <RatingInput
        aria-label="Your rating"
        value={rating}
        onValueChange={setRating}
      />
      <span role="status" className="min-w-20 text-[15px]/5 font-bold">
        {words[rating - 1]}
      </span>
    </div>
  )
}
