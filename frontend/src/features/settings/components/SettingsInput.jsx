const SettingsInput = ({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}) => {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-lg border px-3 py-2 outline-none focus:border-indigo-500"
      />
    </div>
  );
};

export default SettingsInput;