import { useState } from "react";
import SettingsSection from "../components/SettingsSection";
import SettingsInput from "../components/SettingsInput";
import SettingsToggle from "../components/SettingsToggle";

const SecuritySettings = () => {
  const [settings, setSettings] = useState({
    minPasswordLength: 8,
    maxLoginAttempts: 5,
    lockoutDuration: 15,
    sessionTimeout: 30,
    require2FA: false,
    loginAlerts: true,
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
          Security Settings
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Manage platform security policies.
        </p>
      </div>

      <SettingsSection
        title="Password Policy"
        description="Define password requirements."
      >
        <SettingsInput
          label="Minimum Password Length"
          type="number"
          value={settings.minPasswordLength}
          onChange={(e) =>
            update("minPasswordLength", e.target.value)
          }
        />
      </SettingsSection>

      <SettingsSection
        title="Login Protection"
        description="Protect accounts from repeated failed login attempts."
      >
        <SettingsInput
          label="Max Login Attempts"
          type="number"
          value={settings.maxLoginAttempts}
          onChange={(e) =>
            update("maxLoginAttempts", e.target.value)
          }
        />

        <SettingsInput
          label="Lockout Duration (minutes)"
          type="number"
          value={settings.lockoutDuration}
          onChange={(e) =>
            update("lockoutDuration", e.target.value)
          }
        />
      </SettingsSection>

      <SettingsSection
        title="Session Security"
      >
        <SettingsInput
          label="Session Timeout (minutes)"
          type="number"
          value={settings.sessionTimeout}
          onChange={(e) =>
            update("sessionTimeout", e.target.value)
          }
        />

        <SettingsToggle
          label="Require Two-Factor Authentication"
          enabled={settings.require2FA}
          onChange={(v) => update("require2FA", v)}
        />

        <SettingsToggle
          label="Login Security Alerts"
          enabled={settings.loginAlerts}
          onChange={(v) => update("loginAlerts", v)}
        />
      </SettingsSection>

      <button className="rounded-lg bg-indigo-600 px-4 py-2 text-white">
        Save Changes
      </button>
    </div>
  );
};

export default SecuritySettings;