import { useState, type SubmitEvent } from 'react'

import { FormField } from '@/shared/components/form-field'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { formatDateTime } from '@/shared/lib'

import { useUploadCertificate } from '../api/invoicing-mutations'
import type { Setup } from '../model/setup'

// The .p12 that signs: it is sent once, kept encrypted and never shown again
export function CertificateForm({ setup }: { setup: Setup }) {
  const upload = useUploadCertificate()
  const [certificate, setCertificate] = useState<File>()
  const [password, setPassword] = useState('')
  const [problem, setProblem] = useState<string>()
  const [round, setRound] = useState(0) // a new file field after each upload: its file can't be set from here

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const wrong = !certificate ? 'Choose the .p12 file' : !password ? 'Type its password' : undefined
    setProblem(wrong)
    if (wrong || !certificate) return
    upload.mutate(
      { certificate, password },
      {
        onSuccess: () => {
          setCertificate(undefined)
          setPassword('')
          setRound(round + 1)
        },
      },
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col items-start gap-3 rounded-xl border bg-card p-4">
      <h2 className="text-h4">Signing certificate</h2>
      <p className="text-body-sm text-muted-foreground">
        {setup.certificate_owner && setup.certificate_expires_at
          ? `${setup.certificate_owner}, until ${formatDateTime(setup.certificate_expires_at)}.`
          : 'None yet.'}
      </p>
      <div className="flex w-full max-w-sm flex-col gap-3">
        <FormField id="certificate-file" label="Certificate file (.p12)">
          <Input key={round} id="certificate-file" type="file" accept=".p12,.pfx" onChange={(event) => setCertificate(event.target.files?.[0])} />
        </FormField>
        <FormField id="certificate-password" label="Password">
          <Input id="certificate-password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </FormField>
      </div>
      {(problem ?? upload.error) && (
        <p role="alert" className="text-body-sm text-destructive">
          {problem ?? upload.error?.message}
        </p>
      )}
      <Button type="submit" variant="outline" disabled={upload.isPending}>
        {upload.isPending ? 'Uploading…' : setup.certificate_owner ? 'Replace certificate' : 'Upload certificate'}
      </Button>
    </form>
  )
}
