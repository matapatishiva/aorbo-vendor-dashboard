
import { useState } from 'react'
import { RoleContext } from './RoleContextValue'

export function RoleProvider({ children }) {
  const [role, setRole] = useState('Admin')

  return (
    <RoleContext.Provider value={{ role, setRole }}>
      {children}
    </RoleContext.Provider>
  )
}
