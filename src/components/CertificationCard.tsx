import { formatDay } from '../lib/dates'
import type { Certification } from '../types/content'
import { CopyButton } from './CopyButton'
import { ImagePreview } from './ImagePreview'

export function CertificationCard({ cert }: { cert: Certification }) {
  return (
    <article className="cert-card">
      {cert.certificateImage && (
        <ImagePreview
          src={cert.certificateImage}
          alt={`${cert.title} certificate`}
        />
      )}
      <div className="cert-body">
        <h3>{cert.title}</h3>
        <p>
          {formatDay(cert.completionDate)}
          {cert.expiry ? ` · Expires ${formatDay(cert.expiry)}` : ''}
        </p>
        {cert.credentialId && <p>Credential ID: {cert.credentialId}</p>}
        {cert.verificationCode && (
          <p>
            Verification code: {cert.verificationCode}{' '}
            <CopyButton value={cert.verificationCode} />
          </p>
        )}
        {cert.skills.length > 0 && (
          <div className="tag-list">
            {cert.skills.map((skill) => (
              <span key={skill}>{skill}</span>
            ))}
          </div>
        )}
        {cert.verificationUrl && (
          <a
            className="arrow-link"
            href={cert.verificationUrl}
            target="_blank"
            rel="noreferrer"
          >
            Verify credential <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
      {cert.badge && (
        <img
          className="cert-badge"
          src={cert.badge}
          alt={`${cert.title} badge`}
          loading="lazy"
        />
      )}
    </article>
  )
}
