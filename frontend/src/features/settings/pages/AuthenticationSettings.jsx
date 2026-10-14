import { useState } from "react";
import SettingsSection from "../components/SettingsSection";
import SettingsToggle from "../components/SettingsToggle";

const AuthenticationSettings = () => {
  const [settings, setSettings] = useState({
    allowPasswordLogin: true,
    allowGoogleLogin: false,
    requireEmailVerification: true,
    allowRememberMe: true,
    forcePasswordChange: false,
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
          Authentication Settings
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Configure how users authenticate with the platform.
        </p>
      </div>

      <SettingsSection
        title="Login Methods"
        description="Choose which authentication methods are available."
      >
        <SettingsToggle
          label="Password Login"
          enabled={settings.allowPasswordLogin}
          onChange={(v) => update("allowPasswordLogin", v)}
        />

        <SettingsToggle
          label="Google Login"
          enabled={settings.allowGoogleLogin}
          onChange={(v) => update("allowGoogleLogin", v)}
        />

        <SettingsToggle
          label="Remember Me"
          description="Allow users to keep their session active."
          enabled={settings.allowRememberMe}
          onChange={(v) => update("allowRememberMe", v)}
        />
      </SettingsSection>

      <SettingsSection
        title="Account Security"
        description="Additional authentication requirements."
      >
        <SettingsToggle
          label="Require Email Verification"
          enabled={settings.requireEmailVerification}
          onChange={(v) =>
            update("requireEmailVerification", v)
          }
        />

        <SettingsToggle
          label="Force Password Change"
          description="Require users to change their password when necessary."
          enabled={settings.forcePasswordChange}
          onChange={(v) =>
            update("forcePasswordChange", v)
          }
        />
      </SettingsSection>

      <button className="rounded-lg bg-indigo-600 px-4 py-2 text-white">
        Save Changes
      </button>
    </div>
  );
};

export default AuthenticationSettings;