import { useId } from 'react'

import { Label } from '@/shared/components/ui/label'
import { Switch } from '@/shared/components/ui/switch'
import { t } from '@/shared/i18n'

import { playChime } from '../model/chime'
import { setSoundOn, useIsSoundOn } from '../model/device-store'

// This browser's own setting. Turning it on plays the chime, so the member hears what they chose
export function SoundSwitch() {
  const isOn = useIsSoundOn()
  const id = useId()

  function handleChange(next: boolean) {
    setSoundOn(next)
    if (next) playChime()
  }

  return (
    <div className="flex items-center gap-3">
      <Switch id={id} checked={isOn} onCheckedChange={handleChange} />
      <Label htmlFor={id}>{t('Play a sound for urgent notifications')}</Label>
    </div>
  )
}
