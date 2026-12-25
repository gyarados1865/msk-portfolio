import { useState } from 'react'
import { CertificationCard } from '../components/CertificationCard'
import { EmptyState } from '../components/EmptyState'
import { FilterSelect } from '../components/FilterSelect'
import { RouteMeta } from '../components/RouteMeta'
import { SectionHeading } from '../components/SectionHeading'
import { ViewSwitch } from '../components/ViewSwitch'
import { certifications, published } from '../data/public'
import {
  certificationYear,
  filterCertifications,
  groupCertifications,
} from '../lib/content'
import { useView } from '../lib/view'
import { issuers } from '../lib/rows'

const all = published(certifications)
const topics = [...new Set(all.flatMap((item) => item.skills))].sort()
const years = [...new Set(all.map(certificationYear).filter(Boolean))]
  .sort()
  .reverse()

export function CertificationsPage() {
  const [query, setQuery] = useState('')
  const [issuer, setIssuer] = useState('')
  const [topic, setTopic] = useState('')
  const [year, setYear] = useState('')
  const [view, setView] = useView('certifications', 'list')
  const grouped = groupCertifications(
    filterCertifications(all, { query, issuer, topic, year }),
  )
  return (
    <div className="page-container page-top">
      <RouteMeta
        title="Certifications — Muhammad Sibtain Khan"
        description="Certificates and credentials."
      />
      <SectionHeading
        eyebrow="Credentials"
        title="Proof, with a proper source."
      />
      {all.length > 0 && (
        <div className="filter-bar" role="group" aria-label="Filters">
          <label>
            Search by title
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search certificates"
            />
          </label>
          <FilterSelect
            label="Issuer"
            all="All issuers"
            options={issuers}
            value={issuer}
            onChange={setIssuer}
          />
          <FilterSelect
            label="Topic"
            all="All topics"
            options={topics}
            value={topic}
            onChange={setTopic}
          />
          <FilterSelect
            label="Year"
            all="All years"
            options={years}
            value={year}
            onChange={setYear}
          />
          <ViewSwitch view={view} onChange={setView} />
        </div>
      )}
      {Object.keys(grouped).length ? (
        <div className="cert-groups">
          {Object.entries(grouped).map(([name, group]) => (
            <section key={name}>
              <h2>{name}</h2>
              <div className={view === 'grid' ? 'card-grid' : 'cert-rows'}>
                {group.map((cert) => (
                  <CertificationCard cert={cert} key={cert.id} />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : all.length ? (
        <EmptyState title="No certificates match those filters">
          Try another search or filter.
        </EmptyState>
      ) : (
        <EmptyState title="Certificates are coming soon">
          They will be listed here once they are ready to share.
        </EmptyState>
      )}
    </div>
  )
}
