# EduLMS - Learning Management System

EduLMS is a full-stack, multi-school Learning Management System built with **React, Node.js, Express and PostgreSQL**. It brings a school's daily work into one place: managing classes, subjects, teachers and students, running assignments, quizzes and exams, publishing results, and sharing announcements.

I built it as a learning project during my internship at **Nextbridge Ltd.**

## Screenshots
Name	Last commit message	Last commit date

[Login](ScreenShots/login.PNG)

[SuperAdmin Dashboard](ScreenShots/SuperAdmin-Dashboard.PNG)

[SchoolAdmin Dashboard](ScreenShots/SchoolAdmin-Dashboard.PNG)

[Student Dashboard](ScreenShots/Student-Dashboard.PNG)

[Assessment](ScreenShots/Assessment.PNG)

[PlatformBranding](ScreenShots/PlatformBranding.PNG)

[Public-website](ScreenShots/Public-website.PNG)

## User Roles

| Role | What they can do |
|------|------------------|
| **Super Admin** | Manage schools, review demo requests and contact messages, control platform branding |
| **School Admin** | Manage teachers, students, classes, subjects, enrolments and school branding |
| **Teacher** | Create assessments, manage project groups, grade submissions, release results |
| **Student** | View subjects, attempt assessments, submit work, view released results |

## Key Features

### Assessments
- Assignments, quizzes and exams, with questions, file uploads or both
- Draft, scheduled, published, closed and archived stages
- Assign to a whole class subject, selected students or project groups
- Timed attempts that are submitted automatically when time runs out
- Dashboard lock that keeps students on the exam while it is active
- Automatic grading for objective questions and manual grading for written answers
- Results stay hidden until the teacher releases them

### School Management
- Multiple schools on one platform, each with its own logo and colours
- Classes with an assigned class teacher
- Subjects linked to classes and teachers, with student enrolment

### Communication
- Announcements for everyone, specific roles, a class, a subject or an individual
- Scheduled announcements that publish automatically
- Real-time notifications with Socket.IO

### Security
- Short-lived JWT access tokens, with refresh tokens in HTTP-only cookies
- Passwords hashed with bcrypt; refresh and reset tokens stored as hashes
- Role-based access on both the API and the UI
- Email verification, password reset and rate limiting

### Public Website
- Landing pages with features, pricing, FAQ, contact and demo request forms

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Frontend** | React 19, Vite, React Router, TanStack React Query, Axios, Recharts |
| **Backend** | Node.js, Express 5, Sequelize, Socket.IO, Multer, JWT |
| **Database** | PostgreSQL |
| **Email** | Nodemailer, Resend |

## Architecture

The backend keeps each responsibility in its own layer:

**Routes > Middleware > Controllers > Services > Models**

    EduLMS/
    ├── backend/
    │   ├── migrations/       Database schema changes
    │   └── src/
    │       ├── routes/       API endpoints
    │       ├── middleware/   Authentication, roles, uploads, errors
    │       ├── controllers/  Request and response handling
    │       ├── services/     Business logic
    │       ├── models/       Sequelize models
    │       └── jobs/         Scheduled publishing and auto-submit
    └── frontend/
        └── src/
            ├── features/       Feature modules
            ├── publicWebsite/  Landing pages
            ├── layouts/        Dashboard layout
            └── routes/         Protected and role-based routes

## Run Locally

You need Node.js, npm and PostgreSQL.

**1. Clone the project**

```bash
git clone https://github.com/Amalkhalill/EduLMS.git
cd EduLMS
```

**2. Create an empty PostgreSQL database and a `backend/.env` file**

```env
PORT=5000
CLIENT_URL=http://localhost:5173
DB_HOST=localhost
DB_PORT=5432
DB_NAME=
DB_USER=
DB_PASSWORD=
JWT_SECRET=
JWT_REFRESH_SECRET=
EMAIL_USER=
EMAIL_PASSWORD=
RESEND_API_KEY=
```

**3. Start the backend**

```bash
cd backend
npm install
npx sequelize-cli db:migrate --config config/config.js
npm run dev
```

**4. Create `frontend/.env`**

```env
VITE_API_URL=http://localhost:5000
```

**5. Start the frontend in a second terminal, from the project root**

```bash
cd frontend
npm install
npm run dev
```

## What I Learned

- Designing a relational database with constraints and migrations
- Building secure authentication and role-based access
- Modelling a full assessment flow, from scheduling to released results
- Handling private file uploads, background jobs and real-time updates
- Separating business logic into services to keep code maintainable

## Future Improvements

- Attendance, fees and timetable modules
- Automated tests
- Docker setup

## Author

**Amal Khalil**

[GitHub](https://github.com/Amalkhalill) | [LinkedIn](https://www.linkedin.com/in/amal-khalil-12912225b)
