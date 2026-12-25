import { useQuery } from '@tanstack/react-query'
import { FileUpIcon, PenLineIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { currentLanguage, t } from '@/shared/i18n'
import { formatDateTime } from '@/shared/lib'

import { useRefreshKnowledge } from '../api/knowledge-mutations'
import { knowledgeQueries } from '../api/knowledge-queries'
import { SOURCE_STATUS_LABELS, isReading, type KnowledgeSource } from '../model/knowledge'
import { DocumentSection } from './document-section'
import { SourceDialog } from './source-dialog'

interface SourcesSectionProps {
  canManage: boolean
}

// What the business has given Urpi to read, newest first, and where each reading stands. The list is looked at again
// every few seconds while one is being read; when it is done the document (a first import applies itself) and the
// proposals are read again
export function SourcesSection({ canManage }: SourcesSectionProps) {
  const [dialog, setDialog] = useState<'FILE' | 'TEXT'>()
  const { data: sources } = useQuery(knowledgeQueries.sources())
  const refresh = useRefreshKnowledge()
  const reading = sources?.filter(isReading).length ?? 0
  const before = useRef(reading)

  useEffect(() => {
    if (reading < before.current) void refresh()
    before.current = reading
  }, [reading, refresh])

  return (
    <DocumentSection
      title={t('What you gave Urpi')}
      description={t('Files and texts it reads to learn about the business.')}
      action={
        canManage && (
          // Stacked on phones: side by side they leave the title a column one word wide
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="button" size="sm" onClick={() => setDialog('FILE')}>
              <FileUpIcon aria-hidden="true" />
              {t('Upload a file')}
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => setDialog('TEXT')}>
              <PenLineIcon aria-hidden="true" />
              {t('Write')}
            </Button>
          </div>
        )
      }
    >
      {!sources ? (
        <p className="text-body-sm text-muted-foreground">{t('Loading…')}</p>
      ) : sources.length === 0 ? (
        <p className="text-body-sm text-muted-foreground">{t('Nothing yet.')}</p>
      ) : (
        <ul className="flex flex-col divide-y">
          {sources.map((source) => (
            <SourceItem key={source.id} source={source} />
          ))}
        </ul>
      )}
      {dialog && <SourceDialog kind={dialog} onClose={() => setDialog(undefined)} />}
    </DocumentSection>
  )
}

function SourceItem({ source }: { source: KnowledgeSource }) {
  return (
    <li className="flex flex-col gap-1 py-2">
      <div className="flex items-center gap-2">
        <span className="min-w-0 flex-1 truncate font-medium">{source.title}</span>
        <Badge variant={source.status === 'FAILED' ? 'destructive' : source.status === 'EXTRACTED' ? 'outline' : 'secondary'}>
          {SOURCE_STATUS_LABELS[source.status]}
        </Badge>
      </div>
      <p className="text-body-sm text-muted-foreground">
        {source.kind === 'FILE' ? t('File') : t('Text')} · <time dateTime={source.created_at}>{formatDateTime(source.created_at)}</time>
        {source.replaces_catalog && t(' · whole price list')}
      </p>
      {source.error_message && (
        <p className="text-body-sm text-destructive">
          {/* the backend's reason is in English: in Spanish it isn't shown */}
          {currentLanguage() === 'en' ? source.error_message : t('Urpi couldn’t read it. Check the file and add it again.')}
        </p>
      )}
    </li>
  )
}
