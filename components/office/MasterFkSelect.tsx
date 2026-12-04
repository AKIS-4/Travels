"use client";

type Option = {
  id: number;
  label: string;
};

type Props = {
  label: string;
  valueId: number | null | undefined;
  valueLabel?: string;
  options: Option[];
  loading?: boolean;
  required?: boolean;
  allowEmpty?: boolean;
  emptyLabel?: string;
  className?: string;
  onChange: (id: number | null, label: string) => void;
};

const inputClass =
  "h-10 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm text-stone-900 outline-none transition focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10";

export default function MasterFkSelect({
  label,
  valueId,
  valueLabel = "",
  options,
  loading = false,
  required = false,
  allowEmpty = true,
  emptyLabel = "Select…",
  className,
  onChange,
}: Props) {
  const matched =
    valueId != null
      ? options.find((opt) => opt.id === valueId)
      : options.find((opt) => opt.label === valueLabel);
  const selectValue =
    matched != null
      ? String(matched.id)
      : valueId != null
        ? String(valueId)
        : "";

  return (
    <label className={`block space-y-1.5 ${className || ""}`}>
      <span className="text-xs font-medium text-stone-500">{label}</span>
      <select
        required={required}
        className={inputClass}
        disabled={loading}
        value={selectValue}
        onChange={(e) => {
          const raw = e.target.value;
          if (!raw) {
            onChange(null, "");
            return;
          }
          const id = Number(raw);
          const opt = options.find((item) => item.id === id);
          onChange(opt ? opt.id : null, opt ? opt.label : "");
        }}
      >
        {allowEmpty && <option value="">{emptyLabel}</option>}
        {matched == null && valueId != null && (
          <option value={String(valueId)}>
            {valueLabel || `Saved #${valueId}`} (missing master)
          </option>
        )}
        {options.map((opt) => (
          <option key={opt.id} value={String(opt.id)}>
            {opt.label}
          </option>
        ))}
      </select>
      {loading && (
        <span className="text-[11px] text-stone-400">Loading list…</span>
      )}
    </label>
  );
}
