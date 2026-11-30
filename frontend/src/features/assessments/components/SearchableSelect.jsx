import { useMemo, useRef, useState } from "react";

import styles from "./SearchableSelect.module.css";

// options: [{ value, label, disabled?, hint? }]
function SearchableSelect({
  options,
  value,
  onChange,
  placeholder = "Select",
  disabled = false,
  clearable = false,
  emptyText = "No results",
}) {
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");
  const inputRef = useRef(null);

  const selected = options.find((option) => option.value === value);

  const shown = useMemo(() => {
    const text = term.trim().toLowerCase();

    return text
      ? options.filter((option) => option.label.toLowerCase().includes(text))
      : options;
  }, [options, term]);

  const choose = (option) => {
    if (option.disabled) return;

    onChange(option.value);
    setOpen(false);
    setTerm("");
    inputRef.current?.blur(); // so the next click can open the list again
  };

  const clear = (event) => {
    event.preventDefault();
    onChange("");
    setTerm("");
    setOpen(false);
  };

  return (
    <div className={styles.combo}>
      <input
        ref={inputRef}
        className={styles.input}
        autoComplete="off"
        disabled={disabled}
        placeholder={placeholder}
        value={open ? term : selected?.label || ""}
        onFocus={() => {
          setOpen(true);
          setTerm("");
        }}
        onClick={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onChange={(event) => {
          setTerm(event.target.value);
          setOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") inputRef.current?.blur();
        }}
      />

      {clearable && value && !disabled && (
        <button
          type="button"
          className={styles.clear}
          onMouseDown={clear}
          aria-label="Clear selection"
        >
          ×
        </button>
      )}

      {open && (
        <ul className={styles.list}>
          {shown.length === 0 && <li className={styles.empty}>{emptyText}</li>}

          {shown.map((option) => (
            <li
              key={option.value}
              className={option.disabled ? styles.optionDisabled : ""}
              onMouseDown={(event) => {
                event.preventDefault();
                choose(option);
              }}
            >
              {option.label}
              {option.hint && <small> {option.hint}</small>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default SearchableSelect;