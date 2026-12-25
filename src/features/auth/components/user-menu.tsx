import { useSuspenseQuery } from '@tanstack/react-query'
import { ActivityIcon, UserIcon } from 'lucide-react'
import { useState } from 'react'

import { AccountMenu } from '@/shared/components/shell/account-menu'
import { DropdownMenuItem } from '@/shared/components/ui/dropdown-menu'
import { env } from '@/shared/config'
import { t } from '@/shared/i18n'

import { useLogout } from '../api/auth-mutations'
import { authQueries } from '../api/auth-queries'
import { userDisplayName } from '../model/user'
import { ProfileDialog } from './profile-dialog'

// The signed-in user's menu: their profile, the system's status and logging out
export function UserMenu() {
  const { data: user } = useSuspenseQuery(authQueries.me())
  const logout = useLogout()
  const [isEditing, setIsEditing] = useState(false)

  return (
    <>
      <AccountMenu name={userDisplayName(user)} email={user.email} logout={logout}>
        <DropdownMenuItem onSelect={() => setIsEditing(true)}>
          <UserIcon aria-hidden="true" />
          {t('Your profile')}
        </DropdownMenuItem>
        {env.statusUrl && (
          <DropdownMenuItem asChild>
            <a href={env.statusUrl} target="_blank" rel="noreferrer">
              <ActivityIcon aria-hidden="true" />
              {t('System status')}
            </a>
          </DropdownMenuItem>
        )}
      </AccountMenu>
      <ProfileDialog user={user} isOpen={isEditing} onClose={() => setIsEditing(false)} />
    </>
  )
}
