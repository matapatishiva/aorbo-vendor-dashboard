
import Dashboard from './Dashboard.jsx'
import { RoleProvider } from './RoleContext'

function App() {
  return (
    <RoleProvider>
      <Dashboard />
    </RoleProvider>
  )
}

export default App
