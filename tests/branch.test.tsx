import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { BusinessLocation } from "../components/business-location"
import { HolidayHours, type HolidayHoursEntry } from "../components/holiday-hours"
import { ServiceArea } from "../components/service-area"
import Branch from "../examples/branch"

const address = { street: "14 Example Lane", city: "Portland", state: "ME", zip: "04101" }
const sample = { date: "2027-01-01", occasion: "Special hours" }
const render = (el: React.ReactElement) => renderToStaticMarkup(el)
const schedule = (...dates: HolidayHoursEntry[]) =>
  render(<HolidayHours timeZoneLabel="Eastern" dates={dates} />)

test("the visible sample is useful before JavaScript loads", () => {
  const html = render(<Branch />)
  for (const text of ["Juniper Cycle Works", "04101", "Eastern", "Closed", "By appointment", "Confirm first", "Outside area"]) {
    assert.ok(html.includes(text), text)
  }
  assert.doesNotMatch(html, /<script|<iframe|https?:\/\//)
})

test("address markup is opt-in, keeps leading zeroes and escapes embedded markup", () => {
  const name = "Juniper </script><script> Shop"
  const html = render(<BusinessLocation structuredData name={name} address={address} />)
  assert.equal(html.split("</script>").length, 2)
  const match = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)
  assert.ok(match)
  const data = JSON.parse(match[1]!)
  assert.equal(data.name, name)
  assert.equal(data.address.postalCode, address.zip)
  assert.equal(data.address.addressLocality, address.city)
  assert.equal(data.address.addressCountry, "US")
  for (const zip of ["", "4101"]) {
    assert.doesNotMatch(render(<BusinessLocation structuredData name={name} address={{ ...address, zip }} />), /<script/)
  }
})

test("branch calendar dates and 12-hour labels survive server time zone changes", () => {
  const html = schedule({ ...sample, status: "open", opens: "00:00", closes: "12:30" })
  assert.match(html, /Jan 1, 2027/)
  assert.match(html, /12:00 AM/)
  assert.match(html, /12:30 PM/)
})

test("undefined and conflicting hours cannot imply a definite opening or closure", () => {
  const closed = { ...sample, status: "closed" } as const
  const open = { ...sample, status: "open", opens: "09:00", closes: "16:00" } as const
  for (const html of [
    schedule(), schedule(closed, open), schedule({ ...open, closes: "25:00" }),
    schedule({ ...open, closes: "02:00" }), schedule({ ...closed, date: "2026-02-29" }),
    render(<HolidayHours timeZoneLabel="" dates={[open]} />),
  ]) {
    assert.match(html, /Hours unconfirmed/)
    assert.doesNotMatch(html, /Closed|9:00 AM/)
  }
})

test("year zero cannot produce a misleading closure on January 1", () => {
  const html = schedule({ ...sample, status: "closed", date: "0000-01-01" })
  assert.match(html, /Date unconfirmed/)
  assert.match(html, /Hours unconfirmed/)
  assert.doesNotMatch(html, /Closed|<time/)
})

test("duplicate service areas request confirmation", () => {
  const html = render(<ServiceArea service="Repair" areas={[
    { place: "Portland, ME", coverage: "served" },
    { place: " portland, me ", coverage: "outside" }
  ]} />)
  assert.match(html, /Confirm first/)
  assert.doesNotMatch(html, /Served|Outside area/)
})

test("extra spaces, nonbreaking spaces and tabs cannot hide conflicting service coverage", () => {
  const html = render(<ServiceArea service="Repair" areas={[
    { place: "South Portland, ME", coverage: "served" },
    { place: " south\u00a0  portland,\tme ", coverage: "outside" }
  ]} />)
  assert.equal(html.match(/Confirm first/g)?.length, 2)
  assert.doesNotMatch(html, /Served|Outside area/)
})

test("both catalogs agree and each distributed file exactly matches its source", () => {
  const read = (path: string) => readFileSync(path, "utf8")
  const index = JSON.parse(read("registry.json"))
  assert.deepEqual(index, JSON.parse(read("r/registry.json")))
  assert.equal(index.items.length, 3)
  for (const item of index.items) {
    assert.ok(!("content" in item.files[0]))
    const payload = JSON.parse(read("r/" + item.name + ".json"))
    assert.equal(payload.files[0].content, read(item.files[0].path))
  }
})
