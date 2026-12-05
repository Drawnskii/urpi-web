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

import { clientQueries } from '../api/client-queries'
import { clientLabel, type Client } from '../model/client'
import { NewClientForm } from './new-client-form'

interface ClientPickerProps {
  id?: string
  value: Client | null
  onChange: (client: Client) => void
}

// Picks one of the business's clients by searching their name or number, or adds a prospect found elsewhere
export function ClientPicker({ id, value, onChange }: ClientPickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [text, setText] = useState('')
  const search = useDebouncedValue(text.trim())
  // Not suspense: the box opens at once and fills as the clients arrive
  const { data: clients, isFetching } = useQuery({ ...clientQueries.search(search), enabled: isOpen })

  function handleOpenChange(open: boolean) {
    setIsOpen(open)
    if (!open) {
      setIsAdding(false)
      setText('')
    }
  }

  function handlePick(client: Client) {
    onChange(client)
    handleOpenChange(false)
  }

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button id={id} type="button" variant="outline" className="justify-between">
          <span className="truncate">{value ? clientLabel(value) : 'Choose a client'}</span>
          <ChevronsUpDownIcon aria-hidden="true" className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-(--radix-popover-trigger-width) min-w-72 p-0">
        {isAdding ? (
          <NewClientForm onAdded={handlePick} onCancel={() => setIsAdding(false)} />
        ) : (
          <Command shouldFilter={false}>
            <CommandInput value={text} onValueChange={setText} placeholder="Search by name or number" />
            <CommandList>
              {clients?.length === 0 && !isFetching && <CommandEmpty>No client matches.</CommandEmpty>}
              {!clients && <p className="p-3 text-body-sm text-muted-foreground">Searching…</p>}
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
              <CommandSeparator />
              <CommandGroup>
                <CommandItem value="add-a-prospect" onSelect={() => setIsAdding(true)}>
                  <UserPlusIcon aria-hidden="true" />
                  Add a prospect found elsewhere
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        )}
      </PopoverContent>
    </Popover>
  )
}
