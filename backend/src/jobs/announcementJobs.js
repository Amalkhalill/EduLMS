"use strict";

const {
  publishDueAnnouncements,
} = require("../services/announcementService");

const INTERVAL_MS = 60 * 1000;

let timer = null;
let running = false;

const runOnce = async () => {
  // Pichla run abhi chal raha ho to naya shuru na karo.
  if (running) return;

  running = true;

  try {
    const count = await publishDueAnnouncements();

    if (count > 0) {
      console.log(
        `[ANNOUNCEMENT JOB] Published ${count} scheduled announcement(s).`
      );
    }
  } catch (error) {
    console.error("[ANNOUNCEMENT JOB] Run failed:", error.message);
  } finally {
    running = false;
  }
};

const startAnnouncementJobs = () => {
  if (process.env.ANNOUNCEMENT_JOBS_ENABLED === "false") {
    console.log("[ANNOUNCEMENT JOB] Disabled by environment.");
    return;
  }

  if (timer) return;

  runOnce();

  timer = setInterval(runOnce, INTERVAL_MS);
};

module.exports = { startAnnouncementJobs };