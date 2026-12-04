import { strings } from "@/lib/strings";

type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
};

const buttonClass =
  "size-12 rounded-full border border-line bg-white text-2xl leading-none disabled:opacity-40";

export default function NumberStepper({
  label,
  value,
  min,
  max,
  onChange,
}: Props) {
  return (
    <div role="group" aria-label={label}>
      <p className="font-semibold">{label}</p>
      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          className={buttonClass}
          aria-label={`${strings.form.decrease}: ${label}`}
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
        >
          −
        </button>
        <output className="min-w-8 text-center text-xl font-semibold">
          {value}
        </output>
        <button
          type="button"
          className={buttonClass}
          aria-label={`${strings.form.increase}: ${label}`}
          disabled={value >= max}
          onClick={() => onChange(value + 1)}
        >
          +
        </button>
      </div>
    </div>
  );
}
