"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { TimerSettings } from "@/hooks/use-timer-settings"
import { TimerSettingsForm } from "./timer-settings-form"

export function TimerSettingsDialog({
  open,
  onOpenChange,
  settings,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  settings: TimerSettings
  onSave: (s: TimerSettings) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-none! bg-lp-alt! p-6 font-lp-mono text-lp-text! ring-0! sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-lp-display text-2xl font-medium text-lp-text!">
            Timer settings
          </DialogTitle>
          <DialogDescription className="text-lp-text2!">
            Saving resets the current timer to the new length.
          </DialogDescription>
        </DialogHeader>

        <TimerSettingsForm
          settings={settings}
          onSave={(next) => {
            onSave(next)
            onOpenChange(false)
          }}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}