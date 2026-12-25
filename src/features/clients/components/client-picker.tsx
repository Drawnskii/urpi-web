import { useQuery } from '@tanstack/react-query'
import { ChevronsUpDownIcon, UserPlusIcon } from 'lucide-react'
import { useState } from 'react'

import { useDebouncedValue } from '@/shared/hooks'
import { Button } from '@/shared/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/shared/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/popover'
import { t } from '@/shared/i18n'

import { clientQueries } from '../api/client-queries'
import { clientLabel, type Client } from '../model/client'

interface ClientPickerProps {
  id?: string
  value: Client | null
  placeholder?: string // what the button says with no client
  onChange: (client: Client) => void
  onAddProspect?: () => void // the dialog it's in shows the form to add one (`NewClientForm`); none: no such choice, as in a filter
}

// Picks one of the business's clients by searching their name or number, or (with onAddProspect) asks to add a prospect
// found elsewhere
export function ClientPicker({
  id,
  value,
  placeholder = t('Choose a client'),
  onChange,
  onAddProspect,
}: ClientPickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [text, setText] = useState('')
  const search = useDebouncedValue(text.trim())
  // Not suspense: the box opens at once and fills as the clients arrive
  const { data: clients, isFetching } = useQuery({ ...clientQueries.search(search), enabled: isOpen })

  function handleOpenChange(open: boolean) {
    setIsOpen(open)
    if (!open) setText('')
  }

  function handlePick(client: Client) {
    onChange(client)
    handleOpenChange(false)
  }

  function handleAddProspect() {
    handleOpenChange(false)
    onAddProspect?.()
  }

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button id={id} type="button" variant="outline" className="justify-between">
          <span className="truncate">{value ? clientLabel(value) : placeholder}</span>
          <ChevronsUpDownIcon aria-hidden="true" className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-(--radix-popover-trigger-width) min-w-72 p-0">
        <Command shouldFilter={false}>
          <CommandInput value={text} onValueChange={setText} placeholder={t('Search by name or number')} />
          <CommandList>
            {clients?.length === 0 && !isFetching && <CommandEmpty>{t('No client matches.')}</CommandEmpty>}
            {!clients && <p className="p-3 text-body-sm text-muted-foreground">{t('Searching…')}</p>}
            <CommandGroup>
              {clients?.map((client) => (
                <CommandItem key={client.id} value={client.id} onSelect={() => handlePick(client)}>
                  <span className="truncate">{clientLabel(client)}</span>
                  {client.display_name && (
                    <span className="ml-auto text-body-sm text-muted-foreground">{client.phone_number}</span>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
            {onAddProspect && (
              <>
                <CommandSeparator />
                <CommandGroup>
                  <CommandItem value="add-a-prospect" onSelect={handleAddProspect}>
                    <UserPlusIcon aria-hidden="true" />
                    {t('Add a prospect found elsewhere')}
                  </CommandItem>
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
