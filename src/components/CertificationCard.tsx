import { Link } from 'react-router-dom'
import { formatDay } from '../lib/dates'
import type { Certification } from '../types/content'

/** The whole card is clickable and opens the certificate's own page. */
export function CertificationCard({ cert }: { cert: Certification }) {
  return (
    <article className="cert-card">
      {cert.certificateImage && (
        <img
          className="cert-image"
          src={cert.certificateImage}
          alt=""
          loading="lazy"
        />
      )}
      <div className="cert-body">
        <h3>
          <Link to={`/certifications/${cert.slug}`}>{cert.title}</Link>
        </h3>
        <p>
          {formatDay(cert.completionDate)}
          {cert.expiry ? ` · Expires ${formatDay(cert.expiry)}` : ''}
        </p>
        {cert.skills.length > 0 && (
          <div className="tag-list">
            {cert.skills.map((skill) => (
              <span key={skill}>{skill}</span>
            ))}
          </div>
        )}
        <div className="cert-links">
          <span className="arrow-link" aria-hidden="true">
            View details
          </span>
          {cert.verificationUrl && (
            <a
              className="arrow-link"
              href={cert.verificationUrl}
              target="_blank"
              rel="noreferrer"
            >
              Verify credential
            </a>
          )}
        </div>
      </div>
      {cert.badge && (
        <img className="cert-badge" src={cert.badge} alt="" loading="lazy" />
      )}
    </article>
  )
}
