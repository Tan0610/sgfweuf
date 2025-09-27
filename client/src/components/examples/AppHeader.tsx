import AppHeader from '../AppHeader'

export default function AppHeaderExample() {
  return (
    <AppHeader 
      onHomeClick={() => console.log('Home clicked!')}
    />
  )
}