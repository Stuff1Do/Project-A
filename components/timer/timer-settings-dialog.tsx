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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Timer settings</DialogTitle>
          <DialogDescription>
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