import { LockIcon } from 'lucide-react'

import { t } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'

// What marks a note, on its bubble and over its text box
export function NoteLabel({ className }: { className?: string }) {
  return (
    <p className={cn('flex items-center gap-1.5 text-body-sm font-medium', className)}>
      <LockIcon aria-hidden="true" className="size-4 shrink-0" />
      {t('Only your team sees this')}
    </p>
  )
}
