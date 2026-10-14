import { useState } from "react";
import SettingsSection from "../components/SettingsSection";
import SettingsToggle from "../components/SettingsToggle";

const NotificationSettings = () => {
  const [settings, setSettings] = useState({
    email: true,
    push: true,
    inApp: true,
    assignment: true,
    enrollment: true,
    announcements: true,
    security: true,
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
          Notification Settings
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Configure platform notification behavior.
        </p>
      </div>

      <SettingsSection
        title="Notification Channels"
        description="Choose which channels are enabled."
      >
        <SettingsToggle
          label="Email Notifications"
          enabled={settings.email}
          onChange={(v) => update("email", v)}
        />

        <SettingsToggle
          label="Push Notifications"
          enabled={settings.push}
          onChange={(v) => update("push", v)}
        />

        <SettingsToggle
          label="In-App Notifications"
          enabled={settings.inApp}
          onChange={(v) => update("inApp", v)}
        />
      </SettingsSection>

      <SettingsSection
        title="Notification Events"
        description="Choose which events trigger notifications."
      >
        <SettingsToggle
          label="Assignment Notifications"
          enabled={settings.assignment}
          onChange={(v) => update("assignment", v)}
        />

        <SettingsToggle
          label="Enrollment Notifications"
          enabled={settings.enrollment}
          onChange={(v) => update("enrollment", v)}
        />

        <SettingsToggle
          label="Announcements"
          enabled={settings.announcements}
          onChange={(v) => update("announcements", v)}
        />

        <SettingsToggle
          label="Security Alerts"
          enabled={settings.security}
          onChange={(v) => update("security", v)}
        />
      </SettingsSection>

      <button className="rounded-lg bg-indigo-600 px-4 py-2 text-white">
        Save Changes
      </button>
    </div>
  );
};

export default NotificationSettings;