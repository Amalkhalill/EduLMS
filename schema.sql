--
-- PostgreSQL database dump
--

\restrict T6QdQhmq7F3rcIxhOLwFzoJExdeElp3eOiknp9gFLskSCMd74qjywBEfaGX7Piu

-- Dumped from database version 18.4
-- Dumped by pg_dump version 18.4

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: pg_database_owner
--

CREATE SCHEMA public;


ALTER SCHEMA public OWNER TO pg_database_owner;

--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: pg_database_owner
--

COMMENT ON SCHEMA public IS 'standard public schema';


--
-- Name: enum_AssessmentAnswers_gradingSource; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_AssessmentAnswers_gradingSource" AS ENUM (
    'auto',
    'manual'
);


ALTER TYPE public."enum_AssessmentAnswers_gradingSource" OWNER TO postgres;

--
-- Name: enum_AssessmentAttachments_kind; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_AssessmentAttachments_kind" AS ENUM (
    'resource',
    'instruction',
    'question'
);


ALTER TYPE public."enum_AssessmentAttachments_kind" OWNER TO postgres;

--
-- Name: enum_AssessmentQuestions_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_AssessmentQuestions_type" AS ENUM (
    'mcq_single',
    'mcq_multiple',
    'true_false',
    'short_answer',
    'long_answer',
    'file_upload'
);


ALTER TYPE public."enum_AssessmentQuestions_type" OWNER TO postgres;

--
-- Name: enum_AssessmentResults_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_AssessmentResults_status" AS ENUM (
    'pending',
    'graded'
);


ALTER TYPE public."enum_AssessmentResults_status" OWNER TO postgres;

--
-- Name: enum_AssessmentSubmissions_gradingStatus; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_AssessmentSubmissions_gradingStatus" AS ENUM (
    'pending',
    'partially_graded',
    'graded'
);


ALTER TYPE public."enum_AssessmentSubmissions_gradingStatus" OWNER TO postgres;

--
-- Name: enum_AssessmentSubmissions_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_AssessmentSubmissions_status" AS ENUM (
    'in_progress',
    'submitted',
    'superseded'
);


ALTER TYPE public."enum_AssessmentSubmissions_status" OWNER TO postgres;

--
-- Name: enum_AssessmentTargets_targetType; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_AssessmentTargets_targetType" AS ENUM (
    'student',
    'group'
);


ALTER TYPE public."enum_AssessmentTargets_targetType" OWNER TO postgres;

--
-- Name: enum_Assessments_audienceType; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Assessments_audienceType" AS ENUM (
    'class_subject',
    'students',
    'groups'
);


ALTER TYPE public."enum_Assessments_audienceType" OWNER TO postgres;

--
-- Name: enum_Assessments_resultReleaseMode; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Assessments_resultReleaseMode" AS ENUM (
    'manual',
    'auto'
);


ALTER TYPE public."enum_Assessments_resultReleaseMode" OWNER TO postgres;

--
-- Name: enum_Assessments_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Assessments_status" AS ENUM (
    'draft',
    'scheduled',
    'published',
    'closed',
    'archived'
);


ALTER TYPE public."enum_Assessments_status" OWNER TO postgres;

--
-- Name: enum_Assessments_submissionMode; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Assessments_submissionMode" AS ENUM (
    'questions',
    'file',
    'questions_and_file'
);


ALTER TYPE public."enum_Assessments_submissionMode" OWNER TO postgres;

--
-- Name: enum_Assessments_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Assessments_type" AS ENUM (
    'assignment',
    'quiz',
    'exam',
    'project'
);


ALTER TYPE public."enum_Assessments_type" OWNER TO postgres;

--
-- Name: enum_ClassSubjects_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_ClassSubjects_status" AS ENUM (
    'active',
    'inactive'
);


ALTER TYPE public."enum_ClassSubjects_status" OWNER TO postgres;

--
-- Name: enum_Classes_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Classes_status" AS ENUM (
    'active',
    'inactive'
);


ALTER TYPE public."enum_Classes_status" OWNER TO postgres;

--
-- Name: enum_ProjectGroupMembers_role; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_ProjectGroupMembers_role" AS ENUM (
    'leader',
    'member'
);


ALTER TYPE public."enum_ProjectGroupMembers_role" OWNER TO postgres;

--
-- Name: enum_ProjectGroupMembers_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_ProjectGroupMembers_status" AS ENUM (
    'active',
    'removed'
);


ALTER TYPE public."enum_ProjectGroupMembers_status" OWNER TO postgres;

--
-- Name: enum_ProjectGroups_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_ProjectGroups_status" AS ENUM (
    'active',
    'inactive'
);


ALTER TYPE public."enum_ProjectGroups_status" OWNER TO postgres;

--
-- Name: enum_Schools_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Schools_status" AS ENUM (
    'pending',
    'active',
    'inactive'
);


ALTER TYPE public."enum_Schools_status" OWNER TO postgres;

--
-- Name: enum_Schools_themeMode; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Schools_themeMode" AS ENUM (
    'light',
    'dark'
);


ALTER TYPE public."enum_Schools_themeMode" OWNER TO postgres;

--
-- Name: enum_StudentSubjects_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_StudentSubjects_status" AS ENUM (
    'active',
    'inactive'
);


ALTER TYPE public."enum_StudentSubjects_status" OWNER TO postgres;

--
-- Name: enum_Subjects_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Subjects_status" AS ENUM (
    'active',
    'inactive'
);


ALTER TYPE public."enum_Subjects_status" OWNER TO postgres;

--
-- Name: enum_Users_role; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Users_role" AS ENUM (
    'super_admin',
    'admin',
    'teacher',
    'student'
);


ALTER TYPE public."enum_Users_role" OWNER TO postgres;

--
-- Name: enum_Users_themePreference; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Users_themePreference" AS ENUM (
    'light',
    'dark'
);


ALTER TYPE public."enum_Users_themePreference" OWNER TO postgres;

--
-- Name: enum_announcements_audience; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_announcements_audience AS ENUM (
    'EVERYONE',
    'STUDENTS',
    'ADMIN',
    'TEACHERS',
    'INDIVIDUAL',
    'CLASS',
    'SUBJECT'
);


ALTER TYPE public.enum_announcements_audience OWNER TO postgres;

--
-- Name: enum_announcements_priority; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_announcements_priority AS ENUM (
    'HIGH',
    'MEDIUM',
    'LOW'
);


ALTER TYPE public.enum_announcements_priority OWNER TO postgres;

--
-- Name: enum_announcements_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_announcements_status AS ENUM (
    'DRAFT',
    'PUBLISHED',
    'SCHEDULED',
    'ARCHIVED'
);


ALTER TYPE public.enum_announcements_status OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: AssessmentAnswers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."AssessmentAnswers" (
    id uuid NOT NULL,
    "submissionId" uuid NOT NULL,
    "questionId" uuid NOT NULL,
    "selectedOptionIds" jsonb,
    "answerText" text,
    "marksAwarded" numeric(6,2),
    "isCorrect" boolean,
    "gradingSource" public."enum_AssessmentAnswers_gradingSource",
    feedback text,
    "gradedBy" uuid,
    "gradedAt" timestamp with time zone,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public."AssessmentAnswers" OWNER TO postgres;

--
-- Name: AssessmentAttachments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."AssessmentAttachments" (
    id uuid NOT NULL,
    "assessmentId" uuid NOT NULL,
    "questionId" uuid,
    kind public."enum_AssessmentAttachments_kind" DEFAULT 'resource'::public."enum_AssessmentAttachments_kind" NOT NULL,
    "originalName" character varying(255) NOT NULL,
    "storedName" character varying(255) NOT NULL,
    "fileUrl" character varying(255) NOT NULL,
    "mimeType" character varying(255) NOT NULL,
    "sizeBytes" bigint NOT NULL,
    "uploadedBy" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public."AssessmentAttachments" OWNER TO postgres;

--
-- Name: AssessmentQuestionOptions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."AssessmentQuestionOptions" (
    id uuid NOT NULL,
    "questionId" uuid NOT NULL,
    "optionText" text NOT NULL,
    "isCorrect" boolean DEFAULT false NOT NULL,
    "orderIndex" integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public."AssessmentQuestionOptions" OWNER TO postgres;

--
-- Name: AssessmentQuestions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."AssessmentQuestions" (
    id uuid NOT NULL,
    "assessmentId" uuid NOT NULL,
    type public."enum_AssessmentQuestions_type" NOT NULL,
    "questionText" text NOT NULL,
    explanation text,
    marks numeric(6,2) DEFAULT 1 NOT NULL,
    "negativeMarks" numeric(6,2) DEFAULT 0 NOT NULL,
    "acceptedAnswers" jsonb,
    "caseSensitive" boolean DEFAULT false NOT NULL,
    "isRequired" boolean DEFAULT true NOT NULL,
    "orderIndex" integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public."AssessmentQuestions" OWNER TO postgres;

--
-- Name: AssessmentResults; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."AssessmentResults" (
    id uuid NOT NULL,
    "schoolId" uuid NOT NULL,
    "assessmentId" uuid NOT NULL,
    "submissionId" uuid NOT NULL,
    "studentId" uuid NOT NULL,
    "autoMarks" numeric(7,2) DEFAULT 0 NOT NULL,
    "manualMarks" numeric(7,2) DEFAULT 0 NOT NULL,
    "fileMarks" numeric(7,2) DEFAULT 0 NOT NULL,
    "latePenaltyMarks" numeric(7,2) DEFAULT 0 NOT NULL,
    "finalMarks" numeric(7,2) DEFAULT 0 NOT NULL,
    "totalMarks" numeric(7,2) DEFAULT 0 NOT NULL,
    percentage numeric(5,2),
    "isPassed" boolean,
    grade character varying(10),
    feedback text,
    status public."enum_AssessmentResults_status" DEFAULT 'pending'::public."enum_AssessmentResults_status" NOT NULL,
    "gradedBy" uuid,
    "gradedAt" timestamp with time zone,
    "isReleased" boolean DEFAULT false NOT NULL,
    "releasedAt" timestamp with time zone,
    "releasedBy" uuid,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT assessment_results_file_marks_non_negative CHECK (("fileMarks" >= (0)::numeric)),
    CONSTRAINT assessment_results_final_within_total CHECK ((("finalMarks" >= (0)::numeric) AND ("finalMarks" <= "totalMarks"))),
    CONSTRAINT assessment_results_percentage_range CHECK (((percentage IS NULL) OR ((percentage >= (0)::numeric) AND (percentage <= (100)::numeric)))),
    CONSTRAINT assessment_results_release_needs_graded CHECK ((("isReleased" = false) OR (status = 'graded'::public."enum_AssessmentResults_status")))
);


ALTER TABLE public."AssessmentResults" OWNER TO postgres;

--
-- Name: AssessmentSubmissions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."AssessmentSubmissions" (
    id uuid NOT NULL,
    "schoolId" uuid NOT NULL,
    "assessmentId" uuid NOT NULL,
    "studentId" uuid NOT NULL,
    "groupId" uuid,
    "attemptNumber" integer DEFAULT 1 NOT NULL,
    status public."enum_AssessmentSubmissions_status" DEFAULT 'in_progress'::public."enum_AssessmentSubmissions_status" NOT NULL,
    "startedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "expiresAt" timestamp with time zone,
    "submittedAt" timestamp with time zone,
    "autoSubmitted" boolean DEFAULT false NOT NULL,
    "isLate" boolean DEFAULT false NOT NULL,
    "textResponse" text,
    "gradingStatus" public."enum_AssessmentSubmissions_gradingStatus" DEFAULT 'pending'::public."enum_AssessmentSubmissions_gradingStatus" NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "dashboardLocked" boolean DEFAULT false NOT NULL
);


ALTER TABLE public."AssessmentSubmissions" OWNER TO postgres;

--
-- Name: AssessmentTargets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."AssessmentTargets" (
    id uuid NOT NULL,
    "assessmentId" uuid NOT NULL,
    "targetType" public."enum_AssessmentTargets_targetType" NOT NULL,
    "studentId" uuid,
    "groupId" uuid,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT assessment_targets_exactly_one_target CHECK (((("targetType" = 'student'::public."enum_AssessmentTargets_targetType") AND ("studentId" IS NOT NULL) AND ("groupId" IS NULL)) OR (("targetType" = 'group'::public."enum_AssessmentTargets_targetType") AND ("groupId" IS NOT NULL) AND ("studentId" IS NULL))))
);


ALTER TABLE public."AssessmentTargets" OWNER TO postgres;

--
-- Name: Assessments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Assessments" (
    id uuid NOT NULL,
    "schoolId" uuid NOT NULL,
    "classSubjectId" uuid NOT NULL,
    "createdBy" uuid NOT NULL,
    type public."enum_Assessments_type" NOT NULL,
    title character varying(255) NOT NULL,
    description text,
    instructions text,
    status public."enum_Assessments_status" DEFAULT 'draft'::public."enum_Assessments_status" NOT NULL,
    "audienceType" public."enum_Assessments_audienceType" DEFAULT 'class_subject'::public."enum_Assessments_audienceType" NOT NULL,
    "submissionMode" public."enum_Assessments_submissionMode" DEFAULT 'questions'::public."enum_Assessments_submissionMode" NOT NULL,
    "publishAt" timestamp with time zone,
    "startAt" timestamp with time zone,
    "dueAt" timestamp with time zone,
    "closeAt" timestamp with time zone,
    "allowLateSubmission" boolean DEFAULT false NOT NULL,
    "latePenaltyPercent" numeric(5,2) DEFAULT 0 NOT NULL,
    "durationMinutes" integer,
    "maxAttempts" integer DEFAULT 1 NOT NULL,
    "allowResubmission" boolean DEFAULT false NOT NULL,
    "shuffleQuestions" boolean DEFAULT false NOT NULL,
    "shuffleOptions" boolean DEFAULT false NOT NULL,
    "totalMarks" numeric(7,2) DEFAULT 0 NOT NULL,
    "passingMarks" numeric(7,2),
    weightage numeric(5,2),
    "maxFiles" integer DEFAULT 1 NOT NULL,
    "isGroupSubmission" boolean DEFAULT false NOT NULL,
    "groupMinSize" integer,
    "groupMaxSize" integer,
    "resultReleaseMode" public."enum_Assessments_resultReleaseMode" DEFAULT 'manual'::public."enum_Assessments_resultReleaseMode" NOT NULL,
    "resultsReleased" boolean DEFAULT false NOT NULL,
    "resultsReleasedAt" timestamp with time zone,
    "showCorrectAnswers" boolean DEFAULT false NOT NULL,
    "showExplanations" boolean DEFAULT false NOT NULL,
    "publishedAt" timestamp with time zone,
    "closedAt" timestamp with time zone,
    "archivedAt" timestamp with time zone,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "dashboardLockEnabled" boolean DEFAULT false NOT NULL
);


ALTER TABLE public."Assessments" OWNER TO postgres;

--
-- Name: ClassSubjects; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."ClassSubjects" (
    id uuid NOT NULL,
    "classId" uuid NOT NULL,
    "subjectId" uuid NOT NULL,
    "teacherId" uuid NOT NULL,
    status public."enum_ClassSubjects_status" DEFAULT 'active'::public."enum_ClassSubjects_status" NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public."ClassSubjects" OWNER TO postgres;

--
-- Name: Classes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Classes" (
    id uuid NOT NULL,
    name character varying(255) NOT NULL,
    code character varying(255) NOT NULL,
    "schoolId" uuid NOT NULL,
    "teacherId" uuid,
    status public."enum_Classes_status" DEFAULT 'active'::public."enum_Classes_status" NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public."Classes" OWNER TO postgres;

--
-- Name: ContactMessages; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."ContactMessages" (
    id uuid NOT NULL,
    "fullName" character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    phone character varying(255),
    "schoolName" character varying(255),
    subject character varying(255) NOT NULL,
    message text NOT NULL,
    status character varying(255) DEFAULT 'pending'::character varying NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public."ContactMessages" OWNER TO postgres;

--
-- Name: DemoRequests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."DemoRequests" (
    id uuid NOT NULL,
    "fullName" character varying(255) NOT NULL,
    designation character varying(255) NOT NULL,
    "instituteName" character varying(255) NOT NULL,
    "schoolSetup" character varying(255) NOT NULL,
    "numberOfSchools" integer NOT NULL,
    "numberOfStudents" integer NOT NULL,
    city character varying(255) NOT NULL,
    country character varying(255) NOT NULL,
    phone character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    website character varying(255),
    status character varying(255) DEFAULT 'pending'::character varying NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public."DemoRequests" OWNER TO postgres;

--
-- Name: Notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Notifications" (
    id uuid NOT NULL,
    "userId" uuid NOT NULL,
    title character varying(255) NOT NULL,
    message text NOT NULL,
    "isRead" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL,
    type character varying(255) NOT NULL,
    "entityId" uuid,
    "entityType" character varying(255)
);


ALTER TABLE public."Notifications" OWNER TO postgres;

--
-- Name: PlatformBrandings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."PlatformBrandings" (
    key character varying(20) NOT NULL,
    "platformName" character varying(100) DEFAULT 'EduLMS'::character varying NOT NULL,
    "logoUrl" character varying(255),
    "primaryColor" character varying(7) DEFAULT '#2563EB'::character varying NOT NULL,
    "secondaryColor" character varying(7) DEFAULT '#0F172A'::character varying NOT NULL,
    "themeMode" character varying(5) DEFAULT 'light'::character varying NOT NULL,
    "faviconUrl" character varying(255),
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public."PlatformBrandings" OWNER TO postgres;

--
-- Name: ProjectGroupMembers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."ProjectGroupMembers" (
    id uuid NOT NULL,
    "groupId" uuid NOT NULL,
    "studentId" uuid NOT NULL,
    role public."enum_ProjectGroupMembers_role" DEFAULT 'member'::public."enum_ProjectGroupMembers_role" NOT NULL,
    status public."enum_ProjectGroupMembers_status" DEFAULT 'active'::public."enum_ProjectGroupMembers_status" NOT NULL,
    "joinedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "removedAt" timestamp with time zone,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public."ProjectGroupMembers" OWNER TO postgres;

--
-- Name: ProjectGroups; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."ProjectGroups" (
    id uuid NOT NULL,
    "schoolId" uuid NOT NULL,
    "classSubjectId" uuid NOT NULL,
    name character varying(255) NOT NULL,
    "leaderId" uuid,
    "createdBy" uuid NOT NULL,
    status public."enum_ProjectGroups_status" DEFAULT 'active'::public."enum_ProjectGroups_status" NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public."ProjectGroups" OWNER TO postgres;

--
-- Name: Schools; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Schools" (
    id uuid NOT NULL,
    name character varying(255) NOT NULL,
    code character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    phone character varying(255),
    address character varying(255),
    status public."enum_Schools_status" DEFAULT 'pending'::public."enum_Schools_status" NOT NULL,
    "createdBy" uuid NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL,
    "logoUrl" character varying(255),
    "primaryColor" character varying(7) DEFAULT '#2563EB'::character varying NOT NULL,
    "secondaryColor" character varying(7) DEFAULT '#0F172A'::character varying NOT NULL,
    "themeMode" public."enum_Schools_themeMode" DEFAULT 'light'::public."enum_Schools_themeMode" NOT NULL,
    "faviconUrl" character varying(255)
);


ALTER TABLE public."Schools" OWNER TO postgres;

--
-- Name: SequelizeMeta; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."SequelizeMeta" (
    name character varying(255) NOT NULL
);


ALTER TABLE public."SequelizeMeta" OWNER TO postgres;

--
-- Name: StudentSubjects; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."StudentSubjects" (
    id uuid NOT NULL,
    "studentId" uuid NOT NULL,
    "classSubjectId" uuid NOT NULL,
    status public."enum_StudentSubjects_status" DEFAULT 'active'::public."enum_StudentSubjects_status" NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public."StudentSubjects" OWNER TO postgres;

--
-- Name: Subjects; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Subjects" (
    id uuid NOT NULL,
    name character varying(255) NOT NULL,
    code character varying(255) NOT NULL,
    description text,
    "schoolId" uuid NOT NULL,
    status public."enum_Subjects_status" DEFAULT 'active'::public."enum_Subjects_status" NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public."Subjects" OWNER TO postgres;

--
-- Name: SubmissionContributions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."SubmissionContributions" (
    id uuid NOT NULL,
    "submissionId" uuid NOT NULL,
    "studentId" uuid NOT NULL,
    description text NOT NULL,
    "contributionPercent" numeric(5,2),
    "declaredBy" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT submission_contributions_percent_range CHECK ((("contributionPercent" IS NULL) OR (("contributionPercent" >= (0)::numeric) AND ("contributionPercent" <= (100)::numeric))))
);


ALTER TABLE public."SubmissionContributions" OWNER TO postgres;

--
-- Name: SubmissionFiles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."SubmissionFiles" (
    id uuid NOT NULL,
    "submissionId" uuid NOT NULL,
    "questionId" uuid,
    "originalName" character varying(255) NOT NULL,
    "storedName" character varying(255) NOT NULL,
    "fileUrl" character varying(255) NOT NULL,
    "mimeType" character varying(255) NOT NULL,
    "sizeBytes" bigint NOT NULL,
    "uploadedBy" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public."SubmissionFiles" OWNER TO postgres;

--
-- Name: Users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Users" (
    id uuid NOT NULL,
    "firstName" character varying(255) NOT NULL,
    "lastName" character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    phone character varying(255),
    address character varying(255),
    password character varying(255),
    role public."enum_Users_role" DEFAULT 'student'::public."enum_Users_role" NOT NULL,
    "schoolId" uuid,
    "classId" uuid,
    "isActive" boolean DEFAULT true NOT NULL,
    "isVerified" boolean DEFAULT false NOT NULL,
    "emailVerificationToken" character varying(255),
    "emailVerificationExpiry" timestamp with time zone,
    "lastVerificationEmailSent" timestamp with time zone,
    "passwordSetupToken" text,
    "passwordSetupExpiry" timestamp with time zone,
    "refreshToken" text,
    "resetPasswordToken" text,
    "resetPasswordExpiry" timestamp with time zone,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL,
    "themePreference" public."enum_Users_themePreference" DEFAULT 'light'::public."enum_Users_themePreference" NOT NULL
);


ALTER TABLE public."Users" OWNER TO postgres;

--
-- Name: announcements; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.announcements (
    id uuid NOT NULL,
    "schoolId" uuid,
    title character varying(255) NOT NULL,
    message text NOT NULL,
    audience public.enum_announcements_audience DEFAULT 'EVERYONE'::public.enum_announcements_audience NOT NULL,
    "classId" uuid,
    priority public.enum_announcements_priority DEFAULT 'MEDIUM'::public.enum_announcements_priority NOT NULL,
    status public.enum_announcements_status DEFAULT 'DRAFT'::public.enum_announcements_status NOT NULL,
    "publishAt" timestamp with time zone,
    "createdBy" uuid NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL,
    "targetUserId" uuid,
    "classSubjectId" uuid,
    "publishedAt" timestamp with time zone
);


ALTER TABLE public.announcements OWNER TO postgres;

--
-- Name: AssessmentAnswers AssessmentAnswers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentAnswers"
    ADD CONSTRAINT "AssessmentAnswers_pkey" PRIMARY KEY (id);


--
-- Name: AssessmentAttachments AssessmentAttachments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentAttachments"
    ADD CONSTRAINT "AssessmentAttachments_pkey" PRIMARY KEY (id);


--
-- Name: AssessmentQuestionOptions AssessmentQuestionOptions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentQuestionOptions"
    ADD CONSTRAINT "AssessmentQuestionOptions_pkey" PRIMARY KEY (id);


--
-- Name: AssessmentQuestions AssessmentQuestions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentQuestions"
    ADD CONSTRAINT "AssessmentQuestions_pkey" PRIMARY KEY (id);


--
-- Name: AssessmentResults AssessmentResults_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentResults"
    ADD CONSTRAINT "AssessmentResults_pkey" PRIMARY KEY (id);


--
-- Name: AssessmentSubmissions AssessmentSubmissions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentSubmissions"
    ADD CONSTRAINT "AssessmentSubmissions_pkey" PRIMARY KEY (id);


--
-- Name: AssessmentTargets AssessmentTargets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentTargets"
    ADD CONSTRAINT "AssessmentTargets_pkey" PRIMARY KEY (id);


--
-- Name: Assessments Assessments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Assessments"
    ADD CONSTRAINT "Assessments_pkey" PRIMARY KEY (id);


--
-- Name: ClassSubjects ClassSubjects_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ClassSubjects"
    ADD CONSTRAINT "ClassSubjects_pkey" PRIMARY KEY (id);


--
-- Name: Classes Classes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Classes"
    ADD CONSTRAINT "Classes_pkey" PRIMARY KEY (id);


--
-- Name: ContactMessages ContactMessages_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ContactMessages"
    ADD CONSTRAINT "ContactMessages_pkey" PRIMARY KEY (id);


--
-- Name: DemoRequests DemoRequests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."DemoRequests"
    ADD CONSTRAINT "DemoRequests_pkey" PRIMARY KEY (id);


--
-- Name: Notifications Notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Notifications"
    ADD CONSTRAINT "Notifications_pkey" PRIMARY KEY (id);


--
-- Name: PlatformBrandings PlatformBrandings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."PlatformBrandings"
    ADD CONSTRAINT "PlatformBrandings_pkey" PRIMARY KEY (key);


--
-- Name: ProjectGroupMembers ProjectGroupMembers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ProjectGroupMembers"
    ADD CONSTRAINT "ProjectGroupMembers_pkey" PRIMARY KEY (id);


--
-- Name: ProjectGroups ProjectGroups_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ProjectGroups"
    ADD CONSTRAINT "ProjectGroups_pkey" PRIMARY KEY (id);


--
-- Name: Schools Schools_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Schools"
    ADD CONSTRAINT "Schools_code_key" UNIQUE (code);


--
-- Name: Schools Schools_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Schools"
    ADD CONSTRAINT "Schools_email_key" UNIQUE (email);


--
-- Name: Schools Schools_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Schools"
    ADD CONSTRAINT "Schools_pkey" PRIMARY KEY (id);


--
-- Name: SequelizeMeta SequelizeMeta_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."SequelizeMeta"
    ADD CONSTRAINT "SequelizeMeta_pkey" PRIMARY KEY (name);


--
-- Name: StudentSubjects StudentSubjects_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."StudentSubjects"
    ADD CONSTRAINT "StudentSubjects_pkey" PRIMARY KEY (id);


--
-- Name: Subjects Subjects_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Subjects"
    ADD CONSTRAINT "Subjects_pkey" PRIMARY KEY (id);


--
-- Name: SubmissionContributions SubmissionContributions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."SubmissionContributions"
    ADD CONSTRAINT "SubmissionContributions_pkey" PRIMARY KEY (id);


--
-- Name: SubmissionFiles SubmissionFiles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."SubmissionFiles"
    ADD CONSTRAINT "SubmissionFiles_pkey" PRIMARY KEY (id);


--
-- Name: Users Users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_email_key" UNIQUE (email);


--
-- Name: Users Users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_pkey" PRIMARY KEY (id);


--
-- Name: announcements announcements_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.announcements
    ADD CONSTRAINT announcements_pkey PRIMARY KEY (id);


--
-- Name: assessment_answers_graded_by; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_answers_graded_by ON public."AssessmentAnswers" USING btree ("gradedBy");


--
-- Name: assessment_answers_question_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_answers_question_id ON public."AssessmentAnswers" USING btree ("questionId");


--
-- Name: assessment_answers_submission_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_answers_submission_id ON public."AssessmentAnswers" USING btree ("submissionId");


--
-- Name: assessment_answers_submission_question_unique; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX assessment_answers_submission_question_unique ON public."AssessmentAnswers" USING btree ("submissionId", "questionId");


--
-- Name: assessment_attachments_assessment_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_attachments_assessment_id ON public."AssessmentAttachments" USING btree ("assessmentId");


--
-- Name: assessment_attachments_assessment_id_kind; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_attachments_assessment_id_kind ON public."AssessmentAttachments" USING btree ("assessmentId", kind);


--
-- Name: assessment_attachments_question_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_attachments_question_id ON public."AssessmentAttachments" USING btree ("questionId");


--
-- Name: assessment_attachments_uploaded_by; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_attachments_uploaded_by ON public."AssessmentAttachments" USING btree ("uploadedBy");


--
-- Name: assessment_question_options_question_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_question_options_question_id ON public."AssessmentQuestionOptions" USING btree ("questionId");


--
-- Name: assessment_question_options_question_id_order_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_question_options_question_id_order_index ON public."AssessmentQuestionOptions" USING btree ("questionId", "orderIndex");


--
-- Name: assessment_questions_assessment_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_questions_assessment_id ON public."AssessmentQuestions" USING btree ("assessmentId");


--
-- Name: assessment_questions_assessment_id_order_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_questions_assessment_id_order_index ON public."AssessmentQuestions" USING btree ("assessmentId", "orderIndex");


--
-- Name: assessment_questions_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_questions_type ON public."AssessmentQuestions" USING btree (type);


--
-- Name: assessment_results_assessment_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_results_assessment_id ON public."AssessmentResults" USING btree ("assessmentId");


--
-- Name: assessment_results_assessment_id_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_results_assessment_id_status ON public."AssessmentResults" USING btree ("assessmentId", status);


--
-- Name: assessment_results_assessment_id_student_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_results_assessment_id_student_id ON public."AssessmentResults" USING btree ("assessmentId", "studentId");


--
-- Name: assessment_results_school_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_results_school_id ON public."AssessmentResults" USING btree ("schoolId");


--
-- Name: assessment_results_student_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_results_student_id ON public."AssessmentResults" USING btree ("studentId");


--
-- Name: assessment_results_student_id_is_released; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_results_student_id_is_released ON public."AssessmentResults" USING btree ("studentId", "isReleased");


--
-- Name: assessment_results_submission_student_unique; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX assessment_results_submission_student_unique ON public."AssessmentResults" USING btree ("submissionId", "studentId");


--
-- Name: assessment_submissions_assessment_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_submissions_assessment_id ON public."AssessmentSubmissions" USING btree ("assessmentId");


--
-- Name: assessment_submissions_assessment_id_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_submissions_assessment_id_status ON public."AssessmentSubmissions" USING btree ("assessmentId", status);


--
-- Name: assessment_submissions_expires_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_submissions_expires_at ON public."AssessmentSubmissions" USING btree ("expiresAt");


--
-- Name: assessment_submissions_grading_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_submissions_grading_status ON public."AssessmentSubmissions" USING btree ("gradingStatus");


--
-- Name: assessment_submissions_group_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_submissions_group_id ON public."AssessmentSubmissions" USING btree ("groupId");


--
-- Name: assessment_submissions_group_unique; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX assessment_submissions_group_unique ON public."AssessmentSubmissions" USING btree ("assessmentId", "groupId", "attemptNumber") WHERE ("groupId" IS NOT NULL);


--
-- Name: assessment_submissions_individual_unique; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX assessment_submissions_individual_unique ON public."AssessmentSubmissions" USING btree ("assessmentId", "studentId", "attemptNumber") WHERE ("groupId" IS NULL);


--
-- Name: assessment_submissions_one_locked_active_per_student; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX assessment_submissions_one_locked_active_per_student ON public."AssessmentSubmissions" USING btree ("studentId") WHERE ((status = 'in_progress'::public."enum_AssessmentSubmissions_status") AND ("dashboardLocked" = true));


--
-- Name: assessment_submissions_school_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_submissions_school_id ON public."AssessmentSubmissions" USING btree ("schoolId");


--
-- Name: assessment_submissions_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_submissions_status ON public."AssessmentSubmissions" USING btree (status);


--
-- Name: assessment_submissions_student_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_submissions_student_id ON public."AssessmentSubmissions" USING btree ("studentId");


--
-- Name: assessment_submissions_student_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_submissions_student_status ON public."AssessmentSubmissions" USING btree ("studentId", status);


--
-- Name: assessment_targets_assessment_group_unique; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX assessment_targets_assessment_group_unique ON public."AssessmentTargets" USING btree ("assessmentId", "groupId");


--
-- Name: assessment_targets_assessment_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_targets_assessment_id ON public."AssessmentTargets" USING btree ("assessmentId");


--
-- Name: assessment_targets_assessment_student_unique; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX assessment_targets_assessment_student_unique ON public."AssessmentTargets" USING btree ("assessmentId", "studentId");


--
-- Name: assessment_targets_group_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_targets_group_id ON public."AssessmentTargets" USING btree ("groupId");


--
-- Name: assessment_targets_student_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessment_targets_student_id ON public."AssessmentTargets" USING btree ("studentId");


--
-- Name: assessments_class_subject_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessments_class_subject_id ON public."Assessments" USING btree ("classSubjectId");


--
-- Name: assessments_class_subject_id_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessments_class_subject_id_status ON public."Assessments" USING btree ("classSubjectId", status);


--
-- Name: assessments_created_by; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessments_created_by ON public."Assessments" USING btree ("createdBy");


--
-- Name: assessments_due_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessments_due_at ON public."Assessments" USING btree ("dueAt");


--
-- Name: assessments_publish_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessments_publish_at ON public."Assessments" USING btree ("publishAt");


--
-- Name: assessments_school_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessments_school_id ON public."Assessments" USING btree ("schoolId");


--
-- Name: assessments_school_id_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessments_school_id_status ON public."Assessments" USING btree ("schoolId", status);


--
-- Name: assessments_start_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessments_start_at ON public."Assessments" USING btree ("startAt");


--
-- Name: assessments_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessments_status ON public."Assessments" USING btree (status);


--
-- Name: assessments_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assessments_type ON public."Assessments" USING btree (type);


--
-- Name: class_subjects_class_id_subject_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX class_subjects_class_id_subject_id ON public."ClassSubjects" USING btree ("classId", "subjectId");


--
-- Name: class_subjects_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX class_subjects_status ON public."ClassSubjects" USING btree (status);


--
-- Name: class_subjects_subject_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX class_subjects_subject_id ON public."ClassSubjects" USING btree ("subjectId");


--
-- Name: class_subjects_teacher_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX class_subjects_teacher_id ON public."ClassSubjects" USING btree ("teacherId");


--
-- Name: classes_school_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX classes_school_id ON public."Classes" USING btree ("schoolId");


--
-- Name: classes_school_id_code; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX classes_school_id_code ON public."Classes" USING btree ("schoolId", code);


--
-- Name: classes_teacher_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX classes_teacher_id ON public."Classes" USING btree ("teacherId");


--
-- Name: notifications_entity_type_entity_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX notifications_entity_type_entity_id ON public."Notifications" USING btree ("entityType", "entityId");


--
-- Name: notifications_is_read; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX notifications_is_read ON public."Notifications" USING btree ("isRead");


--
-- Name: notifications_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX notifications_type ON public."Notifications" USING btree (type);


--
-- Name: notifications_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX notifications_user_id ON public."Notifications" USING btree ("userId");


--
-- Name: notifications_user_id_is_read; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX notifications_user_id_is_read ON public."Notifications" USING btree ("userId", "isRead");


--
-- Name: project_group_members_group_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX project_group_members_group_id ON public."ProjectGroupMembers" USING btree ("groupId");


--
-- Name: project_group_members_group_student_unique; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX project_group_members_group_student_unique ON public."ProjectGroupMembers" USING btree ("groupId", "studentId");


--
-- Name: project_group_members_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX project_group_members_status ON public."ProjectGroupMembers" USING btree (status);


--
-- Name: project_group_members_student_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX project_group_members_student_id ON public."ProjectGroupMembers" USING btree ("studentId");


--
-- Name: project_groups_class_subject_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX project_groups_class_subject_id ON public."ProjectGroups" USING btree ("classSubjectId");


--
-- Name: project_groups_class_subject_name_unique; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX project_groups_class_subject_name_unique ON public."ProjectGroups" USING btree ("classSubjectId", name);


--
-- Name: project_groups_created_by; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX project_groups_created_by ON public."ProjectGroups" USING btree ("createdBy");


--
-- Name: project_groups_leader_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX project_groups_leader_id ON public."ProjectGroups" USING btree ("leaderId");


--
-- Name: project_groups_school_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX project_groups_school_id ON public."ProjectGroups" USING btree ("schoolId");


--
-- Name: project_groups_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX project_groups_status ON public."ProjectGroups" USING btree (status);


--
-- Name: student_subjects_class_subject_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX student_subjects_class_subject_id ON public."StudentSubjects" USING btree ("classSubjectId");


--
-- Name: student_subjects_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX student_subjects_status ON public."StudentSubjects" USING btree (status);


--
-- Name: student_subjects_student_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX student_subjects_student_id ON public."StudentSubjects" USING btree ("studentId");


--
-- Name: student_subjects_student_id_class_subject_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX student_subjects_student_id_class_subject_id ON public."StudentSubjects" USING btree ("studentId", "classSubjectId");


--
-- Name: subjects_school_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX subjects_school_id ON public."Subjects" USING btree ("schoolId");


--
-- Name: subjects_school_id_code; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX subjects_school_id_code ON public."Subjects" USING btree ("schoolId", code);


--
-- Name: subjects_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX subjects_status ON public."Subjects" USING btree (status);


--
-- Name: submission_contributions_student_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX submission_contributions_student_id ON public."SubmissionContributions" USING btree ("studentId");


--
-- Name: submission_contributions_submission_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX submission_contributions_submission_id ON public."SubmissionContributions" USING btree ("submissionId");


--
-- Name: submission_contributions_submission_student_unique; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX submission_contributions_submission_student_unique ON public."SubmissionContributions" USING btree ("submissionId", "studentId");


--
-- Name: submission_files_question_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX submission_files_question_id ON public."SubmissionFiles" USING btree ("questionId");


--
-- Name: submission_files_submission_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX submission_files_submission_id ON public."SubmissionFiles" USING btree ("submissionId");


--
-- Name: submission_files_uploaded_by; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX submission_files_uploaded_by ON public."SubmissionFiles" USING btree ("uploadedBy");


--
-- Name: AssessmentAnswers AssessmentAnswers_gradedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentAnswers"
    ADD CONSTRAINT "AssessmentAnswers_gradedBy_fkey" FOREIGN KEY ("gradedBy") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: AssessmentAnswers AssessmentAnswers_questionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentAnswers"
    ADD CONSTRAINT "AssessmentAnswers_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES public."AssessmentQuestions"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: AssessmentAnswers AssessmentAnswers_submissionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentAnswers"
    ADD CONSTRAINT "AssessmentAnswers_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES public."AssessmentSubmissions"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: AssessmentAttachments AssessmentAttachments_assessmentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentAttachments"
    ADD CONSTRAINT "AssessmentAttachments_assessmentId_fkey" FOREIGN KEY ("assessmentId") REFERENCES public."Assessments"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: AssessmentAttachments AssessmentAttachments_questionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentAttachments"
    ADD CONSTRAINT "AssessmentAttachments_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES public."AssessmentQuestions"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: AssessmentAttachments AssessmentAttachments_uploadedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentAttachments"
    ADD CONSTRAINT "AssessmentAttachments_uploadedBy_fkey" FOREIGN KEY ("uploadedBy") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: AssessmentQuestionOptions AssessmentQuestionOptions_questionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentQuestionOptions"
    ADD CONSTRAINT "AssessmentQuestionOptions_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES public."AssessmentQuestions"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: AssessmentQuestions AssessmentQuestions_assessmentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentQuestions"
    ADD CONSTRAINT "AssessmentQuestions_assessmentId_fkey" FOREIGN KEY ("assessmentId") REFERENCES public."Assessments"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: AssessmentResults AssessmentResults_assessmentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentResults"
    ADD CONSTRAINT "AssessmentResults_assessmentId_fkey" FOREIGN KEY ("assessmentId") REFERENCES public."Assessments"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: AssessmentResults AssessmentResults_gradedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentResults"
    ADD CONSTRAINT "AssessmentResults_gradedBy_fkey" FOREIGN KEY ("gradedBy") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: AssessmentResults AssessmentResults_releasedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentResults"
    ADD CONSTRAINT "AssessmentResults_releasedBy_fkey" FOREIGN KEY ("releasedBy") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: AssessmentResults AssessmentResults_schoolId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentResults"
    ADD CONSTRAINT "AssessmentResults_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES public."Schools"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: AssessmentResults AssessmentResults_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentResults"
    ADD CONSTRAINT "AssessmentResults_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: AssessmentResults AssessmentResults_submissionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentResults"
    ADD CONSTRAINT "AssessmentResults_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES public."AssessmentSubmissions"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: AssessmentSubmissions AssessmentSubmissions_assessmentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentSubmissions"
    ADD CONSTRAINT "AssessmentSubmissions_assessmentId_fkey" FOREIGN KEY ("assessmentId") REFERENCES public."Assessments"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: AssessmentSubmissions AssessmentSubmissions_groupId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentSubmissions"
    ADD CONSTRAINT "AssessmentSubmissions_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES public."ProjectGroups"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: AssessmentSubmissions AssessmentSubmissions_schoolId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentSubmissions"
    ADD CONSTRAINT "AssessmentSubmissions_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES public."Schools"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: AssessmentSubmissions AssessmentSubmissions_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentSubmissions"
    ADD CONSTRAINT "AssessmentSubmissions_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: AssessmentTargets AssessmentTargets_assessmentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentTargets"
    ADD CONSTRAINT "AssessmentTargets_assessmentId_fkey" FOREIGN KEY ("assessmentId") REFERENCES public."Assessments"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: AssessmentTargets AssessmentTargets_groupId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentTargets"
    ADD CONSTRAINT "AssessmentTargets_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES public."ProjectGroups"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: AssessmentTargets AssessmentTargets_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentTargets"
    ADD CONSTRAINT "AssessmentTargets_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Assessments Assessments_classSubjectId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Assessments"
    ADD CONSTRAINT "Assessments_classSubjectId_fkey" FOREIGN KEY ("classSubjectId") REFERENCES public."ClassSubjects"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Assessments Assessments_createdBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Assessments"
    ADD CONSTRAINT "Assessments_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Assessments Assessments_schoolId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Assessments"
    ADD CONSTRAINT "Assessments_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES public."Schools"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: ClassSubjects ClassSubjects_classId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ClassSubjects"
    ADD CONSTRAINT "ClassSubjects_classId_fkey" FOREIGN KEY ("classId") REFERENCES public."Classes"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ClassSubjects ClassSubjects_subjectId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ClassSubjects"
    ADD CONSTRAINT "ClassSubjects_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES public."Subjects"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ClassSubjects ClassSubjects_teacherId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ClassSubjects"
    ADD CONSTRAINT "ClassSubjects_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Classes Classes_schoolId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Classes"
    ADD CONSTRAINT "Classes_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES public."Schools"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Classes Classes_teacherId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Classes"
    ADD CONSTRAINT "Classes_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Notifications Notifications_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Notifications"
    ADD CONSTRAINT "Notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ProjectGroupMembers ProjectGroupMembers_groupId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ProjectGroupMembers"
    ADD CONSTRAINT "ProjectGroupMembers_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES public."ProjectGroups"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ProjectGroupMembers ProjectGroupMembers_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ProjectGroupMembers"
    ADD CONSTRAINT "ProjectGroupMembers_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ProjectGroups ProjectGroups_classSubjectId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ProjectGroups"
    ADD CONSTRAINT "ProjectGroups_classSubjectId_fkey" FOREIGN KEY ("classSubjectId") REFERENCES public."ClassSubjects"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: ProjectGroups ProjectGroups_createdBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ProjectGroups"
    ADD CONSTRAINT "ProjectGroups_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: ProjectGroups ProjectGroups_leaderId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ProjectGroups"
    ADD CONSTRAINT "ProjectGroups_leaderId_fkey" FOREIGN KEY ("leaderId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: ProjectGroups ProjectGroups_schoolId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ProjectGroups"
    ADD CONSTRAINT "ProjectGroups_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES public."Schools"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Schools Schools_createdBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Schools"
    ADD CONSTRAINT "Schools_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: StudentSubjects StudentSubjects_classSubjectId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."StudentSubjects"
    ADD CONSTRAINT "StudentSubjects_classSubjectId_fkey" FOREIGN KEY ("classSubjectId") REFERENCES public."ClassSubjects"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: StudentSubjects StudentSubjects_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."StudentSubjects"
    ADD CONSTRAINT "StudentSubjects_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Subjects Subjects_schoolId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Subjects"
    ADD CONSTRAINT "Subjects_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES public."Schools"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: SubmissionContributions SubmissionContributions_declaredBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."SubmissionContributions"
    ADD CONSTRAINT "SubmissionContributions_declaredBy_fkey" FOREIGN KEY ("declaredBy") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: SubmissionContributions SubmissionContributions_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."SubmissionContributions"
    ADD CONSTRAINT "SubmissionContributions_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: SubmissionContributions SubmissionContributions_submissionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."SubmissionContributions"
    ADD CONSTRAINT "SubmissionContributions_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES public."AssessmentSubmissions"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: SubmissionFiles SubmissionFiles_questionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."SubmissionFiles"
    ADD CONSTRAINT "SubmissionFiles_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES public."AssessmentQuestions"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: SubmissionFiles SubmissionFiles_submissionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."SubmissionFiles"
    ADD CONSTRAINT "SubmissionFiles_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES public."AssessmentSubmissions"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: SubmissionFiles SubmissionFiles_uploadedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."SubmissionFiles"
    ADD CONSTRAINT "SubmissionFiles_uploadedBy_fkey" FOREIGN KEY ("uploadedBy") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Users Users_classId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_classId_fkey" FOREIGN KEY ("classId") REFERENCES public."Classes"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Users Users_schoolId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES public."Schools"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: announcements announcements_classId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.announcements
    ADD CONSTRAINT "announcements_classId_fkey" FOREIGN KEY ("classId") REFERENCES public."Classes"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: announcements announcements_createdBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.announcements
    ADD CONSTRAINT "announcements_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: announcements announcements_schoolId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.announcements
    ADD CONSTRAINT "announcements_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES public."Schools"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- PostgreSQL database dump complete
--

\unrestrict T6QdQhmq7F3rcIxhOLwFzoJExdeElp3eOiknp9gFLskSCMd74qjywBEfaGX7Piu

