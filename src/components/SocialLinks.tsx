import { SOCIAL } from '../data'
import { LinkedInLogo, LiquipediaLogo, XLogo } from './Icons'

export function SocialLinks({ className }: { className?: string }) {
  return (
    <ul className={['socials', className].filter(Boolean).join(' ')}>
      <li>
        <a href={SOCIAL.twitter} target="_blank" rel="noopener noreferrer">
          <XLogo size={17} />
          <span className="sr-only">@priusOBS on X</span>
        </a>
      </li>
      <li>
        <a href={SOCIAL.linkedin} target="_blank" rel="noopener noreferrer">
          <LinkedInLogo size={17} />
          <span className="sr-only">LinkedIn</span>
        </a>
      </li>
      <li>
        <a href={SOCIAL.liquipedia} target="_blank" rel="noopener noreferrer">
          <LiquipediaLogo size={22} />
          <span className="sr-only">Liquipedia</span>
        </a>
      </li>
    </ul>
  )
}
