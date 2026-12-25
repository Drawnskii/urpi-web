import { ConnectWhatsApp, PaymentMethodCard, WhatsAppProfile } from '@/features/whatsapp-connection'
import { t } from '@/shared/i18n'

export function WhatsAppPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-start gap-3 p-6">
      <h1>{t('WhatsApp number')}</h1>
      <p className="text-muted-foreground">{t('Connect your business\'s WhatsApp number through Meta.')}</p>
      <ConnectWhatsApp />
      <PaymentMethodCard />
      <WhatsAppProfile />
    </div>
  )
}
