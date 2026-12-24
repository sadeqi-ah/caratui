"use client"

import * as React from "react"

import { Bell, Lock, Wallet } from "@/components/example-icons"
import { Example, ExampleSection } from "@/components/example-section"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/carat/ui/accordion"
import {
  Alert,
  AlertActions,
  AlertDescription,
  AlertTitle,
} from "@/registry/carat/ui/alert"
import { Button } from "@/registry/carat/ui/button"
import { Card, CardHeader, CardTitle } from "@/registry/carat/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/registry/carat/ui/empty"
import { Progress, ProgressCircle } from "@/registry/carat/ui/progress"

const questions = [
  ["What does a transfer cost?", "Usually less than one cent. The wallet shows the fee before you send."],
  ["Can I cancel a transfer?", "No. Once the network has it, nobody can take it back, so check the address first."],
  ["Where are my keys?", "Only on this device. Write down your 24 words, since nobody else has them."],
]

export function StatusShowcase() {
  const [value, setValue] = React.useState(64)
  const [closed, setClosed] = React.useState(false)

  return (
    <ExampleSection title="Alert, Progress, Accordion, Empty">
      {() => (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <Example title="Alert">
            <Alert>
              <AlertTitle>Version 2 is here</AlertTitle>
              <AlertDescription>Swaps are now twice as fast.</AlertDescription>
            </Alert>
            {!closed && (
              <Alert variant="info" onClose={() => setClosed(true)}>
                <AlertDescription>
                  You are looking at the test network.
                </AlertDescription>
              </Alert>
            )}
            <Alert variant="success">
              <AlertTitle>Your wallet is backed up</AlertTitle>
            </Alert>
            <Alert variant="warning">
              <AlertTitle>Back up your wallet</AlertTitle>
              <AlertDescription>
                Without your 24 words, a lost phone means a lost wallet.
              </AlertDescription>
              <AlertActions>
                <Button size="sm" variant="secondary">
                  Back up
                </Button>
              </AlertActions>
            </Alert>
            <Alert variant="destructive" role="status">
              <AlertTitle>This address is on a scam list</AlertTitle>
              <AlertDescription>Do not send anything to it.</AlertDescription>
            </Alert>
            <Alert variant="warning" dir="rtl" lang="fa">
              <AlertTitle>از کیف پول پشتیبان بگیرید</AlertTitle>
              <AlertDescription>
                بدون ۲۴ کلمه، گم شدن گوشی یعنی گم شدن کیف پول.
              </AlertDescription>
            </Alert>
          </Example>

          <Example title="Progress">
            <Progress aria-label="Download" value={value} />
            <Progress aria-label="Waiting for the network" value={null} />
            <div dir="rtl">
              <Progress aria-label="دانلود" value={value} />
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <ProgressCircle aria-label="Small" value={value} />
              <ProgressCircle aria-label="Done" value={100} />
              <ProgressCircle aria-label="Working" value={null} />
              <ProgressCircle aria-label="Large" size="lg" value={value} />
              <ProgressCircle aria-label="Large, done" size="lg" value={100} />
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setValue(Math.max(0, value - 16))}
              >
                Less
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setValue(Math.min(100, value + 16))}
              >
                More
              </Button>
            </div>
          </Example>

          <Example title="Accordion">
            <Questions />
          </Example>
          <Example title="Accordion in a card, several open">
            <Card>
              <CardHeader>
                <CardTitle>Questions</CardTitle>
              </CardHeader>
              <Accordion type="multiple" defaultValue={["0"]}>
                {questions.map(([question, answer], index) => (
                  <AccordionItem
                    key={question}
                    value={`${index}`}
                    disabled={index === 2}
                  >
                    <AccordionTrigger>{question}</AccordionTrigger>
                    <AccordionContent>{answer}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Card>
          </Example>

          <Example title="Empty">
            <Empty>
              <EmptyMedia>
                <Wallet />
              </EmptyMedia>
              <EmptyHeader>
                <EmptyTitle>No tokens yet</EmptyTitle>
                <EmptyDescription>
                  What you receive will show up here.
                </EmptyDescription>
              </EmptyHeader>
              <Button size="sm" variant="secondary">
                Receive
              </Button>
            </Empty>
          </Example>
          <Example title="Empty in a card, from right to left">
            <Card dir="rtl" lang="fa">
              <Empty>
                <EmptyMedia>
                  <Bell />
                </EmptyMedia>
                <EmptyHeader>
                  <EmptyTitle>خبری نیست</EmptyTitle>
                  <EmptyDescription>
                    وقتی پولی برسد این‌جا می‌بینید.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            </Card>
          </Example>
        </div>
      )}
    </ExampleSection>
  )
}

function Questions() {
  return (
    <Accordion type="single" collapsible defaultValue="0">
      {questions.map(([question, answer], index) => (
        <AccordionItem key={question} value={`${index}`}>
          <AccordionTrigger>
            {index === 2 && <Lock />}
            {question}
          </AccordionTrigger>
          <AccordionContent>{answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
