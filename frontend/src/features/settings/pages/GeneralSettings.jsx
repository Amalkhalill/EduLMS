import { useState } from "react";
import SettingsSection from "../components/SettingsSection";
import SettingsInput from "../components/SettingsInput";
import SettingsToggle from "../components/SettingsToggle";

const GeneralSettings = () => {
  const [settings, setSettings] = useState({
    platformName: "LMS Platform",
    supportEmail: "support@example.com",
    contactNumber: "",
    timezone: "UTC+05:00",
    language: "English",
    dateFormat: "DD MMM YYYY",

    newSchoolRegistration: true,
    emailNotifications: true,
    maintenanceMode: false,
    adminApproval: true,
    twoFactor: false,

    minPasswordLength: 8,
    sessionTimeout: 30,
    maxLoginAttempts: 5,
    lockoutDuration: 15,
  });

  const updateSetting = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSave = () => {
    console.log("Settings:", settings);

    // Later:
    // API call to backend
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            System Settings
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Configure global platform behavior, authentication,
            email and security.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Save Changes
        </button>
      </div>

      {/* General */}

      <SettingsSection
        title="General Settings"
        description="Basic information about your platform."
      >
        <SettingsInput
          label="Platform Name"
          value={settings.platformName}
          onChange={(e) =>
            updateSetting("platformName", e.target.value)
          }
        />

        <SettingsInput
          label="Support Email"
          type="email"
          value={settings.supportEmail}
          onChange={(e) =>
            updateSetting("supportEmail", e.target.value)
          }
        />

        <SettingsInput
          label="Contact Number"
          value={settings.contactNumber}
          onChange={(e) =>
            updateSetting("contactNumber", e.target.value)
          }
        />

        <div>
          <label className="mb-2 block text-sm font-medium">
            Timezone
          </label>

          <select
            value={settings.timezone}
            onChange={(e) =>
              updateSetting("timezone", e.target.value)
            }
            className="w-full rounded-lg border px-3 py-2"
          >
            <option value="UTC+05:00">
              UTC+05:00 — Lahore
            </option>

            <option value="UTC+08:00">
              UTC+08:00 — Singapore
            </option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Default Language
          </label>

          <select
            value={settings.language}
            onChange={(e) =>
              updateSetting("language", e.target.value)
            }
            className="w-full rounded-lg border px-3 py-2"
          >
            <option>English</option>
            <option>Urdu</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Date Format
          </label>

          <select
            value={settings.dateFormat}
            onChange={(e) =>
              updateSetting("dateFormat", e.target.value)
            }
            className="w-full rounded-lg border px-3 py-2"
          >
            <option>DD MMM YYYY</option>
            <option>MM/DD/YYYY</option>
          </select>
        </div>
      </SettingsSection>

      {/* Platform Controls */}

      <SettingsSection
        title="Platform Controls"
        description="Control how the platform behaves globally."
      >
        <SettingsToggle
          label="New school registration"
          description="Allow new schools to register."
          enabled={settings.newSchoolRegistration}
          onChange={(value) =>
            updateSetting("newSchoolRegistration", value)
          }
        />

        <SettingsToggle
          label="Email notifications"
          description="Enable system email notifications."
          enabled={settings.emailNotifications}
          onChange={(value) =>
            updateSetting("emailNotifications", value)
          }
        />

        <SettingsToggle
          label="Maintenance mode"
          description="Temporarily disable access to the platform."
          enabled={settings.maintenanceMode}
          onChange={(value) =>
            updateSetting("maintenanceMode", value)
          }
        />

        <SettingsToggle
          label="Require admin approval"
          description="Require approval before a school becomes active."
          enabled={settings.adminApproval}
          onChange={(value) =>
            updateSetting("adminApproval", value)
          }
        />

        <SettingsToggle
          label="Two-factor authentication"
          description="Require 2FA for administrator accounts."
          enabled={settings.twoFactor}
          onChange={(value) =>
            updateSetting("twoFactor", value)
          }
        />
      </SettingsSection>

      {/* Security Policy */}

      <SettingsSection
        title="Security Policy"
        description="Configure basic authentication security rules."
      >
        <SettingsInput
          label="Minimum Password Length"
          type="number"
          value={settings.minPasswordLength}
          onChange={(e) =>
            updateSetting("minPasswordLength", e.target.value)
          }
        />

        <SettingsInput
          label="Session Timeout (minutes)"
          type="number"
          value={settings.sessionTimeout}
          onChange={(e) =>
            updateSetting("sessionTimeout", e.target.value)
          }
        />

        <SettingsInput
          label="Max Login Attempts"
          type="number"
          value={settings.maxLoginAttempts}
          onChange={(e) =>
            updateSetting("maxLoginAttempts", e.target.value)
          }
        />

        <SettingsInput
          label="Lockout Duration (minutes)"
          type="number"
          value={settings.lockoutDuration}
          onChange={(e) =>
            updateSetting("lockoutDuration", e.target.value)
          }
        />
      </SettingsSection>

    </div>
  );
};

export default GeneralSettings;