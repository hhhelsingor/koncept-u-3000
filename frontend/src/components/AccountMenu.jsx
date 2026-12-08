import { useEffect, useRef, useState } from 'react'
import { requestJson } from '../api'
import './AccountMenu.css'

export default function AccountMenu() {
  const [profile, setProfile] = useState(null)
  const menuRef = useRef(null)

  useEffect(() => {
    const controller = new AbortController()

    requestJson('/api/me', { signal: controller.signal })
      .then((result) => {
        if (!controller.signal.aborted) setProfile(result)
      })
      .catch(() => {
        if (!controller.signal.aborted) setProfile(null)
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    function closeFromOutside(event) {
      const menu = menuRef.current
      if (menu?.open && !menu.contains(event.target)) {
        menu.open = false
      }
    }

    document.addEventListener('pointerdown', closeFromOutside)
    return () => document.removeEventListener('pointerdown', closeFromOutside)
  }, [])

  function handleKeyDown(event) {
    if (event.key === 'Escape' && menuRef.current.open) {
      menuRef.current.open = false
      menuRef.current.querySelector('summary').focus()
    }
  }

  if (!profile) return null

  return (
    <details ref={menuRef} className="account-menu" onKeyDown={handleKeyDown}>
      <summary className="account-avatar" aria-label={`Brugerprofil for ${profile.name}`}>
        {profile.initial}
      </summary>

      <div className="account-profile">
        <strong>{profile.name}</strong>
        <span>{profile.email}</span>
        {profile.mode === 'demo' && <small>Demobruger</small>}
        <span>Log ud</span>
      </div>
    </details>
  )
}