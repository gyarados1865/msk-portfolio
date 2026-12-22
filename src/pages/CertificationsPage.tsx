import { useMemo, useState } from 'react'
import { CopyButton } from '../components/CopyButton'
import { EmptyState } from '../components/EmptyState'
import { RouteMeta } from '../components/RouteMeta'
import { SectionHeading } from '../components/SectionHeading'
import { certifications, published } from '../data/content'
import { groupCertifications, searchCertifications } from '../lib/content'

export function CertificationsPage() {
  const [query, setQuery] = useState('')
  const [issuer, setIssuer] = useState('')
  const items = useMemo(
    () =>
      searchCertifications(
        published(certifications).filter(
          (item) => !issuer || item.issuer === issuer,
        ),
        query,
      ),
    [issuer, query],
  )
  const grouped = groupCertifications(items)
  return (
    <div className="page-container page-top">
      <RouteMeta
        title="Certifications — Muhammad Sibtain Khan"
        description="Certificates and credentials."
      />
      <SectionHeading
        eyebrow="Credentials"
        title="Proof, with a proper source."
        intro="Certificates appear only with the details needed to verify them."
      />
      <div className="filter-bar">
        <label>
          Search by title
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search certificates"
          />
        </label>
        <label>
          Issuer
          <select
            value={issuer}
            onChange={(event) => setIssuer(event.target.value)}
          >
            <option value="">All issuers</option>
            {['Microsoft', 'Anthropic', 'Google', 'Other'].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
      </div>
      {Object.keys(grouped).length ? (
        <div className="cert-groups">
          {Object.entries(grouped).map(([name, group]) => (
            <section key={name}>
              <h2>{name}</h2>
              {group.map((cert) => (
                <article className="cert-card" key={cert.id}>
                  <div>
                    <h3>{cert.title}</h3>
                    <p>
                      {cert.completionDate}
                      {cert.expiry ? ` · Expires ${cert.expiry}` : ''}
                    </p>
                  </div>
                  {cert.verificationUrl && (
                    <a
                      className="text-button"
                      href={cert.verificationUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Verify credential
                    </a>
                  )}
                  {cert.verificationCode && (
                    <CopyButton value={cert.verificationCode} />
                  )}
                </article>
              ))}
            </section>
          ))}
        </div>
      ) : (
        <EmptyState>
          Certificate records, images, badge links, IDs, and verification URLs
          still need owner input.
        </EmptyState>
      )}
    </div>
  )
}
