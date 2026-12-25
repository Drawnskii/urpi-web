import { TemplateForm, TemplateList } from '@/features/message-templates'
import { t } from '@/shared/i18n'

export function TemplatesPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 p-6">
      <header className="flex flex-col gap-2">
        <h1>{t('Message templates')}</h1>
        <p className="text-muted-foreground">
          {t('Templates are the only way to write to a client first, or after 24 hours. Meta reviews each one.')}
        </p>
      </header>
      {/* grid-cols-1 on a phone: the column is the screen's width, not the longest option's */}
      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        <section className="flex flex-col gap-3">
          <h2>{t('New template')}</h2>
          <TemplateForm />
        </section>
        <section className="flex flex-col gap-3">
          <h2>{t('Your templates')}</h2>
          <TemplateList />
        </section>
      </div>
    </div>
  )
}
