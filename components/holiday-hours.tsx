import * as React from "react"

export type HolidayHoursEntry = {
  /** Local calendar date, YYYY-MM-DD. */
  date: string
  occasion: string
} & (
  | { status: "closed" | "unconfirmed" | "appointment" }
  | { status: "open"; opens: string; closes: string }
)

export interface HolidayHoursProps {
  timeZoneLabel: string
  dates: readonly HolidayHoursEntry[]
  heading?: string
}

// The supplied date is a local calendar day, never an instant in a visitor's zone.
const calendar = new Intl.DateTimeFormat("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
})

function localDate(iso: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso.startsWith("0000-")) return null
  const date = new Date(iso + "T00:00:00Z")
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== iso) return null
  return calendar.format(date)
}

function clock(value: string) {
  const h = Number(value.slice(0, 2))
  return `${h % 12 || 12}${value.slice(2)} ${h < 12 ? "AM" : "PM"}`
}

function schedule(entry: HolidayHoursEntry) {
  if (entry.status === "closed") return "Closed"
  if (entry.status === "appointment") return "By appointment"
  const time = /^(?:[01]\d|2[0-3]):[0-5]\d$/
  if (entry.status !== "open" || !time.test(entry.opens) ||
    !time.test(entry.closes) || entry.opens >= entry.closes) return "Hours unconfirmed"
  return (
    <>
      <time dateTime={entry.opens}>{clock(entry.opens)}</time>
      {" to "}
      <time dateTime={entry.closes}>{clock(entry.closes)}</time>
    </>
  )
}

export function HolidayHours({ timeZoneLabel, dates, heading = "Holiday hours" }: HolidayHoursProps): React.ReactElement {
  const counts = new Map<string, number>()
  for (const { date } of dates) counts.set(date, (counts.get(date) ?? 0) + 1)

  return (
    <section className="space-y-3 [overflow-wrap:anywhere]">
      <h3 className="font-semibold tracking-tight">{heading}</h3>
      <p className="text-sm text-muted-foreground">{timeZoneLabel.trim() || "Time zone unconfirmed"}</p>
      {!dates.length && <p className="text-sm">Hours unconfirmed</p>}
      <dl className="divide-y divide-border text-sm">
        {dates.map((entry, i) => {
          const day = localDate(entry.date)
          const known = day && counts.get(entry.date) === 1 && timeZoneLabel.trim()
          return (
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3" key={i}>
              <dt>
                <span className="block font-medium">{entry.occasion}</span>
                <span className="text-muted-foreground">
                  {day ? <time dateTime={entry.date}>{day}</time> : "Date unconfirmed"}
                </span>
              </dt>
              <dd className="font-medium tabular-nums">{known ? schedule(entry) : "Hours unconfirmed"}</dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}
