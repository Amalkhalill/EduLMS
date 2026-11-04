// =====================================================
// ASSESSMENT BACKGROUND JOBS
// =====================================================
// One timer that runs three small jobs every minute:
//
//  1. scheduled assessments whose publish time has come are
//     published (and the students are notified),
//  2. attempts whose time is over (or whose assessment was
//     closed) are submitted automatically,
//  3. published assessments whose deadline has passed are
//     closed.
//
// The jobs are safe if two servers run them at the same time:
// every status change checks the old status first, so one
// row is only processed once.
//
// To switch the jobs off on a server, set
//   ASSESSMENT_JOBS_ENABLED=false
// To change the speed, set ASSESSMENT_JOBS_INTERVAL_MS.
// =====================================================

const {
  processScheduledAssessments,
  closeExpiredAssessments,
} = require("../services/assessmentService");

const { finalizeExpiredAttempts } = require("../services/submissionService");

const DEFAULT_INTERVAL_MS = 60 * 1000;
const FIRST_RUN_DELAY_MS = 5 * 1000;

let running = false;

// Runs all jobs once. Never throws.
const runAssessmentJobsOnce = async () => {
  // Skip when the previous run is still working
  if (running) {
    return null;
  }

  running = true;

  const summary = {};

  try {
    summary.scheduled = await processScheduledAssessments();
    summary.closed = await closeExpiredAssessments();
    summary.attempts = await finalizeExpiredAttempts();

    const didSomething =
      summary.scheduled.published > 0 ||
      summary.attempts.finalized > 0 ||
      summary.attempts.discarded > 0 ||
      summary.closed.closed > 0;

    if (didSomething) {
      console.log("[ASSESSMENT JOBS]", JSON.stringify(summary));
    }
  } catch (error) {
    console.error("[ASSESSMENT JOBS] Failed:", error.message);
  } finally {
    running = false;
  }

  return summary;
};

// Starts the timer. Returns a function that stops it.
const startAssessmentJobs = () => {
  if (String(process.env.ASSESSMENT_JOBS_ENABLED).toLowerCase() === "false") {
    console.log("[ASSESSMENT JOBS] Disabled by ASSESSMENT_JOBS_ENABLED=false");

    return () => { };
  }

  const intervalMs =
    Number(process.env.ASSESSMENT_JOBS_INTERVAL_MS) || DEFAULT_INTERVAL_MS;

  const first = setTimeout(runAssessmentJobsOnce, FIRST_RUN_DELAY_MS);
  const timer = setInterval(runAssessmentJobsOnce, intervalMs);

  // The timers must not keep the process alive on shutdown
  first.unref();
  timer.unref();

  console.log(
    `[ASSESSMENT JOBS] Started (every ${Math.round(intervalMs / 1000)} seconds)`
  );

  return () => {
    clearTimeout(first);
    clearInterval(timer);
  };
};

module.exports = {
  runAssessmentJobsOnce,
  startAssessmentJobs,
};