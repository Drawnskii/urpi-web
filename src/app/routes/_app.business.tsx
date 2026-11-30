import { createFileRoute } from '@tanstack/react-router'

import { BusinessPage } from '@/pages/business/business-page'

// No loader: the route guard loaded the businesses, with their type and modules
export const Route = createFileRoute('/_app/business')({
  component: BusinessPage,
})
