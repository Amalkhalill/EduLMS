export const teacherHeader = {
  title: "Overview",
  subtitle: "Here's what's happening with your classes today.",

};
export const teacherMenu = [
  {
    id: 1,
    title: "Dashboard",
    path: "/dashboard",
    icon: "dashboard",
  },
  
  {
  id: 10,
  title: "Students",
  path: "/dashboard/users",
  icon: "users",
},
  {
    id: 3,
    title: "My Classes",
    path: "/dashboard/classes",
    icon: "classes",
  },
  {
  id: 6,
  title: "Assessments",
  path: "/dashboard/assessments",
  icon: "assignments",
},
  {
  id: 11,
  title: "Subjects",
  icon: "subjects",
  children: [
    {
      id: 111,
      title: "Subjects",
      path: "/dashboard/subjects",
    },
    {
      id: 112,
      title: "Class Subjects",
      path: "/dashboard/class-subjects",
      icon: "classSubjects",
    },
  ],
},
  {
    id: 4,
    title: "Timetable",
    path: "/dashboard/timetable",
    icon: "timetable",
  },
  {
    id: 5,
    title: "Attendance",
    path: "/dashboard/attendance",
    icon: "attendance",
  },
  {
    id: 7,
    title: "Exams & Reports",
    path: "/dashboard/exams",
    icon: "reports",
  },
  {
    id: 8,
    title: "Announcements",
    path: "/dashboard/announcements",
    icon: "announcement",
  },
  {
    id: 9,
    title: "Settings",
    path: "/dashboard/settings",
    icon: "settings",
  },
];

// export const teacherStats = [
//   {
//     id: 1,
//     title: "My Classes",
//     value: "8",
//     growth: "+1",
//     icon: "classes",
//   },
//   {
//     id: 2,
//     title: "My Students",
//     value: "186",
//     growth: "+5%",
//     icon: "students",
//   },
//   {
//     id: 3,
//     title: "Attendance Today",
//     value: "94%",
//     growth: "+2%",
//     icon: "attendance",
//   },
//   {
//     id: 4,
//     title: "Pending Assignments",
//     value: "12",
//     growth: "-3",
//     icon: "assignments",
//   },
// ];
// export const teacherClasses = [
//   {
//     id: 1,
//     subject: "Mathematics",
//     className: "Grade 9",
//     time: "09:00 AM - 10:00 AM",
//     room: "Room 101",
//   },
//   {
//     id: 2,
//     subject: "Physics",
//     className: "Grade 10",
//     time: "11:00 AM - 12:00 PM",
//     room: "Room 204",
//   },
//   {
//     id: 3,
//     subject: "Mathematics",
//     className: "Grade 8",
//     time: "02:00 PM - 03:00 PM",
//     room: "Room 105",
//   },
// ];

// export const teacherAssignments = [
//   {
//     id: 1,
//     title: "Grade 9 Mathematics Assignment",
//     dueDate: "Today",
//     submissions: "24 / 30",
//   },
//   {
//     id: 2,
//     title: "Physics Chapter 4 Quiz",
//     dueDate: "Tomorrow",
//     submissions: "18 / 25",
//   },
//   {
//     id: 3,
//     title: "Algebra Practice",
//     dueDate: "Friday",
//     submissions: "30 / 30",
//   },
// ];

// export const teacherRecentActivity = [
//   {
//     id: 1,
//     title: "Attendance marked for Grade 9",
//     time: "10 mins ago",
//   },
//   {
//     id: 2,
//     title: "Assignment submitted by Ahmed",
//     time: "30 mins ago",
//   },
//   {
//     id: 3,
//     title: "New announcement published",
//     time: "2 hours ago",
//   },
// ];