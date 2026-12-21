import { Routes, Route, Navigate } from "react-router-dom";

import PublicLayout from "../layouts/PublicLayout";
import MainLayout from "../layouts/MainLayout";

import Login from "../features/auth/pages/Login";
import SuperAdminLogin from "../features/auth/pages/SuperAdminLogin";
import ForgotPassword from "../features/auth/pages/ForgotPassword";
import ResetPassword from "../features/auth/pages/ResetPassword";
import SetPassword from "../features/auth/pages/SetPassword";
import VerifyEmail from "../features/auth/pages/VerifyEmail";
import NotFound from "../components/common/NotFound";

import DashboardRouter from "../features/dashboard/DashboardRouter";

import ProtectedRoute from "./ProtectedRoute";
import RoleGuard from "./RoleGuard";

import Users from "../features/users/pages/Users";
import AddMember from "../features/users/components/AddMember";
import ProfileSettings from "../features/users/components/ProfileSettings";
import Classs from "../features/classes/pages/Classs";
import CreateClass from "../features/classes/pages/CreateClass";
import EditClass from "../features/classes/pages/EditClass";
import AssignTeacher from "../features/classes/pages/AssignTeacher";
import Timetable from "../features/timetable/pages/Timetable";
import ComingSoon from "../components/common/ComingSoon";
import MyGrades from "../features/grades/pages/MyGrades";
import Gradebook from "../features/grades/pages/Gradebook";
// import Attendance from "../features/attendance/pages/Attendance";
import Exam from "../features/exam/pages/Exam";
import Announcements from "../features/Announcements/pages/Announcements";
import Settings from "../features/settings/pages/Settings";
import School from "../features/school/pages/School";
import Billing from "../features/Billing/pages/Billing";
import SchoolDetails from "../features/school/pages/SchoolDetails";
import EditSchool from "../features/school/pages/EditSchool";
import CreateSchool from "../features/school/pages/CreateSchool";
import Subjects from "../features/subject/pages/Subjects";
import CreateSubject from "../features/subject/pages/CreateSubject";
import EditSubject from "../features/subject/pages/EditSubject";
import ClassSubjects from "../features/classSubjects/pages/ClassSubjects";
import CreateClassSubject from "../features/classSubjects/pages/CreateClassSubject";
import StudentSubjects from "../features/studentSubjects/pages/StudentSubjects";
import EnrollStudent from "../features/studentSubjects/pages/EnrollStudent";
import MySubjects from "../features/studentSubjects/pages/MySubjects";
import Notifications from "../features/notifications/pages/notification";

import Assessments from "../features/assessments/pages/Assessments";
import CreateAssessment from "../features/assessments/pages/CreateAssessment";
import ManageAssessment from "../features/assessments/pages/ManageAssessment";
import AssessmentDetail from "../features/assessments/pages/AssessmentDetail";
import TakeAssessment from "../features/assessments/pages/TakeAssessment";
import MySubmission from "../features/assessments/pages/MySubmission";
import GradeSubmission from "../features/assessments/pages/GradeSubmission";
import MyResults from "../features/assessments/pages/MyResults";
import ProjectGroups from "../features/assessments/pages/ProjectGroups";

import PublicNavbar from "../publicWebsite/components/PublicNavbar/PublicNavbar";
import Home from "../publicWebsite/pages/Home/Home";
import Pricing from "../publicWebsite/pages/Pricing/Pricing";
import RequestDemo from "../publicWebsite/pages/RequestDemo/RequestDemo";
import FAQ from "../publicWebsite/pages/FAQ/FAQ";
import Contact from "../publicWebsite/pages/Contact/Contact";
import About from "../publicWebsite/pages/About/About";
import HowItWorks from "../publicWebsite/pages/Howworks/HowItWorks";
import Features from "../publicWebsite/pages/Features/Features";
import DemoRequests from "../features/demoRequests/pages/demoRequests";
import DemoRequestDetails from "../features/demoRequests/pages/DemoRequestDetails";
import ContactMessageDetails from "../features/contactMessage/pages/ContactMessageDetails";
import ContactMessages from "../features/contactMessage/pages/ContactMessages";

const ALL_ROLES = ["super_admin", "admin", "teacher", "student"];
const ADMINS = ["super_admin", "admin"];
const STAFF = ["super_admin", "admin", "teacher"];

function AppRoutes() {
  return (
    <Routes>
      {/* ================= PUBLIC ROUTES ================= */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/features" element={<Features />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/request-demo" element={<RequestDemo />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/about" element={<About />} />
      </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/super-admin/login" element={<SuperAdminLogin />} />
      <Route path="/public" element={<PublicNavbar />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route path="/verify-email/:token" element={<VerifyEmail />} />
      <Route path="/set-password/:token" element={<SetPassword />} />

      {/* ================= PROTECTED ROUTES ================= */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleGuard allowedRoles={ALL_ROLES} />}>
          <Route path="/dashboard/logs" element={<ComingSoon title="Logs" />} />
          <Route element={<MainLayout />}>
            {/* ---------- common ---------- */}
            <Route path="/dashboard" element={<DashboardRouter />} />
            <Route path="/profile-settings" element={<ProfileSettings />} />
            <Route path="/dashboard/notifications" element={<Notifications />} />
            <Route path="/dashboard/announcements" element={<Announcements />} />
            <Route path="/dashboard/settings" element={<Settings />} />
            <Route path="/dashboard/timetable" element={<Timetable />} />
            {/* <Route path="/dashboard/attendance" element={<Attendance />} /> */}
            <Route path="/dashboard/exams" element={<Exam />} />
            {/* <Route path="/dashboard/fees" element={<Fees />} /> */}
            <Route path="/dashboard/attendance" element={<ComingSoon title="Attendance" />} />
            <Route path="/dashboard/fees" element={<ComingSoon title="Fees" />} />
            <Route path="/dashboard/billing" element={<Billing />} />

            {/* ---------- users ---------- */}
            <Route element={<RoleGuard allowedRoles={STAFF} />}>
              <Route path="/dashboard/users" element={<Users />} />
              <Route path="/users/add" element={<AddMember />} />
              <Route
                path="/dashboard/students"
                element={<Navigate to="/dashboard/users?role=student" replace />}
              />
              <Route
                path="/dashboard/teachers"
                element={<Navigate to="/dashboard/users?role=teacher" replace />}
              />
            </Route>

            {/* ---------- classes ---------- */}
            <Route path="/dashboard/classes" element={<Classs />} />
            <Route element={<RoleGuard allowedRoles={ADMINS} />}>
              <Route path="/dashboard/classes/create" element={<CreateClass />} />
              <Route path="/dashboard/classes/:id/edit" element={<EditClass />} />
              <Route
                path="/dashboard/classes/:id/assign-teacher"
                element={<AssignTeacher />}
              />
              <Route
                path="/dashboard/classes/:id/assign-subject"
                element={<CreateClassSubject />}
              />
            </Route>

            {/* ---------- subjects ---------- */}
            <Route element={<RoleGuard allowedRoles={STAFF} />}>
              <Route path="/dashboard/subjects" element={<Subjects />} />
              <Route path="/dashboard/class-subjects" element={<ClassSubjects />} />
              <Route path="/dashboard/class-subjects/:id/grades" element={<Gradebook />} />
            </Route>
            <Route element={<RoleGuard allowedRoles={ADMINS} />}>
              <Route path="/dashboard/subjects/create" element={<CreateSubject />} />
              <Route path="/dashboard/subjects/:id/edit" element={<EditSubject />} />
            </Route>

            {/* ---------- student subjects ---------- */}
            <Route element={<RoleGuard allowedRoles={STAFF} />}>
              <Route
                path="/dashboard/students/:studentId/subjects"
                element={<StudentSubjects />}
              />
              <Route
                path="/dashboard/students/:studentId/subjects/enroll"
                element={<EnrollStudent />}
              />
            </Route>
            <Route element={<RoleGuard allowedRoles={["student"]} />}>
              <Route path="/dashboard/my-subjects" element={<MySubjects />} />
            </Route>

            {/* ---------- assessments (pehle jaisa) ---------- */}
            <Route path="/dashboard/assessments" element={<Assessments />} />

            <Route element={<RoleGuard allowedRoles={STAFF} />}>
              <Route path="/dashboard/assessments/create" element={<CreateAssessment />} />
              <Route path="/dashboard/assessments/:id/manage" element={<ManageAssessment />} />
              <Route
                path="/dashboard/assessments/:id/submissions/:submissionId/grade"
                element={<GradeSubmission />}
              />
            </Route>

            <Route element={<RoleGuard allowedRoles={["student"]} />}>
              <Route path="/dashboard/assessments/my-results" element={<MyResults />} />
              <Route path="/dashboard/assessments/:id/attempt" element={<TakeAssessment />} />
              <Route path="/dashboard/assessments/:id/submission" element={<MySubmission />} />
              <Route path="/dashboard/my-grades" element={<MyGrades />} />
              <Route
                path="/dashboard/assessments/:id/submission/:submissionId"
                element={<MySubmission />}
              />
            </Route>

            <Route path="/dashboard/assessments/:id" element={<AssessmentDetail />} />
            <Route path="/dashboard/project-groups" element={<ProjectGroups />} />

            {/* ---------- schools (sirf Super Admin) ---------- */}
            <Route element={<RoleGuard allowedRoles={["super_admin"]} />}>
              <Route path="/dashboard/schools" element={<School />} />
              <Route path="/dashboard/schools/create" element={<CreateSchool />} />
              <Route path="/dashboard/schools/:id/edit" element={<EditSchool />} />
              <Route path="/dashboard/schools/:id" element={<SchoolDetails />} />
              <Route path="/dashboard/demo-requests" element={<DemoRequests />} />
              <Route path="/dashboard/demo-requests/:id" element={<DemoRequestDetails />} />
            </Route>

            <Route path="/dashboard/contact-messages" element={<ContactMessages />} />
            <Route path="*" element={<NotFound />} />
            <Route
              path="/dashboard/contact-messages/:id"
              element={<ContactMessageDetails />}
            />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}

export default AppRoutes;



// import { Routes, Route } from "react-router-dom";


// import PublicLayout from "../layouts/PublicLayout";
// import MainLayout from "../layouts/MainLayout";

// import LandingPage from "../pages/LandingPage";

// import Login from "../features/auth/pages/Login";
// import SuperAdminLogin from "../features/auth/pages/SuperAdminLogin";


// import ForgotPassword from "../features/auth/pages/ForgotPassword";
// import ResetPassword from "../features/auth/pages/ResetPassword";

// import DashboardRouter from "../features/dashboard/DashboardRouter";

// import ProtectedRoute from "./ProtectedRoute";
// import RoleGuard from "./RoleGuard";

// // Dashboard Pages
// import Students from "../features/students/pages/Students";
// import Teacher from "../features/teacher/pages/Teacher";
// import Users from "../features/users/pages/Users";
// import Classs from "../features/classes/pages/Classs";
// import CreateClass from "../features/classes/pages/CreateClass";
// import EditClass from "../features/classes/pages/EditClass";
// import AssignTeacher from "../features/classes/pages/AssignTeacher";
// import Timetable from "../features/timetable/pages/Timetable";
// import Attendance from "../features/attendance/pages/Attendance";
// import Exam from "../features/exam/pages/Exam";
// import Fees from "../features/fees/pages/Fees";
// import Announcements from "../features/Announcements/pages/Announcements";
// import Settings from "../features/settings/pages/Settings";

// import AddMember from "../features/users/components/AddMember";
// import SetPassword from "../features/auth/pages/SetPassword";
// import VerifyEmail from "../features/auth/pages/VerifyEmail";
// import School from "../features/school/pages/School";
// import Billing from "../features/Billing/pages/Billing";
// import SchoolDetails from "../features/school/pages/SchoolDetails";
// import EditSchool from "../features/school/pages/EditSchool";
// import CreateSchool from "../features/school/pages/CreateSchool";
// import ProfileSettings from "../features/users/components/ProfileSettings";
// import MySubmission from "../features/assessments/pages/MySubmission";
// import GradeSubmission from "../features/assessments/pages/GradeSubmission";
// import MyResults from "../features/assessments/pages/MyResults";
// import ProjectGroups from "../features/assessments/pages/ProjectGroups";

// import Subjects from "../features/subject/pages/Subjects";
// import CreateSubject from "../features/subject/pages/CreateSubject";
// import EditSubject from "../features/subject/pages/EditSubject";
// import ClassSubjects from "../features/classSubjects/pages/ClassSubjects";
// import CreateClassSubject from "../features/classSubjects/pages/CreateClassSubject";
// import StudentSubjects from "../features/studentSubjects/pages/StudentSubjects";
// import EnrollStudent from "../features/studentSubjects/pages/EnrollStudent";
// // import Assignments from "../features/assignments/pages/Assignments";
// // import CreateAssignment from "../features/assignments/pages/CreateAssignment";
// // import AssignmentDetail from "../features/assignments/pages/AssignmentDetail";
// // import EditAssignment from "../features/assignments/pages/EditAssignment";
// import Notifications from "../features/notifications/pages/notification";
// // import AssignmentSubmissions from "../features/assignments/pages/AssignmentSubmissions";
// // import GradeSubmission from "../features/assignments/pages/GradeSubmission";
// import PublicNavbar from "../publicWebsite/components/PublicNavbar/PublicNavbar";

// import Home from "../publicWebsite/pages/Home/Home";
// import Pricing from "../publicWebsite/pages/Pricing/Pricing";
// import RequestDemo from "../publicWebsite/pages/RequestDemo/RequestDemo";
// import FAQ from "../publicWebsite/pages/FAQ/FAQ";
// import Contact from "../publicWebsite/pages/Contact/Contact";
// // import FeaturesPreview from "../publicWebsite/components/FeaturesPreview/FeaturesPreview";
// import About from "../publicWebsite/pages/About/About";
// import HowItWorks from "../publicWebsite/pages/Howworks/HowItWorks"
// import Features from "../publicWebsite/pages/Features/Features"
// import DemoRequests from "../features/demoRequests/pages/demoRequests";
// import DemoRequestDetails from "../features/demoRequests/pages/DemoRequestDetails";
// import ContactMessageDetails from "../features/contactMessage/pages/ContactMessageDetails";
// import ContactMessages from "../features/contactMessage/pages/ContactMessages";
// import Assessments from "../features/assessments/pages/Assessments";
// import CreateAssessment from "../features/assessments/pages/CreateAssessment";
// import ManageAssessment from "../features/assessments/pages/ManageAssessment";
// import AssessmentDetail from "../features/assessments/pages/AssessmentDetail";
// import TakeAssessment from "../features/assessments/pages/TakeAssessment";

// function AppRoutes() {
//   return (
//     <Routes>

//       {/* ================= PUBLIC ROUTES ================= */}

//       <Route element={<PublicLayout />}>

//         {/* <Route path="/" element={<LandingPage />} /> */}
//         <Route path="/" element={<Home />} />
//         <Route path="/features" element={<Features />} />
//         <Route path="/how-it-works" element={<HowItWorks />} />
//         <Route path="/pricing" element={<Pricing />} />
//         <Route path="/request-demo" element={<RequestDemo />} />
//         <Route path="/faq" element={<FAQ />} />
//         <Route path="/contact" element={<Contact />} />
//         <Route path="/about" element={<About />} />

//       </Route>

//       <Route path="/login" element={<Login />} />
//       <Route path="/super-admin/login" element={<SuperAdminLogin />} />
//       <Route path="/public" element={<PublicNavbar />} />

//       <Route path="/forgot-password" element={<ForgotPassword />} />
//       <Route
//         path="/reset-password/:token"
//         element={<ResetPassword />}
//       />
//       <Route
//         path="/verify-email/:token"
//         element={<VerifyEmail />}
//       />
//       <Route
//         path="/set-password/:token"
//         element={<SetPassword />}
//       />

//       {/* ================= PROTECTED ROUTES ================= */}

//       <Route element={<ProtectedRoute />}>

//         <Route
//           element={
//             <RoleGuard
//               allowedRoles={[
//                 "super_admin",
//                 "admin",
//                 "teacher",
//                 "student",
//               ]}
//             />
//           }
//         >
//           <Route element={<MainLayout />}>


//             <Route
//               path="/dashboard"
//               element={<DashboardRouter />}
//             />
//             <Route path="/profile-settings" element={<ProfileSettings />} />
//             <Route
//               path="/dashboard/users"
//               element={<Users />}
//             />
//             <Route
//               path="/users/add"
//               element={<AddMember />}
//             />

//             <Route
//               path="/dashboard/students"
//               element={<Students />}
//             />

//             <Route
//               path="/dashboard/teachers"
//               element={<Teacher />}
//             />
//             <Route
//               path="/dashboard/subjects"
//               element={<Subjects />}
//             />
//             <Route
//               path="/dashboard/class-subjects"
//               element={<ClassSubjects />}
//             />

//             <Route
//               path="/dashboard/subjects/create"
//               element={<CreateSubject />}
//             />

//             <Route
//               path="/dashboard/subjects/:id/edit"
//               element={<EditSubject />}
//             />
//             <Route
//               path="/dashboard/notifications"
//               element={<Notifications />}
//             />


//             <Route
//               path="/dashboard/classes"
//               element={<Classs />}
//             />
//             <Route
//               path="/dashboard/classes/create"
//               element={<CreateClass />}
//             />
//             <Route
//               path="/dashboard/classes/:id/edit"
//               element={<EditClass />}
//             />
//             <Route
//               path="/dashboard/classes/:id/assign-teacher"
//               element={<CreateClassSubject />}
//             />
//             <Route
//               path="/dashboard/students/:studentId/subjects"
//               element={<StudentSubjects />}
//             />

//             <Route
//               path="/dashboard/students/:studentId/subjects/enroll"
//               element={<EnrollStudent />}
//             />


//             <Route
//               path="/dashboard/timetable"
//               element={<Timetable />}
//             />

//             <Route
//               path="/dashboard/attendance"
//               element={<Attendance />}
//             />
//             <Route path="/dashboard/assessments" element={<Assessments />} />

//             <Route element={<RoleGuard allowedRoles={["super_admin", "admin", "teacher"]} />}>
//               <Route path="/dashboard/assessments/create" element={<CreateAssessment />} />
//               <Route path="/dashboard/assessments/:id/manage" element={<ManageAssessment />} />
//               <Route
//                 path="/dashboard/assessments/:id/submissions/:submissionId/grade"
//                 element={<GradeSubmission />}
//               />
//             </Route>

//             <Route element={<RoleGuard allowedRoles={["student"]} />}>
//               <Route path="/dashboard/assessments/my-results" element={<MyResults />} />
//               <Route path="/dashboard/assessments/:id/attempt" element={<TakeAssessment />} />
//               <Route path="/dashboard/assessments/:id/submission" element={<MySubmission />} />
//               <Route path="/dashboard/assessments/:id/submission/:submissionId" element={<MySubmission />} />
//             </Route>

//             <Route path="/dashboard/assessments/:id" element={<AssessmentDetail />} />

//             <Route path="/dashboard/project-groups" element={<ProjectGroups />} />






//             <Route
//               element={
//                 <RoleGuard
//                   allowedRoles={[
//                     "super_admin",
//                     "admin",
//                     "teacher",
//                   ]}
//                 />
//               }
//             >

//               {/* <Route
//                 path="/dashboard/assignments/:id/submissions"
//                 element={<AssignmentSubmissions />}
//               /> */}

//               {/* <Route
//                 path="/dashboard/assignments/:id/submissions/:submissionId/grade"
//                 element={<GradeSubmission />}
//               /> */}
//               {/* <Route
//                 path="/dashboard/assignments/create"
//                 element={<CreateAssignment />}
//               /> */}
//               <Route
//                 element={
//                   <RoleGuard
//                     allowedRoles={["super_admin", "admin", "teacher"]}
//                   />
//                 }
//               >
//                 {/* <Route
//                   path="/dashboard/assignments/:id/edit"
//                   element={<EditAssignment />}
//                 /> */}
//               </Route>
//             </Route>
//             <Route
//               path="/dashboard/schools"
//               element={<School />}
//             />

//             <Route
//               path="/dashboard/schools/create"
//               element={<CreateSchool />}
//             />

//             <Route
//               path="/dashboard/schools/:id/edit"
//               element={<EditSchool />}
//             />

//             <Route
//               element={
//                 <RoleGuard
//                   allowedRoles={["super_admin"]}
//                 />
//               }
//             >
//               <Route
//                 path="/dashboard/demo-requests"
//                 element={<DemoRequests />}
//               />

//               <Route
//                 path="/dashboard/demo-requests/:id"
//                 element={<DemoRequestDetails />}
//               />
//             </Route>

//             <Route
//               path="/dashboard/contact-messages"
//               element={<ContactMessages />}
//             />

//             <Route
//               path="/dashboard/contact-messages/:id"
//               element={<ContactMessageDetails />}
//             />



//             <Route
//               path="/dashboard/schools/:id"
//               element={<SchoolDetails />}
//             />

//             <Route
//               path="/dashboard/fees"
//               element={<Fees />}
//             />
//             <Route
//               path="/dashboard/billing"
//               element={<Billing />}
//             />

//             <Route
//               path="/dashboard/exams"
//               element={<Exam />}
//             />

//             <Route
//               path="/dashboard/announcements"
//               element={<Announcements />}
//             />

//             <Route
//               path="/dashboard/settings"
//               element={<Settings />}
//             />

//           </Route>
//         </Route>

//       </Route>

//     </Routes>
//   );
// }

// export default AppRoutes;