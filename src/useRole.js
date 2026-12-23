

import { useContext } from 'react'
import { RoleContext } from './RoleContextValue'

export function useRole() {
  return useContext(RoleContext)
}
