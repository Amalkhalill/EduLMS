import { NavLink } from "react-router-dom";

const settingsLinks = [
  {
    name: "General",
    path: "general",
  },
  {
    name: "Authentication",
    path: "authentication",
  },
  {
    name: "Email",
    path: "email",
  },
  {
    name: "Notifications",
    path: "notifications",
  },
  {
    name: "Security",
    path: "security",
  },
  {
    name: "Platform",
    path: "platform",
  },
];

const SettingsSidebar = () => {
  return (
    <div className="w-64 border-r bg-white p-4">
      <h2 className="mb-4 text-lg font-semibold">Settings</h2>

      <nav className="space-y-1">
        {settingsLinks.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `block rounded-lg px-4 py-2 text-sm ${
                isActive
                  ? "bg-indigo-50 font-medium text-indigo-600"
                  : "text-gray-600 hover:bg-gray-50"
              }`
            }
          >
            {link.name}
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default SettingsSidebar;