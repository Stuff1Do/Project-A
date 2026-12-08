"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { btnGhost, btnPrimary } from "@/components/landing/shared"

export function SignOutDialog({
  open,
  onOpenChange,
  onConfirm,
  pending,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  pending: boolean
}) {
  return (
    // Keep the dialog open while the sign-out request is running
    <Dialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <DialogContent className="rounded-none! bg-lp-alt! p-6 font-lp-mono text-lp-text! ring-0! sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-lp-display text-2xl font-medium text-lp-text!">
            Log out?
          </DialogTitle>
          <DialogDescription className="text-lp-text2!">
            You will need to sign in again to see your tasks and sessions.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-2 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={() => onOpenChange(false)} disabled={pending} className={`${btnGhost} disabled:opacity-50`}>
            Cancel
          </button>
          <button type="button" onClick={onConfirm} disabled={pending} className={`${btnPrimary} disabled:opacity-60`}>
            {pending ? "Logging out..." : "Log out"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}