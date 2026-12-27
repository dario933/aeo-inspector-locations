import { BusinessLocation } from "../components/business-location"
import { HolidayHours } from "../components/holiday-hours"
import { ServiceArea } from "../components/service-area"

// Fictional example. Leave structuredData off until a real location is approved.
export default function Branch() {
  return (
    <BusinessLocation
      name="Juniper Cycle Works"
      address={{ street: "14 Example Lane", city: "Portland", state: "ME", zip: "04101" }}
      details="Workshop entrance on the courtyard side."
    >
      <HolidayHours
        timeZoneLabel="Local time in Portland, Maine (Eastern)"
        dates={[
          { date: "2026-12-31", occasion: "New Year’s Eve", status: "open", opens: "09:00", closes: "13:00" },
          { date: "2027-01-01", occasion: "New Year’s Day", status: "closed" },
          { date: "2027-01-02", occasion: "Workshop pickup", status: "appointment" },
        ]}
      />
      <ServiceArea
        service="Bike delivery"
        areas={[
          { place: "Portland, ME 04101", coverage: "served" },
          { place: "South Portland, ME", coverage: "confirm", note: "Delivery depends on the route." },
          { place: "Freeport, ME", coverage: "outside" },
        ]}
      />
    </BusinessLocation>
  )
}
