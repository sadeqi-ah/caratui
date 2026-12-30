"use client"

import * as React from "react"

import { ChatBubble, ChatMessage } from "@/registry/carat/ui/chat-bubble"
import { VoiceMessage } from "@/registry/carat/ui/voice-message"

const peaks = [
  0.1, 0.25, 0.4, 0.7, 0.55, 0.25, 0.15, 0.3, 0.6, 0.9, 0.7, 0.4, 0.2, 0.1, 0.3,
  0.55, 0.8, 1, 0.65, 0.35, 0.25, 0.45, 0.75, 0.5, 0.3, 0.15, 0.3, 0.2, 0.1,
  0.08,
]

export default function VoiceMessageExample() {
  const [isHeard, setHeard] = React.useState(false)

  return (
    <div className="flex w-full max-w-sm flex-col">
      <ChatMessage from="them" label="Sara">
        <ChatBubble>
          <VoiceMessage
            src={makeSound}
            duration={6}
            peaks={peaks}
            unheard={!isHeard}
            onPlay={() => setHeard(true)}
            time="18:12"
          />
        </ChatBubble>
      </ChatMessage>
      <ChatMessage from="me">
        <ChatBubble>
          <VoiceMessage
            src={makeSound}
            duration={6}
            peaks={peaks.toReversed()}
            time="18:13"
            status="read"
          />
        </ChatBubble>
      </ChatMessage>
      <ChatMessage from="them" label="Sara">
        <ChatBubble>
          {/* When nobody knows its length and its wave. */}
          <VoiceMessage src={makeSound} time="18:14" />
        </ChatBubble>
      </ChatMessage>
    </div>
  )
}

/** Six seconds of soft notes. The address of your sound goes here instead. */
async function makeSound() {
  const rate = 8000
  const context = new OfflineAudioContext(1, 6 * rate, rate)
  const notes = [392, 440, 523, 440, 349, 392, 523, 587, 440, 392]
  notes.forEach((note, index) => {
    const tone = new OscillatorNode(context, { frequency: note })
    const volume = new GainNode(context, { gain: 0 })
    const start = index * 0.6
    volume.gain.setTargetAtTime(0.25, start, 0.03)
    volume.gain.setTargetAtTime(0, start + 0.3, 0.08)
    tone.connect(volume).connect(context.destination)
    tone.start(start)
    tone.stop(start + 0.6)
  })
  const samples = (await context.startRendering()).getChannelData(0)
  return toWav(samples, rate)
}

function toWav(samples: Float32Array, rate: number) {
  const bytes = samples.length * 2
  // "RIFF", "WAVE", "fmt " and "data", as numbers.
  const header = new Uint32Array([
    0x46464952,
    36 + bytes,
    0x45564157,
    0x20746d66,
    16,
    0x00010001,
    rate,
    rate * 2,
    0x00100002,
    0x61746164,
    bytes,
  ])
  const sound = Int16Array.from(samples, (sample) => sample * 32767)
  return new Blob([header, sound], { type: "audio/wav" })
}
