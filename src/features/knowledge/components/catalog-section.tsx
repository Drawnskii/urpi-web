import { PencilIcon, PlusIcon } from 'lucide-react'
import { Fragment, useState } from 'react'
import { toast } from 'sonner'

import { InlineField } from '@/shared/components/inline-field'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Switch } from '@/shared/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table'
import { t } from '@/shared/i18n'
import { formatMoney } from '@/shared/lib'

import { useAddItem, useChangeItem, useRemoveItem } from '../api/knowledge-mutations'
import { addItemInput, checkPrice, checkStock, itemChanges, priceInput, stockInput } from '../model/item-form'
import type { CatalogItem, CatalogItemType, ChangeItemInput } from '../model/knowledge'
import { DocumentSection } from './document-section'
import { ItemDialog } from './item-dialog'
import { RemoveButton } from './remove-button'

const COPY = {
  PRODUCT: {
    title: t('Products'),
    description: t('What you sell, with its price and how many are left. Price, stock and availability change right in the row.'),
    empty: t('No products yet.'),
  },
  SERVICE: {
    title: t('Services'),
    description: t('What you offer by appointment, with its price and length.'),
    empty: t('No services yet.'),
  },
}

interface CatalogSectionProps {
  type: CatalogItemType
  items: CatalogItem[] // by category (none last), then name
  canManage: boolean
}

// The products or the services, by category. Price, stock and availability are the most frequent edits: they are made in
// the row and cost nothing. Everything else opens the item
export function CatalogSection({ type, items, canManage }: CatalogSectionProps) {
  const [dialog, setDialog] = useState<{ item?: CatalogItem }>()
  const add = useAddItem()
  const change = useChangeItem()
  const copy = COPY[type]
  const categories = [...new Set(items.flatMap((item) => (item.category ? [item.category] : [])))]
  const isService = type === 'SERVICE'

  return (
    <DocumentSection
      title={copy.title}
      description={copy.description}
      action={
        canManage && (
          <Button type="button" variant="outline" size="sm" onClick={() => setDialog({})}>
            <PlusIcon aria-hidden="true" />
            {t('Add')}
          </Button>
        )
      }
    >
      {items.length === 0 ? (
        <p className="text-body-sm text-muted-foreground">{copy.empty}</p>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('Name')}</TableHead>
                <TableHead>{t('Price')}</TableHead>
                <TableHead>{isService ? t('Length') : t('In stock')}</TableHead>
                <TableHead>{t('Available')}</TableHead>
                {canManage && <TableHead className="w-24" />}
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item, index) => (
                <Fragment key={item.id}>
                  {/* A category's name once, over its items */}
                  {(index === 0 || items[index - 1].category !== item.category) && categories.length > 0 && (
                    <TableRow>
                      <TableCell colSpan={canManage ? 5 : 4} className="font-medium text-muted-foreground">
                        {item.category ?? t('No category')}
                      </TableCell>
                    </TableRow>
                  )}
                  <ItemRow item={item} canManage={canManage} onEdit={() => setDialog({ item })} />
                </Fragment>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {dialog && (
        <ItemDialog
          type={type}
          item={dialog.item}
          categories={categories}
          // Nothing changed: nothing to send
          save={(draft) => {
            const { item } = dialog
            if (!item) return add.mutateAsync(addItemInput(draft))
            const changes = itemChanges(item, draft)
            return changes ? change.mutateAsync({ itemId: item.id, input: changes }) : Promise.resolve()
          }}
          isPending={add.isPending || change.isPending}
          onClose={() => setDialog(undefined)}
        />
      )}
    </DocumentSection>
  )
}

function ItemRow({ item, canManage, onEdit }: { item: CatalogItem; canManage: boolean; onEdit: () => void }) {
  const change = useChangeItem()
  const remove = useRemoveItem()
  const isService = item.type === 'SERVICE'
  const price = item.price !== null && item.currency !== null ? formatMoney(item.price, item.currency) : t('On request')

  // The server's no is told here, and the field goes back to what the server has
  function save(input: ChangeItemInput) {
    return change.mutateAsync({ itemId: item.id, input }).catch((error: Error) => {
      toast.error(error.message)
      throw error
    })
  }

  return (
    <TableRow>
      <TableCell>
        <p className="font-medium">{item.name}</p>
        {item.description && <p className="line-clamp-1 max-w-72 text-body-sm text-muted-foreground">{item.description}</p>}
      </TableCell>
      <TableCell>
        {canManage ? (
          <div className="flex items-center gap-1.5">
            <div className="w-28">
              <InlineField
                key={item.price ?? ''}
                label={t('Price of {name}', { name: item.name })}
                value={item.price ?? ''}
                inputMode="decimal"
                placeholder={t('On request')}
                check={checkPrice}
                save={(text) => save(priceInput(text, item.currency))}
              />
            </div>
            <span className="text-body-sm text-muted-foreground">
              {item.price !== null && item.currency}
              {item.unit && ` ${item.unit}`}
            </span>
          </div>
        ) : (
          <span className="tabular-nums">
            {price}
            {item.price !== null && item.unit && <span className="text-muted-foreground"> {item.unit}</span>}
          </span>
        )}
      </TableCell>
      <TableCell>
        {isService ? (
          <span className="tabular-nums">{item.duration_minutes === null ? '' : t('{minutes} min', { minutes: item.duration_minutes })}</span>
        ) : canManage ? (
          <div className="w-36">
            <InlineField
              key={item.stock ?? ''}
              label={t('Stock of {name}', { name: item.name })}
              value={item.stock === null ? '' : String(item.stock)}
              inputMode="numeric"
              placeholder={t('Not counted')}
              check={checkStock}
              save={(text) => save({ stock: stockInput(text) })}
            />
          </div>
        ) : (
          <span className="tabular-nums">{item.stock ?? t('Not counted')}</span>
        )}
      </TableCell>
      <TableCell>
        {canManage ? (
          <Switch
            aria-label={t('{name} is available', { name: item.name })}
            checked={item.is_available}
            disabled={change.isPending}
            onCheckedChange={(is_available) => void save({ is_available }).catch(() => {})}
          />
        ) : (
          <Badge variant={item.is_available ? 'secondary' : 'outline'}>{item.is_available ? t('Available') : t('Not available')}</Badge>
        )}
      </TableCell>
      {canManage && (
        <TableCell>
          <div className="flex justify-end">
            <Button type="button" variant="ghost" size="icon-sm" aria-label={t('Change {name}', { name: item.name })} title={t('Change')} onClick={onEdit}>
              <PencilIcon aria-hidden="true" />
            </Button>
            <RemoveButton
              what={item.name}
              description={t('The agent stops offering it. Orders and appointments that had it keep its name and price.')}
              remove={{
                mutate: () => remove.mutate(item),
                reset: remove.reset,
                isPending: remove.isPending,
                error: remove.error,
              }}
            />
          </div>
        </TableCell>
      )}
    </TableRow>
  )
}
