import { useId, useState } from "react";

const CUSTOM_SENTINEL = "__CUSTOM__";

/**
 * Styled Admin CMS dropdown with an optional custom free-text fallback.
 */
export default function SelectOrCustom({
  label,
  value = "",
  onChange,
  options = [],
  placeholder = "Enter custom value...",
  allowCustom = true,
  className = "",
}) {
  const selectId = useId();
  const customInputId = `${selectId}-custom`;
  const normalized = options.map((opt) =>
    typeof opt === "string" ? { label: opt, value: opt } : opt
  );
  const presetValues = normalized.map((o) => o.value);
  const isPreset = presetValues.includes(value);
  const [customActive, setCustomActive] = useState(false);

  const showCustom =
    allowCustom && (customActive || (Boolean(value) && !isPreset));
  const selectValue = showCustom ? CUSTOM_SENTINEL : isPreset ? value : "";

  const handleSelectChange = (e) => {
    const next = e.target.value;
    if (next === CUSTOM_SENTINEL) {
      setCustomActive(true);
      if (isPreset) {
        onChange("");
      }
      return;
    }
    setCustomActive(false);
    onChange(next);
  };

  return (
    <div className={className}>
      {label ? (
        <label
          htmlFor={selectId}
          className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-[#EAE4D5]/70"
        >
          {label}
        </label>
      ) : null}
      <select
        id={selectId}
        value={selectValue}
        onChange={handleSelectChange}
        className="w-full border border-white/15 bg-[#0e0f12] px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
      >
        {!isPreset && !showCustom ? (
          <option value="" disabled>
            Select an option...
          </option>
        ) : null}
        {normalized.map((opt) => (
          <option
            key={opt.value}
            value={opt.value}
            className="bg-[#0e0f12] text-[#EAE4D5]"
          >
            {opt.label}
          </option>
        ))}
        {allowCustom ? (
          <option
            value={CUSTOM_SENTINEL}
            className="bg-[#0e0f12] text-[#E8470A]"
          >
            Custom...
          </option>
        ) : null}
      </select>
      {showCustom ? (
        <input
          id={customInputId}
          type="text"
          aria-label={label ? `${label} (custom value)` : placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="mt-2 w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] placeholder:text-[#EAE4D5]/55 outline-none focus:border-[#E8470A]"
        />
      ) : null}
    </div>
  );
}
