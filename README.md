# AEO Inspector · US location components

**Can someone find the right branch, check holiday hours and confirm delivery without opening a map?** These three React components put the answers in the page text. Use one component or combine them as a branch card.

| Component | Example customer question | Source |
| --- | --- | --- |
| `BusinessLocation` | Is this the Portland, Maine shop? | [Name and address](components/business-location.tsx) |
| `HolidayHours` | Can I pick up my bike on January 2? | [Dated exceptions](components/holiday-hours.tsx) |
| `ServiceArea` | Do you deliver to South Portland? | [Coverage and exclusions](components/service-area.tsx) |

[Complete fictional example](examples/branch.tsx) · [Source registry](registry.json) · [Hosted registry](https://raw.githubusercontent.com/dario933/aeo-inspector-locations/main/r/registry.json) · [MIT license](LICENSE)

![A fictional Portland bike shop with holiday closures, appointment-only pickup and three delivery areas](examples/branch.png)

## Install

Start with a React and TypeScript project configured for [shadcn/ui](https://ui.shadcn.com/docs/installation) and Tailwind CSS. The components use the project's existing theme tokens. No API keys, browser state, tracking code or additional runtime packages are required.

Install directly from the [GitHub registry](https://ui.shadcn.com/docs/registry/github).

```sh
npx shadcn@4.24.1 add dario933/aeo-inspector-locations/business-location dario933/aeo-inspector-locations/holiday-hours dario933/aeo-inspector-locations/service-area
```

Alternatively, merge this entry into your existing `components.json` under `registries`. It works independently of the public directory.

```json
{
  "registries": {
    "@aeo-inspector": "https://raw.githubusercontent.com/dario933/aeo-inspector-locations/main/r/{name}.json"
  }
}
```

```sh
npx shadcn@4.24.1 search @aeo-inspector -q holiday
npx shadcn@4.24.1 add @aeo-inspector/business-location @aeo-inspector/holiday-hours @aeo-inspector/service-area
```

For an assistant with the [shadcn MCP server](https://ui.shadcn.com/docs/mcp) and this registry configured, try the following request.

> Find the holiday hours and service area components in @aeo-inspector. Show me the source before installing. Use only approved branch details. Mark any missing holiday schedule as unconfirmed.

## Show an exception

Adjust the import to match your project's components alias.

```tsx
import { HolidayHours } from "@/components/holiday-hours"

export function PickupSchedule() {
  return (
    <HolidayHours
      heading="Pickup hours"
      timeZoneLabel="Portland, Maine (Eastern)"
      dates={[
        { date: "2026-12-31", occasion: "New Year’s Eve", status: "open", opens: "09:00", closes: "13:00" },
        { date: "2027-01-01", occasion: "New Year’s Day", status: "closed" },
        { date: "2027-01-02", occasion: "Workshop pickup", status: "appointment" },
      ]}
    />
  )
}
```

## Before publishing a branch

- **Address.** Supply a public US street address with a two-letter uppercase state code and a string ZIP code to retain leading zeroes. Leave `structuredData` off for examples, service-only businesses and pages with an existing business entity. On a verified storefront page, setting it to `true` emits [LocalBusiness JSON-LD](https://developers.google.com/search/docs/appearance/structured-data/local-business) using only the displayed name and address. The component checks field shape. Your team verifies accuracy, public visibility and business eligibility.
- **Dates.** Use local `YYYY-MM-DD` dates and one same-day interval in 24-hour `HH:mm` format per date. The status may be `open`, `closed`, `appointment` or `unconfirmed`. Times stay in the supplied branch time zone. Duplicate dates, blank zone labels and invalid or overnight intervals display unconfirmed hours. Use separate copy for split or overnight schedules. The component makes no assumptions about dates you omit.
- **Service boundaries.** Give each place its city and state and add ZIP codes where coverage varies. Choose `served`, `confirm` or `outside` for each place. A repeated label prompts a coverage check. Reconcile overlapping territories with the business before publishing.
- **Delivery.** Use static or server rendering if the answers must be present in the initial HTML. Check a published page with scripts off, search for the location and confirm the dates against the original schedule. Neither structured data nor visible text guarantees a ranking or a citation.

Agencies can document the evidence in the [free AEO Inspector assessment](https://aeoinspector.com/for-agencies?utm_source=placement-2038). This optional documentation link includes a referral label. Installed components never contact AEO Inspector.

## Rebuild and test

Use a current Node.js release supported by the shadcn CLI. Run these commands in a clean checkout.

```sh
npm ci --ignore-scripts
npm run build
npm run typecheck
npm run lint
npm test
```

Edit the source in `components/` and the catalog in `registry.json`. Rebuild `r/` before committing. The tests compare the two indexes and every distributed file against its source, render the sample, check markup escaping, and cover missing and contradictory information.

Copyright © 2026 Orion CMD LLC. Released under the [MIT license](LICENSE).
