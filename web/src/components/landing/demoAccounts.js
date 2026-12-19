// Demo accounts for the jury, read from web/.env:
//   VITE_DEMO_TEACHER=email:password
//   VITE_DEMO_STUDENTS=email1:password1,email2:password2
// These end up in the public bundle, so only list throwaway demo accounts here.

function parse(entry) {
  const i = entry.indexOf(':')
  if (i < 1) return null
  return { email: entry.slice(0, i).trim(), password: entry.slice(i + 1).trim() }
}

export const demoTeacher = parse(import.meta.env.VITE_DEMO_TEACHER ?? '')

const demoStudents = (import.meta.env.VITE_DEMO_STUDENTS ?? '')
  .split(',')
  .map((e) => parse(e))
  .filter(Boolean)

const STORAGE_KEY = 'tc-demo-student'

// Picks one student account at random and keeps using it in this browser,
// so each jury member works on their own record.
export function pickDemoStudent() {
  if (demoStudents.length === 0) return null
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    const found = demoStudents.find((s) => s.email === saved)
    if (found) return found
  } catch {
    // localStorage can be blocked; fall through to a random pick.
  }
  const pick = demoStudents[Math.floor(Math.random() * demoStudents.length)]
  try {
    localStorage.setItem(STORAGE_KEY, pick.email)
  } catch {
    // ignore
  }
  return pick
}

export const hasDemo = Boolean(demoTeacher) || demoStudents.length > 0
export const hasDemoStudents = demoStudents.length > 0
