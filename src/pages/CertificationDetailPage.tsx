import { Link, useParams } from 'react-router-dom'
import { CopyButton } from '../components/CopyButton'
import { EmptyState } from '../components/EmptyState'
import { ImagePreview } from '../components/ImagePreview'
import { Words } from '../components/Words'
import { RouteMeta } from '../components/RouteMeta'
import { certifications } from '../data/public'
import { formatDay } from '../lib/dates'
import type { Certification } from '../types/content'

export function CertificationDetailPage() {
  const { slug } = useParams()
  const cert = certifications.find(
    (item) => item.slug === slug && item.verified,
  )
  if (cert) return <CertificationDetail cert={cert} />
  return (
    <div className="page-container page-top">
      <RouteMeta
        title="Certificate unavailable — Muhammad Sibtain Khan"
        noindex
        description="This certificate is not publicly available."
      />
      <EmptyState title="Certificate unavailable">
        This certificate is not published or could not be found.
      </EmptyState>
      <Link className="arrow-link" to="/certifications">
        ← Back to certifications
      </Link>
    </div>
  )
}

export function CertificationDetail({ cert }: { cert: Certification }) {
  const pictures = [
    ['Certificate', cert.certificateImage],
    ['Badge', cert.badge],
  ].filter((item): item is [string, string] => Boolean(item[1]))
  const facts = [
    ['Issuer', cert.issuer],
    ['Completed', formatDay(cert.completionDate)],
    ['Expires', cert.expiry && formatDay(cert.expiry)],
    ['Credential ID', cert.credentialId],
  ].filter(([, value]) => value)
  return (
    <div className="page-container page-top project-detail">
      <RouteMeta
        title={`${cert.title} — Muhammad Sibtain Khan`}
        description={`${cert.title}, issued by ${cert.issuer}.`}
      />
      <p className="eyebrow">{cert.issuer}</p>
      <h1>
        <Words text={cert.title} />
      </h1>
      <div className="detail-grid">
        <div>
          {pictures.map(([label, src]) => (
            <section key={label}>
              <h2>{label}</h2>
              <ImagePreview
                src={src}
                alt={`${cert.title} ${label.toLowerCase()}`}
              />
            </section>
          ))}
        </div>
        <aside>
          <div className="detail-list">
            {facts.map(([label, value]) => (
              <div key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
            {cert.verificationCode && (
              <div>
                <span>Verification code</span>
                <strong>{cert.verificationCode}</strong>{' '}
                <CopyButton value={cert.verificationCode} />
              </div>
            )}
          </div>
          {cert.skills.length > 0 && (
            <>
              <h2>Skills</h2>
              <div className="tag-list">
                {cert.skills.map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
            </>
          )}
          {cert.verificationUrl && (
            <div className="button-row">
              <a
                className="button button-primary"
                href={cert.verificationUrl}
                target="_blank"
                rel="noreferrer"
              >
                Verify credential
              </a>
            </div>
          )}
        </aside>
      </div>
      <Link className="arrow-link" to="/certifications">
        ← Back to certifications
      </Link>
    </div>
  )
}
