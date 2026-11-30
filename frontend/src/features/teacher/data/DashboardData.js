
export const teacherData = {
  name: "Sarah Ahmed",
  role: "Senior Teacher",
  email: "sarah@edulms.com",
  stats: [
    { title: "My Classes", value: 4, icon: "🏫", color: "blue" },
    { title: "My Students", value: 124, icon: "👨‍🎓", color: "purple" },
    { title: "Subjects", value: 5, icon: "📚", color: "green" },
    { title: "Pending Grading", value: 18, icon: "📝", color: "orange" }
  ],
  classes: [
    { id: 1, name: "Class 8-A", subject: "Mathematics", students: 32 },
    { id: 2, name: "Class 9-B", subject: "Mathematics", students: 28 },
    { id: 3, name: "Class 10-A", subject: "Physics", students: 34 },
    { id: 4, name: "Class 7-C", subject: "Science", students: 30 }
  ],
  assessments: [
    { id: 1, title: "Algebra Assignment", class: "Class 8-A", type: "Assignment", due: "Nov 26, 2026", status: "Active" },
    { id: 2, title: "Physics Quiz", class: "Class 10-A", type: "Quiz", due: "Nov 27, 2026", status: "Active" },
    { id: 3, title: "Science Project", class: "Class 7-C", type: "Project", due: "Nov 29, 2026", status: "Draft" }
  ],
  activities: [
    { id: 1, text: "Ali submitted Algebra Assignment", time: "10 minutes ago" },
    { id: 2, text: "Sara completed Physics Quiz", time: "30 minutes ago" },
    { id: 3, text: "Ahmed submitted Science Project", time: "1 hour ago" }
  ]
};

export const studentData = {
  name: "Ali Hassan",
  role: "Student",
  email: "ali@student.com",
  stats: [
    { title: "My Subjects", value: 6, icon: "📚", color: "blue" },
    { title: "Pending Tasks", value: 3, icon: "📝", color: "orange" },
    { title: "Completed", value: 12, icon: "✅", color: "green" },
    { title: "Average Grade", value: "85%", icon: "📊", color: "purple" }
  ],
  classes: [
    { id: 1, name: "Class 9-B", subject: "Mathematics", teacher: "Sarah Ahmed" },
    { id: 2, name: "Class 9-B", subject: "English", teacher: "John Smith" },
    { id: 3, name: "Class 9-B", subject: "Physics", teacher: "David Khan" }
  ],
  assessments: [
    { id: 1, title: "Algebra Assignment", subject: "Mathematics", due: "Nov 26, 2026", status: "Pending" },
    { id: 2, title: "Physics Quiz", subject: "Physics", due: "Nov 27, 2026", status: "Pending" },
    { id: 3, title: "English Essay", subject: "English", due: "Nov 20, 2026", status: "Submitted" }
  ],
  activities: [
    { id: 1, text: "Your Mathematics assignment is due soon", time: "Today" },
    { id: 2, text: "Your English Essay has been submitted", time: "Yesterday" },
    { id: 3, text: "Physics Quiz result has been released", time: "2 days ago" }
  ]
};

