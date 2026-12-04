type Props<T extends string> = {
  legend: string;
  hint?: string;
  name: string;
  /** Value-to-label map, shown in insertion order. */
  options: Record<T, string>;
} & (
  | { multiple?: false; value: T; onChange: (value: T) => void }
  | { multiple: true; value: T[]; onChange: (value: T[]) => void }
);

export default function OptionGroup<T extends string>(props: Props<T>) {
  const { legend, hint, name, options } = props;

  function isChecked(option: T) {
    return props.multiple
      ? props.value.includes(option)
      : props.value === option;
  }

  function select(option: T) {
    if (!props.multiple) {
      props.onChange(option);
    } else if (props.value.includes(option)) {
      props.onChange(props.value.filter((item) => item !== option));
    } else {
      props.onChange([...props.value, option]);
    }
  }

  return (
    <fieldset>
      <legend className="font-semibold">{legend}</legend>
      {hint && <p className="text-sm text-muted">{hint}</p>}
      <div className="mt-2 flex flex-wrap gap-2">
        {(Object.keys(options) as T[]).map((option) => (
          <label key={option} className="cursor-pointer">
            <input
              type={props.multiple ? "checkbox" : "radio"}
              name={name}
              value={option}
              checked={isChecked(option)}
              onChange={() => select(option)}
              className="peer sr-only"
            />
            <span className="flex min-h-11 items-center rounded-full border border-line bg-white px-4 peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand">
              {options[option]}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
