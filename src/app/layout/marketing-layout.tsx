import { Outlet } from '@tanstack/react-router'

import { APP_LOGIN_URL } from '@/features/auth'
import { ClosingPanel, CtaSection } from '@/features/marketing'
import { CONTENT_ID, SkipLink } from '@/shared/components/skip-link'
import { CONTACT_PHONE } from '@/shared/config'
import { t } from '@/shared/i18n'

import { MarketingFooter } from './marketing-footer'
import { MarketingHeader } from './marketing-header'

// Every marketing page: a header navigation bar over it, and under it the last call and the footer with less relevant
// pages, on one backdrop
export function MarketingLayout() {
  return (
    <>
      <SkipLink />
      <MarketingHeader />
      <div id={CONTENT_ID} tabIndex={-1} className="outline-none">
        <Outlet />
      </div>
      <ClosingPanel>
        <CtaSection
          headline={t('Your Next Client Is Already on WhatsApp')}
          connectHref={APP_LOGIN_URL}
          contactPhone={CONTACT_PHONE}
        />
        <MarketingFooter />
      </ClosingPanel>
    </>
  )
}
