import * as React from "react"

export interface ServiceAreaProps {
  service: string
  areas: readonly {
    place: string
    coverage: "served" | "confirm" | "outside"
    note?: string
  }[]
  fallback?: string
}

function status(coverage: ServiceAreaProps["areas"][number]["coverage"]) {
  if (coverage === "served") return "Served"
  if (coverage === "outside") return "Outside area"
  return "Confirm first"
}

export function ServiceArea({ service, areas, fallback }: ServiceAreaProps): React.ReactElement {
  const places = areas.map(({ place }) => place.trim().replace(/\s+/g, " ").toLowerCase())
  const counts = new Map<string, number>()
  for (const place of places) counts.set(place, (counts.get(place) ?? 0) + 1)
  return (
    <section className="space-y-3 [overflow-wrap:anywhere]">
      <h3 className="font-semibold tracking-tight">{service} service area</h3>
      <dl className="space-y-2 text-sm">
        {areas.map(({ place, coverage, note }, i) => {
          const key = places[i]
          const unique = key && counts.get(key) === 1
          return (
            <div key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted p-3 text-foreground">
              <dt className="min-w-0">
                <span className="block font-medium">{place.trim() || "Location unconfirmed"}</span>
                {note && <span className="block text-sm">{note}</span>}
              </dt>
              <dd className="rounded-md border border-border bg-background px-2 py-1 text-xs font-medium">
                {unique ? status(coverage) : "Confirm first"}
              </dd>
            </div>
          )
        })}
      </dl>
      <p className="text-sm text-muted-foreground">
        {fallback ?? "For addresses not listed, confirm coverage before booking."}
      </p>
    </section>
  )
}
