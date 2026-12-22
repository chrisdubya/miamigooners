'use client'
import Link from 'next/link'
import {useState} from 'react'
import {PolicyModal} from './PolicyModal'
import {ReturnPolicy} from './policies/ReturnPolicy'
import {PrivacyPolicy} from './policies/PrivacyPolicy'
import {SocialLinks, Wordmark} from './ClubBrand'
import {CONSENT_OPEN_EVENT} from './utils/consent'
import styles from './Chrome.module.css'

export function Footer() {
  const [policy, setPolicy] = useState<'return' | 'privacy' | null>(null)
  return (
    <footer className={styles.footer}>
      <div className="mg-wrap">
        <div className={styles.columns}>
          <div>
            <Wordmark large />
            <p>Arsenal’s Official Supporters Club in Miami, FL</p>
            <p>
              We watch every match at <Link href="/#locations">The Bar in Coral Gables</Link>.
            </p>
          </div>
          <nav aria-label="Footer">
            <h2 className="mg-label">Club links</h2>
            <Link href="/#matches">Matches</Link>
            <Link href="/#locations">Where we watch</Link>
            <Link href="/matchday-photos" prefetch={false}>Photos</Link>
            <Link href="/shop">Shop</Link>
            <a href="https://www.arsenalamerica.com/branches/" target="_blank" rel="noopener noreferrer">
              Arsenal America
            </a>
          </nav>
          <div>
            <h2 className="mg-label">Follow us</h2>
            <SocialLinks />
            <a className={styles.email} href="mailto:info@miamigooners.com">info@miamigooners.com</a>
          </div>
        </div>
        <div className={styles.bottom}>
          <span>© {new Date().getFullYear()} Miami Gooners. All rights reserved.</span>
          <div>
            <button onClick={() => setPolicy('privacy')}>Privacy Policy</button>
            <button onClick={() => setPolicy('return')}>Return Policy</button>
            <button onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}>
              Cookie Preferences
            </button>
          </div>
        </div>
      </div>
      <PolicyModal
        open={!!policy}
        onClose={() => setPolicy(null)}
        title={policy === 'return' ? 'Return and Refund Policy' : 'Privacy Policy'}
      >
        {policy === 'return' ? <ReturnPolicy /> : <PrivacyPolicy />}
      </PolicyModal>
    </footer>
  )
}
