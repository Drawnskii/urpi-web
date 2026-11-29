import { queryOptions } from '@tanstack/react-query'

import { savedReplyApi } from './saved-reply-api'

export const savedReplyQueries = {
  list: () => queryOptions({ queryKey: ['saved-replies', 'list'], queryFn: savedReplyApi.list }),
}
