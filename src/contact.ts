/** Contact constants shared by JSX data, the booking composer, and tests. */
export const CONTROLLER_EMAIL = 'dj@ingame.observer'
const MAIL_SUBJECT = 'Observer booking'
const MAIL_BODY = 'Event:\nDates:\n'
export const MAILTO = `mailto:${CONTROLLER_EMAIL}?subject=${encodeURIComponent(MAIL_SUBJECT)}&body=${encodeURIComponent(MAIL_BODY)}`
export const SECURITY_TXT = '/.well-known/security.txt'
