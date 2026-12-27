import * as React from "react"

export interface BusinessLocationProps {
  name: string
  address: {
    street: string
    city: string
    state: string
    zip: string
  }
  details?: string
  structuredData?: boolean
  children?: React.ReactNode
}

/** Use only for a real, public storefront. Verify the address before opting in. */
export function BusinessLocation({
  name,
  address,
  details,
  structuredData = false,
  children,
}: BusinessLocationProps) {
  const { street, city, state, zip } = address
  const complete =
    [name, street, city].every((value) => value.trim().length > 0) &&
    /^[A-Z]{2}$/.test(state) &&
    /^\d{5}(?:-\d{4})?$/.test(zip)
  const location = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name,
    address: {
      "@type": "PostalAddress",
      streetAddress: street,
      addressLocality: city,
      addressRegion: state,
      postalCode: zip,
      addressCountry: "US",
    },
  }

  return (
    <article className="rounded-2xl border border-border bg-card text-card-foreground shadow-sm [overflow-wrap:anywhere]">
      <header className="flex items-start gap-4 p-5 sm:p-7">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
            <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
            <circle cx="12" cy="10" r="2.5" />
          </svg>
        </span>
        <div className="min-w-0 space-y-2">
          <h2 className="text-xl font-semibold leading-tight tracking-tight">{name}</h2>
          <p className="text-sm leading-relaxed">
            {street}<br />
            {city}, {state} {zip}
          </p>
          {details && <p className="text-sm text-muted-foreground">{details}</p>}
        </div>
      </header>
      {children && <div className="space-y-6 border-t border-border p-5 sm:p-7">{children}</div>}
      {structuredData && complete && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(location).replace(/</g, "\\u003c") }}
        />
      )}
    </article>
  )
}
