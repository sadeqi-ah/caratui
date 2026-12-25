import { Attachment } from "@/registry/carat/ui/attachment"
import {
  Message,
  MessageActions,
  MessageBubble,
  MessageCopy,
  MessageFeedback,
  MessageRetry,
  MessageText,
} from "@/registry/carat/ui/message"

const answer = "You spent $412 on food in December."

export default function MessageExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <Message from="user">
        <Attachment name="receipt.pdf" detail="240 KB" />
        <MessageBubble>How much did I spend on food in December?</MessageBubble>
      </Message>
      <Message from="assistant">
        <MessageText>
          <p>
            You spent <strong>$412</strong> on food in December. That is $58
            less than in November.
          </p>
          <ul>
            <li>Groceries, $236</li>
            <li>Restaurants, $131</li>
            <li>Coffee, $45</li>
          </ul>
        </MessageText>
        <MessageActions>
          <MessageCopy value={answer} />
          <MessageFeedback />
          <MessageRetry />
        </MessageActions>
      </Message>
    </div>
  )
}
