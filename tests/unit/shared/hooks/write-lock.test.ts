import { createElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { Button } from '@/shared/components/ui/button'
import { Switch } from '@/shared/components/ui/switch'
import { WriteLockContext } from '@/shared/hooks/write-lock'

const WHY = 'View only: switch to act'

function render(lock: string | null, child: ReactNode) {
  return renderToStaticMarkup(createElement(WriteLockContext, { value: lock }, child))
}

describe('the write lock', () => {
  it.each([
    ['a submit button', createElement(Button, { type: 'submit' }, 'Save')],
    ['a button that saves on click', createElement(Button, { type: 'button', writes: true }, 'Apply')],
    ['a switch', createElement(Switch)],
  ])('turns %s off and says why', (_name, control) => {
    const markup = render(WHY, control)

    expect(markup).toContain('aria-disabled="true"')
    expect(markup).toContain(`title="${WHY}"`)
  })

  it('leaves other buttons alone, and everything when nothing is locked', () => {
    expect(render(WHY, createElement(Button, { type: 'button' }, 'Cancel'))).not.toContain('aria-disabled="true"')
    expect(render(null, createElement(Button, { type: 'submit' }, 'Save'))).not.toContain('aria-disabled="true"')
  })
})
