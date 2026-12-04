import { strings } from "@/lib/strings";
import type { TripRequest } from "@/lib/types";

type Props = {
  trip: TripRequest;
  onEdit: () => void;
};

export default function TripSummary({ trip, onEdit }: Props) {
  const { form, summary } = strings;
  const interests = trip.interests
    .map((interest) => strings.interests[interest])
    .join(", ");

  const rows: [string, string | number][] = [
    [form.startLabel, trip.startLocation.name],
    [form.destinationLabel, trip.destination.name || summary.roundTrip],
    [form.daysLabel, trip.days],
    [form.groupLabel, trip.groupSize],
    [form.transportLabel, strings.transport[trip.transport]],
    [form.interestsLabel, interests || summary.noInterests],
    [form.budgetLabel, strings.budget[trip.budget]],
  ];

  return (
    <section className="space-y-4">
      <h1 className="text-xl font-bold">{summary.heading}</h1>
      <p className="text-sm text-muted">{summary.note}</p>

      <dl className="divide-y divide-line rounded-xl border border-line bg-white">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 px-4 py-3">
            <dt className="text-muted">{label}</dt>
            <dd className="min-w-0 text-right font-semibold wrap-break-word">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <details className="rounded-xl border border-line bg-white px-4">
        <summary className="cursor-pointer py-3">{summary.rawData}</summary>
        <pre className="overflow-x-auto pb-3 text-sm">
          {JSON.stringify(trip, null, 2)}
        </pre>
      </details>

      <button
        type="button"
        onClick={onEdit}
        className="min-h-12 w-full rounded-xl border border-brand text-lg font-semibold text-brand"
      >
        {summary.edit}
      </button>
    </section>
  );
}
