// Sidebar Menu
export const superAdminMenu = [
  {
    id: 1,
    title: "Dashboard",
    path: "/dashboard",
    icon: "dashboard",
  },
  {
    id: 2,
    title: "Schools",
    path: "/dashboard/schools",
    icon: "school",
  },
  {
    id: 32,
    title: "Classes",
    path: "/dashboard/classes",
    icon: "classes",
  },
  {
  id: 99,
  title: "Assessments",
  path: "/dashboard/assessments",
  icon: "assignments",
},
  {
  id: 34,
  title: "Subjects",
  icon: "subjects",
  children: [
    {
      id: 341,
      title: "Subjects",
      path: "/dashboard/subjects",
    },
    {
      id: 342,
      title: "Class Subjects",
      path: "/dashboard/class-subjects",
      icon: "classSubjects",
    },
  ],
},
{
    id: 100,
    title: "Announcements",
    path: "/dashboard/announcements",
    icon: "announcement",
  },
  {
    id: 3,
    title: "Billing",
    path: "/dashboard/billing",
    icon: "billing",
  },
  
  {
  id: "users",
  title: "Users",
  path: "/dashboard/users",
  icon: "users",
},
  {
    id: 5,
    title: "Settings",
    path: "/dashboard/settings",
    icon: "settings",
  },
  {
    id: 6,
    title: "Logs",
    path: "/dashboard/logs",
    icon: "logs",
  },
];
export const superAdminHeader = {
  title: "Overview",
  subtitle: "Manage schools, subscriptions, and platform operations.",
  
};


// export const superAdminRecentSchools = [
//   {
//     id: 1,
//     school: "ABC Public School",
//     admin: "Ali Khan",
//     students: 520,
//     plan: "Premium",
//     status: "Active",
//     createdAt: "01 Aug 2026",
//   },
//   {
//     id: 2,
//     school: "City High School",
//     admin: "Sara Noor",
//     students: 410,
//     plan: "Standard",
//     status: "Pending",
//     createdAt: "03 Aug 2026",
//   },
//   {
//     id: 3,
//     school: "Future Academy",
//     admin: "Ahmed Ali",
//     students: 310,
//     plan: "Premium",
//     status: "Suspended",
//     createdAt: "05 Aug 2026",
//   },
//   {
//     id: 4,
//     school: "Bright Star School",
//     admin: "Fatima Hassan",
//     students: 275,
//     plan: "Basic",
//     status: "Active",
//     createdAt: "08 Aug 2026",
//   },
// ];

// // Chart Data
// export const superAdminTenantGrowth = [
//   { month: "Jan", schools: 15 },
//   { month: "Feb", schools: 22 },
//   { month: "Mar", schools: 28 },
//   { month: "Apr", schools: 35 },
//   { month: "May", schools: 42 },
//   { month: "Jun", schools: 50 },
//   { month: "Jul", schools: 58 },
// ];