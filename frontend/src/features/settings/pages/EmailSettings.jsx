import SettingsSection from "../components/SettingsSection";
import SettingsInput from "../components/SettingsInput";
import { useState } from "react";

const EmailSettings = () => {
  const [settings, setSettings] = useState({
    provider: "SMTP",
    host: "",
    port: "587",
    username: "",
    password: "",
    fromName: "LMS Platform",
    fromEmail: "",
  });

  const update = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">

      <div>
        <h1 className="text-2xl font-bold">
          Email Settings
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Configure transactional email delivery.
        </p>
      </div>

      <SettingsSection
        title="Email Provider"
        description="Configure the service used to send emails."
      >
        <div>
          <label className="mb-2 block text-sm font-medium">
            Provider
          </label>

          <select
            value={settings.provider}
            onChange={(e) => update("provider", e.target.value)}
            className="w-full rounded-lg border px-3 py-2"
          >
            <option>SMTP</option>
            <option>Resend</option>
            <option>SendGrid</option>
          </select>
        </div>

        <SettingsInput
          label="SMTP Host"
          value={settings.host}
          onChange={(e) => update("host", e.target.value)}
        />

        <SettingsInput
          label="SMTP Port"
          value={settings.port}
          onChange={(e) => update("port", e.target.value)}
        />

        <SettingsInput
          label="Username"
          value={settings.username}
          onChange={(e) => update("username", e.target.value)}
        />

        <SettingsInput
          label="Password"
          type="password"
          value={settings.password}
          onChange={(e) => update("password", e.target.value)}
        />
      </SettingsSection>

      <SettingsSection
        title="Sender Information"
        description="Information users see when receiving emails."
      >
        <SettingsInput
          label="From Name"
          value={settings.fromName}
          onChange={(e) => update("fromName", e.target.value)}
        />

        <SettingsInput
          label="From Email"
          type="email"
          value={settings.fromEmail}
          onChange={(e) => update("fromEmail", e.target.value)}
        />
      </SettingsSection>

      <button className="rounded-lg bg-indigo-600 px-4 py-2 text-white">
        Save Changes
      </button>
    </div>
  );
};

export default EmailSettings;