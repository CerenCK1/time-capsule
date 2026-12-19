import { useEffect } from 'react'

const APP = 'TimeCapsule AI'

// Sets the browser tab title while the page is open: "Kapsüllerim · TimeCapsule AI".
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${APP}` : APP
    return () => {
      document.title = APP
    }
  }, [title])
}
