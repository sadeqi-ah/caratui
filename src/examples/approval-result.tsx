import { ApprovalResult } from "@/registry/carat/ui/approval"

export default function ApprovalResultExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      <ApprovalResult allowed>You allowed it, 14:20</ApprovalResult>
      <ApprovalResult allowed={false}>
        You said no. Nothing was sent.
      </ApprovalResult>
    </div>
  )
}
