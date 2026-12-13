import { CONTROLLER_EMAIL, SOCIAL } from '../data'
import { SECURITY_TXT } from '../contact.ts'
import { assetPath } from '../paths'
import './privacy.css'

const UPDATED = '13 December 2026'

export function PrivacyNotice() {
  return (
    <article className="privacy wrap">
      <header className="page-head">
        <p className="k">
          <span className="k__seg">Legal</span>
          <span className="k__rule" aria-hidden="true" />
          Last updated {UPDATED}
        </p>
        <h1 className="page-title display">Privacy</h1>
        <p className="lead privacy__lead">
          Personal hiring site for David &ldquo;prius&rdquo; Kuntz. This page
          describes what actually happens when you use{' '}
          <a href="https://ingame.observer/">ingame.observer</a>. It is not a
          GDPR certificate and I am not claiming the site is &ldquo;fully
          compliant.&rdquo;
        </p>
      </header>

      <div className="privacy__grid">
        <nav className="privacy__toc" aria-label="On this page">
          <p className="k">On this page</p>
          <ol>
            <li>
              <a href="#privacy-who-is-responsible">Who is responsible</a>
            </li>
            <li>
              <a href="#privacy-what-this-site-does-not-do">What this site does not do</a>
            </li>
            <li>
              <a href="#privacy-hosting-and-server-logs">Hosting and server logs</a>
            </li>
            <li>
              <a href="#privacy-when-you-contact-me">When you contact me</a>
            </li>
            <li>
              <a href="#privacy-legal-bases">Legal bases</a>
            </li>
            <li>
              <a href="#privacy-retention">Retention</a>
            </li>
            <li>
              <a href="#privacy-your-rights">Your rights</a>
            </li>
            <li>
              <a href="#privacy-international-transfers">International transfers</a>
            </li>
            <li>
              <a href="#privacy-cookies-and-eprivacy">Cookies and ePrivacy</a>
            </li>
            <li>
              <a href="#privacy-photos-and-clips">Photos &amp; clips</a>
            </li>
            <li>
              <a href="#privacy-external-links">External links</a>
            </li>
            <li>
              <a href="#privacy-security">Security</a>
            </li>
          </ol>
        </nav>

        <div className="privacy__body prose">
          <h2 id="privacy-who-is-responsible" className="privacy__h">Who is responsible</h2>
          <p>
            Controller: David Kuntz (prius).
            <br />
            Contact:{' '}
            <a href={SOCIAL.mailto}>{CONTROLLER_EMAIL}</a>
            <br />
            Place of business: Los Angeles, California, United States.
          </p>

          <h2 id="privacy-what-this-site-does-not-do" className="privacy__h">What this site does not do</h2>
          <ul>
            <li>No accounts, logins, or newsletter signup.</li>
            <li>
              No analytics, pixels, or marketing cookies. Cloudflare Web Analytics
              and Zaraz are off on this hostname (zone confirmed 4 September
              2026). Live HTML does not inject a{' '}
              <code>cloudflareinsights</code> beacon.
            </li>
            <li>
              Fonts are self-hosted. Your browser does not fetch Google Fonts from
              this site.
            </li>
            <li>
              Event photos and clip videos are served from this origin. Opening an
              event still does not call Flickr or Smugmug.
            </li>
            <li>
              No cookies and no browser storage: nothing is written to{' '}
              <code>localStorage</code> or <code>sessionStorage</code>.
            </li>
          </ul>

          <h2 id="privacy-hosting-and-server-logs" className="privacy__h">Hosting and server logs</h2>
          <p>
            Visitors hit a Cloudflare proxy first. The origin is GitHub Pages,
            which is served from GitHub&rsquo;s own edge (Fastly). I do not run a
            separate application server or log store. Those hosts see ordinary
            connection data: IP address, user agent, referrer, requested URL, and
            timestamp. Retention follows each host&rsquo;s defaults.
          </p>
          <p>
            Cloudflare may also send Network Error Logging reports (connection
            failures) to its own endpoints. That is reliability telemetry, not
            analytics I turned on.
          </p>
          <p>
            Email Address Obfuscation (Cloudflare Scrape Shield) is on. If
            Cloudflare rewrites an address in HTML it may load a small{' '}
            <code>/cdn-cgi/</code> decode script. That is scrape protection, not
            a tracker. First-party pages put the booking address in after
            JavaScript, so that script often never appears.
          </p>
          <p>
            Provider notices:{' '}
            <a
              href="https://docs.github.com/en/site-policy/privacy-policies/github-privacy-statement"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub privacy statement
            </a>
            {' · '}
            <a
              href="https://www.cloudflare.com/privacypolicy/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Cloudflare privacy policy
            </a>
            .
          </p>

          <h2 id="privacy-when-you-contact-me" className="privacy__h">When you contact me</h2>
          <p>
            Book / email links use mailto:{' '}
            <a href={SOCIAL.mailto}>{CONTROLLER_EMAIL}</a>. That opens{' '}
            <em>your</em> mail client. I do not see the message until you send it.
            Your provider processes the outbound mail under their terms.
          </p>
          <p>
            Inbound mail to that address is handled by Cloudflare Email Routing
            and delivered to Gmail. I read it to reply about observing / booking
            (or security). I do not sell it.
          </p>
          <p>
            A DM on X goes through X under their terms. Same use: reply about
            work.
          </p>
          <p>
            Google&rsquo;s privacy policy:{' '}
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
            >
              policies.google.com/privacy
            </a>
            .
          </p>

          <h2 id="privacy-legal-bases" className="privacy__h">Legal bases</h2>
          <ul>
            <li>
              Hire inquiries (email / DMs): Art. 6(1)(b) GDPR — steps prior to a
              contract — and/or Art. 6(1)(f) legitimate interests in answering
              booking requests.
            </li>
            <li>
              Server logs and security: Art. 6(1)(f) — operating and protecting
              the site.
            </li>
          </ul>

          <h2 id="privacy-retention" className="privacy__h">Retention</h2>
          <ul>
            <li>
              Host logs: Cloudflare&rsquo;s, GitHub&rsquo;s, and Fastly&rsquo;s
              defaults.
            </li>
            <li>
              Email: kept as long as needed to reply or book work, then according
              to my mailbox practice.
            </li>
          </ul>

          <h2 id="privacy-your-rights" className="privacy__h">Your rights</h2>
          <p>
            If GDPR or UK GDPR applies to you, you can ask for access,
            rectification, erasure, restriction, objection, or portability of
            personal data I hold, and you can withdraw consent if I ever relied
            on it (I am not using consent for a cookie wall today). Email{' '}
            <a href={SOCIAL.mailto}>{CONTROLLER_EMAIL}</a>. I may need enough
            detail to find your message.
          </p>
          <p>
            You can also complain to a supervisory authority in your EU/EEA
            country or, for the UK, the ICO. I do not name a &ldquo;lead&rdquo;
            authority — I am based in the US.
          </p>

          <h2 id="privacy-international-transfers" className="privacy__h">International transfers</h2>
          <p>
            Cloudflare, GitHub/Fastly, and Google/Gmail are US (and global)
            processors. Using this site or emailing me means data may be processed
            in the United States and other countries where those providers
            operate. They publish their own transfer tools (standard contractual
            clauses and similar terms). I am not listing certificate numbers I do
            not control.
          </p>

          <h2 id="privacy-cookies-and-eprivacy" className="privacy__h">Cookies and ePrivacy</h2>
          <p>
            No cookies anywhere on this origin, and no <code>localStorage</code>{' '}
            or <code>sessionStorage</code> either. Nothing to consent to, so there
            is no cookie wall.
          </p>

          <h2 id="privacy-photos-and-clips" className="privacy__h">Photos &amp; clips</h2>
          <p>
            Event stills are local copies with credit links back to the original
            Flickr / ESL / organizer albums (Riot / VCT Americas / BLAST / etc.).
            Clips are local files with links to the Twitch originals. Rights stay with the photographers and organizers unless a source page
            says otherwise.
          </p>

          <h2 id="privacy-external-links" className="privacy__h">External links</h2>
          <p>
            Liquipedia, X, LinkedIn, Flickr, Twitch, Discord, mailto — once you
            leave, their rules apply. <code>/discord</code> on this origin is a
            static bounce to a Discord invite; after that hop you are on Discord.
          </p>

          <h2 id="privacy-security" className="privacy__h">Security</h2>
          <p>
            There is a CSP meta in the HTML (<code>script-src &apos;self&apos;</code>,
            no inline handlers). HTTP header copies of that policy belong on the
            Cloudflare zone — GitHub Pages will not send them. Spotted something
            sketchy?{' '}
            <a href={SOCIAL.mailto}>{CONTROLLER_EMAIL}</a>
            {' · '}
            <a href={assetPath(SECURITY_TXT)}>security.txt</a>
          </p>

          <p className="privacy__updated">Last updated: {UPDATED}</p>
        </div>
      </div>
    </article>
  )
}
