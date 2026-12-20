import { useState, type FormEvent } from 'react'

import { FormField } from '@/shared/components/form-field'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'

import { useVerifyCode } from '../api/platform-mutations'
import { CODE_LENGTH } from '../model/platform'

// The six digits of the authenticator app. A wrong one empties the box for the next try
export function CodeForm() {
  const [code, setCode] = useState('')
  const verify = useVerifyCode()

  function submit(event: FormEvent) {
    event.preventDefault()
    verify.mutate(code, { onError: () => setCode('') })
  }

  return (
    <form onSubmit={submit} className="flex w-full max-w-xs flex-col gap-3 text-left">
      <FormField id="admin-code" label="Code" hint="The 6 digits your authenticator app shows">
        <Input
          id="admin-code"
          aria-describedby="admin-code-note"
          aria-invalid={verify.isError}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={CODE_LENGTH}
          value={code}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
        />
      </FormField>
      {verify.isError && (
        <p role="alert" className="text-body-sm text-destructive">
          {verify.error.message}
        </p>
      )}
      <Button type="submit" disabled={verify.isPending || code.length < CODE_LENGTH}>
        Continue
      </Button>
    </form>
  )
}
