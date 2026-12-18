"use strict";

/* =========================================================
   LONDON LANGUAGE SCHOOL PORTAL
   Browser-based production front end
========================================================= */

const STORAGE_KEY = "lls_portal_v1";

const LEVELS = [
  "Young Learners",
  "A1",
  "A2",
  "B1",
  "B2",
  "C1",
  "C2"
];

const ENQUIRY_STAGES = [
  "New",
  "Contacted",
  "Placement/Trial Booked",
  "Placement/Trial Completed",
  "Course Offered",
  "Enrolled",
  "Lost"
];

const PAGE_TITLES = {
  dashboard: "Dashboard",
  lesson: "Lesson",
  students: "Students",
  classes: "Classes",
  timetable: "Timetable",
  attendance: "Attendance",
  homework: "Homework",
  fees: "Fees & Payments",
  enquiries: "Enquiries",
  teachers: "Teachers",
  reports: "Reports",
  settings: "Settings",
  biology: "Biology (IGCSE)",
  conversation: "Conversation lessons"
};

const CHART_COLOURS = [
  "#0b3b78",
  "#ee3124",
  "#177b52",
  "#b76811",
  "#6d55a3",
  "#3b7da7",
  "#8d4050"
];

let state = loadState();
let confirmCallback = null;
let attendanceDraft = {};

/* =========================================================
   DEFAULT DATA
========================================================= */

function getDefaultState() {
  const today = isoDate(new Date());
  const followUpDate = isoDate(addDays(new Date(), 2));

  return {
    settings: {
      schoolName: "London Language School",
      phone: "",
      email: "",
      address: "Bagheria, Sicily, Italy"
    },

    teachers: [
      {
        id: makeId("teacher"),
        name: "Anna Romano",
        email: "",
        phone: "",
        role: "English Teacher",
        status: "Active",
        notes: ""
      },
      {
        id: makeId("teacher"),
        name: "James Taylor",
        email: "",
        phone: "",
        role: "English Teacher",
        status: "Active",
        notes: ""
      }
    ],

    classes: [],

    students: [],

    payments: [],

    enquiries: [
      {
        id: makeId("enquiry"),
        name: "Sample Enquiry",
        age: "",
        phone: "",
        email: "",
        course: "Cambridge English",
        source: "WhatsApp",
        status: "New",
        followup: followUpDate,
        created: today,
        notes: "Example enquiry — edit or delete this record."
      }
    ],

    attendance: {}
  };
}

/* =========================================================
   INITIALISATION
========================================================= */

document.addEventListener("DOMContentLoaded", initialisePortal);

function initialisePortal() {
  ensureStateStructure();
  bindNavigation();
  bindGlobalControls();
  bindForms();
  bindFilters();
  initialiseDates();
  populateSelects();
  renderAll();
  navigateTo(readPageFromHash() || "dashboard", false);
}

function ensureStateStructure() {
  const defaults = getDefaultState();

  state.settings = {
    ...defaults.settings,
    ...(state.settings || {})
  };

  state.teachers = Array.isArray(state.teachers)
    ? state.teachers
    : [];

  state.classes = Array.isArray(state.classes)
    ? state.classes
    : [];

  state.students = Array.isArray(state.students)
    ? state.students
    : [];

  state.payments = Array.isArray(state.payments)
    ? state.payments
    : [];

  state.enquiries = Array.isArray(state.enquiries)
    ? state.enquiries
    : [];

  state.attendance =
    state.attendance && typeof state.attendance === "object"
      ? state.attendance
      : {};

  saveState();
}

function initialiseDates() {
  const today = new Date();

  setValue("attendanceDate", isoDate(today));
  setValue("studentJoined", isoDate(today));
  setValue("paymentDate", isoDate(today));
  setValue("enquiryCreated", isoDate(today));

  const formatted = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(today);

  text("todayLabel", formatted);
}

/* =========================================================
   STORAGE
========================================================= */

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      const defaults = getDefaultState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
      return defaults;
    }

    return JSON.parse(saved);
  } catch (error) {
    console.error("Unable to load portal data:", error);
    return getDefaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error("Unable to save portal data:", error);
    showToast("Could not save data in this browser.", "error");
  }
}

/* =========================================================
   NAVIGATION
========================================================= */

function bindNavigation() {
  document.querySelectorAll("[data-page]").forEach((button) => {
    button.addEventListener("click", () => {
      navigateTo(button.dataset.page);
    });
  });

  document.querySelectorAll("[data-page-target]").forEach((button) => {
    button.addEventListener("click", () => {
      navigateTo(button.dataset.pageTarget);
      closeUserDropdown();
    });
  });

  window.addEventListener("hashchange", () => {
    const page = readPageFromHash();

    if (page && PAGE_TITLES[page]) {
      navigateTo(page, false);
    }
  });
}

function navigateTo(page, updateHash = true) {
  if (!PAGE_TITLES[page]) {
    page = "dashboard";
  }
  // V22: teachers only see the teaching pages.
  if (typeof llsIsTeacher === "function" && llsIsTeacher() && LLS_TEACHER_PAGES.indexOf(page) === -1 && !(page === "biology" && llsIsColin_())) {
    page = "dashboard";
  }

  document.querySelectorAll(".page").forEach((section) => {
    section.classList.toggle(
      "active",
      section.id === `page-${page}`
    );
  });

  document.querySelectorAll(".nav-item[data-page]").forEach((button) => {
    button.classList.toggle(
      "active",
      button.dataset.page === page
    );
  });

  text("pageTitle", PAGE_TITLES[page]);

  if (updateHash) {
    history.replaceState(null, "", `#${page}`);
  }

  document.body.classList.remove("sidebar-open");
  closeGlobalSearch();
  closeUserDropdown();

  if (page === "attendance") {
    // V2.5: attendance is now live (Google Sheets), not local storage.
    // Calling the old renderAttendance() here used to swap in the old
    // 3-button UI, which has no data-live-attendance-row markup, so
    // clicking Save afterwards falsely reported "no students in this class".
    if (typeof populateLiveAttendanceClasses === "function") populateLiveAttendanceClasses();
    if (typeof renderLiveAttendance === "function") renderLiveAttendance();
  }

  if (page === "homework") {
    try { llsTestFromLesson = false; } catch (_) {}
    if (typeof renderHomeworkLoginState === "function") renderHomeworkLoginState();
  }

  if (page === "lesson" && typeof llsInitLessonPage === "function") llsInitLessonPage();

  if (page === "reports") {
    renderReports();
  }

  if (page === "timetable" && typeof llsRenderTimetable === "function") llsRenderTimetable();
  if (page === "biology") llsRenderBiology_();
  if (page === "conversation") llsRenderConversation_();

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

function readPageFromHash() {
  return location.hash.replace("#", "").trim();
}

/* =========================================================
   GLOBAL CONTROLS
========================================================= */

function bindGlobalControls() {
  const mobileMenuButton = byId("mobileMenuButton");
  const sidebarOverlay = byId("sidebarOverlay");
  const userMenuButton = byId("userMenuButton");
  const notificationButton = byId("notificationButton");
  const closeNotificationButton = byId("closeNotificationPanel");

  mobileMenuButton.addEventListener("click", () => {
    document.body.classList.add("sidebar-open");
  });

  sidebarOverlay.addEventListener("click", () => {
    document.body.classList.remove("sidebar-open");
  });

  userMenuButton.addEventListener("click", (event) => {
    event.stopPropagation();
    byId("userDropdown").classList.toggle("visible");
  });

  notificationButton.addEventListener("click", () => {
    byId("notificationPanel").classList.add("open");
  });

  closeNotificationButton.addEventListener("click", () => {
    byId("notificationPanel").classList.remove("open");
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".user-menu-wrap")) {
      closeUserDropdown();
    }

    if (
      !event.target.closest(".global-search") &&
      !event.target.closest(".global-search-results")
    ) {
      closeGlobalSearch();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeAllModals();
      closeGlobalSearch();
      closeUserDropdown();
      byId("notificationPanel").classList.remove("open");
      document.body.classList.remove("sidebar-open");
    }
  });

  document.querySelectorAll("[data-close-modal]").forEach((button) => {
    button.addEventListener("click", () => {
      closeModal(button.dataset.closeModal);
    });
  });

  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("mousedown", (event) => {
      if (event.target === backdrop) {
        closeModal(backdrop.id);
      }
    });
  });

  byId("quickStudentButton").addEventListener("click", openNewStudent);
  byId("quickEnquiryButton").addEventListener("click", openNewEnquiry);
  byId("addStudentButton").addEventListener("click", openNewStudent);
  byId("addClassButton").addEventListener("click", openNewClass);
  byId("addPaymentButton").addEventListener("click", openNewPayment);
  byId("addEnquiryButton").addEventListener("click", openNewEnquiry);
  byId("addTeacherButton").addEventListener("click", openNewTeacher);

  byId("exportStudentsButton").addEventListener(
    "click",
    exportStudentsCsv
  );

  byId("exportPaymentsButton").addEventListener(
    "click",
    exportPaymentsCsv
  );

  byId("exportEnquiriesButton").addEventListener(
    "click",
    exportEnquiriesCsv
  );

  byId("exportAttendanceButton").addEventListener(
    "click",
    exportAttendanceCsv
  );

  byId("exportFullReportButton").addEventListener(
    "click",
    exportFullReport
  );

  byId("backupDataButton").addEventListener(
    "click",
    exportBackup
  );

  byId("settingsExportBackup").addEventListener(
    "click",
    exportBackup
  );

  byId("backupImportInput").addEventListener(
    "change",
    importBackup
  );

  byId("resetPortalButton").addEventListener("click", () => {
    openConfirm(
      "Reset portal data?",
      "This will remove the current portal records stored in this browser and restore the original starter data.",
      () => {
        state = getDefaultState();
        saveState();
        populateSelects();
        renderAll();
        showToast("Portal data reset.", "success");
      },
      "Reset"
    );
  });

  byId("globalSearchInput").addEventListener(
    "input",
    renderGlobalSearch
  );
}

/* =========================================================
   FILTERS
========================================================= */

function bindFilters() {
  [
    "studentSearch",
    "studentStatusFilter",
    "studentLevelFilter"
  ].forEach((id) => {
    byId(id).addEventListener("input", renderStudents);
    byId(id).addEventListener("change", renderStudents);
  });

  [
    "classSearch",
    "classDayFilter"
  ].forEach((id) => {
    byId(id).addEventListener("input", renderClasses);
    byId(id).addEventListener("change", renderClasses);
  });

  [
    "paymentSearch",
    "paymentStatusFilter"
  ].forEach((id) => {
    byId(id).addEventListener("input", renderPayments);
    byId(id).addEventListener("change", renderPayments);
  });

  [
    "enquirySearch",
    "enquiryStatusFilter"
  ].forEach((id) => {
    byId(id).addEventListener("input", renderEnquiries);
    byId(id).addEventListener("change", renderEnquiries);
  });

  // Attendance class/date/save controls are bound by the live V2.5
  // Google-Sheets attendance block further down this file, not here.
}

/* =========================================================
   FORMS
========================================================= */

function bindForms() {
  byId("studentForm").addEventListener(
    "submit",
    saveStudentForm
  );

  byId("classForm").addEventListener(
    "submit",
    saveClassForm
  );

  byId("paymentForm").addEventListener(
    "submit",
    savePaymentForm
  );

  byId("enquiryForm").addEventListener(
    "submit",
    saveEnquiryForm
  );

  byId("teacherForm").addEventListener(
    "submit",
    saveTeacherForm
  );

  byId("settingsForm").addEventListener(
    "submit",
    saveSettingsForm
  );

  byId("confirmActionButton").addEventListener(
    "click",
    executeConfirmAction
  );
}

/* =========================================================
   MASTER RENDER
========================================================= */

function renderAll() {
  populateSelects();
  renderDashboard();
  renderStudents();
  renderClasses();
  if (typeof llsRenderTimetable === "function") llsRenderTimetable();
  // Attendance is rendered by the live Google-Sheets system (see V2.5 block
  // near the bottom of this file), not here. Calling the old local
  // renderAttendance() on every render cycle used to intermittently
  // overwrite the live attendance table with the disconnected local one.
  renderPayments();
  renderEnquiries();
  renderTeachers();
  renderReports();
  renderSettings();
  renderNotifications();
}

/* =========================================================
   DASHBOARD
========================================================= */

function renderDashboard() {
  const activeStudents = state.students.filter(
    (student) => student.status === "Active"
  );

  const totalCollected = sum(
    state.payments.map((payment) => number(payment.paid))
  );

  const currentMonthCollected = sum(
    state.payments
      .filter((payment) => isCurrentMonth(payment.date))
      .map((payment) => number(payment.paid))
  );

  const totalFees = sum(
    state.payments.map((payment) => number(payment.fee))
  );

  const outstanding = Math.max(
    0,
    totalFees - totalCollected
  );

  const openEnquiries = state.enquiries.filter(
    (enquiry) =>
      !["Enrolled", "Lost"].includes(enquiry.status)
  );

  text("statStudents", activeStudents.length);
  text(
    "statStudentsSub",
    (() => {
      const records = state.students.filter((student) => !llsIsRemovedStudent(student)).length;
      return `${records} total student record${records === 1 ? "" : "s"}`;
    })()
  );

  text("statClasses", state.classes.length);
  text(
    "statClassesSub",
    `${state.teachers.filter((teacher) => teacher.status === "Active").length} active teacher${state.teachers.filter((teacher) => teacher.status === "Active").length === 1 ? "" : "s"}`
  );

  text(
    "statCollected",
    formatMoney(currentMonthCollected)
  );

  text(
    "statCollectedSub",
    "Payments dated this month"
  );

  text("statEnquiries", openEnquiries.length);
  text(
    "statEnquiriesSub",
    openEnquiries.length
      ? "Active sales opportunities"
      : "Nothing waiting"
  );

  renderTodayClasses();
  renderStudentBreakdown();
  renderRecentEnquiries();
  if (typeof llsRenderNoFeePanel === "function") llsRenderNoFeePanel();
  if (typeof llsRenderOverduePanel === "function") llsRenderOverduePanel();
  if (typeof llsRenderCancelPanel === "function") llsRenderCancelPanel();
  if (typeof llsScheduleWeekPanels_ === "function") llsScheduleWeekPanels_();

  text(
    "dashboardPaidAmount",
    formatMoney(totalCollected)
  );

  text(
    "dashboardDueAmount",
    formatMoney(outstanding)
  );

  const collectionRate =
    totalFees > 0
      ? Math.min(100, (totalCollected / totalFees) * 100)
      : 0;

  byId("paymentProgressBar").style.width =
    `${collectionRate}%`;

  text(
    "paymentProgressText",
    totalFees
      ? `${Math.round(collectionRate)}% of recorded fees have been collected.`
      : "No payment data yet."
  );
}

function renderTodayClasses() {
  const container = byId("todayClassesList");
  const todayName = new Intl.DateTimeFormat(
    "en-GB",
    { weekday: "long" }
  ).format(new Date());

  // V15.4: a class can meet on a second weekday (Day 2 / Time 2).
  const classes = state.classes
    .filter((item) => String(item.status || "").trim().toLowerCase() === "active")
    .filter((item) => item.day === todayName || item.day2 === todayName)
    .map((item) => item.day === todayName ? item : { ...item, time: item.time2 || item.time })
    .sort((a, b) => a.time.localeCompare(b.time));

  if (!classes.length) {
    container.innerHTML = emptyState(
      `No classes scheduled for ${todayName}.`
    );
    return;
  }

  container.innerHTML = classes
    .map((item) => {
      const enrolled = getClassStudents(item.id).length;
      const teacher = getTeacher(item.teacherId) || (item.teacherName ? { name: item.teacherName } : null);

      return `
        <div class="schedule-item">
          <div class="schedule-time">${escapeHtml(formatTime(item.time))}</div>

          <div class="schedule-info">
            <strong>${escapeHtml(item.name)}${typeof llsIsCancelled === "function" && llsIsCancelled(item.id, isoDate(new Date())) ? ' <span class="cancel-tag">🚫 Cancelled</span>' : ""}</strong>
            <span>
              ${escapeHtml(item.level)}
              · ${escapeHtml(teacher?.name || "Teacher not assigned")}
              ${item.room ? ` · ${escapeHtml(item.room)}` : ""}
            </span>
          </div>

          <div class="schedule-count">
            ${enrolled} student${enrolled === 1 ? "" : "s"}
          </div>
        </div>
      `;
    })
    .join("");
}

function renderStudentBreakdown() {
  const activeStudents = state.students.filter(
    (student) => student.status === "Active"
  );

  const counts = LEVELS
    .map((level) => ({
      level,
      count: activeStudents.filter(
        (student) => student.level === level
      ).length
    }))
    .filter((item) => item.count > 0);

  text("donutTotal", activeStudents.length);

  const donut = byId("studentDonut");
  const legend = byId("studentBreakdownLegend");

  if (!activeStudents.length) {
    donut.style.background = "var(--ink-100)";
    legend.innerHTML = `
      <p class="muted">Add active students to see the level breakdown.</p>
    `;
    return;
  }

  let angle = 0;
  const segments = [];

  counts.forEach((item, index) => {
    const degrees =
      (item.count / activeStudents.length) * 360;

    const start = angle;
    const end = angle + degrees;
    const colour =
      CHART_COLOURS[index % CHART_COLOURS.length];

    segments.push(
      `${colour} ${start}deg ${end}deg`
    );

    angle = end;
  });

  donut.style.background =
    `conic-gradient(${segments.join(",")})`;

  legend.innerHTML = counts
    .map((item, index) => `
      <div class="legend-row">
        <span
          class="legend-dot"
          style="background:${CHART_COLOURS[index % CHART_COLOURS.length]}"
        ></span>
        <span>${escapeHtml(item.level)}</span>
        <strong>${item.count}</strong>
      </div>
    `)
    .join("");
}

function renderRecentEnquiries() {
  const container = byId("recentEnquiriesList");

  const enquiries = [...state.enquiries]
    .filter(
      (enquiry) =>
        !["Enrolled", "Lost"].includes(enquiry.status)
    )
    .sort((a, b) =>
      String(b.created).localeCompare(String(a.created))
    )
    .slice(0, 5);

  if (!enquiries.length) {
    container.innerHTML = emptyState(
      "No active enquiries."
    );
    return;
  }

  container.innerHTML = enquiries
    .map((enquiry) => `
      <div class="compact-item">
        <div class="compact-avatar">
          ${escapeHtml(getInitials(enquiry.name))}
        </div>

        <div class="compact-copy">
          <strong>${escapeHtml(enquiry.name)}</strong>
          <span>${escapeHtml(enquiry.course || "Course not specified")}</span>
        </div>

        ${statusBadge(enquiry.status)}
      </div>
    `)
    .join("");
}

/* =========================================================
   STUDENTS
========================================================= */

function renderStudents() {
  const body = byId("studentsTableBody");

  const query =
    byId("studentSearch").value
      .trim()
      .toLowerCase();

  const status =
    byId("studentStatusFilter").value;

  const level =
    byId("studentLevelFilter").value;

  const students = [...state.students]
    .filter((student) => {
      const haystack = [
        student.firstName,
        student.lastName,
        student.email,
        student.phone,
        student.level,
        getClass(student.classId)?.name
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !query || haystack.includes(query);

      // 8 Oct: "All" never shows removed duplicates; pick "Removed" to see them.
      const matchesStatus =
        status === "all"
          ? !llsIsRemovedStudent(student)
          : student.status === status;

      const matchesLevel =
        level === "all" ||
        student.level === level;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesLevel
      );
    })
    .sort((a, b) =>
      `${a.lastName} ${a.firstName}`.localeCompare(
        `${b.lastName} ${b.firstName}`
      )
    );

  text(
    "studentsTableCount",
    `${students.length} ${status === "Active" ? "current " : status === "all" ? "" : status.toLowerCase() + " "}student${students.length === 1 ? "" : "s"}`
  );

  if (!students.length) {
    body.innerHTML = tableEmptyRow(
      7,
      query || status !== "Active" || level !== "all"
        ? "No students match these filters."
        : "No students yet. Add your first student."
    );
    return;
  }

  body.innerHTML = students
    .map((student) => {
      const classRecord = getClass(student.classId);

      return `
        <tr>
          <td>
            <div class="student-cell">
              <div class="student-avatar">
                ${escapeHtml(
                  getInitials(
                    `${student.firstName} ${student.lastName}`
                  )
                )}
              </div>

              <div>
                <strong>
                  ${escapeHtml(student.firstName)}
                  ${escapeHtml(student.lastName)}
                </strong>
                <span>
                  ${student.dob
                    ? `DOB ${escapeHtml(formatDate(student.dob))}`
                    : "Date of birth not set"}
                </span>
              </div>
            </div>
          </td>

          <td>
            ${classRecord
              ? escapeHtml(classRecord.name)
              : '<span class="muted">Not assigned</span>'}
          </td>

          <td>
            <strong>${escapeHtml(student.level || "—")}</strong>
          </td>

          <td>
            <div class="contact-cell">
              <span>${escapeHtml(student.phone || "—")}</span>
              <span>${escapeHtml(student.email || "—")}</span>
            </div>
          </td>

          <td>${statusBadge(student.status)}</td>

          <td>
            ${student.joined
              ? escapeHtml(formatDate(student.joined))
              : "—"}
          </td>

          <td class="table-actions-cell">
            <div class="row-actions">
              <button
                class="row-action"
                type="button"
                data-edit-student="${student.id}"
              >
                Edit
              </button>

              ${llsIsRemovedStudent(student) ? "" : `<button
                class="row-action"
                type="button"
                data-homework-link="${student.id}"
              >
                📱 App link
              </button>`}

              ${llsStudentRowActions(student)}
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  body
    .querySelectorAll("[data-edit-student]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        openEditStudent(button.dataset.editStudent);
      });
    });

  body
    .querySelectorAll("[data-homework-link]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        openHomeworkLink(button.dataset.homeworkLink);
      });
    });

  body
    .querySelectorAll("[data-delete-student]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        deleteStudent(button.dataset.deleteStudent);
      });
    });

  [
    ["[data-reactivate-student]", "reactivateStudent", reactivateStudent],
    ["[data-remove-duplicate]", "removeDuplicate", removeDuplicateStudent],
    ["[data-restore-student]", "restoreStudent", restoreStudent],
    ["[data-purge-student]", "purgeStudent", purgeStudent]
  ].forEach(([selector, key, handler]) => {
    body.querySelectorAll(selector).forEach((button) => {
      button.addEventListener("click", () => handler(button.dataset[key]));
    });
  });
}

function openNewStudent() {
  const progress = byId("studentHomeworkProgress");
  if (progress) progress.hidden = true;
  const coachBox = byId("studentCoachBox");
  if (coachBox) coachBox.hidden = true;
  pendingConversionEnquiryId = "";
  const conversionFields = byId("conversionEnrolmentFields");
  if (conversionFields) conversionFields.hidden = true;
  byId("studentForm").reset();
  setValue("studentId", "");
  setValue("studentJoined", isoDate(new Date()));
  setValue("studentStatus", "Active");

  populateStudentClassSelect();

  text("studentModalTitle", "Add student");
  openModal("studentModal");
}

function openEditStudent(id) {
  pendingConversionEnquiryId = "";
  const conversionFields = byId("conversionEnrolmentFields");
  if (conversionFields) conversionFields.hidden = true;
  const student = state.students.find(
    (item) => item.id === id
  );

  if (!student) {
    return;
  }

  populateStudentClassSelect();

  setValue("studentId", student.id);
  setValue("studentFirstName", student.firstName);
  setValue("studentLastName", student.lastName);
  setValue("studentEmail", student.email);
  setValue("studentPhone", student.phone);
  setValue("studentDob", student.dob);
  setValue("studentLevel", student.level);
  setValue("studentClass", student.classId);
  llsEnsureSelectOption("studentStatus", student.status);
  setValue("studentStatus", student.status);
  setValue("studentJoined", student.joined);
  setValue("studentParent", student.parent);
  setValue("studentNotes", student.notes);

  text("studentModalTitle", "Edit student");
  openModal("studentModal");
  loadStudentHomeworkProgress(id);
  llsShowCoachBox(student);
}

/*
 * V12.8 — stable student save.
 *
 * IMPORTANT: no GET is allowed in the critical save path.
 * Apps Script writes have been reaching Sheets; the repeated failure came
 * from immediately following a write with getPortalData while Google's
 * ContentService redirect was still unstable.
 *
 * This verifier runs later, silently, and never turns a successful write
 * into a visible save error.
 */
async function llsRefreshCoreAfterSaveInBackground() {
  const delays = [4000, 8000, 12000];

  for (const delay of delays) {
    await new Promise((resolve) => setTimeout(resolve, delay));
    // 30 Sept: don't reload while changes are still on their way to Google,
    // or the old values would briefly come back.
    for (let i = 0; i < 60 && typeof llsSaveQLoad === "function" && llsSaveQLoad().some((j) => !j.error); i++) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }

    try {
      const payload = await llsApiGet("getPortalData");
      llsApplyCorePortalData(payload);
      return true;
    } catch (error) {
      console.warn("LLS V12.8: silent background verification deferred.", error);
    }
  }

  console.warn("LLS V12.8: automatic verification deferred until the next normal refresh.");
  return false;
}

async function saveStudentForm(event) {
  event.preventDefault();

  const id = value("studentId").trim();
  const firstName = value("studentFirstName").trim();
  const lastName = value("studentLastName").trim();
  const isConversion = !id && Boolean(pendingConversionEnquiryId);
  const convEnquiryId = pendingConversionEnquiryId; // 28 Sept: kept for the background save
  const classId = value("studentClass").trim();

  if (!firstName || !lastName) {
    showToast("First name and surname are required.", "error");
    return;
  }

  if (isConversion && !classId) {
    showToast("Choose a class before completing enrolment.", "error");
    return;
  }

  const schoolYear = String(
    byId("conversionSchoolYear")?.value || "2026-27"
  ).trim();

  const courseFee = Number(
    byId("conversionCourseFee")?.value || 0
  );

  const discount = Number(
    byId("conversionDiscount")?.value || 0
  );

  const paymentPlan = String(
    byId("conversionPaymentPlan")?.value || "3 instalments"
  );

  if (isConversion && courseFee <= 0) {
    showToast("Enter the agreed course fee.", "error");
    return;
  }

  if (isConversion && (discount < 0 || discount > courseFee)) {
    showToast("Check the discount amount.", "error");
    return;
  }

  const button = byId("studentForm")?.querySelector('button[type="submit"]');
  const oldLabel = button?.textContent || (id ? "Save changes" : "Save student");

  if (button) {
    button.disabled = true;
    button.textContent = isConversion ? "Completing enrolment…" : "Saving…";
  }

  const fields = {
    "First Name": firstName,
    "Surname": lastName,
    "Email": value("studentEmail").trim(),
    "Phone": value("studentPhone").trim(),
    "Date of Birth": value("studentDob"),
    "Level": value("studentLevel"),
    "Class": "",
    "Status": value("studentStatus") || "Active",
    "Joined": value("studentJoined") || isoDate(new Date()),
    "Parent / Guardian": value("studentParent").trim(),
    "Notes": value("studentNotes").trim()
  };

  llsBgStart("studentModal");
  let bgOk = false;
  // 30 Sept: an edited student shows the new details at once.
  if (id) {
    const early = state.students.find((item) => String(item.id || "").trim() === id);
    if (early) {
      Object.assign(early, {
        firstName, lastName, email: fields["Email"], phone: fields["Phone"], dob: fields["Date of Birth"],
        level: fields["Level"], status: fields["Status"], joined: fields["Joined"],
        parent: fields["Parent / Guardian"], notes: fields["Notes"]
      });
      saveState();
      renderAll();
    }
  }
  try {
    const result = await llsApiPost(
      id
        ? { action: "updateStudent", studentId: id, fields }
        : { action: "createStudent", fields }
    );

    const studentId = String(result.studentId || id || "").trim();

    if (!studentId) {
      throw new Error("Student saved but no Student ID was returned.");
    }

    let enrolment = null;

    /*
      V2.5 FIX
      The Students sheet can display a Class value, but real class membership
      for Attendance comes from the Enrolments sheet. Therefore selecting a
      class for ANY student must also create/maintain the active Enrolment.
    */
    {
      /*
       * V12.8: use the last successfully loaded enrolment snapshot.
       * DO NOT call getPortalData immediately after updateStudent.
       * That immediate read-after-write was the recurring 404/refresh failure.
       */
      const allEnrolments = Array.isArray(llsLivePortalData?.enrolments)
        ? llsLivePortalData.enrolments
        : [];

      const activeForStudent = allEnrolments.filter((item) =>
        String(item["Student ID"] || "").trim() === studentId &&
        String(item["Status"] || "").trim().toLowerCase() === "active"
      );

      const selectedClass = state.classes.find(
        (item) => String(item.id || "").trim() === classId
      );

      const selectedSchoolYear = String(
        selectedClass?.schoolYear || schoolYear || "2026-27"
      ).trim();

      const sameClass = classId ? activeForStudent.find((item) =>
        String(item["Class ID"] || "").trim() === classId &&
        String(item["School Year"] || "").trim() === selectedSchoolYear
      ) : null;

      if (!classId) {
        for (const existing of activeForStudent) {
          const existingId = String(existing["Enrolment ID"] || "").trim();
          if (existingId) {
            await llsApiPost({ action: "endEnrolment", enrolmentId: existingId });
          }
        }
      } else if (sameClass) {
        enrolment = {
          success: true,
          enrolmentId: String(sameClass["Enrolment ID"] || "").trim()
        };
      } else {
        // If the student is moving class, end previous active enrolment(s).
        for (const existing of activeForStudent) {
          const existingId = String(existing["Enrolment ID"] || "").trim();
          if (existingId) {
            await llsApiPost({
              action: "endEnrolment",
              enrolmentId: existingId
            });
          }
        }

        enrolment = await llsApiPost({
          action: "createEnrolment",
          studentId,
          classId,
          schoolYear: selectedSchoolYear,
          startDate: fields["Joined"] || isoDate(new Date())
        });
      }
    }

    if (isConversion) {
      const enquiry = state.enquiries.find(
        (item) => item.id === convEnquiryId
      );

      if (!enquiry) {
        throw new Error("Original enquiry could not be found.");
      }

      if (!enrolment) {
        throw new Error("Class enrolment was not created.");
      }

      await llsApiPost({
        action: "createFee",
        fields: {
          "Student ID": studentId,
          "Enrolment ID": enrolment.enrolmentId || "",
          "School Year": schoolYear,
          "Course Fee": courseFee,
          "Discount": discount,
          "Amount Due": Math.max(0, courseFee - discount),
          "Payment Plan": paymentPlan,
          ...llsInstalmentFields(paymentPlan, Math.max(0, courseFee - discount)),
          "Status": "Open",
          "Notes": `Created from enquiry ${enquiry.id}.`
        }
      });

      await llsApiPost({
        action: "updateEnquiry",
        enquiryId: enquiry.id,
        fields: {
          "Name": enquiry.name,
          "Age": enquiry.age,
          "Phone": enquiry.phone,
          "Email": enquiry.email,
          "Course": enquiry.course,
          "Source": enquiry.source,
          "Stage": "Enrolled",
          "Follow-up": "",
          "Enquiry Date": enquiry.created,
          "Level Result": enquiry.finalLevel || enquiry.levelResult || "",
          "Trial Requested": enquiry.trialDate
            ? "Yes"
            : (enquiry.trialRequested || ""),
          "Notes": [
            enquiry.notes || "",
            enquiry.trialDate
              ? `Placement/Trial date: ${enquiry.trialDate}`
              : "",
            enquiry.assessment
              ? `Teacher assessment: ${enquiry.assessment}`
              : "",
            `Student created: ${studentId}`,
            enrolment.enrolmentId
              ? `Enrolment created: ${enrolment.enrolmentId}`
              : ""
          ].filter(Boolean).join("\n")
        }
      });
    }

    /*
     * V12.8: update the visible student immediately from the user's confirmed
     * selection. Google Sheets remains the source of truth; the silent
     * background verifier reconciles later.
     */
    const localStudent = state.students.find(
      (item) => String(item.id || "").trim() === studentId
    );

    if (localStudent) {
      localStudent.firstName = firstName;
      localStudent.lastName = lastName;
      localStudent.email = fields["Email"];
      localStudent.phone = fields["Phone"];
      localStudent.dob = fields["Date of Birth"];
      localStudent.level = fields["Level"];
      localStudent.classId = classId;
      localStudent.status = fields["Status"];
      localStudent.joined = fields["Joined"];
      localStudent.parent = fields["Parent / Guardian"];
      localStudent.notes = fields["Notes"];
      saveState();
    } else {
      // V19: show a brand-new student straight away (Sheets confirms later).
      state.students.push({
        id: studentId,
        firstName,
        lastName,
        email: fields["Email"],
        phone: fields["Phone"],
        dob: fields["Date of Birth"],
        level: fields["Level"],
        classId,
        status: fields["Status"],
        joined: fields["Joined"],
        parent: fields["Parent / Guardian"],
        notes: fields["Notes"],
        coachUntil: ""
      });
      saveState();
    }

    pendingConversionEnquiryId = "";
    closeModal("studentModal");
    renderAll();

    // V12.8: the save UI is complete now; verification is non-blocking.
    showToast(
      isConversion
        ? "Student enrolment saved. Google Sheets is updating in the background."
        : id
          ? "Student saved. Google Sheets is updating in the background."
          : `Student ${studentId} created. Google Sheets is updating in the background.`,
      "success"
    );

    bgOk = true;
    // V12.8 silent verification. This never holds the Save UI.
    void llsRefreshCoreAfterSaveInBackground();

    if (isConversion) {
      // Enquiry refresh is also non-blocking after a successful conversion.
      void (async () => {
        try {
          // V19: the new course fee shows on Fees & Payments straight away.
          if (typeof llsLoadFinanceFromSheets === "function") {
            await llsLoadFinanceFromSheets(true).catch((e) => console.warn("LLS: finance refresh deferred.", e));
          }
          await llsLoadEnquiriesFromSheets();
          renderAll();
        } catch (error) {
          console.warn("LLS V12.7: enquiry refresh deferred.", error);
        }
      })();
    }
  } catch (error) {
    console.error("LLS student/enrolment save failed:", error);
    showToast(
      error?.message || "Could not save student/class assignment.",
      "error"
    );
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = oldLabel;
    }
    llsBgEnd(bgOk, "studentModal");
  }
}

function deleteStudent(id) {
  const student = state.students.find(
    (item) => item.id === id
  );

  if (!student) {
    return;
  }

  // V15.5: "Delete" used to remove the student only from this browser;
  // the row stayed in Google Sheets and came back on refresh. Now it marks
  // the student Inactive and ends their class enrolments, saved to Sheets.
  // History (payments, attendance) is kept.
  openConfirm(
    "Mark student inactive?",
    `${student.firstName} ${student.lastName} will be marked Inactive and removed from their class. Their payment and attendance history is kept. You can bring them back later: choose "Inactive" in the Students status filter, then press Reactivate.`,
    async () => {
      try {
        // 30 Sept: shown at once, sent to Google in the background.
        const activeEnrolments = (llsLivePortalData.enrolments || []).filter((item) =>
          String(item["Student ID"] || "").trim() === id &&
          String(item["Status"] || "").trim().toLowerCase() === "active"
        );
        const bodies = [{ action: "updateStudent", studentId: id, fields: { "Status": "Inactive" } }];
        for (const enrolment of activeEnrolments) {
          const enrolmentId = String(enrolment["Enrolment ID"] || "").trim();
          if (enrolmentId) {
            bodies.push({ action: "endEnrolment", enrolmentId });
            enrolment["Status"] = "Completed";
          }
        }
        llsQueueSave(`${student.firstName} ${student.lastName}`, bodies);

        // Re-find: a background refresh may have replaced state.students.
        const current = state.students.find((item) => item.id === id);
        if (current) {
          current.status = "Inactive";
          current.classId = "";
        }
        saveState();
        renderAll();
        showToast("Student marked inactive.", "success");
        void llsRefreshCoreAfterSaveInBackground();
      } catch (error) {
        console.error(error);
        showToast(error.message || "Could not update the student.", "error");
      }
    },
    "Mark inactive"
  );
}

/* =========================================================
   8 Oct — Reactivate, Remove duplicate (soft) and Restore.
   Nothing is ever deleted from Google Sheets: "Removed" is just a
   Status value (sent with the existing updateStudent action) that
   hides the record from every list, class, count and search.
========================================================= */

function llsIsRemovedStudent(student) {
  if (!student) return false;
  const status = student.status !== undefined ? student.status : student["Status"];
  return String(status || "").trim().toLowerCase() === "removed";
}

// Edit form: if a student's status isn't one of the options (e.g. "Removed"),
// add it, so saving the form never silently changes it to "Active".
function llsEnsureSelectOption(selectId, optionValue) {
  const select = byId(selectId);
  const wanted = String(optionValue || "").trim();
  if (!select || !wanted) return;
  if ([...select.options].some((option) => option.value === wanted)) return;
  const option = document.createElement("option");
  option.value = wanted;
  option.textContent = wanted;
  select.appendChild(option);
}

function llsStudentRowActions(student) {
  const id = escapeAttribute(student.id);
  if (llsIsRemovedStudent(student)) {
    return llsIsTeacher() ? "" : `<button class="row-action" type="button" data-restore-student="${id}">Restore</button><button class="row-action delete" type="button" data-purge-student="${id}">🗑 Delete permanently</button>`;
  }
  const status = String(student.status || "").trim().toLowerCase();
  const parts = [];
  if (status !== "active") {
    parts.push(`<button class="row-action" type="button" data-reactivate-student="${id}">Reactivate</button>`);
  }
  if (status !== "inactive") {
    parts.push(`<button class="row-action delete" type="button" data-delete-student="${id}">Deactivate</button>`);
  }
  if (!llsIsTeacher()) {
    parts.push(`<button class="row-action delete" type="button" data-remove-duplicate="${id}" title="This student was registered twice: hide this copy">Remove duplicate</button>`);
    // 12 Oct (owner): permanent delete from any row (it deactivates first, in one step). Backup copy kept in the Sheet.
    parts.push(`<button class="row-action delete" type="button" data-purge-student="${id}" title="Delete for good (a backup copy is kept in the Deleted Students tab)">🗑 Delete permanently</button>`);
  }
  return parts.join("");
}

// Queue a Status change (and an optional note) to Google Sheets and show it at once.
function llsQueueStudentStatus_(student, status, noteLine, extraBodies) {
  const fields = { "Status": status };
  if (noteLine) {
    // Prefer the Sheet's own Notes cell so nothing typed there is lost.
    const raw = (llsLivePortalData.students || []).find((r) => String(r["Student ID"] || "").trim() === student.id);
    const oldNotes = String((raw && raw["Notes"] != null ? raw["Notes"] : student.notes) || "").trim();
    fields["Notes"] = oldNotes ? `${oldNotes}\n${noteLine}` : noteLine;
    if (raw) raw["Notes"] = fields["Notes"];
  }
  const bodies = [{ action: "updateStudent", studentId: student.id, fields }, ...(extraBodies || [])];
  llsQueueSave(getStudentName(student) || student.id, bodies);
  const raw = (llsLivePortalData.students || []).find((r) => String(r["Student ID"] || "").trim() === student.id);
  if (raw) raw["Status"] = status;
  // Re-find: a background refresh may have replaced state.students.
  const current = state.students.find((item) => item.id === student.id);
  if (current) {
    current.status = status;
    if (fields["Notes"] !== undefined) current.notes = fields["Notes"];
  }
  saveState();
  renderAll();
  void llsRefreshCoreAfterSaveInBackground();
}

// 9 Oct (owner): delete a student for good. Apps Script V35 first copies the whole row to the
// "Deleted Students" tab (backup), then removes it from Students. Payments and attendance are kept.
function purgeStudent(id) {
  if (llsIsTeacher()) return;
  const student = state.students.find((item) => item.id === id);
  if (!student) return;
  const name = getStudentName(student) || id;
  if ((window.llsServerVersion || 0) > 0 && window.llsServerVersion < 35) {
    showToast("Permanent delete needs the Google Apps Script update (V35). Ask Claude for the install steps.", "error");
    return;
  }
  // 12 Oct (owner: "my wife can't remove students"): one step. The delete used to need "Deactivate" first,
  // and the server refused while that change was still on its way to Google. Now the deactivate, the end of
  // every class enrolment and the delete go to Google together, in this order, through the save queue
  // (after any change to this student that is still waiting), so they can't overtake each other.
  const active = String(student.status || "").trim().toLowerCase() === "active";
  const enrol = llsStudentEnrolments(id);
  const classNames = enrol.active.map((e) => getClass(String(e["Class ID"] || "").trim())?.name || e["Class ID"]).filter(Boolean);
  let moneyLine = "";
  if (window.llsFinanceReady && typeof llsStudentMoneyCheck === "function") {
    const money = llsStudentMoneyCheck(id);
    if (money.paid > 0) moneyLine = ` They have ${formatMoney(money.paid)} of payments recorded: these stay in Fees & Payments.`;
  }
  openConfirm(
    "Delete this student permanently?",
    `${name} (${id}) will disappear from the portal for good` +
      (active ? `${classNames.length ? ` and be taken off ${classNames.join(", ")}` : ""}` : "") +
      `. A backup copy of their details is saved in the "Deleted Students" tab of the Google Sheet. Past payments and attendance stay in the records.${moneyLine} This can't be undone from the portal.`,
    () => {
      const typed = String(byId("purgeConfirmInput")?.value || "").trim().toUpperCase();
      if (typed !== "DELETE") { showToast("Not deleted: type DELETE to confirm.", "info"); return; }
      try {
        const bodies = [];
        if (String(student.status || "").trim().toLowerCase() !== "inactive") bodies.push({ action: "updateStudent", studentId: id, fields: { "Status": "Inactive" } });
        for (const e of enrol.all) {
          const enrolmentId = String(e["Enrolment ID"] || "").trim();
          const st = String(e["Status"] || "").trim().toLowerCase();
          if (enrolmentId && st !== "cancelled") bodies.push({ action: "endEnrolment", enrolmentId });
          if (st === "active") e["Status"] = "Completed";
        }
        bodies.push({ action: "deleteStudentPermanently", studentId: id });
        llsQueueSave(name, bodies);
        state.students = state.students.filter((item) => item.id !== id);
        if (llsLivePortalData.students) llsLivePortalData.students = llsLivePortalData.students.filter((r) => String(r["Student ID"] || "").trim() !== id);
        saveState();
        renderAll();
        showToast(`${name} deleted. Backup saved in the "Deleted Students" tab.`, "success");
      } catch (error) {
        console.error(error);
        showToast(error.message || "Could not delete the student.", "error");
      }
    },
    "Yes, delete permanently"
  );
  // Type DELETE in the box (window.prompt can be blocked by the browser or the installed app).
  const extraBox = byId("confirmModalExtra");
  const actionButton = byId("confirmActionButton");
  if (!extraBox) return;
  extraBox.innerHTML = `<label for="purgeConfirmInput">To confirm, type <strong>DELETE</strong></label>
    <input id="purgeConfirmInput" type="text" autocomplete="off" autocapitalize="characters" placeholder="DELETE">`;
  extraBox.hidden = false;
  if (actionButton) actionButton.disabled = true;
  const input = byId("purgeConfirmInput");
  if (input) {
    input.addEventListener("input", () => { if (actionButton) actionButton.disabled = input.value.trim().toUpperCase() !== "DELETE"; });
    setTimeout(() => input.focus(), 50);
  }
}

function reactivateStudent(id) {
  const student = state.students.find((item) => item.id === id);
  if (!student || llsIsRemovedStudent(student)) return;
  openConfirm(
    "Reactivate student?",
    `${getStudentName(student)} will be set back to Active. They will NOT be put back in a class automatically: afterwards press Edit and choose their class (that also puts them back on the register).`,
    () => {
      try {
        llsQueueStudentStatus_(student, "Active");
        showToast(`${getStudentName(student)} is Active again. Press Edit to choose their class.`, "success");
      } catch (error) {
        console.error(error);
        showToast(error.message || "Could not update the student.", "error");
      }
    },
    "Reactivate"
  );
}

function restoreStudent(id) {
  if (llsIsTeacher()) return;
  const student = state.students.find((item) => item.id === id);
  if (!student) return;
  openConfirm(
    "Restore this record?",
    `${getStudentName(student)} (${student.id}) will come back as Inactive. Then press Reactivate if they are really a current student.`,
    () => {
      try {
        llsQueueStudentStatus_(student, "Inactive", `[${isoDate(new Date())}] Restored: no longer marked as a duplicate.`);
        showToast("Record restored as Inactive.", "success");
      } catch (error) {
        console.error(error);
        showToast(error.message || "Could not update the student.", "error");
      }
    },
    "Restore"
  );
}

function llsNormName_(value) {
  return String(value || "")
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
}

// True when two records are probably the same person (same name either way
// round, same phone, same email, or same surname + date of birth).
function llsLooksLikeSameStudent(a, b) {
  const first = (s) => llsNormName_(s.firstName);
  const last = (s) => llsNormName_(s.lastName);
  if (first(a) && last(a) &&
    ((first(a) === first(b) && last(a) === last(b)) || (first(a) === last(b) && last(a) === first(b)))) return true;
  const digits = (s) => String(s.phone || "").replace(/\D+/g, "").slice(-9);
  if (digits(a).length >= 6 && digits(a) === digits(b)) return true;
  const mail = (s) => String(s.email || "").trim().toLowerCase();
  if (mail(a) && mail(a) === mail(b)) return true;
  if (a.dob && a.dob === b.dob && last(a) && last(a) === last(b)) return true;
  return false;
}

// Money linked to a student record: fee rows, and payments (not voided).
function llsStudentMoneyCheck(studentId, finance) {
  const data = finance || llsLiveFinanceData || {};
  const sid = String(studentId || "").trim();
  const fees = (data.fees || []).filter((fee) => String(fee["Student ID"] || "").trim() === sid);
  const feeIds = new Set(fees.map((fee) => String(fee["Fee ID"] || "").trim()).filter(Boolean));
  const payments = (data.payments || []).filter((payment) =>
    !llsPaymentIsVoid(payment) && number(payment["Amount"]) > 0 &&
    (String(payment["Student ID"] || "").trim() === sid || feeIds.has(String(payment["Fee ID"] || "").trim()))
  );
  return {
    fees,
    payments,
    paid: sum(payments.map((payment) => number(payment["Amount"]))),
    openFees: fees.filter((fee) => number(fee["Amount Due"]) > 0)
  };
}

function llsStudentEnrolments(studentId, enrolments) {
  const sid = String(studentId || "").trim();
  const all = (enrolments || llsLivePortalData.enrolments || []).filter((item) => String(item["Student ID"] || "").trim() === sid);
  return { all, active: all.filter((item) => String(item["Status"] || "").trim().toLowerCase() === "active") };
}

function removeDuplicateStudent(id) {
  if (llsIsTeacher()) {
    showToast("Only the office can remove student records.", "error");
    return;
  }
  const student = state.students.find((item) => item.id === id);
  if (!student || llsIsRemovedStudent(student)) return;
  const name = getStudentName(student) || student.id;

  // Never decide without the payments: wait until Fees & Payments has loaded.
  if (!window.llsFinanceReady) {
    if (typeof llsLoadFinanceFromSheets === "function") void llsLoadFinanceFromSheets(true).catch(() => {});
    showToast("Checking this student's payments first… try again in a few seconds.", "error");
    return;
  }

  const money = llsStudentMoneyCheck(student.id);
  if (money.paid > 0 || money.openFees.length) {
    const why = money.paid > 0
      ? `This record (${student.id}) has ${money.payments.length} payment${money.payments.length === 1 ? "" : "s"} recorded (${formatMoney(money.paid)}), so it can't be removed: the money would disappear from Fees & Payments.`
      : `This record (${student.id}) has a course fee of ${formatMoney(sum(money.openFees.map((fee) => number(fee["Amount Due"]))))} in Fees & Payments, so removing it would leave a fee nobody can see.`;
    openConfirm(
      "Keep this record",
      `${why} Usually the best fix is to remove the OTHER copy of ${name} instead (the one with no payments).` +
        (money.paid > 0 ? "" : ` If this really is the copy to remove, first set its course fee total to €0 in Fees & Payments (write "duplicate" in the notes), then try again.`),
      () => {},
      "OK"
    );
    return;
  }

  const others = state.students
    .filter((item) => item.id !== student.id && !llsIsRemovedStudent(item))
    .sort((a, b) => getStudentName(a).localeCompare(getStudentName(b)));
  if (!others.length) {
    showToast("There is no other student record to keep instead.", "error");
    return;
  }
  const likely = others.filter((item) => llsLooksLikeSameStudent(student, item));
  const rest = others.filter((item) => !likely.includes(item));
  const label = (item) => `${getStudentName(item)} · ${item.id}${item.dob ? ` · born ${formatDate(item.dob)}` : ""} · ${item.status || "Active"}${getClass(item.classId) ? ` · ${getClass(item.classId).name}` : ""}`;
  const optionHtml = (item) => `<option value="${escapeAttribute(item.id)}">${escapeHtml(label(item))}</option>`;

  const enrol = llsStudentEnrolments(student.id);
  const activeClassIds = enrol.active.map((item) => String(item["Class ID"] || "").trim()).filter(Boolean);
  const classNames = activeClassIds.map((cid) => getClass(cid)?.name || cid);
  const facts = [
    classNames.length ? `in class ${classNames.join(", ")} (they will be taken off it)` : "not in any class",
    `${enrol.all.length} class enrolment${enrol.all.length === 1 ? "" : "s"} on record`,
    money.fees.length ? `${money.fees.length} course fee${money.fees.length === 1 ? "" : "s"} at €0` : "no course fee",
    "no payments"
  ];

  openConfirm(
    "Remove duplicate record?",
    `${name} (${student.id}) will be hidden from every list, class, register and count. Nothing is deleted: the row stays in the Google Sheet with Status "Removed" and a note, and you can bring it back with Students → status filter "Removed" → Restore.`,
    () => {
      const keepId = String(byId("duplicateKeepSelect")?.value || "").trim();
      const keep = state.students.find((item) => item.id === keepId);
      if (!keep) {
        showToast("Choose which record to keep.", "error");
        return;
      }
      try {
        const extra = [];
        for (const enrolment of enrol.active) {
          const enrolmentId = String(enrolment["Enrolment ID"] || "").trim();
          if (enrolmentId) {
            extra.push({ action: "endEnrolment", enrolmentId });
            enrolment["Status"] = "Completed";
          }
        }
        llsQueueStudentStatus_(
          student,
          "Removed",
          `[${isoDate(new Date())}] Removed as a duplicate of ${keep.id}.`,
          extra
        );
        const current = state.students.find((item) => item.id === student.id);
        if (current) current.classId = "";
        saveState();
        renderAll();
        const moveHint = activeClassIds.length && !activeClassIds.includes(keep.classId)
          ? ` Now press Edit on ${getStudentName(keep)} and choose their class.`
          : "";
        showToast(`Duplicate hidden. ${getStudentName(keep)} (${keep.id}) is the record to use.${moveHint}`, "success");
      } catch (error) {
        console.error(error);
        showToast(error.message || "Could not update the student.", "error");
      }
    },
    "Remove duplicate"
  );

  const extraBox = byId("confirmModalExtra");
  const actionButton = byId("confirmActionButton");
  if (!extraBox) return;
  extraBox.innerHTML = `
    <p class="confirm-extra-facts">This copy: ${escapeHtml(facts.join(" · "))}.</p>
    <label for="duplicateKeepSelect">Which record is the one to KEEP?</label>
    <select id="duplicateKeepSelect">
      <option value="">Choose the record to keep…</option>
      ${likely.length ? `<optgroup label="Probably the same person">${likely.map(optionHtml).join("")}</optgroup>` : ""}
      <optgroup label="${likely.length ? "Everyone else" : "All students"}">${rest.map(optionHtml).join("")}</optgroup>
    </select>
    <p class="confirm-extra-warn" id="duplicateKeepWarn" hidden></p>`;
  extraBox.hidden = false;
  if (actionButton) actionButton.disabled = true;

  const select = byId("duplicateKeepSelect");
  const warn = byId("duplicateKeepWarn");
  const update = () => {
    const keep = state.students.find((item) => item.id === select.value);
    if (actionButton) actionButton.disabled = !keep;
    const notes = [];
    if (keep) {
      if (activeClassIds.length && !activeClassIds.includes(keep.classId)) {
        notes.push(`This copy is in ${classNames.join(", ")} but ${getStudentName(keep)} (${keep.id}) isn't. Registers and homework already done stay saved under ${student.id} in the Sheet. If this copy is the one teachers have been using, it may be better to keep it and remove the other one instead.`);
      }
      if (String(keep.status || "").toLowerCase() !== "active") {
        notes.push(`The record you keep is ${keep.status || "not active"}: press Reactivate on it afterwards if they are a current student.`);
      }
    }
    warn.textContent = notes.join(" ");
    warn.hidden = !notes.length;
  };
  select.addEventListener("change", update);
  if (likely.length === 1) { select.value = likely[0].id; }
  update();
}

/* =========================================================
   CLASSES
========================================================= */

function renderClasses() {
  const container = byId("classGrid");

  const query =
    byId("classSearch").value
      .trim()
      .toLowerCase();

  const day = byId("classDayFilter").value;

  const classes = [...state.classes]
    .filter((item) => String(item.status || "").trim().toLowerCase() !== "archived")
    .filter((item) => {
      const teacher = getTeacher(item.teacherId) || (item.teacherName ? { name: item.teacherName } : null);

      const haystack = [
        item.name,
        item.level,
        item.day,
        item.room,
        teacher?.name
      ]
        .join(" ")
        .toLowerCase();

      return (
        (!query || haystack.includes(query)) &&
        (day === "all" || item.day === day || item.day2 === day)
      );
    })
    .sort((a, b) => {
      const dayDiff =
        dayIndex(a.day) - dayIndex(b.day);

      if (dayDiff !== 0) {
        return dayDiff;
      }

      return a.time.localeCompare(b.time);
    });

  if (!classes.length) {
    container.innerHTML = emptyState(
      query || day !== "all"
        ? "No classes match these filters."
        : "No classes yet. Create your first class."
    );
    return;
  }

  container.innerHTML = classes
    .map((item) => {
      const teacher = getTeacher(item.teacherId) || (item.teacherName ? { name: item.teacherName } : null);
      const students = getClassStudents(item.id);
      const capacity = Math.max(
        1,
        number(item.capacity) || 1
      );

      const capacityPercentage = Math.min(
        100,
        (students.length / capacity) * 100
      );

      return `
        <article class="class-card">
          <div class="class-card-top">
            <span class="class-level">
              ${escapeHtml(item.level)}
            </span>

            <div class="card-action-menu">
              <button
                class="row-action"
                type="button"
                data-edit-class="${item.id}"
              >
                Edit
              </button>

              <button
                class="row-action delete"
                type="button"
                data-delete-class="${item.id}"
              >
                ×
              </button>
            </div>
          </div>

          <h3>${escapeHtml(item.name)}</h3>

          <div class="class-teacher">
            ${escapeHtml(
              teacher?.name ||
              "Teacher not assigned"
            )}
          </div>

          <div class="class-details">
            <div class="class-detail">
              <span>Day</span>
              <strong>${escapeHtml(item.day2 ? `${item.day.slice(0, 3)} & ${item.day2.slice(0, 3)}` : item.day)}</strong>
            </div>

            <div class="class-detail">
              <span>Time</span>
              <strong>${escapeHtml(item.day2 && item.time2 && item.time2 !== item.time ? `${formatTime(item.time)} / ${formatTime(item.time2)}` : formatTime(item.time))}</strong>
            </div>

            <div class="class-detail">
              <span>Duration</span>
              <strong>${number(item.duration) || 0} min</strong>
            </div>

            <div class="class-detail">
              <span>Room</span>
              <strong>${escapeHtml(item.room || "—")}</strong>
            </div>
          </div>

          <div class="capacity-wrap">
            <div class="capacity-label">
              <span>Class capacity</span>
              <strong>
                ${students.length} / ${capacity}
              </strong>
            </div>

            <div class="capacity-bar">
              <div style="width:${capacityPercentage}%"></div>
            </div>
          </div>
          ${llsClassBookLine(item, students.length)}
        </article>
      `;
    })
    .join("");

  container
    .querySelectorAll("[data-edit-class]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        openEditClass(button.dataset.editClass);
      });
    });

  container
    .querySelectorAll("[data-delete-class]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        deleteClass(button.dataset.deleteClass);
      });
    });

  if (typeof llsTeacherClassControls === "function") llsTeacherClassControls();

  container
    .querySelectorAll("[data-class-applinks]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        llsOpenClassAppLinks(button.dataset.classApplinks);
      });
    });

  container
    .querySelectorAll("[data-class-results]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        llsOpenClassResults(button.dataset.classResults);
      });
    });
}

function openNewClass() {
  byId("classForm").reset();
  setValue("classId", "");
  setValue("classSchoolYear", "2026-27");
  setValue("classCapacity", "10");
  setValue("classDuration", "60");
  setValue("classDay2", "");
  setValue("classTime2", "");
  llsFillBookSelect();
  setValue("classBook", "");
  setValue("classUnits", "");
  setValue("classCurrentUnit", "");
  setValue("classNotes", "");
  setValue("classStatus", "Active");
  text("classModalTitle", "Create class");
  openModal("classModal");
}

function openEditClass(id) {
  const item = state.classes.find((entry) => entry.id === id);
  if (!item) return;

  setValue("classId", item.id);
  setValue("className", item.name);
  setValue("classSchoolYear", item.schoolYear || "2026-27");
  setValue("classLevel", item.level);
  setValue("classTeacher", item.teacherName || item.teacherId || "");
  setValue("classDay", item.day);
  setValue("classTime", item.time);
  setValue("classDay2", item.day2 || "");
  setValue("classTime2", item.time2 || "");
  setValue("classDuration", item.duration || 60);
  setValue("classRoom", item.room);
  setValue("classCapacity", item.capacity || 10);
  setValue("classRegisterSheet", item.registerSheet || "");
  setValue("classStatus", item.status || "Active");
  llsFillBookSelect();
  llsEnsureBookOption_(item.book);
  setValue("classBook", item.book || "");
  setValue("classUnits", item.units || "");
  setValue("classCurrentUnit", item.currentUnit || "");
  setValue("classNotes", item.notes || "");

  text("classModalTitle", "Edit class");
  openModal("classModal");
}

async function saveClassForm(event) {
  event.preventDefault();

  const id = value("classId").trim();
  const className = value("className").trim();
  const schoolYear = value("classSchoolYear").trim() || "2026-27";
  const capacity = Number(value("classCapacity") || 10);

  if (!className) {
    showToast("Class name is required.", "error");
    return;
  }

  if (capacity < 1) {
    showToast("Class capacity must be at least 1.", "error");
    return;
  }

  const submitButton = byId("classForm")?.querySelector('button[type="submit"]');
  const oldLabel = submitButton?.textContent || "Save class";

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = "Saving…";
  }

  const fields = {
    "Class Name": className,
    "School Year": schoolYear,
    "Level": value("classLevel"),
    "Teacher": value("classTeacher").trim(),
    "Day": value("classDay"),
    "Time": value("classTime"),
    "Room": value("classRoom").trim(),
    "Capacity": capacity,
    "Register Sheet": value("classRegisterSheet").trim(),
    "Status": value("classStatus") || "Active"
  };

  // V16.1: second weekly lesson and length (Apps Script V16 saves these).
  const extraFields = {
    "Day 2": value("classDay2"),
    "Time 2": value("classDay2") ? value("classTime2") : "",
    "Duration": value("classDuration") || "",
    // V18: course book / units / current unit drive the student Practice section.
    "Book": value("classBook"),
    "Units": value("classUnits").trim(),
    "Current Unit": value("classCurrentUnit"),
    "Notes": value("classNotes").trim()
  };

  if (extraFields["Day 2"] && !extraFields["Time 2"]) {
    showToast("Add a start time for the second day.", "error");
    if (submitButton) { submitButton.disabled = false; submitButton.textContent = oldLabel; }
    return;
  }

  // 30 Sept: editing a class shows at once and goes to Google in the background.
  if (id) {
    const existing = state.classes.find((item) => String(item.id || "").trim() === id);
    if (existing) {
      Object.assign(existing, {
        name: className, schoolYear, level: fields["Level"], teacherName: fields["Teacher"],
        day: fields["Day"], time: fields["Time"], room: fields["Room"], capacity,
        registerSheet: fields["Register Sheet"], status: fields["Status"],
        day2: extraFields["Day 2"], time2: extraFields["Time 2"],
        duration: Number(extraFields["Duration"]) || existing.duration,
        book: extraFields["Book"], units: extraFields["Units"],
        currentUnit: extraFields["Current Unit"], notes: extraFields["Notes"]
      });
    }
    llsQueueSave(className, { action: "updateClass", classId: id, fields: { ...fields, ...extraFields } });
    saveState();
    closeModal("classModal");
    renderAll();
    showToast("Class saved.", "success");
    if (submitButton) { submitButton.disabled = false; submitButton.textContent = oldLabel; }
    return;
  }

  // A new class needs its Class ID from Google: the form closes now and
  // reopens, filled in, only if Google refuses it.
  llsBgStart("classModal");
  let bgOk = false;
  try {
    const result = await llsApiPost(
      id
        ? { action: "updateClass", classId: id, fields: { ...fields, ...extraFields } }
        : { action: "createClass", fields }
    );

    // createClass only knows the original columns: add the extras after.
    if (!id && result?.classId) {
      await llsApiPost({ action: "updateClass", classId: result.classId, fields: extraFields });
    }

    /*
     * V12.9 — Classes now use the same stable save strategy as Students.
     * Never hold the Save UI open while immediately re-reading Google Sheets.
     */
    const classId = String(result?.classId || id || "").trim();

    if (id) {
      const existing = state.classes.find(
        (item) => String(item.id || "").trim() === id
      );

      if (existing) {
        existing.name = className;
        existing.schoolYear = schoolYear;
        existing.level = fields["Level"];
        existing.teacherName = fields["Teacher"];
        existing.day = fields["Day"];
        existing.time = fields["Time"];
        existing.room = fields["Room"];
        existing.capacity = capacity;
        existing.registerSheet = fields["Register Sheet"];
        existing.status = fields["Status"];
        existing.day2 = extraFields["Day 2"];
        existing.time2 = extraFields["Time 2"];
        existing.duration = Number(extraFields["Duration"]) || existing.duration;
        existing.book = extraFields["Book"];
        existing.units = extraFields["Units"];
        existing.currentUnit = extraFields["Current Unit"];
        existing.notes = extraFields["Notes"];
      }
    } else if (classId) {
      state.classes.push({
        id: classId,
        name: className,
        schoolYear,
        level: fields["Level"],
        teacherId: "",
        teacherName: fields["Teacher"],
        day: fields["Day"],
        time: fields["Time"],
        day2: extraFields["Day 2"],
        time2: extraFields["Time 2"],
        duration: Number(extraFields["Duration"]) || 60,
        book: extraFields["Book"],
        units: extraFields["Units"],
        currentUnit: extraFields["Current Unit"],
        notes: extraFields["Notes"],
        room: fields["Room"],
        capacity,
        registerSheet: fields["Register Sheet"],
        status: fields["Status"]
      });
    }

    saveState();
    closeModal("classModal");
    renderAll();
    bgOk = true;

    showToast(
      id
        ? "Class saved. Google Sheets is updating in the background."
        : classId
          ? `Class ${classId} created. Google Sheets is updating in the background.`
          : "Class sent to Google Sheets. It will appear after verification.",
      "success"
    );

    void llsRefreshCoreAfterSaveInBackground();
  } catch (error) {
    console.error("LLS class save failed:", error);
    showToast(
      error?.message || "Could not save the class.",
      "error"
    );
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = oldLabel;
    }
    llsBgEnd(bgOk, "classModal");
  }
}

function deleteClass(id) {
  const item = getClass(id);

  if (!item) {
    return;
  }

  const studentCount =
    getClassStudents(id).length;

  // V15.5: archive in Google Sheets instead of hiding in this browser only.
  if (studentCount) {
    showToast(
      `${item.name} still has ${studentCount} active student${studentCount === 1 ? "" : "s"}. Move or deactivate them first.`,
      "error"
    );
    return;
  }

  openConfirm(
    "Archive class?",
    `${item.name} will be archived: hidden from Classes, Attendance and the dashboard. Its attendance history is kept.`,
    async () => {
      try {
        llsQueueSave(item.name, { action: "updateClass", classId: id, fields: { "Status": "Archived" } });

        const currentClass = state.classes.find((record) => record.id === id);
        if (currentClass) currentClass.status = "Archived";
        saveState();
        renderAll();
        showToast("Class archived.", "success");
        void llsRefreshCoreAfterSaveInBackground();
      } catch (error) {
        console.error(error);
        showToast(error.message || "Could not archive the class.", "error");
      }
    },
    "Archive"
  );
}

/* =========================================================
   ATTENDANCE
========================================================= */

function populateAttendanceClassSelect() {
  const select = byId("attendanceClassSelect");
  const current = select.value;

  if (!state.classes.length) {
    select.innerHTML =
      `<option value="">No classes available</option>`;
    return;
  }

  select.innerHTML = state.classes
    .map((item) => `
      <option value="${escapeAttribute(item.id)}">
        ${escapeHtml(item.name)} — ${escapeHtml(item.level)}
      </option>
    `)
    .join("");

  if (
    current &&
    state.classes.some((item) => item.id === current)
  ) {
    select.value = current;
  }
}

function renderAttendance() {
  populateAttendanceClassSelect();

  const classId =
    value("attendanceClassSelect");

  const date =
    value("attendanceDate");

  const body =
    byId("attendanceTableBody");

  if (!classId) {
    body.innerHTML = tableEmptyRow(
      4,
      "Create a class before recording attendance."
    );

    updateAttendanceSummary([]);
    return;
  }

  const students = getClassStudents(classId)
    .filter((student) => student.status === "Active")
    .sort((a, b) =>
      a.lastName.localeCompare(b.lastName)
    );

  const key = attendanceKey(classId, date);
  const savedAttendance =
    state.attendance[key] || {};

  attendanceDraft = {};

  students.forEach((student) => {
    attendanceDraft[student.id] =
      savedAttendance[student.id] || "Present";
  });

  if (!students.length) {
    body.innerHTML = tableEmptyRow(
      4,
      "No active students are assigned to this class."
    );

    updateAttendanceSummary([]);
    return;
  }

  body.innerHTML = students
    .map((student) => {
      const current =
        attendanceDraft[student.id];

      return `
        <tr>
          <td>
            <div class="student-cell">
              <div class="student-avatar">
                ${escapeHtml(
                  getInitials(
                    `${student.firstName} ${student.lastName}`
                  )
                )}
              </div>

              <div>
                <strong>
                  ${escapeHtml(student.firstName)}
                  ${escapeHtml(student.lastName)}
                </strong>
              </div>
            </div>
          </td>

          <td>
            <strong>${escapeHtml(student.level)}</strong>
          </td>

          <td>
            <div class="attendance-choice">
              ${attendanceButton(
                student.id,
                "Present",
                current
              )}
              ${attendanceButton(
                student.id,
                "Absent",
                current
              )}
              ${attendanceButton(
                student.id,
                "Late",
                current
              )}
            </div>
          </td>

          <td>
            <span
              id="attendance-status-${student.id}"
            >
              ${statusBadge(current)}
            </span>
          </td>
        </tr>
      `;
    })
    .join("");

  body
    .querySelectorAll("[data-attendance-student]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        const studentId =
          button.dataset.attendanceStudent;

        const status =
          button.dataset.attendanceStatus;

        attendanceDraft[studentId] = status;

        renderAttendanceChoiceState(
          studentId,
          status
        );

        updateAttendanceSummary(students);
      });
    });

  updateAttendanceSummary(students);
}

function attendanceButton(studentId, status, current) {
  const selectedClass =
    current === status
      ? `selected-${slug(status)}`
      : "";

  return `
    <button
      class="${selectedClass}"
      type="button"
      data-attendance-student="${escapeAttribute(studentId)}"
      data-attendance-status="${escapeAttribute(status)}"
    >
      ${escapeHtml(status)}
    </button>
  `;
}

function renderAttendanceChoiceState(studentId, status) {
  document
    .querySelectorAll(
      `[data-attendance-student="${cssEscape(studentId)}"]`
    )
    .forEach((button) => {
      button.classList.remove(
        "selected-present",
        "selected-absent",
        "selected-late"
      );

      if (
        button.dataset.attendanceStatus === status
      ) {
        button.classList.add(
          `selected-${slug(status)}`
        );
      }
    });

  const badge = byId(
    `attendance-status-${studentId}`
  );

  if (badge) {
    badge.innerHTML = statusBadge(status);
  }
}

function updateAttendanceSummary(students) {
  const total = students.length;

  const statuses = students.map(
    (student) =>
      attendanceDraft[student.id] || "Present"
  );

  const present = statuses.filter(
    (status) =>
      status === "Present" ||
      status === "Late"
  ).length;

  const absent = statuses.filter(
    (status) => status === "Absent"
  ).length;

  const rate =
    total > 0
      ? Math.round((present / total) * 100)
      : 0;

  text("attendanceTotal", total);
  text("attendancePresent", present);
  text("attendanceAbsent", absent);
  text("attendanceRate", `${rate}%`);
}

function saveAttendance() {
  const classId =
    value("attendanceClassSelect");

  const date =
    value("attendanceDate");

  if (!classId || !date) {
    showToast(
      "Choose a class and lesson date.",
      "error"
    );
    return;
  }

  const key =
    attendanceKey(classId, date);

  state.attendance[key] = {
    ...attendanceDraft
  };

  saveState();
  renderNotifications();

  showToast(
    "Attendance saved.",
    "success"
  );
}

/* =========================================================
   PAYMENTS
========================================================= */

function renderPayments() {
  const body = byId("paymentsTableBody");

  const query =
    value("paymentSearch")
      .trim()
      .toLowerCase();

  const filterStatus =
    value("paymentStatusFilter");

  const payments = [...state.payments]
    .filter((payment) => {
      const student =
        getStudent(payment.studentId);

      const status =
        paymentStatus(payment);

      const haystack = [
        getStudentName(student),
        payment.description,
        payment.method,
        status
      ]
        .join(" ")
        .toLowerCase();

      return (
        (!query || haystack.includes(query)) &&
        (filterStatus === "all" ||
          status === filterStatus ||
          (filterStatus === "Overdue" && payment.overdue))
      );
    })
    .sort((a, b) =>
      String(b.date).localeCompare(String(a.date))
    );

  updateFinanceStats();
  llsRenderHourPacks();

  if (!payments.length) {
    body.innerHTML = tableEmptyRow(
      8,
      query || filterStatus !== "all"
        ? "No payments match these filters."
        : "No payment records yet."
    );
    return;
  }

  body.innerHTML = payments
    .map((payment) => {
      const student =
        getStudent(payment.studentId);

      const fee = number(payment.fee);
      const paid = number(payment.paid);
      const balance = Math.max(
        0,
        fee - paid
      );

      const status =
        paymentStatus(payment);

      return `
        <tr>
          <td>
            <strong>
              ${escapeHtml(
                getStudentName(student) ||
                "Student removed"
              )}
            </strong>
          </td>

          <td>${escapeHtml(payment.description || "—")}</td>

          <td>${formatMoney(fee)}</td>

          <td>
            <strong>${formatMoney(paid)}</strong>
          </td>

          <td>
            ${formatMoney(balance)}
          </td>

          <td>
            ${payment.date
              ? escapeHtml(formatDate(payment.date))
              : "—"}
          </td>

          <td>
            ${statusBadge(status)}
            ${llsNextDueLine(payment)}
          </td>

          <td class="table-actions-cell">
            <div class="row-actions">
              <button
                class="row-action"
                type="button"
                data-edit-payment="${payment.id}"
              >
                Add payment
              </button>
              <button
                class="row-action"
                type="button"
                data-edit-fee="${payment.id}"
              >
                Edit plan
              </button>
              ${llsReminderLink(payment, student)}

              <button
                class="row-action"
                type="button"
                data-delete-payment="${payment.id}"
              >
                Payments
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  body
    .querySelectorAll("[data-edit-payment]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        openAddPayment(button.dataset.editPayment);
      });
    });

  body
    .querySelectorAll("[data-edit-fee]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        llsOpenFeeEditor(button.dataset.editFee);
      });
    });

  body
    .querySelectorAll("[data-delete-payment]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        deletePayment(button.dataset.deletePayment);
      });
    });
}

function updateFinanceStats() {
  const totalFees = sum(
    state.payments.map((payment) =>
      number(payment.fee)
    )
  );

  const collected = sum(
    state.payments.map((payment) =>
      number(payment.paid)
    )
  );

  const outstanding =
    Math.max(0, totalFees - collected);

  const rate =
    totalFees > 0
      ? Math.round(
          Math.min(
            100,
            (collected / totalFees) * 100
          )
        )
      : 0;

  text(
    "financeTotalFees",
    formatMoney(totalFees)
  );

  text(
    "financeCollected",
    formatMoney(collected)
  );

  text(
    "financeOutstanding",
    formatMoney(outstanding)
  );

  text(
    "financeRate",
    `${rate}%`
  );
}

function openNewPayment() {
  if (!state.students.length) {
    showToast(
      "Add a student before recording a payment.",
      "error"
    );

    navigateTo("students");
    return;
  }

  paymentModalMode = "create";

  byId("paymentForm").reset();

  setValue("paymentId", "");
  setValue("paymentDate", isoDate(new Date()));
  setValue("paymentMethod", "Cash");

  byId("paymentStudent").disabled = false;
  byId("paymentDescription").readOnly = false;
  byId("paymentFee").readOnly = false;

  populatePaymentStudentSelect();

  // V19: a new course fee gets a payment plan and due dates.
  const planBox = byId("paymentPlanBox");
  if (planBox) planBox.hidden = false;
  setValue("paymentPlan", "3 instalments");
  llsSuggestDueDates("payment");

  text(
    "paymentModalTitle",
    "Record payment"
  );

  llsPaymentFormReady();
  openModal("paymentModal");
}

function openAddPayment(feeId) {
  const fee = (llsLiveFinanceData.fees || []).find(
    (item) => String(item["Fee ID"] || "").trim() === feeId
  );

  if (!fee) {
    showToast("That fee record could not be found. Try refreshing.", "error");
    return;
  }

  const studentId = String(fee["Student ID"] || "").trim();
  const student = getStudent(studentId);

  paymentModalMode = "payment";

  byId("paymentForm").reset();

  populatePaymentStudentSelect();

  setValue("paymentId", feeId);
  setValue("paymentStudent", studentId);
  setValue("paymentDescription", llsFeeDescription(fee));
  setValue("paymentFee", number(fee["Amount Due"]));
  setValue("paymentPaid", "");
  setValue("paymentDate", isoDate(new Date()));
  setValue("paymentMethod", "Cash");
  setValue("paymentNotes", "");

  byId("paymentStudent").disabled = true;
  byId("paymentDescription").readOnly = true;
  byId("paymentFee").readOnly = true;
  const planBox = byId("paymentPlanBox");
  if (planBox) planBox.hidden = true;

  text(
    "paymentModalTitle",
    `Add payment — ${getStudentName(student) || "Student"}`
  );

  llsPaymentFormReady();
  openModal("paymentModal");
}

async function savePaymentForm(event) {
  event.preventDefault();

  const mode = paymentModalMode;
  const studentId = value("paymentStudent");
  const courseFee = number(value("paymentFee"));
  const paidNow = number(value("paymentPaid"));
  const description = value("paymentDescription").trim();
  const paymentDate = value("paymentDate");
  const method = value("paymentMethod");
  const notes = value("paymentNotes").trim();

  if (!studentId) {
    showToast("Select a student.", "error");
    return;
  }

  if (mode === "create" && courseFee <= 0) {
    showToast("Enter the total course fee.", "error");
    return;
  }

  if (mode === "payment" && paidNow <= 0) {
    showToast("Enter an amount greater than zero.", "error");
    return;
  }

  if (courseFee < 0 || paidNow < 0) {
    showToast("Payment amounts cannot be negative.", "error");
    return;
  }

  // 28 Sept: say which payment this is, and warn before saving a duplicate.
  const instalment = value("paymentInstalment");
  if (paidNow > 0 && !instalment) {
    showToast("Choose which payment this is (e.g. Instalment 1).", "error");
    return;
  }
  if (mode === "payment" && paidNow > 0 && !llsDuplicateCheckPassed(value("paymentId"), paidNow, paymentDate, instalment)) {
    return;
  }

  const button = byId("paymentForm")?.querySelector('button[type="submit"]');
  const oldLabel = button?.textContent || "Save payment";

  if (button) {
    button.disabled = true;
    button.textContent = "Saving…";
  }

  let feeId = value("paymentId");
  const plan = value("paymentPlan") || "Full payment";
  if (mode === "create" && plan === "Full payment" && !value("paymentDue1")) setValue("paymentDue1", paymentDate);
  const planFields = mode === "create" ? { "Payment Plan": plan, ...llsInstalmentFields(plan, courseFee, "payment") } : {};
  llsBgStart("paymentModal");
  let bgOk = false;
  try {

    if (mode === "create") {

      const feeResult = await llsApiPost({
        action: "createFee",
        fields: {
          "Student ID": studentId,
          "School Year": "2026-27",
          "Course Fee": courseFee,
          "Discount": 0,
          "Amount Due": courseFee,
          ...planFields,
          "Notes": description
        }
      });

      feeId = String(feeResult.feeId || "").trim();

      if (!feeId) {
        throw new Error("Fee was saved but no Fee ID was returned.");
      }

      // Optimistic update: we already know what we just wrote, so show it
      // immediately rather than waiting on a full re-download from Sheets.
      llsLiveFinanceData.fees.push({
        "Fee ID": feeId,
        "Student ID": studentId,
        "School Year": "2026-27",
        "Course Fee": courseFee,
        "Discount": 0,
        "Amount Due": courseFee,
        ...planFields,
        "Notes": description
      });

      if (paidNow > 0) {
        const payResult = await llsApiPost({
          action: "createPayment",
          fields: {
            "Fee ID": feeId,
            "Student ID": studentId,
            "Payment Date": paymentDate,
            "Amount": paidNow,
            "Payment Method": method,
            "Instalment": instalment,
            "Notes": notes
          }
        });

        llsLiveFinanceData.payments.push({
          "Payment ID": String(payResult?.paymentId || ""),
          "Fee ID": feeId,
          "Student ID": studentId,
          "Payment Date": paymentDate,
          "Amount": paidNow,
          "Payment Method": method,
          "Instalment": instalment,
          "Notes": notes
        });
      }
    } else {
      if (!feeId) {
        throw new Error("No fee was selected for this payment.");
      }

      const payResult = await llsApiPost({
        action: "createPayment",
        fields: {
          "Fee ID": feeId,
          "Student ID": studentId,
          "Payment Date": paymentDate,
          "Amount": paidNow,
          "Payment Method": method,
          "Instalment": instalment,
          "Notes": notes
        }
      });

      llsLiveFinanceData.payments.push({
        "Payment ID": String(payResult?.paymentId || ""),
        "Fee ID": feeId,
        "Student ID": studentId,
        "Payment Date": paymentDate,
        "Amount": paidNow,
        "Payment Method": method,
        "Instalment": instalment,
        "Status": "Active",
        "Notes": notes
      });
    }

    // Show the result straight away...
    llsRebuildPaymentsState();
    saveState();
    renderAll();
    bgOk = true;

    showToast(
      mode === "create" ? "Fee and payment recorded." : "Payment recorded.",
      "success"
    );

    // ...then quietly reconcile with Sheets in the background (picks up the
    // real row order/timestamps; does not block or re-open the modal).
    llsLoadFinanceFromSheets(true)
      .then(() => renderAll())
      .catch((error) => console.warn("LLS: background finance reconcile deferred.", error));
  } catch (error) {
    console.error(error);
    showToast(error.message || "The payment could not be saved.", "error");
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = oldLabel;
    }
    paymentModalMode = "create";
    if (!bgOk) paymentModalMode = mode; // a failed save reopens in the same mode
    llsBgEnd(bgOk, "paymentModal");
  }
}

// 28 Sept: the old "Delete" button now opens the list of this fee's
// payments, where a mistaken one can be voided (never deleted).
function deletePayment(id) {
  llsOpenFeePayments(id);
}

function paymentStatus(payment) {
  const fee = number(payment.fee);
  const paid = number(payment.paid);

  if (fee <= 0 || paid >= fee) {
    return "Paid";
  }

  if (paid > 0) {
    return "Part-paid";
  }

  return "Due";
}

/* =========================================================
   ENQUIRIES
========================================================= */

function renderEnquiries() {
  const body = byId("enquiriesTableBody");

  const query =
    value("enquirySearch")
      .trim()
      .toLowerCase();

  const statusFilter =
    value("enquiryStatusFilter");

  const enquiries = [...state.enquiries]
    .filter((enquiry) => {
      const haystack = [
        enquiry.name,
        enquiry.phone,
        enquiry.email,
        enquiry.course,
        enquiry.source,
        enquiry.status
      ]
        .join(" ")
        .toLowerCase();

      return (
        (!query || haystack.includes(query)) &&
        (statusFilter === "all" ||
          enquiry.status === statusFilter)
      );
    })
    .sort((a, b) =>
      String(b.created).localeCompare(String(a.created))
    );

  renderPipeline();

  if (!enquiries.length) {
    body.innerHTML = tableEmptyRow(
      8,
      query || statusFilter !== "all"
        ? "No enquiries match these filters."
        : "No enquiries yet."
    );
  } else {
    body.innerHTML = enquiries
      .map((enquiry) => `
        <tr>
          <td>
            <div class="student-cell">
              <div class="student-avatar">
                ${escapeHtml(getInitials(enquiry.name))}
              </div>

              <div>
                <strong>${escapeHtml(enquiry.name)}</strong>
                <span>
                  ${enquiry.age
                    ? `Age ${escapeHtml(enquiry.age)}`
                    : "Age not recorded"}
                </span>
              </div>
            </div>
          </td>

          <td>
            ${escapeHtml(enquiry.course || "—")}
          </td>

          <td>
            <div class="contact-cell">
              <span>${escapeHtml(enquiry.phone || "—")}</span>
              <span>${escapeHtml(enquiry.email || "—")}</span>
            </div>
          </td>

          <td>
            ${escapeHtml(enquiry.source || "—")}
          </td>

          <td>
            ${statusBadge(enquiry.status)}
          </td>

          <td>
            ${enquiry.followup
              ? followUpCell(enquiry.followup)
              : '<span class="muted">Not set</span>'}
          </td>

          <td>
            ${enquiry.created
              ? escapeHtml(formatDate(enquiry.created))
              : "—"}
          </td>

          <td class="table-actions-cell">
            <div class="row-actions">
              <button
                class="row-action"
                type="button"
                data-edit-enquiry="${enquiry.id}"
              >
                Edit
              </button>

              ${enquiry.status === "Enrolled" ? `
              <span class="row-action" style="cursor:default; opacity:.75;">
                ✓ Student created
              </span>` : ["Placement/Trial Completed", "Course Offered"].includes(enquiry.status) ? `
              <button
                class="row-action"
                type="button"
                data-convert-enquiry="${enquiry.id}"
              >
                Convert to Student
              </button>` : ""}

              <button
                class="row-action delete"
                type="button"
                data-delete-enquiry="${enquiry.id}"
              >
                Delete
              </button>
            </div>
          </td>
        </tr>
      `)
      .join("");

    body
      .querySelectorAll("[data-edit-enquiry]")
      .forEach((button) => {
        button.addEventListener("click", () => {
          openEditEnquiry(
            button.dataset.editEnquiry
          );
        });
      });

    body
      .querySelectorAll("[data-convert-enquiry]")
      .forEach((button) => {
        button.addEventListener("click", () => {
          convertEnquiryToStudent(button.dataset.convertEnquiry);
        });
      });

    body
      .querySelectorAll("[data-delete-enquiry]")
      .forEach((button) => {
        button.addEventListener("click", () => {
          deleteEnquiry(
            button.dataset.deleteEnquiry
          );
        });
      });
  }

  updateEnquiryBadge();
}

function renderPipeline() {
  const container = byId("enquiryPipeline");

  container.innerHTML = ENQUIRY_STAGES
    .map((stage) => {
      const count = state.enquiries.filter(
        (enquiry) => enquiry.status === stage
      ).length;

      return `
        <div class="pipeline-step">
          <span>${escapeHtml(stage)}</span>
          <strong>${count}</strong>
        </div>
      `;
    })
    .join("");
}

function updateEnquiryBadge() {
  const openCount = state.enquiries.filter(
    (enquiry) =>
      !["Enrolled", "Lost"].includes(enquiry.status)
  ).length;

  const badge = byId("enquiryNavBadge");

  text("enquiryNavBadge", openCount);

  badge.classList.toggle(
    "visible",
    openCount > 0
  );
}

function followUpCell(date) {
  const overdue =
    isPastDate(date);

  return `
    <span class="status-badge ${
      overdue
        ? "status-paused"
        : "status-completed"
    }">
      ${overdue ? "Overdue · " : ""}
      ${escapeHtml(formatDate(date))}
    </span>
  `;
}

function openNewEnquiry() {
  byId("enquiryForm").reset();

  setValue("enquiryId", "");
  setValue("enquiryStatus", "New");
  setValue(
    "enquiryCreated",
    isoDate(new Date())
  );
  setValue("enquiryTrialDate", "");
  setValue("enquiryFinalLevel", "");
  setValue("enquiryAssessment", "");

  text(
    "enquiryModalTitle",
    "New enquiry"
  );

  openModal("enquiryModal");
}

function openEditEnquiry(id) {
  const enquiry = state.enquiries.find(
    (item) => item.id === id
  );

  if (!enquiry) {
    return;
  }

  setValue("enquiryId", enquiry.id);
  setValue("enquiryName", enquiry.name);
  setValue("enquiryStudentAge", enquiry.age);
  setValue("enquiryPhone", enquiry.phone);
  setValue("enquiryEmail", enquiry.email);
  setValue("enquiryCourse", enquiry.course);
  setValue("enquirySource", enquiry.source);
  setValue("enquiryStatus", enquiry.status);
  setValue("enquiryFollowup", enquiry.followup);
  setValue("enquiryCreated", enquiry.created);
  setValue("enquiryTrialDate", enquiry.trialDate || "");
  setValue("enquiryFinalLevel", enquiry.finalLevel || enquiry.levelResult || "");
  setValue("enquiryAssessment", enquiry.assessment || "");
  setValue("enquiryNotes", enquiry.notes);

  text(
    "enquiryModalTitle",
    "Edit enquiry"
  );

  openModal("enquiryModal");
}

async function llsApiPost(body) {
  llsForgetReads_();
  /*
   * V12.5 — Apps Script write transport fix.
   * Send the mutation without trying to read the cross-origin redirected
   * ContentService response. The normal sheet refresh remains the source
   * of truth after a save.
   */
  const form = new URLSearchParams();
  form.set("action", String((body || {}).action || ""));
  form.set("payload", JSON.stringify(body || {}));
  form.set("_", String(Date.now()));

  try {
    await fetch(LLS_API_URL, {
      method: "POST",
      mode: "no-cors",
      body: form,
      cache: "no-store",
      redirect: "follow"
    }, { timeoutMs: LLS_SAVE_TIMEOUT_MS, save: true });
  } catch (_) {
    throw new Error("Could not send the change to Apps Script.");
  }

  await new Promise((resolve) => setTimeout(resolve, 250));
  return { success: true, transport: "opaque-no-cors" };
}

async function saveEnquiryForm(event) {
  event.preventDefault();

  const id = value("enquiryId").trim();

  const record = {
    id,
    name: value("enquiryName").trim(),
    age: value("enquiryStudentAge"),
    phone: value("enquiryPhone").trim(),
    email: value("enquiryEmail").trim(),
    course: value("enquiryCourse").trim(),
    source: value("enquirySource"),
    status: value("enquiryStatus"),
    followup: value("enquiryFollowup"),
    created: value("enquiryCreated") || isoDate(new Date()),
    trialDate: value("enquiryTrialDate"),
    finalLevel: value("enquiryFinalLevel"),
    assessment: value("enquiryAssessment").trim(),
    notes: value("enquiryNotes").trim()
  };

  if (!record.name || !record.course) {
    showToast("Name and course interest are required.", "error");
    return;
  }

  const submitButton = byId("enquiryForm")
    ?.querySelector('button[type="submit"]');
  const oldLabel = submitButton?.textContent;

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = "Saving…";
  }

  const fields = {
    "Name": record.name,
    "Age": record.age,
    "Phone": record.phone,
    "Email": record.email,
    "Course": record.course,
    "Source": record.source,
    "Stage": record.status,
    "Follow-up": record.followup,
    "Enquiry Date": record.created,
    "Level Result": record.finalLevel,
    "Trial Requested": record.trialDate ? "Yes" : "",
    "Notes": [
      record.notes,
      record.trialDate ? `Placement/Trial date: ${record.trialDate}` : "",
      record.assessment ? `Teacher assessment: ${record.assessment}` : ""
    ].filter(Boolean).join("\n")
  };

  // 28 Sept: close now, show the change at once, save in the background.
  llsBgStart("enquiryModal");
  let bgOk = false;
  if (id) {
    const local = state.enquiries.find((item) => item.id === id);
    if (local) { Object.assign(local, record); renderAll(); }
  }
  try {
    await llsApiPost(
      id
        ? { action: "updateEnquiry", enquiryId: id, fields }
        : { action: "createEnquiry", fields }
    );
    bgOk = true;

    showToast(
      id ? "Enquiry updated in Google Sheets." : "Enquiry added to Google Sheets.",
      "success"
    );
    llsLoadEnquiriesFromSheets().then(() => renderAll()).catch((e) => console.warn("LLS: enquiry refresh deferred.", e));
  } catch (error) {
    console.error("LLS enquiry save failed:", error);
    if (error.uncertain) {
      bgOk = true; // probably saved: don't reopen the form
      showToast(error.message, "error");
    } else {
      showToast(
        `Could not save the enquiry: ${error.message || "please try again"}.`,
        "error"
      );
    }
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = oldLabel || "Save enquiry";
    }
    llsBgEnd(bgOk, "enquiryModal");
  }
}

function deleteEnquiry(id) {
  const enquiry = state.enquiries.find((item) => item.id === id);

  if (!enquiry) return;

  openConfirm(
    "Delete enquiry?",
    `Delete the enquiry for ${enquiry.name}?`,
    async () => {
      // 30 Sept: gone from the list at once; Google catches up in the background.
      state.enquiries = state.enquiries.filter((item) => item.id !== id);
      saveState();
      renderAll();
      showToast("Enquiry deleted.", "success");
      llsQueueSave(`the enquiry for ${enquiry.name}`, { action: "deleteEnquiry", enquiryId: id });
    }
  );
}


let pendingConversionEnquiryId = "";

async function convertEnquiryToStudent(id) {
  const enquiry = state.enquiries.find((item) => item.id === id);
  if (!enquiry) return;

  pendingConversionEnquiryId = id;
  // New student: hide the boxes that belong to an existing student.
  const progressBox = byId("studentHomeworkProgress");
  if (progressBox) progressBox.hidden = true;
  const coachBox = byId("studentCoachBox");
  if (coachBox) coachBox.hidden = true;

  const parts = String(enquiry.name || "").trim().split(/\s+/);
  const firstName = parts.shift() || "";
  const lastName = parts.join(" ");

  try {
    await llsLoadClassesFromSheets();
  } catch (error) {
    console.error("Could not refresh classes before enrolment:", error);
  }
  populateStudentClassSelect();
  byId("studentForm").reset();
  setValue("studentId", "");
  setValue("studentFirstName", firstName);
  setValue("studentLastName", lastName);
  setValue("studentEmail", enquiry.email || "");
  setValue("studentPhone", enquiry.phone || "");
  setValue("studentLevel", enquiry.finalLevel || enquiry.levelResult || "");
  setValue("studentStatus", "Active");
  setValue("studentJoined", isoDate(new Date()));
  setValue(
    "studentNotes",
    [
      `Converted from enquiry ${enquiry.id}.`,
      enquiry.course ? `Course interest: ${enquiry.course}.` : "",
      enquiry.assessment ? `Teacher assessment: ${enquiry.assessment}` : "",
      enquiry.notes || ""
    ].filter(Boolean).join("\n")
  );

  text("studentModalTitle", "Convert enquiry to student");
  const conversionFields = byId("conversionEnrolmentFields");
  if (conversionFields) conversionFields.hidden = false;
  setValue("conversionSchoolYear", "2026-27");
  setValue("conversionCourseFee", "");
  setValue("conversionDiscount", "0");
  setValue("conversionPaymentPlan", "3 instalments");
  llsSuggestDueDates();

  openModal("studentModal");

  showToast(
    "Student form prepared from the enquiry. Check the details, choose a class if appropriate, then Save student.",
    "success"
  );
}

/* =========================================================
   TEACHERS
========================================================= */

function renderTeachers() {
  const container = byId("teacherGrid");

  if (!state.teachers.length) {
    container.innerHTML = emptyState(
      "No teachers yet. Add your first teacher."
    );
    return;
  }

  container.innerHTML = [...state.teachers]
    .sort((a, b) =>
      a.name.localeCompare(b.name)
    )
    .map((teacher) => {
      const classes = state.classes.filter(
        (item) =>
          item.teacherId === teacher.id
      );

      return `
        <article class="teacher-card">
          <div class="teacher-card-top">
            <div class="teacher-identity">
              <div class="teacher-avatar">
                ${escapeHtml(getInitials(teacher.name))}
              </div>

              <div>
                <strong>${escapeHtml(teacher.name)}</strong>
                <span>${escapeHtml(teacher.role || "Teacher")}</span>
              </div>
            </div>

            ${statusBadge(teacher.status)}
          </div>

          <div class="teacher-meta">
            <div class="teacher-meta-row">
              <span>Classes</span>
              <strong>${classes.length}</strong>
            </div>

            <div class="teacher-meta-row">
              <span>Email</span>
              <strong>${escapeHtml(teacher.email || "—")}</strong>
            </div>

            <div class="teacher-meta-row">
              <span>Telephone</span>
              <strong>${escapeHtml(teacher.phone || "—")}</strong>
            </div>
          </div>

          <div class="modal-actions">
            <button
              class="row-action"
              type="button"
              data-edit-teacher="${teacher.id}"
            >
              Edit
            </button>

            <button
              class="row-action delete"
              type="button"
              data-delete-teacher="${teacher.id}"
            >
              Delete
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  container
    .querySelectorAll("[data-edit-teacher]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        openEditTeacher(
          button.dataset.editTeacher
        );
      });
    });

  container
    .querySelectorAll("[data-delete-teacher]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        deleteTeacher(
          button.dataset.deleteTeacher
        );
      });
    });
}

function openNewTeacher() {
  byId("teacherForm").reset();

  setValue("teacherId", "");
  setValue("teacherPin", "");
  setValue(
    "teacherRole",
    "English Teacher"
  );
  setValue(
    "teacherStatus",
    "Active"
  );

  text(
    "teacherModalTitle",
    "Add teacher"
  );

  openModal("teacherModal");
}

function openEditTeacher(id) {
  const teacher =
    getTeacher(id);

  if (!teacher) {
    return;
  }

  setValue("teacherId", teacher.id);
  setValue("teacherName", teacher.name);
  setValue("teacherEmail", teacher.email);
  setValue("teacherPhone", teacher.phone);
  setValue("teacherRole", teacher.role);
  setValue("teacherStatus", teacher.status);
  setValue("teacherNotes", teacher.notes);
  // PIN is never sent back from the server, so this always starts blank.
  // Leaving it blank on save keeps the teacher's existing PIN unchanged;
  // typing a new one resets it.
  setValue("teacherPin", "");

  text(
    "teacherModalTitle",
    "Edit teacher"
  );

  openModal("teacherModal");
}

async function saveTeacherForm(event) {
  event.preventDefault();

  const id = value("teacherId");
  const name = value("teacherName").trim();
  const pin = value("teacherPin").trim();

  if (!name) {
    showToast("Teacher name is required.", "error");
    return;
  }

  if (!id && !/^\d{4,6}$/.test(pin)) {
    showToast("Set a 4 to 6 digit login PIN for this teacher.", "error");
    return;
  }

  if (pin && !/^\d{4,6}$/.test(pin)) {
    showToast("PIN must be 4 to 6 digits.", "error");
    return;
  }

  const fields = {
    "Name": name,
    "Email": value("teacherEmail").trim(),
    "Phone": value("teacherPhone").trim(),
    "Role": value("teacherRole").trim(),
    "Status": value("teacherStatus") || "Active",
    "Notes": value("teacherNotes").trim()
  };

  if (pin) fields["PIN"] = pin;

  const button = byId("teacherForm")?.querySelector('button[type="submit"]');
  const oldLabel = button?.textContent || "Save teacher";

  // 30 Sept: editing a teacher shows at once and goes to Google in the background.
  if (id) {
    if (!Array.isArray(state.teachers)) state.teachers = [];
    const i = state.teachers.findIndex((t) => t.id === id);
    const localRecord = { id, name: fields["Name"], email: fields["Email"], phone: fields["Phone"], role: fields["Role"], status: fields["Status"], notes: fields["Notes"] };
    if (i >= 0) state.teachers[i] = { ...state.teachers[i], ...localRecord };
    llsQueueSave(fields["Name"] || "the teacher", { action: "updateTeacher", teacherId: id, fields });
    saveState();
    renderAll();
    closeModal("teacherModal");
    showToast("Teacher updated.", "success");
    return;
  }

  llsBgStart("teacherModal");
  let bgOk = false;
  try {
    const result = await llsApiPost(
      id
        ? { action: "updateTeacher", teacherId: id, fields }
        : { action: "createTeacher", fields }
    );

    // Optimistic local update: reflect the save immediately using the
    // data we already have, instead of blocking on a second Sheets
    // round-trip. Mirrors the pattern used for Payments.
    const teacherId = id || String(result.teacherId || "").trim();
    const localRecord = {
      id: teacherId,
      name: fields["Name"],
      email: fields["Email"],
      phone: fields["Phone"],
      role: fields["Role"],
      status: fields["Status"],
      notes: fields["Notes"]
    };

    if (!Array.isArray(state.teachers)) state.teachers = [];
    const existingIndex = state.teachers.findIndex((t) => t.id === teacherId);
    if (existingIndex >= 0) {
      state.teachers[existingIndex] = { ...state.teachers[existingIndex], ...localRecord };
    } else if (teacherId) {
      state.teachers.push(localRecord);
    }

    saveState();
    renderAll();
    closeModal("teacherModal");
    bgOk = true;

    showToast(
      id ? "Teacher updated." : "Teacher added.",
      "success"
    );

    // Reconcile with Sheets in the background (non-blocking).
    llsLoadTeachersFromSheets().catch(() => {});
  } catch (error) {
    console.error(error);
    showToast(error.message || "Could not save the teacher.", "error");
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = oldLabel;
    }
    llsBgEnd(bgOk, "teacherModal");
  }
}

function deleteTeacher(id) {
  showToast(
    "Deleting teachers isn't available in the portal yet — remove the row directly in the Teachers tab of the Google Sheet.",
    "error"
  );
}

/* =========================================================
   REPORTS
========================================================= */

function renderReports() {
  const activeStudents =
    state.students.filter(
      (student) =>
        student.status === "Active"
    );

  const totalFees = sum(
    state.payments.map((item) =>
      number(item.fee)
    )
  );

  const collected = sum(
    state.payments.map((item) =>
      number(item.paid)
    )
  );

  const outstanding =
    Math.max(0, totalFees - collected);

  const collectionRate =
    totalFees > 0
      ? Math.round(
          Math.min(
            100,
            (collected / totalFees) * 100
          )
        )
      : 0;

  const enrolledLeads =
    state.enquiries.filter(
      (item) =>
        item.status === "Enrolled"
    ).length;

  const conversionRate =
    state.enquiries.length > 0
      ? Math.round(
          (enrolledLeads /
            state.enquiries.length) *
            100
        )
      : 0;

  const averageClass =
    state.classes.length > 0
      ? (
          activeStudents.length /
          state.classes.length
        ).toFixed(1)
      : "0";

  text(
    "reportActiveStudents",
    activeStudents.length
  );

  text(
    "reportAverageClass",
    averageClass
  );

  text(
    "reportCollectionRate",
    `${collectionRate}%`
  );

  text(
    "reportConversionRate",
    `${conversionRate}%`
  );

  text(
    "reportFees",
    formatMoney(totalFees)
  );

  text(
    "reportCollected",
    formatMoney(collected)
  );

  text(
    "reportOutstanding",
    formatMoney(outstanding)
  );

  renderLevelReport();
  renderSourceReport();
  renderFollowupHealth();
}

function renderLevelReport() {
  const container =
    byId("levelReportBars");

  const activeStudents =
    state.students.filter(
      (student) =>
        student.status === "Active"
    );

  const counts = LEVELS.map(
    (level) => ({
      level,
      count: activeStudents.filter(
        (student) =>
          student.level === level
      ).length
    })
  );

  const maximum =
    Math.max(
      1,
      ...counts.map(
        (item) => item.count
      )
    );

  container.innerHTML = counts
    .map((item) => `
      <div class="bar-row">
        <div class="bar-row-label">
          ${escapeHtml(item.level)}
        </div>

        <div class="bar-track">
          <div
            class="bar-value"
            style="width:${(item.count / maximum) * 100}%"
          ></div>
        </div>

        <div class="bar-number">
          ${item.count}
        </div>
      </div>
    `)
    .join("");
}

function renderSourceReport() {
  const container =
    byId("sourceReportList");

  const sourceCounts = {};

  state.enquiries.forEach((enquiry) => {
    const source =
      enquiry.source || "Unknown";

    sourceCounts[source] =
      (sourceCounts[source] || 0) + 1;
  });

  const entries =
    Object.entries(sourceCounts)
      .sort((a, b) => b[1] - a[1]);

  if (!entries.length) {
    container.innerHTML = emptyState(
      "No enquiry source data yet."
    );
    return;
  }

  container.innerHTML = entries
    .map(([source, count]) => `
      <div class="metric-row">
        <span>${escapeHtml(source)}</span>
        <strong>${count}</strong>
      </div>
    `)
    .join("");
}

function renderFollowupHealth() {
  const container =
    byId("followupHealth");

  const open = state.enquiries.filter(
    (item) =>
      !["Enrolled", "Lost"].includes(item.status)
  );

  const overdue =
    open.filter(
      (item) =>
        item.followup &&
        isPastDate(item.followup)
    ).length;

  const scheduled =
    open.filter(
      (item) =>
        item.followup &&
        !isPastDate(item.followup)
    ).length;

  const missing =
    open.filter(
      (item) =>
        !item.followup
    ).length;

  container.innerHTML = `
    <div class="metric-row">
      <span>Open opportunities</span>
      <strong>${open.length}</strong>
    </div>

    <div class="metric-row">
      <span>Follow-ups scheduled</span>
      <strong>${scheduled}</strong>
    </div>

    <div class="metric-row">
      <span>Overdue follow-ups</span>
      <strong>${overdue}</strong>
    </div>

    <div class="metric-row">
      <span>No follow-up date</span>
      <strong>${missing}</strong>
    </div>
  `;
}

/* =========================================================
   SETTINGS
========================================================= */

function renderSettings() {
  setValue(
    "schoolName",
    state.settings.schoolName
  );

  setValue(
    "schoolPhone",
    state.settings.phone
  );

  setValue(
    "schoolEmail",
    state.settings.email
  );

  setValue(
    "schoolAddress",
    state.settings.address
  );
}

function saveSettingsForm(event) {
  event.preventDefault();

  state.settings = {
    schoolName:
      value("schoolName").trim() ||
      "London Language School",
    phone:
      value("schoolPhone").trim(),
    email:
      value("schoolEmail").trim(),
    address:
      value("schoolAddress").trim()
  };

  saveState();

  showToast(
    "Settings saved.",
    "success"
  );
}

/* =========================================================
   NOTIFICATIONS
========================================================= */

function renderNotifications() {
  const list =
    byId("notificationList");

  const notifications = [];

  state.enquiries
    .filter(
      (enquiry) =>
        !["Enrolled", "Lost"].includes(
          enquiry.status
        ) &&
        enquiry.followup &&
        isPastDate(enquiry.followup)
    )
    .forEach((enquiry) => {
      notifications.push({
        icon: "!",
        title: "Enquiry follow-up overdue",
        message:
          `${enquiry.name} · ${enquiry.course}`
      });
    });

  state.payments
    .filter(
      (payment) =>
        paymentStatus(payment) !== "Paid" &&
        // V19: with payment dates, only warn once a payment is late.
        (!payment.nextDue || payment.overdue)
    )
    .forEach((payment) => {
      const student =
        getStudent(payment.studentId);

      if (payment.overdue) {
        notifications.push({
          icon: "€",
          title: "Payment overdue",
          message: `${getStudentName(student) || "Student"} · ${formatMoney(payment.nextAmount)} since ${formatDate(payment.nextDue)}`
        });
        return;
      }

      notifications.push({
        icon: "€",
        title: "Outstanding balance",
        message:
          `${getStudentName(student) || "Student"} · ${formatMoney(Math.max(0, number(payment.fee) - number(payment.paid)))} due`
      });
    });

  (state.students || [])
    .filter((s) => s.coachRequest && !(s.coachUntil && s.coachUntil >= isoDate(new Date())))
    .forEach((s) => {
      const [date, plan] = s.coachRequest.split(" ");
      notifications.push({
        icon: "🗣",
        title: "Speaking Coach request",
        message: `${getStudentName(s)} · ${plan === "year" ? "€25 school year" : "€3 a month"} · asked ${formatDate(date)}`
      });
    });

  (llsHourPacks?.students || [])
    .filter((e) => e.hoursBought > 0 && e.hoursLeft <= 2)
    .forEach((e) => {
      notifications.push({
        icon: "⏱",
        title: e.hoursLeft <= 0 ? "1-2-1 pack used up" : "1-2-1 pack nearly used",
        message: `${getStudentName(getStudent(e.studentId)) || "Student"} · ${e.hoursLeft} h left`
      });
    });

  // 2 Oct: students coming to lessons with no course fee recorded.
  const noFee = typeof llsStudentsWithoutFee_ === "function" ? llsStudentsWithoutFee_() : [];
  if (noFee.length) {
    notifications.unshift({
      icon: "💶",
      title: "No payment details",
      message: `${noFee.length} student${noFee.length === 1 ? " is" : "s are"} in a class with no course fee recorded (see the Dashboard)`
    });
  }

  byId("notificationDot").classList.toggle(
    "visible",
    notifications.length > 0
  );

  if (!notifications.length) {
    list.innerHTML = emptyState(
      "You're up to date. No portal alerts."
    );
    return;
  }

  list.innerHTML = notifications
    .slice(0, 20)
    .map((item) => `
      <div class="notification-item">
        <div class="notification-item-icon">
          ${escapeHtml(item.icon)}
        </div>

        <div>
          <strong>${escapeHtml(item.title)}</strong>
          <span>${escapeHtml(item.message)}</span>
        </div>
      </div>
    `)
    .join("");
}

/* =========================================================
   GLOBAL SEARCH
========================================================= */

function renderGlobalSearch() {
  const input =
    byId("globalSearchInput");

  const resultsContainer =
    byId("globalSearchResults");

  const query =
    input.value
      .trim()
      .toLowerCase();

  if (query.length < 2) {
    closeGlobalSearch();
    return;
  }

  const results = [];

  state.students.forEach((student) => {
    if (llsIsRemovedStudent(student)) return; // 8 Oct: removed duplicates stay hidden
    const name =
      `${student.firstName} ${student.lastName}`;

    const haystack = [
      name,
      student.email,
      student.phone,
      student.level
    ]
      .join(" ")
      .toLowerCase();

    if (haystack.includes(query)) {
      results.push({
        type: "Student",
        title: name,
        subtitle:
          `${student.level || "No level"} · ${student.status}`,
        page: "students",
        icon: "S"
      });
    }
  });

  state.classes.forEach((item) => {
    const haystack = [
      item.name,
      item.level,
      item.day,
      item.room
    ]
      .join(" ")
      .toLowerCase();

    if (haystack.includes(query)) {
      results.push({
        type: "Class",
        title: item.name,
        subtitle:
          `${item.level} · ${item.day} ${formatTime(item.time)}`,
        page: "classes",
        icon: "C"
      });
    }
  });

  state.enquiries.forEach((enquiry) => {
    const haystack = [
      enquiry.name,
      enquiry.course,
      enquiry.phone,
      enquiry.email
    ]
      .join(" ")
      .toLowerCase();

    if (haystack.includes(query)) {
      results.push({
        type: "Enquiry",
        title: enquiry.name,
        subtitle:
          `${enquiry.course} · ${enquiry.status}`,
        page: "enquiries",
        icon: "E"
      });
    }
  });

  if (!results.length) {
    resultsContainer.innerHTML =
      `<div class="search-empty">No results found.</div>`;
  } else {
    resultsContainer.innerHTML =
      results
        .slice(0, 12)
        .map((result) => `
          <button
            class="search-result"
            type="button"
            data-search-page="${result.page}"
          >
            <div class="search-result-icon">
              ${escapeHtml(result.icon)}
            </div>

            <div>
              <strong>
                ${escapeHtml(result.title)}
              </strong>
              <span>
                ${escapeHtml(result.type)}
                ·
                ${escapeHtml(result.subtitle)}
              </span>
            </div>
          </button>
        `)
        .join("");

    resultsContainer
      .querySelectorAll("[data-search-page]")
      .forEach((button) => {
        button.addEventListener("click", () => {
          navigateTo(
            button.dataset.searchPage
          );

          input.value = "";
          closeGlobalSearch();
        });
      });
  }

  resultsContainer.classList.add("visible");
}

function closeGlobalSearch() {
  byId("globalSearchResults")
    .classList.remove("visible");
}

function closeUserDropdown() {
  byId("userDropdown")
    .classList.remove("visible");
}

/* =========================================================
   SELECT POPULATION
========================================================= */

function populateSelects() {
  populateStudentClassSelect();
  populateTeacherSelect();
  populatePaymentStudentSelect();
  if (typeof populateLiveAttendanceClasses === "function") populateLiveAttendanceClasses();
}

function populateStudentClassSelect(selectedId = "") {
  const select = byId("studentClass");
  if (!select) return;

  const availableClasses = (state.classes || []).filter((item) => {
    const status = String(item.status || "").trim().toLowerCase();
    return status !== "inactive" && status !== "archived";
  });

  select.innerHTML =
    `<option value="">Not assigned</option>` +
    availableClasses
      .sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")))
      .map((item) => {
        const id = String(item.id || "");
        const name = String(item.name || item.className || id || "Class");
        const schedule = [
          [item.day, item.time].filter(Boolean).join(" "),
          [item.day2, item.time2].filter(Boolean).join(" ")
        ].filter(Boolean).join(" / ");
        const label = schedule ? `${name} — ${schedule}` : name;
        return `<option value="${escapeAttribute(id)}">${escapeHtml(label)}</option>`;
      })
      .join("");

  if (selectedId && availableClasses.some((item) => String(item.id) === String(selectedId))) {
    select.value = String(selectedId);
  }
}

function populateTeacherSelect() {
  // V16.1: the class Teacher field is free text (a class can have two
  // teachers, e.g. "Cole (Mon) / Helen (Wed)"). The list only suggests
  // names from the Teachers page; nothing typed is ever discarded.
  const list = byId("classTeacherList");

  if (!list) {
    return;
  }

  list.innerHTML = state.teachers
    .filter((teacher) => teacher.status === "Active" && teacher.name)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((teacher) => `<option value="${escapeAttribute(teacher.name)}"></option>`)
    .join("");
}

function populatePaymentStudentSelect() {
  const select =
    byId("paymentStudent");

  if (!select) {
    return;
  }

  const current =
    select.value;

  select.innerHTML =
    `<option value="">Select student</option>` +
    [...state.students]
      .filter((student) => !llsIsRemovedStudent(student))
      .sort((a, b) =>
        a.lastName.localeCompare(b.lastName)
      )
      .map((student) => `
        <option value="${escapeAttribute(student.id)}">
          ${escapeHtml(student.firstName)}
          ${escapeHtml(student.lastName)}
        </option>
      `)
      .join("");

  if (
    current &&
    state.students.some(
      (student) =>
        student.id === current
    )
  ) {
    select.value = current;
  }
}

/* =========================================================
   CSV EXPORTS
========================================================= */

function exportStudentsCsv() {
  const rows = [
    [
      "First name",
      "Surname",
      "Email",
      "Telephone",
      "Date of birth",
      "Level",
      "Class",
      "Status",
      "Joined",
      "Parent / Guardian",
      "Notes"
    ],
    ...state.students.map((student) => [
      student.firstName,
      student.lastName,
      student.email,
      student.phone,
      student.dob,
      student.level,
      getClass(student.classId)?.name || "",
      student.status,
      student.joined,
      student.parent,
      student.notes
    ])
  ];

  downloadCsv(
    `lls-students-${isoDate(new Date())}.csv`,
    rows
  );
}

function exportPaymentsCsv() {
  const rows = [
    [
      "Student",
      "Description",
      "Total fee",
      "Paid",
      "Balance",
      "Payment date",
      "Method",
      "Status",
      "Notes"
    ],
    ...state.payments.map((payment) => {
      const student =
        getStudent(payment.studentId);

      const fee =
        number(payment.fee);

      const paid =
        number(payment.paid);

      return [
        getStudentName(student),
        payment.description,
        fee,
        paid,
        Math.max(0, fee - paid),
        payment.date,
        payment.method,
        paymentStatus(payment),
        payment.notes
      ];
    })
  ];

  downloadCsv(
    `lls-payments-${isoDate(new Date())}.csv`,
    rows
  );
}

function exportEnquiriesCsv() {
  const rows = [
    [
      "Name",
      "Age",
      "Telephone",
      "Email",
      "Interested in",
      "Source",
      "Stage",
      "Follow-up",
      "Created",
      "Notes"
    ],
    ...state.enquiries.map((enquiry) => [
      enquiry.name,
      enquiry.age,
      enquiry.phone,
      enquiry.email,
      enquiry.course,
      enquiry.source,
      enquiry.status,
      enquiry.followup,
      enquiry.created,
      enquiry.notes
    ])
  ];

  downloadCsv(
    `lls-enquiries-${isoDate(new Date())}.csv`,
    rows
  );
}

async function exportAttendanceCsv() {
  const classId = value("attendanceClassSelect");
  const date = value("attendanceDate");

  const classRecord = (llsLivePortalData.classes || []).find(
    (item) => String(item["Class ID"] || "").trim() === classId
  );

  if (!classId || !classRecord || !date) {
    showToast(
      "Choose an attendance class and date first.",
      "error"
    );
    return;
  }

  const className = String(classRecord["Class Name"] || classId);

  let attendanceRows;
  try {
    const data = await llsApiGet("getAttendance", { classId, lessonDate: date });
    attendanceRows = Array.isArray(data.attendance) ? data.attendance : [];
  } catch (error) {
    showToast(
      "Could not load attendance from Google Sheets: " + error.message,
      "error"
    );
    return;
  }

  const byStudent = new Map(
    attendanceRows.map((item) => [String(item["Student ID"] || "").trim(), item])
  );

  const students = llsStudentsForClass(classId);

  const rows = [
    [
      "Class",
      "Date",
      "Student",
      "Level",
      "Status",
      "Notes"
    ],
    ...students.map((student) => {
      const studentId = String(student["Student ID"] || "").trim();
      const record = byStudent.get(studentId) || {};
      return [
        className,
        date,
        llsStudentName(student),
        String(student["Level"] || ""),
        String(record["Status"] || "Present"),
        String(record["Notes"] || "")
      ];
    })
  ];

  downloadCsv(
    `lls-attendance-${slug(className)}-${date}.csv`,
    rows
  );
}

function exportFullReport() {
  const activeStudents =
    state.students.filter(
      (item) => item.status === "Active"
    ).length;

  const fees = sum(
    state.payments.map(
      (item) => number(item.fee)
    )
  );

  const collected = sum(
    state.payments.map(
      (item) => number(item.paid)
    )
  );

  const enrolled = state.enquiries.filter(
    (item) => item.status === "Enrolled"
  ).length;

  const rows = [
    ["London Language School Portal Report"],
    ["Generated", new Date().toLocaleString("en-GB")],
    [],
    ["Metric", "Value"],
    ["Active students", activeStudents],
    ["Classes", state.classes.length],
    ["Teachers", state.teachers.length],
    ["Enquiries", state.enquiries.length],
    ["Enrolled enquiries", enrolled],
    ["Fees recorded", fees],
    ["Collected", collected],
    ["Outstanding", Math.max(0, fees - collected)],
    [],
    ["Student levels"],
    ...LEVELS.map((level) => [
      level,
      state.students.filter(
        (student) =>
          student.status === "Active" &&
          student.level === level
      ).length
    ])
  ];

  downloadCsv(
    `lls-report-${isoDate(new Date())}.csv`,
    rows
  );
}

function downloadCsv(filename, rows) {
  const csv = rows
    .map((row) =>
      row
        .map(csvEscape)
        .join(",")
    )
    .join("\r\n");

  downloadFile(
    filename,
    "\uFEFF" + csv,
    "text/csv;charset=utf-8"
  );

  showToast(
    "CSV export created.",
    "success"
  );
}

function csvEscape(valueToEscape) {
  const stringValue =
    valueToEscape === null ||
    valueToEscape === undefined
      ? ""
      : String(valueToEscape);

  return `"${stringValue.replace(/"/g, '""')}"`;
}

/* =========================================================
   BACKUP
========================================================= */

function exportBackup() {
  const backup = {
    app: "London Language School Portal",
    version: 1,
    exportedAt:
      new Date().toISOString(),
    data: state
  };

  downloadFile(
    `lls-portal-backup-${isoDate(new Date())}.json`,
    JSON.stringify(backup, null, 2),
    "application/json"
  );

  showToast(
    "Portal backup exported.",
    "success"
  );
}

function importBackup(event) {
  const file =
    event.target.files?.[0];

  event.target.value = "";

  if (!file) {
    return;
  }

  const reader =
    new FileReader();

  reader.onload = () => {
    try {
      const parsed =
        JSON.parse(reader.result);

      const importedState =
        parsed.data || parsed;

      if (
        !importedState ||
        typeof importedState !== "object"
      ) {
        throw new Error(
          "Invalid backup format"
        );
      }

      openConfirm(
        "Import backup?",
        "The imported backup will replace the portal data currently stored in this browser.",
        () => {
          state = importedState;
          ensureStateStructure();
          saveState();
          renderAll();

          showToast(
            "Backup imported successfully.",
            "success"
          );
        },
        "Import"
      );
    } catch (error) {
      console.error(error);

      showToast(
        "The selected file is not a valid LLS portal backup.",
        "error"
      );
    }
  };

  reader.readAsText(file);
}

/* =========================================================
   MODALS
========================================================= */

function openModal(id) {
  const modal = byId(id);

  if (!modal) {
    return;
  }

  modal.classList.add("open");
  document.body.style.overflow = "hidden";

  setTimeout(() => {
    const focusTarget =
      modal.querySelector(
        "input:not([type='hidden']), select, textarea, button"
      );

    focusTarget?.focus();
  }, 30);
}

function closeModal(id) {
  const modal = byId(id);

  if (!modal) {
    return;
  }

  modal.classList.remove("open");

  if (
    !document.querySelector(
      ".modal-backdrop.open"
    )
  ) {
    document.body.style.overflow = "";
  }

  if (id === "confirmModal") {
    confirmCallback = null;
  }
}

function closeAllModals() {
  document
    .querySelectorAll(".modal-backdrop.open")
    .forEach((modal) => {
      modal.classList.remove("open");
    });

  confirmCallback = null;
  document.body.style.overflow = "";
}

function openConfirm(
  title,
  message,
  callback,
  actionLabel = "Delete"
) {
  text(
    "confirmModalTitle",
    title
  );

  text(
    "confirmModalMessage",
    message
  );

  text(
    "confirmActionButton",
    actionLabel
  );

  confirmCallback =
    callback;

  // 8 Oct: the "Remove duplicate" dialog adds a picker here; clear it for every other use.
  const extra = byId("confirmModalExtra");
  if (extra) { extra.hidden = true; extra.innerHTML = ""; }
  const actionButton = byId("confirmActionButton");
  if (actionButton) actionButton.disabled = false;

  openModal("confirmModal");
}

function executeConfirmAction() {
  if (
    typeof confirmCallback === "function"
  ) {
    const callback =
      confirmCallback;

    confirmCallback = null;
    closeModal("confirmModal");
    callback();
  }
}

/* =========================================================
   TOASTS
========================================================= */

function showToast(
  message,
  type = "success"
) {
  const region =
    byId("toastRegion");

  const toast =
    document.createElement("div");

  toast.className =
    `toast ${type}`;

  toast.innerHTML = `
    <div>
      <strong>
        ${type === "error" ? "Action needed" : "LLS Portal"}
      </strong>
      <span>${escapeHtml(message)}</span>
    </div>
  `;

  region.appendChild(toast);
  if (type === "success") llsPing(); // 28 Sept: a short "ping" whenever something is saved

  setTimeout(() => {
    toast.remove();
  }, 3500);
}

/* 28 Sept: success sound. The audio context is opened on the first tap
   (browsers only allow sound after the user has touched the page). */
let llsAudio = null;
function llsAudioUnlock() {
  try {
    if (!llsAudio) llsAudio = new (window.AudioContext || window.webkitAudioContext)();
    if (llsAudio.state === "suspended") llsAudio.resume();
  } catch (_) {}
}
document.addEventListener("pointerdown", llsAudioUnlock, { passive: true });
document.addEventListener("keydown", llsAudioUnlock, { passive: true });
function llsPing() {
  try {
    if (!llsAudio) return;
    const t = llsAudio.currentTime;
    [[880, 0], [1320, 0.09]].forEach(([freq, delay]) => {
      const o = llsAudio.createOscillator();
      const g = llsAudio.createGain();
      o.type = "sine";
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t + delay);
      g.gain.exponentialRampToValueAtTime(0.18, t + delay + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.28);
      o.connect(g).connect(llsAudio.destination);
      o.start(t + delay);
      o.stop(t + delay + 0.3);
    });
  } catch (_) {}
}

/* 28 Sept: office forms close as soon as Save is pressed and finish saving
   in the background (Google takes ~30 s per step). A counter keeps track, the
   page warns before closing while something is still saving, and a failed
   save reopens its form with everything still filled in. */
let llsBgSaving = 0;
function llsBgStart(modalId) {
  llsBgSaving++;
  closeModal(modalId);
  showToast("⏳ Saving… you can carry on, it finishes by itself.", "info");
}
function llsBgEnd(ok, modalId) {
  llsBgSaving = Math.max(0, llsBgSaving - 1);
  if (!ok && modalId && !document.querySelector(".modal-backdrop.open")) openModal(modalId);
}
window.addEventListener("beforeunload", (e) => {
  if (llsBgSaving > 0) { e.preventDefault(); e.returnValue = ""; }
});

/* 28 Sept: a Save button that stays on screen turns green for a moment. */
function llsFlashSaved(button, label) {
  if (!button) return;
  const old = button.dataset.label || button.textContent;
  button.dataset.label = old;
  button.textContent = label || "✓ Saved";
  button.classList.add("is-saved");
  button.disabled = true;
  setTimeout(() => {
    button.textContent = old;
    button.classList.remove("is-saved");
    button.disabled = false;
    delete button.dataset.label;
  }, 3000);
}

/* =========================================================
   DATA HELPERS
========================================================= */

function getStudent(id) {
  return state.students.find(
    (student) =>
      student.id === id
  );
}

function getStudentName(student) {
  if (!student) {
    return "";
  }

  return `${student.firstName} ${student.lastName}`.trim();
}

function getClass(id) {
  return state.classes.find(
    (item) =>
      item.id === id
  );
}

function getTeacher(id) {
  return state.teachers.find(
    (teacher) =>
      teacher.id === id
  );
}

function getClassStudents(classId) {
  return state.students.filter(
    (student) =>
      student.classId === classId &&
      !llsIsRemovedStudent(student)
  );
}

function attendanceKey(
  classId,
  date
) {
  return `${date}__${classId}`;
}

/* =========================================================
   FORM / DOM HELPERS
========================================================= */

function byId(id) {
  return document.getElementById(id);
}

function text(id, content) {
  const element =
    byId(id);

  if (element) {
    element.textContent =
      content ?? "";
  }
}

function value(id) {
  return byId(id)?.value ?? "";
}

function setValue(id, newValue) {
  const element =
    byId(id);

  if (element) {
    element.value =
      newValue ?? "";
  }
}

/* =========================================================
   GENERAL HELPERS
========================================================= */

function makeId(prefix = "item") {
  if (
    window.crypto &&
    typeof window.crypto.randomUUID === "function"
  ) {
    return `${prefix}_${crypto.randomUUID()}`;
  }

  return `${prefix}_${Date.now()}_${Math.random()
    .toString(36)
    .slice(2, 9)}`;
}

function number(valueToConvert) {
  const parsed =
    Number(valueToConvert);

  return Number.isFinite(parsed)
    ? parsed
    : 0;
}

function sum(values) {
  return values.reduce(
    (total, item) =>
      total + number(item),
    0
  );
}

function formatMoney(amount) {
  return new Intl.NumberFormat(
    "it-IT",
    {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }
  ).format(number(amount));
}

function formatDate(dateString) {
  if (!dateString) {
    return "";
  }

  const date =
    parseIsoLocal(dateString);

  if (
    Number.isNaN(date.getTime())
  ) {
    return dateString;
  }

  return new Intl.DateTimeFormat(
    "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }
  ).format(date);
}

function formatTime(time) {
  if (!time) {
    return "—";
  }

  return time.slice(0, 5);
}

function isoDate(date) {
  const year =
    date.getFullYear();

  const month =
    String(date.getMonth() + 1)
      .padStart(2, "0");

  const day =
    String(date.getDate())
      .padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function parseIsoLocal(dateString) {
  const parts =
    String(dateString)
      .split("-")
      .map(Number);

  if (parts.length !== 3) {
    return new Date(dateString);
  }

  return new Date(
    parts[0],
    parts[1] - 1,
    parts[2]
  );
}

function addDays(date, days) {
  const result =
    new Date(date);

  result.setDate(
    result.getDate() + days
  );

  return result;
}

function isPastDate(dateString) {
  if (!dateString) {
    return false;
  }

  const target =
    parseIsoLocal(dateString);

  const today =
    parseIsoLocal(
      isoDate(new Date())
    );

  return target < today;
}

function isCurrentMonth(dateString) {
  if (!dateString) {
    return false;
  }

  const date =
    parseIsoLocal(dateString);

  const today =
    new Date();

  return (
    date.getFullYear() ===
      today.getFullYear() &&
    date.getMonth() ===
      today.getMonth()
  );
}

function dayIndex(day) {
  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday"
  ];

  const index =
    days.indexOf(day);

  return index === -1
    ? 99
    : index;
}

function getInitials(name) {
  return String(name || "?")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) =>
      part.charAt(0).toUpperCase()
    )
    .join("");
}

function slug(valueToSlug) {
  return String(valueToSlug)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function statusBadge(status) {
  const safeStatus =
    status || "Unknown";

  return `
    <span class="status-badge status-${slug(safeStatus)}">
      ${escapeHtml(safeStatus)}
    </span>
  `;
}

function emptyState(message) {
  return `
    <div class="empty-state">
      ${escapeHtml(message)}
    </div>
  `;
}

function tableEmptyRow(
  columns,
  message
) {
  return `
    <tr>
      <td colspan="${columns}">
        <div class="empty-state">
          ${escapeHtml(message)}
        </div>
      </td>
    </tr>
  `;
}

function escapeHtml(valueToEscape) {
  return String(
    valueToEscape ?? ""
  )
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeAttribute(valueToEscape) {
  return escapeHtml(
    valueToEscape
  );
}

function cssEscape(valueToEscape) {
  if (
    window.CSS &&
    typeof window.CSS.escape === "function"
  ) {
    return CSS.escape(
      valueToEscape
    );
  }

  return String(valueToEscape)
    .replace(
      /["\\]/g,
      "\\$&"
    );
}

function downloadFile(
  filename,
  content,
  mimeType
) {
  const blob =
    new Blob(
      [content],
      { type: mimeType }
    );

  const url =
    URL.createObjectURL(blob);

  const link =
    document.createElement("a");

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

/* ============================================================
   LLS V2 — GOOGLE SHEETS ENQUIRY API BRIDGE
   Google Sheets is the source of truth for enquiries.
   ============================================================ */
const LLS_API_URL = "https://script.google.com/macros/s/AKfycbyHbfFoaiMOT1rpY2DcbXAkuNwMoOHVdLlG2aQLgPgCe5gqPuyk8VYm7i4eGQRm8iqi/exec";

function llsDateOnly(valueToNormalise) {
  if (!valueToNormalise) return "";
  const raw = String(valueToNormalise).trim();
  const match = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) return match[1];

  // The sheet is in UK format: 05/03/2026 = 5 March (never US month-first).
  const uk = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (uk) return `${uk[3]}-${uk[2].padStart(2, "0")}-${uk[1].padStart(2, "0")}`;

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;

  return [
    parsed.getFullYear(),
    String(parsed.getMonth() + 1).padStart(2, "0"),
    String(parsed.getDate()).padStart(2, "0")
  ].join("-");
}

function llsNormaliseStage(stage) {
  const raw = String(stage || "New").trim();
  const aliases = {
    "Trial booked": "Placement/Trial Booked",
    "Trial Booked": "Placement/Trial Booked",
    "Trial completed": "Placement/Trial Completed",
    "Trial Completed": "Placement/Trial Completed",
    "Interested": "Course Offered"
  };
  return aliases[raw] || raw || "New";
}

let llsCoreLoadPromise = null;
let llsCoreSettled = false; // 28 Sept: true once the first class list from Google has arrived (or failed)
let llsCoreFailed = false;   // 7 Oct: the last try to load from Google failed
let llsCoreFromCache = false; // 7 Oct: showing the copy saved on this device

function llsApplyCachedCore_() {
  try {
    if (!sessionStorage.getItem(LLS_ADMIN_TOKEN_KEY)) return false;
    const c = JSON.parse(localStorage.getItem("lls_core_rows") || "null");
    if (!c || !Array.isArray(c.classes) || !c.classes.length) return false;
    llsApplyCorePortalData({ students: c.students || [], classes: c.classes, enrolments: c.enrolments || [] });
    llsCoreFromCache = true;
    return true;
  } catch (_) { return false; }
}

// "Couldn't load" message with a retry button (used where the class list is empty).
function llsCoreLoadProblemHtml_() {
  return `<span class="core-problem">⚠ Couldn't load your classes from Google (slow connection or Google busy).<button type="button" class="row-action" data-core-retry>↻ Try again</button></span>`;
}
document.addEventListener("click", (e) => {
  const b = e.target && e.target.closest ? e.target.closest("[data-core-retry]") : null;
  if (!b) return;
  b.disabled = true; b.textContent = "⏳ Loading…";
  llsLoadCoreFromSheets(true);
});

function llsApplyCorePortalData(payload) {
  const studentRows = Array.isArray(payload.students) ? payload.students : [];
  const classRows = Array.isArray(payload.classes) ? payload.classes : [];
  const enrolmentRows = Array.isArray(payload.enrolments) ? payload.enrolments : [];

  state.classes = classRows.map((r) => ({
    id: String(r["Class ID"] || r.id || "").trim(),
    name: String(r["Class Name"] || r.name || "").trim(),
    schoolYear: String(r["School Year"] || r.schoolYear || "2026-27").trim(),
    level: String(r["Level"] || r.level || ""),
    teacherId: String(r["Teacher"] || r.teacher || ""),
    teacherName: String(r["Teacher"] || r.teacher || ""),
    day: String(r["Day"] || r.day || ""),
    time: String(r["Time"] || r.time || "").slice(0, 5),
    day2: String(r["Day 2"] || r.day2 || ""),
    time2: String(r["Time 2"] || r.time2 || "").slice(0, 5),
    duration: Number(r["Duration"] || r.duration || 90),
    room: String(r["Room"] || r.room || ""),
    capacity: Number(r["Capacity"] || r.capacity || 10),
    registerSheet: "",
    status: String(r["Status"] || r.status || "Active"),
    notes: String(r["Notes"] || r.notes || ""),
    book: String(r["Book"] || ""),
    units: String(r["Units"] || ""),
    currentUnit: String(r["Current Unit"] || ""),
    plansDone: String(r["Plans Done"] || ""), // 6 Oct (V34): lessons marked "already done" in the plan panel
    bookKey: String(r["Book Key"] || "").trim() // 12 Nov: Workbook pages passphrase (staff only)
  })).filter((item) => item.id);

  // Authoritative membership: ACTIVE Enrolments only.
  // The legacy Students["Class"] cell is deliberately ignored.
  const activeClassByStudent = new Map();
  enrolmentRows.forEach((enrolment) => {
    const status = String(enrolment["Status"] || "").trim().toLowerCase();
    const studentId = String(enrolment["Student ID"] || "").trim();
    const classId = String(enrolment["Class ID"] || "").trim();
    if (status === "active" && studentId && classId) {
      activeClassByStudent.set(studentId, classId);
    }
  });

  state.students = studentRows.map((r) => {
    const studentId = String(r["Student ID"] || r.id || "").trim();
    return {
      id: studentId,
      firstName: r["First Name"] || r.firstName || "",
      lastName: r["Surname"] || r.lastName || "",
      email: r["Email"] || r.email || "",
      phone: r["Phone"] || r.phone || "",
      dob: llsDateOnly(r["Date of Birth"] || r.dob || ""),
      level: r["Level"] || r.level || "",
      classId: activeClassByStudent.get(studentId) || "",
      status: r["Status"] || r.status || "Active",
      joined: llsDateOnly(r["Joined"] || r.joined || ""),
      parent: r["Parent / Guardian"] || r.parent || "",
      notes: r["Notes"] || r.notes || "",
      coachUntil: llsCoachIso(r["Speaking Coach Until"]),
      coachRequest: String(r["Speaking Coach Request"] || "").replace(/^'/, "")
    };
  }).filter((student) => student.id);

  llsLivePortalData = {
    students: studentRows,
    classes: classRows,
    enrolments: enrolmentRows
  };
  // 30 Sept: kept on this device so registers open at once next time.
  try { localStorage.setItem("lls_core_rows", JSON.stringify(llsLivePortalData)); } catch (_) {}

  saveState();
  populateStudentClassSelect();
  if (typeof populateLiveAttendanceClasses === "function") populateLiveAttendanceClasses();
  renderAll();
  if (document.getElementById("page-lesson")?.classList.contains("active") && typeof llsInitLessonPage === "function") llsInitLessonPage();

  console.info(
    `LLS: loaded ${state.classes.length} classes, ${state.students.length} students and ${enrolmentRows.length} enrolments from Google Sheets.`
  );

  return payload;
}

async function llsLoadCoreFromSheets(force = false) {
  if (llsCoreLoadPromise && !force) return llsCoreLoadPromise;

  // 7 Oct: show the copy saved on this device straight away (no waiting for
  // Google, and no empty calendar if Google is slow); Google's copy replaces it.
  if (!(state.classes || []).length) llsApplyCachedCore_();
  llsCoreFailed = false;
  llsCoreLoadPromise = (async () => {
    try {
      // One supported endpoint supplies Students + Classes + Enrolments.
      // This replaces the competing getStudents/getClasses requests that
      // were intermittently redirecting to googleusercontent 404 pages.
      const payload = await llsApiGet("getPortalData");
      if (!payload || !Array.isArray(payload.classes) || !payload.classes.length) throw new Error("Google sent no classes.");
      llsCoreFromCache = false;
      return llsApplyCorePortalData(payload);
    } catch (error) {
      llsCoreFailed = true;
      console.error("LLS: could not load core portal data from Google Sheets:", error);
      showToast(
        "Could not refresh school data from Google Sheets. Showing the last available data.",
        "error"
      );
      return null;
    } finally {
      llsCoreLoadPromise = null;
      if (!llsCoreSettled) llsCoreSettled = true;
      // Redraw what depends on the class list (also after a failure, so the
      // page says "couldn't load" instead of "no lessons").
      if (document.getElementById("page-lesson")?.classList.contains("active") && typeof llsRenderLessonPicker === "function") llsRenderLessonPicker();
      if (typeof llsScheduleWeekPanels_ === "function") llsScheduleWeekPanels_();
    }
  })();

  return llsCoreLoadPromise;
}

async function llsLoadStudentsFromSheets() {
  const payload = await llsLoadCoreFromSheets();
  return payload ? state.students : null;
}

async function llsLoadClassesFromSheets() {
  const payload = await llsLoadCoreFromSheets();
  return payload ? state.classes : null;
}

async function llsLoadEnquiriesFromSheets() {
  try {
    // V15.1: go through llsApiGet so the login token is sent.
    const payload = await llsApiGet("getEnquiries");

    const rows = Array.isArray(payload)
      ? payload
      : (payload.enquiries || payload.data || []);

    if (!Array.isArray(rows)) {
      throw new Error("No enquiry array returned by API");
    }

    state.enquiries = rows.map((r, i) => ({
      id: r["Enquiry ID"] || r.id || r.enquiryId || r.enquiryID ||
        `ENQ${String(i + 1).padStart(4, "0")}`,
      name: r["Name"] || r.name || "",
      age: r["Age"] || r.age || "",
      phone: r["Phone"] || r.phone || "",
      email: r["Email"] || r.email || "",
      course: r["Course"] || r.course || r.interestedIn || "",
      source: r["Source"] || r.source || "",
      status: llsNormaliseStage(r["Stage"] || r.stage || r.status || "New"),
      followup: llsDateOnly(
        r["Follow-up"] || r["Follow Up"] || r.followUp || r.followup || ""
      ),
      created: llsDateOnly(
        r["Enquiry Date"] || r.enquiryDate || r.created || ""
      ),
      notes: r["Notes"] || r.notes || "",
      levelResult: r["Level Result"] || r.levelResult || "",
      finalLevel: r["Level Result"] || r.levelResult || "",
      trialRequested: r["Trial Requested"] || r.trialRequested || "",
      trialDate: (() => {
        const m = String(r["Notes"] || r.notes || "").match(/Placement\/Trial date:\s*(\d{4}-\d{2}-\d{2})/i);
        return m ? m[1] : "";
      })(),
      assessment: (() => {
        const m = String(r["Notes"] || r.notes || "").match(/Teacher assessment:\s*([^\n\r]+)/i);
        return m ? m[1].trim() : "";
      })()
    }));

    saveState();
    renderAll();

    console.info(
      `LLS: loaded ${state.enquiries.length} enquiries from Google Sheets.`
    );

    return state.enquiries;
  } catch (error) {
    console.error("LLS: could not load enquiries from Google Sheets:", error);
    showToast(
      "Could not refresh enquiries from Google Sheets. Showing the last available data.",
      "error"
    );
    return null;
  }
}

async function llsLoadTeachersFromSheets() {
  try {
    const data = await llsApiGet("getTeachers");
    const rows = Array.isArray(data.teachers) ? data.teachers : [];

    state.teachers = rows.map((r) => ({
      id: String(r["Teacher ID"] || "").trim(),
      name: r["Name"] || "",
      email: r["Email"] || "",
      phone: r["Phone"] || "",
      role: r["Role"] || "",
      status: r["Status"] || "Active",
      notes: r["Notes"] || ""
    })).filter((teacher) => teacher.id);

    saveState();
    renderAll();

    console.info(`LLS: loaded ${state.teachers.length} teachers from Google Sheets.`);
    return state.teachers;
  } catch (error) {
    console.error("LLS: could not load teachers from Google Sheets:", error);
    showToast(
      "Could not refresh teachers from Google Sheets. Showing the last available data.",
      "error"
    );
    return null;
  }
}

window.addEventListener("load", async () => {
  // V15.1: don't hit the API (and show error toasts) before staff log in.
  if (!llsHasAdminSession()) return;
  // V15.2: fetch all four at once instead of one after another.
  // Finance needs student/class data to label fees, so re-render once
  // everything has arrived.
  // V22: teachers only load teaching data (no enquiries or money).
  const startup = Promise.all(llsIsTeacher()
    ? [llsLoadCoreFromSheets(true), llsLoadTeachersFromSheets()]
    : [
        llsLoadCoreFromSheets(true),
        llsLoadEnquiriesFromSheets(),
        llsLoadFinanceFromSheets(true),
        llsLoadTeachersFromSheets()
      ]);
  // 30 Sept (speed): the class list is what people wait for, so the
  // register is drawn as soon as it arrives (the rest keeps loading).
  const core = llsCoreLoadPromise;
  if (core) core.then(() => { try { renderLiveAttendance(); } catch (_) {} });
  await startup;
  llsRebuildPaymentsState();
  renderAll();
});

/* =========================================================
   V13 — LIVE FEES & PAYMENTS (Google Sheets backed)
   Mirrors the same pattern used for students/classes/enquiries:
   raw Sheets rows are loaded into llsLiveFinanceData, then
   normalised into state.payments (one row per Fee, "paid" =
   sum of that Fee's Payments) so every existing screen that
   already reads state.payments — Dashboard, the Fees & Payments
   page, Reports, CSV export — keeps working unchanged.
========================================================= */

let llsLiveFinanceData = { fees: [], payments: [] };
let paymentModalMode = "create"; // "create" = new fee + first payment, "payment" = add payment to an existing fee

function llsFeeDescription(fee) {
  const schoolYear = String(fee["School Year"] || "").trim();
  const enrolmentId = String(fee["Enrolment ID"] || "").trim();
  let className = "";

  if (enrolmentId) {
    const enrolment = (llsLivePortalData.enrolments || []).find(
      (item) => String(item["Enrolment ID"] || "").trim() === enrolmentId
    );

    if (enrolment) {
      const classId = String(enrolment["Class ID"] || "").trim();
      const classRecord = (llsLivePortalData.classes || []).find(
        (item) => String(item["Class ID"] || "").trim() === classId
      );
      if (classRecord) className = String(classRecord["Class Name"] || "").trim();
    }
  }

  const notes = String(fee["Notes"] || "").trim();

  if (className) return schoolYear ? `${className} · ${schoolYear}` : className;
  if (notes) return notes;
  return schoolYear ? `Course fee · ${schoolYear}` : "Course fee";
}

function llsRebuildPaymentsState() {
  const fees = llsLiveFinanceData.fees || [];
  const payments = llsLiveFinanceData.payments || [];

  state.payments = fees
    .map((fee) => {
      const feeId = String(fee["Fee ID"] || "").trim();
      const studentId = String(fee["Student ID"] || "").trim();

      // 28 Sept: voided payments stay in the sheet but never count.
      const feePayments = payments.filter(
        (item) => String(item["Fee ID"] || "").trim() === feeId && !llsPaymentIsVoid(item)
      );

      const paid = sum(feePayments.map((item) => number(item["Amount"])));

      const lastPayment = [...feePayments].sort((a, b) =>
        String(a["Payment Date"] || "").localeCompare(String(b["Payment Date"] || ""))
      ).pop();

      return {
        id: feeId,
        studentId,
        description: llsFeeDescription(fee),
        fee: number(fee["Amount Due"]),
        paid,
        date: lastPayment ? String(lastPayment["Payment Date"] || "") : "",
        method: lastPayment ? String(lastPayment["Payment Method"] || "") : "",
        notes: String(fee["Notes"] || ""),
        ...llsNextInstalment(fee, paid)
      };
    })
    .filter((item) => item.id);
}

async function llsLoadFinanceFromSheets(force = false) {
  try {
    const data = await llsApiGet("getFinanceData");

    llsLiveFinanceData = {
      fees: Array.isArray(data.fees) ? data.fees : [],
      payments: Array.isArray(data.payments) ? data.payments : []
    };
    window.llsFinanceReady = true; // 2 Oct: the "no payment details" reminder waits for this

    llsRebuildPaymentsState();
    saveState();

    console.info(
      `LLS: loaded ${llsLiveFinanceData.fees.length} fees and ${llsLiveFinanceData.payments.length} payments from Google Sheets.`
    );

    return true;
  } catch (error) {
    console.error("LLS: could not load finance data from Google Sheets:", error);
    showToast(
      "Could not refresh fees & payments from Google Sheets. Showing the last available data.",
      "error"
    );
    return false;
  }
}


/* V2 CLASS OPERATIONS */
function v2StudentClassValue(s) {
  return String(s.classId || s.classID || s.class || s.className || s["Class ID"] || s["Class"] || "").trim();
}
function v2StudentsForClass(c) {
  const id = String(c.id || "").trim(), name = String(c.name || "").trim().toLowerCase();
  return (state.students || []).filter(s => {
    if (llsIsRemovedStudent(s)) return false;
    const x = v2StudentClassValue(s);
    return x === id || x.toLowerCase() === name;
  });
}
function openClassWorkspace(classId) {
  const c = (state.classes || []).find(x => String(x.id) === String(classId));
  if (!c) return;
  const modal = document.getElementById("classWorkspaceModal");
  document.getElementById("classWorkspaceTitle").textContent = c.name || "Class";
  document.getElementById("classWorkspaceMeta").textContent =
    [c.level, c.teacherName || c.teacherId,
     c.day && c.time ? `${c.day} ${c.time}` : "",
     c.day2 && c.time2 ? `${c.day2} ${c.time2}` : ""].filter(Boolean).join(" · ");
  const students = v2StudentsForClass(c);
  document.getElementById("classWorkspaceStudents").innerHTML = students.length
    ? students.map(s => {
        const n = [s.firstName,s.surname].filter(Boolean).join(" ") || s.name || "Student";
        return `<div class="class-student-row"><div><strong>${escapeHtml(n)}</strong><span>${escapeHtml(s.level || "—")}</span></div><div>${escapeHtml(s.email || s.phone || "—")}</div></div>`;
      }).join("")
    : `<div class="empty-state">No students assigned to this class yet.</div>`;
  document.getElementById("classWorkspaceAttendance").dataset.classId = c.id;
  modal.classList.add("is-open"); modal.setAttribute("aria-hidden","false");
}
function closeClassWorkspace() {
  const m=document.getElementById("classWorkspaceModal");
  if(m){m.classList.remove("is-open");m.setAttribute("aria-hidden","true");}
}
function goToClassAttendance() {
  const id=document.getElementById("classWorkspaceAttendance").dataset.classId;
  closeClassWorkspace(); location.hash="#attendance";
  setTimeout(()=>{
    const s=document.getElementById("attendanceClass");
    if(s){s.value=id;s.dispatchEvent(new Event("change",{bubbles:true}));}
  },150);
}
function enhanceV2ClassActions() {
  const classes=state.classes||[];
  const buttons=[...document.querySelectorAll("button")];
  classes.forEach(c=>{
    if(document.querySelector(`[data-v2-open-class="${CSS.escape(String(c.id))}"]`)) return;
    const edit=buttons.find(b=>{
      const t=(b.textContent||"").trim().toLowerCase(), oc=b.getAttribute("onclick")||"";
      return t==="edit" && oc.includes(String(c.id));
    });
    if(!edit||!edit.parentElement)return;
    const b=document.createElement("button");
    b.type="button"; b.className=edit.className; b.textContent="Open class";
    b.dataset.v2OpenClass=String(c.id); b.onclick=()=>openClassWorkspace(c.id);
    edit.parentElement.insertBefore(b,edit);
  });
}
if(typeof renderAll==="function"){
  const _renderAll=renderAll;
  renderAll=function(...a){const r=_renderAll.apply(this,a);setTimeout(enhanceV2ClassActions,0);return r;};
}
window.addEventListener("hashchange",()=>setTimeout(enhanceV2ClassActions,80));
setTimeout(enhanceV2ClassActions,150);



/* =========================================================
   V2.5 NEXT BUILD — LIVE TEACHER ATTENDANCE
   Google Sheets backed. Existing portal UI is retained.
========================================================= */

let llsLivePortalData = { students: [], classes: [], enrolments: [] };
let llsLiveAttendance = [];
let llsAttendanceLoadedKey = "";

/* 27 Sept: Google Apps Script drops replies (HTTP 404 / an HTML page)
   when a browser fires many requests at once. Send at most 2 at a time.
   30 Sept (speed): 1) every request now gives up after a time limit, so
   one reply Google never sends can't block a lane for minutes (the cause
   of "the portal takes minutes"); the usual retry then runs. 2) Requests
   the person is waiting for (register, lesson, saves, login) go ahead of
   background loads (finance, enquiries, teachers, version check). */
let llsActiveRequests = 0;
const llsRequestWaiters = [];      // someone is waiting on screen
const llsBackgroundWaiters = [];   // can wait
// 5 Oct (speed): start with the Apps Script version seen last time, so
// panels that depend on it don't wait for "ping" (it's re-checked anyway).
try { const v = Number(localStorage.getItem("lls_server_version")); if (v > 0 && window.llsServerVersion === undefined) window.llsServerVersion = v; } catch (_) {}
const LLS_BACKGROUND_ACTIONS = new Set(["ping", "getEnquiries", "getFinanceData", "getTeachers", "getOneToOneHours"]);
const LLS_READ_TIMEOUT_MS = 20000;
const LLS_SAVE_TIMEOUT_MS = 60000;

function llsNextRequest_() {
  const next = llsRequestWaiters.shift() || llsBackgroundWaiters.shift();
  if (next) next();
}

async function llsFetch_(url, options, opts = {}) {
  // 30 Sept: saves never queue behind reads. Opening a lesson starts two
  // slow reads, which used to hold the save back for 20–30 seconds.
  const lane = !opts.save;
  if (lane && llsActiveRequests >= 3) {
    await new Promise((resolve) => (opts.background ? llsBackgroundWaiters : llsRequestWaiters).push(resolve));
  }
  if (lane) llsActiveRequests++;
  const controller = (typeof AbortController === "function") ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), opts.timeoutMs || LLS_READ_TIMEOUT_MS) : null;
  try {
    const response = await fetch(url, Object.assign({}, options, controller ? { signal: controller.signal } : {}));
    // Read the body inside the time limit and the lane, so a reply that
    // stops half-way can't hang either.
    const body = await response.text();
    return { ok: response.ok, status: response.status, text: async () => body };
  } catch (error) {
    if (error && error.name === "AbortError") {
      const e = new Error("Google took too long to answer");
      e.timeout = true;
      throw e;
    }
    throw error;
  } finally {
    if (timer) clearTimeout(timer);
    if (lane) {
      llsActiveRequests--;
      llsNextRequest_();
    }
  }
}

// Changes that are safe to send twice (logins, "set to this value" edits,
// registers and notes that replace the same row). Anything that ADDS a row
// is only retried with Apps Script V25, which recognises the receipt.
const LLS_SAFE_TO_RESEND = new Set([
  "adminLogin", "teacherPortalLogin", "teacherLogin", "studentCodeLogin",
  "saveAttendance", "saveLessonLog", "saveLesson", "updateClass", "updateStudent", "updateEnquiry",
  "updateFee", "updateTeacher", "updateHomework", "markHomeworkStatus", "setSpeakingCoach", "markHomeworkFeedback", "removeFile", "reportLessonIssue", "resolveLessonIssue"
]);
const LLS_LOGIN_ACTIONS = new Set(["adminLogin", "teacherPortalLogin", "teacherLogin"]);

// 5 Oct (speed): identical reads that are already on their way are shared,
// and a few slow, often-repeated reads are remembered for 60 seconds.
// Any save clears the memory, so nobody sees old data after a change.
const llsGetInFlight_ = new Map();
const llsGetMemory_ = new Map();
const LLS_REMEMBER_READS = new Set(["getLessonDates", "ping"]);
function llsForgetReads_() { llsGetMemory_.clear(); }
async function llsApiGet(action, params = {}, opts = {}) {
  const shareKey = action + "|" + JSON.stringify(Object.entries(params || {}).filter(([, v]) => v !== undefined && v !== null && String(v) !== "").sort());
  const remembered = llsGetMemory_.get(shareKey);
  if (remembered && Date.now() - remembered.at < 60000) return remembered.data;
  if (llsGetInFlight_.has(shareKey)) return llsGetInFlight_.get(shareKey);
  const job = llsApiGetNow_(action, params, opts).then((data) => {
    if (LLS_REMEMBER_READS.has(action)) llsGetMemory_.set(shareKey, { at: Date.now(), data });
    return data;
  }).finally(() => llsGetInFlight_.delete(shareKey));
  llsGetInFlight_.set(shareKey, job);
  return job;
}
async function llsApiGetNow_(action, params = {}, opts = {}) {
  const url = new URL(LLS_API_URL);
  url.searchParams.set("action", action);
  url.searchParams.set("t", Date.now());
  url.searchParams.set("token", sessionStorage.getItem(LLS_ADMIN_TOKEN_KEY) || "");
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value) !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  // 27 Sept: Google sometimes loses the reply (HTTP 404 from
  // googleusercontent, or an unreadable page). Reading is safe to repeat,
  // so try up to 3 times before giving up.
  let data = null;
  let problem = "";
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) {
      url.searchParams.set("t", Date.now());
      await new Promise((resolve) => setTimeout(resolve, attempt * 1200));
    }
    try {
      const response = await llsFetch_(url.toString(), { method: "GET", cache: "no-store", redirect: "follow" },
        { background: Boolean(opts.background) || LLS_BACKGROUND_ACTIONS.has(action) });
      if (!response.ok) { problem = `HTTP ${response.status}`; continue; }
      const raw = await response.text();
      try { data = JSON.parse(raw); } catch (_) { problem = "Apps Script did not return JSON."; continue; }
      break;
    } catch (error) {
      problem = error && error.timeout ? "no reply in 20 seconds" : "no connection";
    }
  }
  if (!data) throw new Error(`Google didn't answer this time (${problem}). Wait a few seconds and try again.`);
  if (!data || data.success !== true) {
    if (data && data.error === "UNAUTHORIZED" && typeof llsHandleSessionExpired === "function") {
      llsHandleSessionExpired();
    }
    throw new Error(data?.error || "API request failed.");
  }
  return data;
}

async function llsApiPost(body) {
  // V12.3: form POST avoids the intermittent Apps Script GET redirect/404.
  // V15: every mutation carries the admin session token.
  const payload = Object.assign({}, body || {}, {
    token: sessionStorage.getItem(LLS_ADMIN_TOKEN_KEY) || "",
    // 27 Sept: a receipt number per save. Apps Script V25 remembers it for
    // 10 minutes, so re-sending after a lost reply never saves twice.
    requestId: (body && body.requestId) || ((window.crypto && crypto.randomUUID) ? crypto.randomUUID() : `r${Date.now()}${Math.random().toString(36).slice(2)}`)
  });
  const act = String(payload.action || "");
  const canRetry = (window.llsServerVersion || 0) >= 25 ||
    LLS_SAFE_TO_RESEND.has(act) || (act === "createStudentLink" && !payload.reset);
  let lastProblem = null;
  for (let attempt = 0; attempt < (canRetry ? 3 : 1); attempt++) {
    if (attempt) await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
    try {
      return await llsSendMutation_(payload);
    } catch (error) {
      if (!error.transport) throw error; // the server answered: a real error
      lastProblem = error;
      console.warn("LLS save: reply lost, attempt", attempt + 1, error.message);
    }
  }
  if (LLS_LOGIN_ACTIONS.has(act) || act === "createStudentLink") {
    throw new Error("Google didn't answer (" + (lastProblem?.message || "no reply") + "). Wait a few seconds and try again.");
  }
  const uncertain = new Error(
    "Google didn't confirm the save (" + (lastProblem?.message || "no reply") + "). " +
    "It has probably been saved: the page has been refreshed, so check the list before saving again."
  );
  uncertain.uncertain = true;
  try { if (typeof llsRefreshAfterUncertainSave_ === "function") llsRefreshAfterUncertainSave_(); } catch (_) {}
  throw uncertain;
}

async function llsSendMutation_(payload) {
  llsForgetReads_();
  const transportError = (message) => { const e = new Error(message); e.transport = true; return e; };

  // V15.3: send changes through the script's GET "mutate" route.
  // Apps Script answers POSTs with a redirect that intermittently comes
  // back as HTTP 404 in the browser (the change may or may not have been
  // saved). GET requests to the same script are reliable, so use GET
  // unless the change is too large to fit in a URL.
  const getUrl = new URL(LLS_API_URL);
  getUrl.searchParams.set("action", "mutate");
  getUrl.searchParams.set("payload", JSON.stringify(payload));
  getUrl.searchParams.set("_", String(Date.now()));

  let response;

  try {
  if (getUrl.toString().length <= 7000) {
    response = await llsFetch_(getUrl.toString(), {
      method: "GET",
      cache: "no-store",
      redirect: "follow"
    }, { timeoutMs: LLS_SAVE_TIMEOUT_MS, save: true });
  } else {
    const form = new URLSearchParams();
    form.set("action", String(payload.action || ""));
    form.set("payload", JSON.stringify(payload));
    form.set("_", String(Date.now()));

    response = await llsFetch_(LLS_API_URL, {
      method: "POST",
      body: form,
      cache: "no-store",
      redirect: "follow"
    }, { timeoutMs: LLS_SAVE_TIMEOUT_MS, save: true });
  }
  } catch (error) {
    throw transportError(error && error.timeout ? "no reply in 60 seconds" : "no connection");
  }

  if (!response.ok) throw transportError(`HTTP ${response.status}`);

  let raw = "";
  try { raw = await response.text(); } catch (_) { throw transportError("reply cut off"); }
  let result;
  try {
    result = JSON.parse(raw);
  } catch (_) {
    console.error("LLS mutation returned non-JSON:", raw.slice(0, 500));
    throw transportError("reply was not readable");
  }

  if (!result || result.success !== true) {
    if (result && result.error === "UNAUTHORIZED" && typeof llsHandleSessionExpired === "function") {
      llsHandleSessionExpired();
    }
    throw new Error(result?.error || result?.message || "The server did not confirm the change.");
  }
  return result;
}

function llsStudentName(student) {
  return [student["First Name"] || "", student["Surname"] || ""].join(" ").trim() || student["Student ID"] || "Student";
}

function llsActiveEnrolmentsForClass(classId) {
  return (llsLivePortalData.enrolments || []).filter(item =>
    String(item["Class ID"] || "").trim() === String(classId || "").trim() &&
    String(item["Status"] || "").trim().toLowerCase() === "active"
  );
}

function llsStudentsForClass(classId) {
  const ids = new Set(llsActiveEnrolmentsForClass(classId).map(item => String(item["Student ID"] || "").trim()));
  return (llsLivePortalData.students || []).filter(student => ids.has(String(student["Student ID"] || "").trim()) && !llsIsRemovedStudent(student));
}

async function loadLiveAttendanceFoundation(force = false) {
  if (!force && llsLivePortalData.classes.length) return llsLivePortalData;
  // 30 Sept (speed): if the class list is already on its way, wait for it
  // instead of asking Google a second time.
  if (!force && llsCoreLoadPromise) {
    try { await llsCoreLoadPromise; } catch (_) {}
    if (llsLivePortalData.classes.length) { populateLiveAttendanceClasses(); return llsLivePortalData; }
  }
  const data = await llsApiGet("getPortalData");
  llsLivePortalData = {
    students: Array.isArray(data.students) ? data.students : [],
    classes: Array.isArray(data.classes) ? data.classes : [],
    enrolments: Array.isArray(data.enrolments) ? data.enrolments : []
  };
  populateLiveAttendanceClasses();
  return llsLivePortalData;
}

function populateLiveAttendanceClasses() {
  const select = document.getElementById("attendanceClassSelect");
  if (!select) return;
  const previous = select.value;
  const classes = (llsLivePortalData.classes || []).filter(item =>
    !item["Status"] || String(item["Status"]).trim().toLowerCase() === "active"
  );
  select.innerHTML = classes.length
    ? classes.map(item => `<option value="${escapeHtml(String(item["Class ID"] || ""))}">${escapeHtml(String(item["Class Name"] || item["Class ID"] || "Class"))}</option>`).join("")
    : `<option value="">No active classes</option>`;
  if (classes.some(item => String(item["Class ID"] || "") === previous)) select.value = previous;
}

// 28 Sept: each load is numbered; only the latest one may draw the register,
// and rows remember which class+date they belong to, so a register can never
// be saved under the wrong class while Google is still answering.
let llsAttRenderSeq = 0;

async function renderLiveAttendance() {
  const body = document.getElementById("attendanceTableBody");
  if (!body) return;
  const seq = ++llsAttRenderSeq;
  const saveBtn = document.getElementById("saveAttendanceButton");
  const wantKey = `${document.getElementById("attendanceClassSelect")?.value || ""}|${document.getElementById("attendanceDate")?.value || ""}`;
  if (llsAttendanceLoadedKey !== wantKey) {
    body.innerHTML = `<tr><td colspan="4"><div class="empty-state">⏳ Loading the register…</div></td></tr>`;
    llsSetAttendanceStats(0, 0, 0);
    if (saveBtn) saveBtn.disabled = true;
  }

  try {
    await loadLiveAttendanceFoundation();
    const classId = document.getElementById("attendanceClassSelect")?.value || "";
    const lessonDate = document.getElementById("attendanceDate")?.value || "";
    const students = llsStudentsForClass(classId);

    if (!classId) {
      body.innerHTML = `<tr><td colspan="4"><div class="empty-state">Choose a class.</div></td></tr>`;
      llsSetAttendanceStats(0,0,0);
      return;
    }

    const key = `${classId}|${lessonDate}`;
    if (llsAttendanceLoadedKey !== key) {
      const data = await llsApiGet("getAttendance", { classId, lessonDate });
      if (seq !== llsAttRenderSeq) return; // a newer class/date was chosen meanwhile
      llsLiveAttendance = Array.isArray(data.attendance) ? data.attendance : [];
      llsAttendanceLoadedKey = key;
    }
    if (seq !== llsAttRenderSeq) return;

    const byStudent = new Map(llsLiveAttendance.map(item => [String(item["Student ID"] || "").trim(), item]));

    body.innerHTML = students.length ? students.map(student => {
      const studentId = String(student["Student ID"] || "").trim();
      const existing = byStudent.get(studentId) || {};
      const status = String(existing["Status"] || "Present");
      return `
        <tr data-live-attendance-row="${escapeHtml(studentId)}" data-att-key="${escapeHtml(key)}">
          <td><strong>${escapeHtml(llsStudentName(student))}</strong><div class="muted">${escapeHtml(studentId)}</div></td>
          <td>${escapeHtml(String(student["Level"] || "—"))}</td>
          <td>
            <select class="live-attendance-status" data-student-id="${escapeHtml(studentId)}">
              <option value="Present"${status==="Present"?" selected":""}>Present</option>
              <option value="Absent"${status==="Absent"?" selected":""}>Absent</option>
              <option value="Late"${status==="Late"?" selected":""}>Late</option>
              <option value="Excused"${status==="Excused"?" selected":""}>Excused</option>
            </select>
          </td>
          <td><input class="live-attendance-note" data-student-id="${escapeHtml(studentId)}" value="${escapeHtml(String(existing["Notes"] || ""))}" placeholder="Optional note"></td>
        </tr>`;
    }).join("") : `<tr><td colspan="4"><div class="empty-state">No active students are enrolled in this class.</div></td></tr>`;

    body.querySelectorAll(".live-attendance-status").forEach(el => el.addEventListener("change", llsRefreshAttendanceStats));
    llsRefreshAttendanceStats();
    if (saveBtn) saveBtn.disabled = false;
    if (typeof llsLoadLessonLog === "function") llsLoadLessonLog();
  } catch (error) {
    console.error(error);
    if (seq !== llsAttRenderSeq) return;
    if (saveBtn) saveBtn.disabled = false;
    body.innerHTML = `<tr><td colspan="4"><div class="empty-state">Could not load live attendance: ${escapeHtml(error.message)}</div></td></tr>`;
  }
}

function llsRefreshAttendanceStats() {
  const controls = [...document.querySelectorAll(".live-attendance-status")];
  const present = controls.filter(el => ["Present","Late"].includes(el.value)).length;
  const absent = controls.filter(el => ["Absent","Excused"].includes(el.value)).length;
  llsSetAttendanceStats(controls.length, present, absent);
}

function llsSetAttendanceStats(total, present, absent) {
  if (document.getElementById("attendanceTotal")) document.getElementById("attendanceTotal").textContent = total;
  if (document.getElementById("attendancePresent")) document.getElementById("attendancePresent").textContent = present;
  if (document.getElementById("attendanceAbsent")) document.getElementById("attendanceAbsent").textContent = absent;
  if (document.getElementById("attendanceRate")) document.getElementById("attendanceRate").textContent = total ? `${Math.round((present/total)*100)}%` : "0%";
}

async function saveLiveAttendance() {
  const classId = document.getElementById("attendanceClassSelect")?.value || "";
  const lessonDate = document.getElementById("attendanceDate")?.value || "";
  if (!classId || !lessonDate) {
    showToast("Choose a class and lesson date.", "error");
    return;
  }

  const rows = [...document.querySelectorAll("[data-live-attendance-row]")].filter(row => row.dataset.attKey === `${classId}|${lessonDate}`).map(row => {
    const studentId = row.dataset.liveAttendanceRow;
    return {
      studentId,
      status: row.querySelector(".live-attendance-status")?.value || "Present",
      notes: row.querySelector(".live-attendance-note")?.value || ""
    };
  });

  if (!rows.length) {
    showToast(llsAttendanceLoadedKey === `${classId}|${lessonDate}` ? "There are no students in this class." : "Wait until the register has loaded, then save.", "error");
    return;
  }

  const button = document.getElementById("saveAttendanceButton");
  if (button) { button.disabled = true; button.textContent = "Saving…"; }

  try {
    // 30 Sept: saved on this device at once, sent to Google in the background.
    const clsName = (state.classes.find((c) => c.id === classId) || {}).name || "the register";
    llsQueueSave(`${clsName} register`, { action: "saveAttendance", classId, lessonDate, rows });
    // 28 Sept: keep the register on screen (no 30-second reload after saving).
    llsLiveAttendance = rows.map((r) => ({ "Student ID": r.studentId, "Status": r.status, "Notes": r.notes }));
    llsAttendanceLoadedKey = `${classId}|${lessonDate}`;
    showToast("✓ Attendance saved. Sending to Google in the background.", "success");
    if (button) { button.disabled = false; button.textContent = "Save attendance"; }
    llsFlashSaved(button, "✓ Attendance saved");
  } catch (error) {
    console.error(error);
    showToast(error.message || "Attendance could not be saved.", "error");
    if (button) { button.disabled = false; button.textContent = "Save attendance"; }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const classSelect = document.getElementById("attendanceClassSelect");
  const dateInput = document.getElementById("attendanceDate");
  const saveButton = document.getElementById("saveAttendanceButton");

  if (classSelect) {
    classSelect.addEventListener("change", () => {
      llsAttendanceLoadedKey = "";
      renderLiveAttendance();
    });
  }
  if (dateInput) {
    dateInput.addEventListener("change", () => {
      llsAttendanceLoadedKey = "";
      renderLiveAttendance();
    });
  }
  if (saveButton) {
    // Capture phase prevents the old localStorage save handler from becoming the source of truth.
    saveButton.addEventListener("click", event => {
      event.preventDefault();
      event.stopImmediatePropagation();
      saveLiveAttendance();
    }, true);
  }

  // 30 Sept (speed): the page-load fetch (window "load") already brings
  // the class list; draw the register once it arrives instead of asking
  // Google for the same data twice.
});

/* =========================================================
   V14 — HOMEWORK (teacher PIN login + assign / mark done)
   Google Sheets backed. Teacher identity is a lightweight PIN
   check — it attributes homework correctly and keeps each
   teacher's login private, but it does NOT restrict what the
   rest of the admin portal shows. That's a bigger, separate
   step if full role-based access is wanted later.
========================================================= */

const LLS_TEACHER_SESSION_KEY = "lls_teacher_session";
let llsHomeworkCache = { classId: "", homework: [], status: [], files: [] };

function llsGetTeacherSession() {
  try {
    const raw = sessionStorage.getItem(LLS_TEACHER_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function llsSetTeacherSession(session) {
  try {
    if (session) {
      sessionStorage.setItem(LLS_TEACHER_SESSION_KEY, JSON.stringify(session));
    } else {
      sessionStorage.removeItem(LLS_TEACHER_SESSION_KEY);
    }
  } catch (_) {
    // Private browsing / storage blocked — session just won't persist across a refresh.
  }
}

function renderHomeworkLoginState() {
  const loginPanel = byId("homeworkLoginPanel");
  const workspace = byId("homeworkWorkspace");
  if (!loginPanel || !workspace) return;

  const session = llsGetTeacherSession();

  if (session) {
    loginPanel.style.display = "none";
    workspace.style.display = "";
    const nameEl = byId("homeworkTeacherName");
    if (nameEl) {
      nameEl.textContent = `Logged in as ${session.name || "Teacher"}${session.role ? ` (${session.role})` : ""}`;
    }
    populateHomeworkClassSelect();
    renderHomeworkList();
    if (typeof renderTeacherTests === "function") renderTeacherTests();
  } else {
    loginPanel.style.display = "";
    workspace.style.display = "none";
  }
}

async function llsHomeworkLogin() {
  const idOrEmail = value("homeworkTeacherLoginId").trim();
  const pin = value("homeworkTeacherPin").trim();
  const errorEl = byId("homeworkLoginError");
  const button = byId("homeworkLoginButton");

  if (errorEl) errorEl.style.display = "none";

  if (!idOrEmail || !pin) {
    if (errorEl) {
      errorEl.textContent = "Enter your teacher ID or email, and your PIN.";
      errorEl.style.display = "";
    }
    return;
  }

  if (button) { button.disabled = true; button.textContent = "Logging in…"; }

  try {
    const result = await llsApiPost({
      action: "teacherLogin",
      teacherId: idOrEmail,
      email: idOrEmail,
      pin
    });

    llsSetTeacherSession({
      teacherId: result.teacher?.["Teacher ID"] || "",
      name: result.teacher?.["Name"] || "Teacher",
      email: result.teacher?.["Email"] || "",
      role: result.teacher?.["Role"] || ""
    });

    setValue("homeworkTeacherPin", "");
    renderHomeworkLoginState();
  } catch (error) {
    if (errorEl) {
      errorEl.textContent = error.message || "Could not log in. Check your ID/email and PIN.";
      errorEl.style.display = "";
    }
  } finally {
    if (button) { button.disabled = false; button.textContent = "Log in"; }
  }
}

function llsHomeworkLogout() {
  llsSetTeacherSession(null);
  renderHomeworkLoginState();
}

function populateHomeworkClassSelect() {
  const select = byId("homeworkClassSelect");
  if (!select) return;
  const previous = select.value;

  const classes = (llsLivePortalData.classes || []).filter(item =>
    !item["Status"] || String(item["Status"]).trim().toLowerCase() === "active"
  );

  // Teachers: their own classes first, and preselect the class open on the
  // Lesson page (or their first class) instead of the first class overall.
  const names = typeof llsMyNames === "function" ? llsMyNames() : null;
  const isMine = (item) => {
    if (!names) return false;
    const words = String(item["Teacher"] || "").toLowerCase().split(/[^a-zà-ú]+/);
    return words.some((w) => names.has(w));
  };
  const option = (item) => `<option value="${escapeHtml(String(item["Class ID"] || ""))}">${escapeHtml(String(item["Class Name"] || item["Class ID"] || "Class"))}</option>`;
  const mine = classes.filter(isMine);
  const others = classes.filter((c) => !isMine(c));
  select.innerHTML = !classes.length
    ? `<option value="">No active classes</option>`
    : mine.length
      ? `<optgroup label="My classes">${mine.map(option).join("")}</optgroup><optgroup label="Other classes">${others.map(option).join("")}</optgroup>`
      : classes.map(option).join("");

  const has = (id) => id && classes.some((item) => String(item["Class ID"] || "") === id);
  let lessonClass = "";
  try { lessonClass = llsLesson.classId || ""; } catch (_) { /* Lesson page not initialised yet */ }
  if (has(previous)) select.value = previous;
  else if (has(lessonClass)) select.value = lessonClass;
  else if (mine.length) select.value = String(mine[0]["Class ID"] || "");
  try { llsHomeworkPageDueChips(); } catch (_) {}
  try { llsHomeworkPageWb_(); } catch (_) {}
}

async function renderHomeworkList(mode) {
  const body = byId("homeworkListBody");
  if (!body) return;

  const classId = value("homeworkClassSelect");

  if (!classId) {
    body.innerHTML = tableEmptyRow(5, "Choose a class.");
    return;
  }

  try {
    // 30 Sept: "cache" repaints without asking Google again.
    const data = mode === "cache" && llsHomeworkCache.classId === classId
      ? llsHomeworkCache
      : await llsApiGet("getHomeworkForClass", { classId });
    llsHomeworkCache = { classId, homework: data.homework || [], status: data.status || [], files: data.files || [] };
    llsApplyQueuedHomework_(llsHomeworkCache);

    const totalStudents = llsStudentsForClass(classId).length;

    if (!llsHomeworkCache.homework.length) {
      body.innerHTML = tableEmptyRow(5, "No homework assigned yet for this class.");
      return;
    }

    body.innerHTML = llsHomeworkCache.homework
      .slice()
      .sort((a, b) => llsDateOnly(b["Due Date"]).localeCompare(llsDateOnly(a["Due Date"])))
      .map(item => {
        const homeworkId = String(item["Homework ID"] || "");
        const done = llsHomeworkCache.status.filter(s =>
          String(s["Homework ID"] || "") === homeworkId &&
          String(s["Status"] || "") === "Done"
        ).length;

        const f = llsHwFileCounts_(homeworkId);
        return `
          <tr>
            <td><strong>${escapeHtml(String(item["Title"] || ""))}</strong></td>
            <td>${item["Due Date"] ? escapeHtml(formatDate(llsDateOnly(item["Due Date"]))) : "—"}</td>
            <td>${done} / ${totalStudents}</td>
            <td>${f.teacher ? `📎 ${f.teacher}` : ""}${f.students ? ` <span class="hw-files-in${f.toMark ? " has-new" : ""}" title="Students who handed in work${f.toMark ? " (" + f.toMark + " to mark)" : ""}">📥 ${f.students}${f.toMark ? ` · ${f.toMark} to mark` : ""}</span>` : ""}${!f.teacher && !f.students ? "—" : ""}</td>
            <td class="table-actions-cell">
              <button class="row-action" type="button" data-view-homework="${escapeAttribute(homeworkId)}">
                View / Mark
              </button>
              ${homeworkId.startsWith("pending-") ? "" : `<button class="row-action" type="button" data-hw-files="${escapeAttribute(homeworkId)}">📎 Files</button>`}
            </td>
          </tr>
        `;
      })
      .join("");

    body.querySelectorAll("[data-view-homework]").forEach(button => {
      button.addEventListener("click", () => openHomeworkStatusModal(button.dataset.viewHomework));
    });
    body.querySelectorAll("[data-hw-files]").forEach(button => {
      button.addEventListener("click", () => llsOpenHwFiles(button.dataset.hwFiles));
    });
  } catch (error) {
    console.error(error);
    body.innerHTML = tableEmptyRow(5, "Could not load homework: " + error.message);
  }
}

function openHomeworkStatusModal(homeworkId) {
  const homework = llsHomeworkCache.homework.find(item => String(item["Homework ID"] || "") === homeworkId);
  if (!homework) return;

  const students = llsStudentsForClass(llsHomeworkCache.classId);
  const statusByStudent = new Map(
    llsHomeworkCache.status
      .filter(s => String(s["Homework ID"] || "") === homeworkId)
      .map(s => [String(s["Student ID"] || "").trim(), s])
  );

  text("homeworkStatusTitle", String(homework["Title"] || "Homework"));

  const list = byId("homeworkStatusList");
  list.innerHTML = students.length
    ? students.map(student => {
        const studentId = String(student["Student ID"] || "").trim();
        const record = statusByStudent.get(studentId);
        const isDone = record && String(record["Status"] || "") === "Done";
        const work = llsHwWorkFor_(homeworkId, studentId);
        const mark = String(record?.["Mark"] || ""), feedback = String(record?.["Feedback"] || "");

        return `
          <div class="homework-status-row">
            <span>${escapeHtml(llsStudentName(student))}${work.length ? ` <span class="hw-files-in${mark || feedback ? "" : " has-new"}">📥 ${work.length}</span>` : ""}${mark ? ` <span class="hw-mark">⭐ ${escapeHtml(mark)}</span>` : ""}</span>
            ${statusBadge(isDone ? "Done" : "Not started")}
            <button
              class="button ${isDone ? "button-secondary" : "button-primary"}"
              type="button"
              data-mark-homework="${escapeAttribute(homeworkId)}"
              data-mark-student="${escapeAttribute(studentId)}"
              data-mark-next="${isDone ? "Not started" : "Done"}"
            >
              ${isDone ? "Mark not done" : "Mark done"}
            </button>
          </div>
          ${work.length || mark || feedback ? `<div class="hw-work" data-work-student="${escapeAttribute(studentId)}">
            ${work.length ? `<div class="hw-file-chips">${work.map((x) => llsFileChip_(x)).join("")}</div>` : ""}
            <div class="hw-mark-form">
              <input type="text" maxlength="40" placeholder="Mark, e.g. 8/10 or ⭐⭐⭐" value="${escapeAttribute(mark)}" data-mark-input>
              <textarea rows="2" maxlength="1500" placeholder="Comment for the student (they see it in their app)" data-feedback-input>${escapeHtml(feedback)}</textarea>
              <button class="button button-primary" type="button" data-save-mark="${escapeAttribute(studentId)}">${mark || feedback ? "Update mark" : "Save mark"}</button>
            </div>
          </div>` : ""}
        `;
      }).join("")
    : `<div class="empty-state">No active students are enrolled in this class.</div>`;

  llsWireFileChips_(list);
  list.querySelectorAll("[data-save-mark]").forEach((button) => button.addEventListener("click", () => {
    const box = button.closest("[data-work-student]");
    llsSaveHwMark_(homeworkId, button.dataset.saveMark, box.querySelector("[data-mark-input]").value, box.querySelector("[data-feedback-input]").value);
  }));
  list.querySelectorAll("[data-mark-homework]").forEach(button => {
    button.addEventListener("click", () => {
      // 30 Sept: ticks at once; Google catches up in the background.
      const hwId = button.dataset.markHomework, stId = button.dataset.markStudent, next = button.dataset.markNext;
      const rec = llsHomeworkCache.status.find((s) => String(s["Homework ID"] || "") === hwId && String(s["Student ID"] || "").trim() === stId);
      if (rec) rec["Status"] = next;
      else llsHomeworkCache.status.push({ "Homework ID": hwId, "Student ID": stId, "Status": next });
      llsQueueSave("homework ticks", { action: "markHomeworkStatus", homeworkId: hwId, studentId: stId, status: next });
      openHomeworkStatusModal(homeworkId);
      llsRepaintHomeworkCounts_();
    });
  });

  openModal("homeworkStatusModal");
}

async function llsHomeworkAssign() {
  const session = llsGetTeacherSession();
  if (!session) {
    showToast("Log in first.", "error");
    return;
  }

  const classId = value("homeworkClassSelect");
  const title = value("homeworkTitle").trim();
  const description = value("homeworkDescription").trim();
  const dueDate = value("homeworkDueDate");

  if (!classId || !title) {
    showToast("Choose a class and enter a title.", "error");
    return;
  }

  const assignedDate = isoDate(new Date());
  // 2 Oct: with files, the homework is created first (it needs its number), then the files go up.
  const picked = Array.from(byId("homeworkFiles")?.files || []);
  if (picked.length) {
    const btn = byId("homeworkAssignButton");
    if (btn) { btn.disabled = true; btn.textContent = "Assigning…"; }
    try {
      const made = await llsApiPost({ action: "createHomework", classId, teacherId: session.teacherId, title, description, assignedDate, dueDate });
      const sent = await llsUploadHwFiles_(made.homeworkId, picked);
      if (/workbook|\bWB\b/i.test(`${title} ${description}`)) llsAutoBookPages_(classId, 3000);
      setValue("homeworkTitle", "");
      setValue("homeworkDescription", "");
      setValue("homeworkDueDate", "");
      try { llsHomeworkPageDueChips(); delete llsWbState.homeworkWbBox; llsHomeworkPageWb_(); } catch (_) {}
      if (byId("homeworkFiles")) byId("homeworkFiles").value = "";
      llsHwFilesPickedLabel_();
      showToast(sent === picked.length ? "Homework assigned with " + sent + " file" + (sent === 1 ? "" : "s") + "." : "Homework assigned. Some files didn't upload: add them with 📎 Files.", sent === picked.length ? "success" : "error");
      renderHomeworkList();
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "+ Assign homework"; }
    }
    return;
  }
  // 30 Sept: shows in the list at once; Google catches up in the background.
  llsQueueSave(`homework "${title}"`, { action: "createHomework", classId, teacherId: session.teacherId, title, description, assignedDate, dueDate });
  if (llsHomeworkCache.classId === classId) {
    llsHomeworkCache.homework.push({ "Homework ID": "pending-" + Date.now(), "Class ID": classId, "Title": title, "Description": description, "Assigned Date": assignedDate, "Due Date": dueDate });
    llsRepaintHomeworkCounts_();
  }
  setValue("homeworkTitle", "");
  setValue("homeworkDescription", "");
  setValue("homeworkDueDate", "");
  try { llsHomeworkPageDueChips(); delete llsWbState.homeworkWbBox; llsHomeworkPageWb_(); } catch (_) {}
  showToast("Homework assigned.", "success");
}

document.addEventListener("DOMContentLoaded", () => {
  const loginButton = byId("homeworkLoginButton");
  const pinField = byId("homeworkTeacherPin");
  const logoutButton = byId("homeworkLogoutButton");
  const classSelect = byId("homeworkClassSelect");
  const assignButton = byId("homeworkAssignButton");

  if (loginButton) loginButton.addEventListener("click", llsHomeworkLogin);
  if (pinField) pinField.addEventListener("keydown", (event) => {
    if (event.key === "Enter") llsHomeworkLogin();
  });
  if (logoutButton) logoutButton.addEventListener("click", llsHomeworkLogout);
  if (classSelect) classSelect.addEventListener("change", renderHomeworkList);
  if (assignButton) assignButton.addEventListener("click", llsHomeworkAssign);

  renderHomeworkLoginState();
});

/* =========================================================
   V15 — ADMIN PORTAL LOGIN GATE
   Protects the whole admin portal behind one shared password,
   checked server-side by Apps Script (never stored in this file).
   Separate from the per-teacher PIN system on the Homework page.
========================================================= */

const LLS_ADMIN_TOKEN_KEY = "lls_admin_session_token";
const LLS_ROLE_KEY = "lls_session_role";

function llsRole() {
  try { return sessionStorage.getItem(LLS_ROLE_KEY) || "admin"; } catch (_) { return "admin"; }
}

function llsIsTeacher() {
  return llsHasAdminSession() && llsRole() === "teacher";
}

function llsHasAdminSession() {
  return !!sessionStorage.getItem(LLS_ADMIN_TOKEN_KEY);
}

// 28 Sept: while logged in, the page has NO password box. Otherwise Chrome
// treats other boxes (homework title, search) as login fields and fills
// in saved emails, which could be sent to students as homework.
function llsLoginPasswordBoxes(on) {
  ["adminLoginPassword", "teacherLoginPin"].forEach((id) => {
    const el = byId(id);
    if (!el) return;
    el.type = on ? "password" : "text";
    el.disabled = !on;
    el.setAttribute("autocomplete", on ? "current-password" : "off");
    if (!on) el.value = "";
  });
  const tid = byId("teacherLoginId");
  if (tid) { tid.disabled = !on; tid.setAttribute("autocomplete", on ? "username" : "off"); }
}

function llsNoAutofill() {
  document.querySelectorAll("input, textarea").forEach((el) => {
    if (el.closest("#adminLoginForm")) return;
    if (/^(checkbox|radio|date|file|hidden|button|submit|number)$/i.test(el.type || "")) return;
    el.setAttribute("autocomplete", "off");
  });
}

function llsAdminGateShow() {
  const gate = byId("adminLoginGate");
  llsLoginPasswordBoxes(true);
  if (gate) gate.style.display = "flex";
}

function llsAdminGateHide() {
  const gate = byId("adminLoginGate");
  if (gate) gate.style.display = "none";
  llsLoginPasswordBoxes(false);
  try { llsNoAutofill(); } catch (_) {}
}

function llsHandleSessionExpired() {
  sessionStorage.removeItem(LLS_ADMIN_TOKEN_KEY);
  llsAdminGateShow();
  showToast("Your session expired. Please log in again.", "error");
}

// Run immediately (script executes after the DOM is parsed, since it's
// loaded at the end of <body>): show or hide the gate before anything
// else the page does.
if (llsHasAdminSession()) {
  llsAdminGateHide();
} else {
  llsAdminGateShow();
}

document.addEventListener("DOMContentLoaded", () => {
  const form = byId("adminLoginForm");
  const errorEl = byId("adminLoginError");
  const submitBtn = byId("adminLoginSubmit");
  if (!form) return;

  // V22: Office/Admin (password) or Teacher (ID + PIN).
  let loginMode = "office";
  const setMode = (mode) => {
    loginMode = mode;
    byId("officeLoginFields").hidden = mode !== "office";
    byId("teacherLoginFields").hidden = mode !== "teacher";
    byId("loginAsOffice").className = `button ${mode === "office" ? "button-primary" : "button-secondary"}`;
    byId("loginAsTeacher").className = `button ${mode === "teacher" ? "button-primary" : "button-secondary"}`;
    byId("loginAsOffice").setAttribute("aria-pressed", String(mode === "office"));
    byId("loginAsTeacher").setAttribute("aria-pressed", String(mode === "teacher"));
    text("loginHelp", mode === "office"
      ? "Enter the portal password to continue."
      : "Log in with your teacher ID (or email) and PIN. You'll see your classes, attendance and homework.");
    (mode === "office" ? byId("adminLoginPassword") : byId("teacherLoginId"))?.focus();
  };
  byId("loginAsOffice")?.addEventListener("click", () => setMode("office"));
  byId("loginAsTeacher")?.addEventListener("click", () => setMode("teacher"));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const password = byId("adminLoginPassword")?.value || "";

    if (errorEl) { errorEl.style.display = "none"; errorEl.textContent = ""; }
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Logging in…"; }

    try {
      if (loginMode === "teacher") {
        const idOrEmail = value("teacherLoginId").trim();
        const result = await llsApiPost({
          action: "teacherPortalLogin",
          teacherId: idOrEmail,
          email: idOrEmail,
          pin: value("teacherLoginPin").trim()
        });
        sessionStorage.setItem(LLS_ADMIN_TOKEN_KEY, result.token);
        sessionStorage.setItem(LLS_ROLE_KEY, "teacher");
        llsSetTeacherSession({
          teacherId: result.teacher?.["Teacher ID"] || "",
          name: result.teacher?.["Name"] || "Teacher",
          email: result.teacher?.["Email"] || "",
          role: result.teacher?.["Role"] || ""
        });
        window.location.reload();
        return;
      }
      const result = await llsApiPost({ action: "adminLogin", password });
      sessionStorage.setItem(LLS_ADMIN_TOKEN_KEY, result.token);
      sessionStorage.setItem(LLS_ROLE_KEY, "admin");
      // Reload so every page-load data fetch (core data, finance,
      // teachers, enquiries) picks up the new session token cleanly.
      window.location.reload();
    } catch (error) {
      if (errorEl) {
        const raw = String(error.message || "");
        errorEl.textContent =
          /Incorrect PIN/i.test(raw) ? "That PIN isn't right. Check it, or open \"Forgotten your PIN?\" below." :
          /Teacher not found/i.test(raw) ? "No teacher has that ID or email. Try your Teacher ID (e.g. TCH0002)." :
          /not active/i.test(raw) ? "This teacher account is switched off. Ask the office." :
          /password/i.test(raw) && /incorrect|invalid|wrong/i.test(raw) ? "That password isn't right. Check Caps Lock and try again." :
          raw || "Login failed. Check the password and try again.";
        byId("loginForgot")?.setAttribute("open", "");
        errorEl.style.display = "block";
      }
    } finally {
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Log in"; }
    }
  });

  const logoutButton = byId("adminLogoutButton");
  if (logoutButton) {
    logoutButton.addEventListener("click", () => {
      sessionStorage.removeItem(LLS_ADMIN_TOKEN_KEY);
      sessionStorage.removeItem(LLS_ROLE_KEY);
      // V15.1: don't leave student/parent data cached on this computer.
      try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
      llsForgetCachedData_();
      try { sessionStorage.removeItem(LLS_TEACHER_SESSION_KEY); } catch (_) {}
      window.location.reload();
    });
  }
});


/* =========================================================
   V16 — STUDENT HOMEWORK LINKS
   Each student gets a private link to homework.html?k=KEY.
   The key is made by Apps Script (createStudentLink) and stored
   in the Students sheet. Staff copy it or send it by WhatsApp.
========================================================= */

let llsHomeworkLinkStudentId = "";

function llsHomeworkPageUrl(key) {
  const url = new URL("homework.html", location.href);
  url.search = "";
  url.hash = "";
  url.searchParams.set("k", key);
  return url.toString();
}

async function openHomeworkLink(studentId, reset = false) {
  const student = getStudent(studentId);
  if (!student) return;

  llsHomeworkLinkStudentId = studentId;
  text("homeworkLinkTitle", `App link — ${getStudentName(student)}`);
  setValue("homeworkLinkUrl", "Creating link…");
  text("homeworkLinkNote", "");
  // 30 Sept: buttons stay locked until this student's link is ready.
  // (Pressing "Open app" too early used to open the staff portal instead.)
  llsLinkButtonsReady_(false);
  openModal("homeworkLinkModal");

  // 30 Sept: a student who already has a key opens instantly: the key is
  // already in the data the portal loaded, so there's no need to ask Google.
  const raw = (llsLivePortalData.students || []).find((r) => String(r["Student ID"] || "").trim() === studentId) || {};
  const knownKey = String(raw["Access Key"] || "").trim();
  const knownCode = String(raw["Login Code"] || "").trim();

  try {
    const result = !reset && knownKey.length >= 20
      ? { key: knownKey, code: knownCode }
      : await llsApiPost({ action: "createStudentLink", studentId, reset });
    if (llsHomeworkLinkStudentId !== studentId) return; // another student was opened meanwhile
    raw["Access Key"] = result.key;
    if (result.code) raw["Login Code"] = result.code;
    const link = llsHomeworkPageUrl(result.key);
    setValue("homeworkLinkUrl", link);

    byId("homeworkLinkWhatsApp").href = llsAppWhatsAppHref(student, link, result.code);
    if (byId("homeworkLinkOpen")) byId("homeworkLinkOpen").href = link;
    llsLinkButtonsReady_(true);
    const codeText = result.code ? `Student Portal code: ${result.code}. ` : "";
    text(
      "homeworkLinkNote",
      reset
        ? `${codeText}New link and code made. The old slip no longer works.`
        : `${codeText}Keep the link and code private: anyone with them can see this student's homework.`
    );
  } catch (error) {
    console.error(error);
    setValue("homeworkLinkUrl", "");
    text(
      "homeworkLinkNote",
      /Unknown mutation action/i.test(error.message || "")
        ? "The Apps Script hasn't been updated yet (V16 needed)."
        : (error.message || "Could not create the link.")
    );
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const copyButton = byId("homeworkLinkCopy");
  const resetButton = byId("homeworkLinkReset");

  if (copyButton) {
    copyButton.addEventListener("click", async () => {
      const link = value("homeworkLinkUrl");
      if (!/^https?:/.test(link)) return;
      try {
        await navigator.clipboard.writeText(link);
      } catch (_) {
        byId("homeworkLinkUrl").select();
        document.execCommand("copy");
      }
      showToast("Link copied.", "success");
    });
  }

  if (resetButton) {
    resetButton.addEventListener("click", () => {
      if (!llsHomeworkLinkStudentId) return;
      openHomeworkLink(llsHomeworkLinkStudentId, true);
    });
  }
});


/* =========================================================
   V16.1 — HOMEWORK PROGRESS ON THE STUDENT RECORD
   Uses getHomeworkForStudent (admin login required): homework
   for the student's active classes and their done/not-done status.
========================================================= */

async function loadStudentHomeworkProgress(studentId) {
  const box = byId("studentHomeworkProgress");
  if (!box) return;

  box.hidden = false;
  text("studentHomeworkProgressText", "Loading…");
  text("studentHomeworkProgressPct", "");
  text("studentHomeworkProgressList", "");
  byId("studentHomeworkProgressBar").style.width = "0";

  try {
    const data = await llsApiGet("getHomeworkForStudent", { studentId });
    if (value("studentId") !== studentId) return; // modal moved on

    const homework = Array.isArray(data.homework) ? data.homework : [];
    const doneIds = new Set(
      (Array.isArray(data.status) ? data.status : [])
        .filter((row) => String(row["Status"] || "") === "Done")
        .map((row) => String(row["Homework ID"] || ""))
    );

    const total = homework.length;
    const done = homework.filter((h) => doneIds.has(String(h["Homework ID"] || ""))).length;

    // V21: everything set counts equally (homework, tests, reviews, mini tests
    // = 1 point; each lesson practice set = 1/3).
    const tests = Array.isArray(data.tests) ? data.tests : [];
    const testResults = Array.isArray(data.testResults) ? data.testResults : [];
    const testsDone = tests.filter((t) => testResults.some((r) => r.testId === t.testId)).length;
    const p = window.LLS_PRACTICE
      ? LLS_PRACTICE.progressPoints({
          homeworkDone: done, homeworkTotal: total,
          testsDone, testsTotal: tests.length,
          results: Array.isArray(data.practice) ? data.practice : [],
          books: llsBooksForStudent(studentId),
          ratings: (Array.isArray(data.attendance) ? data.attendance : []).map((a) => a.rating).filter(Boolean)
        })
      : { pct: total ? Math.round((done / total) * 100) : 0, available: total, tests: [0, 0], practice: [0, 0] };
    const pct = p.pct;

    text("studentHomeworkProgressText", total ? `${done} of ${total} homework done` : "No homework set for this student's class yet.");
    text("studentHomeworkProgressPct", p.available ? `${pct}%` : "");
    byId("studentHomeworkProgressBar").style.width = `${pct}%`;
    const extra = [];
    if (p.tests[1]) extra.push(`Tests taken: ${p.tests[0]} of ${p.tests[1]}`);
    if (p.practice[1]) extra.push(`Practice: ${Math.round((p.practice[0] / p.practice[1]) * 100)}% of the lessons so far`);
    if (p.lessons && p.lessons[1]) extra.push(`In class: ${Math.round((p.lessons[0] / p.lessons[1]) * 100)}% over ${p.lessons[1]} rated lessons`);
    const results = testResults.map((r) => {
      const t = tests.find((x) => x.testId === r.testId);
      return t ? `${t.title} ${r.first}/${r.total}` : "";
    }).filter(Boolean);
    if (results.length) extra.push(`Test scores: ${results.join(", ")}`);
    text("studentPracticeProgressText", extra.join(" · ") || "No tests or practice yet.");

    const today = isoDate(new Date());
    const missing = homework
      .filter((h) => !doneIds.has(String(h["Homework ID"] || "")) && llsDateOnly(h["Due Date"]) && llsDateOnly(h["Due Date"]) < today)
      .map((h) => String(h["Title"] || "Homework"));

    text(
      "studentHomeworkProgressList",
      missing.length ? `Overdue: ${missing.slice(0, 5).join(", ")}${missing.length > 5 ? "…" : ""}` : ""
    );
  } catch (error) {
    console.error(error);
    text("studentHomeworkProgressText", "Could not load homework progress.");
  }
}


/* =========================================================
   V17 — AI HOMEWORK DRAFTS
   Apps Script V17 calls Claude with the class's level; the draft
   fills Title + Instructions for the teacher to edit, then Assign.
========================================================= */

async function llsCreateHomeworkDraft() {
  const classId = value("homeworkClassSelect");
  const topic = value("homeworkAiTopic").trim();
  const button = byId("homeworkAiButton");
  const message = byId("homeworkAiMessage");

  if (!classId) { showToast("Choose a class first.", "error"); return; }
  if (!topic) { showToast("Write the topic first.", "error"); return; }

  const record = (llsLivePortalData.classes || []).find(
    (item) => String(item["Class ID"] || "").trim() === classId
  ) || {};

  const hasWork = value("homeworkTitle").trim() || value("homeworkDescription").trim();
  if (hasWork && !window.confirm("Replace the title and instructions you have written?")) return;

  if (button) { button.disabled = true; button.textContent = "Writing…"; }
  if (message) message.textContent = "The AI is writing the homework. This takes about 10–20 seconds.";

  try {
    const result = await llsApiPost({
      action: "generateHomework",
      className: String(record["Class Name"] || ""),
      level: String(record["Level"] || ""),
      ages: String(record["Notes"] || ""),
      topic,
      type: value("homeworkAiType"),
      minutes: value("homeworkAiMinutes")
    });

    setValue("homeworkTitle", result.title || "");
    setValue("homeworkDescription", result.instructions || "");
    if (message) message.textContent = "Draft ready below. Read it, change anything you like, set the due date, then Assign.";
    byId("homeworkTitle")?.scrollIntoView({ behavior: "smooth", block: "center" });
  } catch (error) {
    console.error(error);
    const notSetUp = /AI_NOT_SET_UP|Unknown mutation action/i.test(error.message || "");
    if (message) {
      message.textContent = notSetUp
        ? "The AI homework builder isn't switched on yet. Ask Cole."
        : (error.message || "The AI could not create the homework. Try again.");
    }
  } finally {
    if (button) { button.disabled = false; button.textContent = "Create draft"; }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const button = byId("homeworkAiButton");
  if (button) button.addEventListener("click", llsCreateHomeworkDraft);
});


/* =========================================================
   V18 — PRACTICE (course book per class + practice progress)
   practice/courses.js lists the books; the class form sets
   Book / Units / Current Unit; progress = 80% homework + 20% practice.
========================================================= */

function llsFillBookSelect() {
  const select = byId("classBook");
  if (!select || select.dataset.filled === "1" || !window.LLS_COURSES) return;
  Object.values(LLS_COURSES).forEach((course) => {
    const option = document.createElement("option");
    option.value = course.id;
    option.textContent = course.title;
    select.appendChild(option);
  });
  // 25 Nov (owner): books with lesson decks but no student Practice bank. Without these, editing
  // Movers / Flyers / Tiny Talkers / Pre-Starters showed "None" and saving wiped the class's book.
  Object.entries(LLS_EXTRA_BOOKS_).forEach(([id, title]) => {
    if (select.querySelector(`option[value="${id}"]`)) return;
    const option = document.createElement("option");
    option.value = id; option.textContent = title; select.appendChild(option);
  });
  select.dataset.filled = "1";
}
const LLS_EXTRA_BOOKS_ = {
  "GREENMAN-S": "Greenman and the Magic Forest Starter (Tiny Talkers)",
  "GREENMAN-A": "Greenman and the Magic Forest A (Pre-Starters)",
  "KB3": "Kid's Box 3 (Movers)",
  "KIDSBOX-5": "Kid's Box 5 (Flyers)",
  "PU-3": "Power Up 3"
};
// Keep any book code already saved on a class, even one not in the lists above.
function llsEnsureBookOption_(code) {
  const select = byId("classBook");
  if (!select || !code || select.querySelector(`option[value="${String(code).replace(/"/g, "")}"]`)) return;
  const option = document.createElement("option");
  option.value = code; option.textContent = code; select.appendChild(option);
}

function llsPracticeSummary(studentId, results) {
  const empty = { done: 0, total: 0, label: "" };
  if (!window.LLS_PRACTICE || !window.LLS_COURSES) return empty;

  const classIds = new Set(
    (state.enrolments || [])
      .filter((e) => String(e.studentId || e["Student ID"] || "") === studentId &&
        String(e.status || e["Status"] || "Active").toLowerCase() === "active")
      .map((e) => String(e.classId || e["Class ID"] || ""))
  );
  const student = (state.students || []).find((s) => s.id === studentId);
  if (student && student.classId) classIds.add(String(student.classId));

  const setIds = new Set();
  (state.classes || []).forEach((cls) => {
    if (!classIds.has(cls.id) || !cls.book || !LLS_COURSES[cls.book]) return;
    LLS_PRACTICE.practiceSetIdsFor(cls.book, cls.units, cls.currentUnit).forEach((id) => setIds.add(id));
  });

  const passed = new Set(
    results
      .filter((r) => Number(r.total) > 0 && Number(r.best) / Number(r.total) >= LLS_PRACTICE.PASS_MARK)
      .map((r) => String(r.setId))
  );
  const done = [...setIds].filter((id) => passed.has(id)).length;
  const extra = [...passed].filter((id) => !setIds.has(id)).length;

  if (!setIds.size) {
    return {
      done: 0,
      total: 0,
      label: results.length
        ? `Practice: ${passed.size} set(s) passed. Set a course book on the class to count practice in progress.`
        : "Practice: no course book set for this class yet."
    };
  }

  return {
    done,
    total: setIds.size,
    label: `Practice: ${done} of ${setIds.size} sets passed up to the current unit${extra ? ` (+${extra} extra)` : ""}.`
  };
}


/* =========================================================
   V19 — AI SPEAKING COACH (paid extra)
   The office sets "active until" per student; Apps Script V19
   checks it before every coach reply. Empty date = off.
========================================================= */

function llsCoachIso(raw) {
  const text = String(raw || "").replace(/^'/, "").trim();
  let m = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
  m = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  return "";
}

function llsCoachLabel(until) {
  if (!until) return "Off. Set the date the student has paid until to switch it on.";
  const today = isoDate(new Date());
  return until >= today
    ? `On until ${until}. The student sees the Speaking Coach in the Practice tab.`
    : `Expired on ${until}. Set a new date to switch it back on.`;
}

function llsShowCoachBox(student) {
  const box = byId("studentCoachBox");
  if (!box || !student) return;
  box.hidden = false;
  box.dataset.studentId = student.id;
  setValue("studentCoachUntil", student.coachUntil || "");
  text("studentCoachText", llsCoachLabel(student.coachUntil || "") + llsCoachRequestLabel(student));
}

async function llsSaveCoach(until) {
  const box = byId("studentCoachBox");
  const studentId = box?.dataset.studentId || "";
  if (!studentId || studentId !== value("studentId")) return;
  const buttons = [byId("studentCoachSave"), byId("studentCoachOff")];
  buttons.forEach((b) => { if (b) b.disabled = true; });
  try {
    llsQueueSave("the Speaking Coach", { action: "setSpeakingCoach", studentId, until });
    const student = state.students.find((s) => s.id === studentId);
    if (student) student.coachUntil = until;
    saveState();
    setValue("studentCoachUntil", until);
    text("studentCoachText", llsCoachLabel(until));
    showToast(until ? "Speaking Coach switched on." : "Speaking Coach switched off.");
  } catch (error) {
    console.error(error);
    showToast(/unknown mutation/i.test(error.message || "")
      ? "Update the Apps Script to V19 first."
      : "Could not save the coach date.", "error");
  } finally {
    buttons.forEach((b) => { if (b) b.disabled = false; });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  byId("studentCoachSave")?.addEventListener("click", () => {
    const until = value("studentCoachUntil");
    if (!until) { showToast("Choose a date first.", "error"); return; }
    llsSaveCoach(until);
  });
  byId("studentCoachOff")?.addEventListener("click", () => llsSaveCoach(""));
});


/* =========================================================
   V19 — "Record payment" uses the student's open fee
   If the chosen student already has a fee with money still owed,
   the payment goes against that fee instead of creating a second
   (duplicate) course fee.
========================================================= */

function llsOpenFeeForStudent(studentId) {
  return (state.payments || []).find((p) =>
    p.studentId === studentId && number(p.fee) - number(p.paid) > 0.001
  ) || null;
}

document.addEventListener("DOMContentLoaded", () => {
  const select = byId("paymentStudent");
  if (!select) return;
  select.addEventListener("change", () => {
    if (select.disabled) return;
    const open = llsOpenFeeForStudent(select.value);
    if (open) {
      paymentModalMode = "payment";
      setValue("paymentId", open.id);
      setValue("paymentDescription", open.description || "Course fee");
      setValue("paymentFee", number(open.fee));
      byId("paymentDescription").readOnly = true;
      byId("paymentFee").readOnly = true;
      if (byId("paymentPlanBox")) byId("paymentPlanBox").hidden = true;
      showToast(`Owed: ${formatMoney(number(open.fee) - number(open.paid))}. This payment will go against the existing course fee.`);
    } else if (paymentModalMode === "payment") {
      paymentModalMode = "create";
      setValue("paymentId", "");
      setValue("paymentDescription", "");
      setValue("paymentFee", "");
      byId("paymentDescription").readOnly = false;
      byId("paymentFee").readOnly = false;
      if (byId("paymentPlanBox")) byId("paymentPlanBox").hidden = false;
    }
  });
});


/* =========================================================
   V19 — PAYMENT DATES, OVERDUE AND WHATSAPP REMINDERS
   A fee can have up to 3 instalments (amount + due date) in the
   Fees sheet. Payments are counted against them in order, so the
   portal knows the next amount due and whether it is late.
========================================================= */

function llsAddMonths(date, months) {
  const d = new Date(date.getFullYear(), date.getMonth() + months, 1);
  return d;
}

function llsSuggestDueDates(prefix = "conversion") {
  const today = new Date();
  setValue(`${prefix}Due1`, isoDate(today));
  setValue(`${prefix}Due2`, isoDate(llsAddMonths(today, 3)));
  setValue(`${prefix}Due3`, isoDate(llsAddMonths(today, 6)));
  llsShowDueDateFields(prefix);
}

function llsInstalmentCount(plan) {
  if (plan === "Full payment" || /hour pack/i.test(String(plan || ""))) return 1;
  if (plan === "3 instalments") return 3;
  return 0; // Monthly / Other: no fixed dates here
}

function llsShowDueDateFields(prefix = "conversion") {
  const plan = prefix === "payment" ? value("paymentPlan") : value("conversionPaymentPlan");
  const count = llsInstalmentCount(plan);
  document.querySelectorAll(`#${prefix}DueDates [data-instalment]`).forEach((box) => {
    box.hidden = Number(box.dataset.instalment) > count;
  });
  const wrap = byId(`${prefix}DueDates`);
  if (wrap) wrap.hidden = count === 0;
}

// Split the amount into equal whole-euro parts; any remainder goes on the first.
function llsInstalmentFields(plan, amountDue, prefix = "conversion") {
  const count = llsInstalmentCount(plan);
  const fields = {};
  if (!count || !(amountDue > 0)) return fields;
  const part = Math.floor(amountDue / count);
  const first = Math.round((amountDue - part * (count - 1)) * 100) / 100;
  for (let i = 1; i <= count; i++) {
    fields[`Instalment ${i} Amount`] = i === 1 ? first : part;
    fields[`Instalment ${i} Due`] = value(`${prefix}Due${i}`) || "";
  }
  return fields;
}

function llsNextInstalment(fee, paid) {
  const schedule = [];
  for (let i = 1; i <= 3; i++) {
    const amount = number(fee[`Instalment ${i} Amount`]);
    const due = llsDateOnly(fee[`Instalment ${i} Due`]);
    if (amount > 0 && /^\d{4}-\d{2}-\d{2}$/.test(due)) schedule.push({ amount, due });
  }
  if (!schedule.length) return { nextDue: "", nextAmount: 0, overdue: false };

  let cumulative = 0;
  for (const item of schedule) {
    cumulative += item.amount;
    if (cumulative - number(paid) > 0.001) {
      const owed = Math.min(item.amount, cumulative - number(paid));
      return {
        nextDue: item.due,
        nextAmount: Math.round(owed * 100) / 100,
        overdue: item.due < isoDate(new Date())
      };
    }
  }
  return { nextDue: "", nextAmount: 0, overdue: false };
}

function llsNextDueLine(payment) {
  if (!payment.nextDue) return "";
  const colour = payment.overdue ? "#b3261e" : "#56617a";
  const label = payment.overdue ? "Overdue" : "Next";
  return `<div style="font-size: 12px; margin-top: 4px; color: ${colour}; font-weight: ${payment.overdue ? 700 : 500};">
    ${label}: ${escapeHtml(formatMoney(payment.nextAmount))} · ${escapeHtml(formatDate(payment.nextDue))}
  </div>`;
}

function llsWhatsAppNumber(phone) {
  let digits = String(phone || "").replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  else if (digits.startsWith("00")) digits = digits.slice(2);
  else if (/^3\d{8,9}$/.test(digits)) digits = "39" + digits; // Italian mobile
  return digits.length >= 10 ? digits : "";
}

function llsReminderLink(payment, student) {
  if (!payment.overdue || !student) return "";
  const number_ = llsWhatsAppNumber(student.phone);
  if (!number_) return "";
  const name = student.firstName || "";
  const message =
    `Buongiorno! Vi ricordiamo gentilmente che la rata di ${formatMoney(payment.nextAmount)} ` +
    `del corso di inglese${name ? ` di ${name}` : ""} era in scadenza il ${llsItalianDate(payment.nextDue)}. ` +
    `Potete pagare in segreteria o rispondere a questo messaggio per qualsiasi domanda. ` +
    `Se avete già pagato, ignorate pure questo messaggio. Grazie! London Language School`;
  return `<a class="row-action" href="https://wa.me/${number_}?text=${encodeURIComponent(message)}" target="_blank" rel="noopener">WhatsApp reminder</a>`;
}

document.addEventListener("DOMContentLoaded", () => {
  byId("conversionPaymentPlan")?.addEventListener("change", () => llsShowDueDateFields("conversion"));
  byId("paymentPlan")?.addEventListener("change", () => llsShowDueDateFields("payment"));
});

function llsItalianDate(iso) {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return String(iso || "");
  return new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });
}


/* =========================================================
   V19 — EDIT A COURSE FEE (total, plan, instalments, notes)
   Uses updateFee (already in the Apps Script since V12).
========================================================= */

function llsFeeEditorCount() {
  const plan = value("feeEditPlan");
  return plan === "Full payment" || /hour pack/i.test(plan) ? 1 : plan === "3 instalments" ? 3 : 0;
}

function llsFeeEditorRefresh() {
  const count = llsFeeEditorCount();
  document.querySelectorAll("#feeEditRows [data-fee-row]").forEach((row) => {
    row.hidden = Number(row.dataset.feeRow) > count;
  });
  byId("feeEditRows").hidden = count === 0;
  const total = number(value("feeEditTotal"));
  let sumParts = 0;
  for (let i = 1; i <= count; i++) sumParts += number(value(`feeEditAmount${i}`));
  const ok = count === 0 || Math.abs(sumParts - total) < 0.01;
  const check = byId("feeEditCheck");
  check.textContent = count ? (ok ? `Payments add up to ${formatMoney(total)} ✓` : `Payments add up to ${formatMoney(sumParts)}, not ${formatMoney(total)}`) : "";
  check.style.color = ok ? "#177b52" : "#b3261e";
  return ok;
}

function llsFeeEditorSplit() {
  const count = llsFeeEditorCount();
  const total = number(value("feeEditTotal"));
  if (!count || !(total > 0)) return;
  const part = Math.floor(total / count);
  const first = Math.round((total - part * (count - 1)) * 100) / 100;
  for (let i = 1; i <= count; i++) setValue(`feeEditAmount${i}`, i === 1 ? first : part);
  if (!value("feeEditDue1")) setValue("feeEditDue1", isoDate(new Date()));
  if (count === 3) {
    if (!value("feeEditDue2")) setValue("feeEditDue2", isoDate(llsAddMonths(new Date(), 3)));
    if (!value("feeEditDue3")) setValue("feeEditDue3", isoDate(llsAddMonths(new Date(), 6)));
  }
  llsFeeEditorRefresh();
}

function llsOpenFeeEditor(feeId) {
  const fee = (llsLiveFinanceData.fees || []).find((f) => String(f["Fee ID"] || "").trim() === feeId);
  if (!fee) {
    showToast("That fee could not be found. Try refreshing.", "error");
    return;
  }
  const student = getStudent(String(fee["Student ID"] || "").trim());
  setValue("feeEditId", feeId);
  setValue("feeEditTotal", number(fee["Amount Due"]));
  const plan = String(fee["Payment Plan"] || "").trim();
  setValue("feeEditPlan", ["Full payment", "3 instalments", "10-hour pack", "Monthly", "Other"].includes(plan) ? plan : "Full payment");
  for (let i = 1; i <= 3; i++) {
    const amount = number(fee[`Instalment ${i} Amount`]);
    setValue(`feeEditAmount${i}`, amount > 0 ? amount : "");
    setValue(`feeEditDue${i}`, llsDateOnly(fee[`Instalment ${i} Due`]) || "");
  }
  setValue("feeEditNotes", String(fee["Notes"] || ""));
  text("feeModalTitle", `Edit course fee — ${getStudentName(student) || "Student"}`);
  llsFeeEditorRefresh();
  openModal("feeModal");
}

async function llsSaveFeeEditor(event) {
  event.preventDefault();
  const feeId = value("feeEditId");
  const total = number(value("feeEditTotal"));
  const plan = value("feeEditPlan");
  const count = llsFeeEditorCount();

  if (!(total >= 0)) { showToast("Enter the total to pay.", "error"); return; }
  if (!llsFeeEditorRefresh()) { showToast("The payments must add up to the total. Press Split total equally or fix the amounts.", "error"); return; }
  for (let i = 1; i <= count; i++) {
    if (number(value(`feeEditAmount${i}`)) > 0 && !value(`feeEditDue${i}`)) {
      showToast(`Add a due date for payment ${i}.`, "error");
      return;
    }
  }

  const fields = { "Amount Due": total, "Payment Plan": plan, "Notes": value("feeEditNotes").trim() };
  for (let i = 1; i <= 3; i++) {
    fields[`Instalment ${i} Amount`] = i <= count ? number(value(`feeEditAmount${i}`)) : 0;
    fields[`Instalment ${i} Due`] = i <= count ? value(`feeEditDue${i}`) : "";
  }

  const button = byId("feeForm").querySelector('button[type="submit"]');
  try {
    llsQueueSave("the course fee", { action: "updateFee", feeId, fields });
    const fee = (llsLiveFinanceData.fees || []).find((f) => String(f["Fee ID"] || "").trim() === feeId);
    if (fee) Object.assign(fee, fields);
    llsRebuildPaymentsState();
    saveState();
    renderAll();
    closeModal("feeModal");
    showToast("Course fee saved.", "success");
  } catch (error) {
    console.error(error);
    showToast(error.message || "The course fee could not be saved.", "error");
  } finally {
    button.disabled = false;
    button.textContent = "Save fee";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  byId("feeForm")?.addEventListener("submit", llsSaveFeeEditor);
  byId("feeEditSplit")?.addEventListener("click", llsFeeEditorSplit);
  ["feeEditPlan", "feeEditTotal", "feeEditAmount1", "feeEditAmount2", "feeEditAmount3"].forEach((id) => {
    byId(id)?.addEventListener("input", llsFeeEditorRefresh);
    byId(id)?.addEventListener("change", llsFeeEditorRefresh);
  });
});


/* =========================================================
   V20 — CLASS RESULTS (mini tests + practice) per class
========================================================= */

function llsClassBookLine(item, studentCount = 0) {
  const course = window.LLS_COURSES && LLS_COURSES[item.book];
  const parts = [];
  if (course) {
    parts.push(course.title);
    if (item.units) parts.push(`units ${item.units}`);
    if (item.currentUnit) parts.push(`now unit ${item.currentUnit}`);
  }
  if (!course && !studentCount) return "";
  return `
    <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-top: 12px; flex-wrap: wrap;">
      <span style="font-size: 13px; color: #56617a;">${course ? `📘 ${escapeHtml(parts.join(" · "))}` : ""}</span>
      <span style="display: flex; gap: 6px; flex-wrap: wrap;">
        ${studentCount ? `<button class="row-action" type="button" data-class-applinks="${escapeHtml(item.id)}">📱 App links</button>` : ""}
        <button class="row-action" type="button" data-class-results="${escapeHtml(item.id)}">Results</button>
      </span>
    </div>`;
}

function llsTestsForClass(cls) {
  const course = LLS_COURSES[cls.book];
  const range = LLS_PRACTICE.parseUnits(cls.book, cls.units);
  return (course.tests || [])
    .map((block, i) => ({ block, n: i + 1 }))
    .filter(({ block }) => block[0] >= range.from && block[1] <= range.to);
}

async function llsOpenClassResults(classId) {
  const cls = state.classes.find((c) => c.id === classId);
  if (!cls || !window.LLS_COURSES || !LLS_COURSES[cls.book]) return;
  const tests = llsTestsForClass(cls);
  text("classResultsTitle", `Results — ${cls.name}`);
  byId("classResultsHead").innerHTML = `<tr><th>Student</th><th>Practice</th>${tests.map(({ block }) =>
    `<th>Test ${block[0] === block[1] ? `U${block[0]}` : `U${block[0]}–${block[1]}`}</th>`).join("")}</tr>`;
  byId("classResultsBody").innerHTML = `<tr><td colspan="${2 + tests.length}">Loading…</td></tr>`;
  openModal("classResultsModal");

  try {
    const data = await llsApiGet("getClassResults", { classId });
    const setIds = new Set(LLS_PRACTICE.practiceSetIdsFor(cls.book, cls.units, cls.currentUnit));
    const rows = (data.students || []).sort((a, b) => a.name.localeCompare(b.name)).map((st) => {
      const results = (data.results || {})[st.id] || [];
      const byId_ = {};
      results.forEach((r) => { byId_[r.setId] = r; });
      const passedCount = [...setIds].filter((id) => {
        const r = byId_[id];
        return r && r.total > 0 && r.best / r.total >= LLS_PRACTICE.PASS_MARK;
      }).length;
      const cells = tests.map(({ n }) => {
        const r = byId_[`${cls.book}-T${n}`];
        if (!r) return `<td style="color:#8a93a6">—</td>`;
        const first = r.first != null ? r.first : r.best;
        const pct = Math.round((first / r.total) * 100);
        const colour = pct >= 70 ? "#177b52" : pct >= 50 ? "#9a5a0c" : "#b3261e";
        return `<td><strong style="color:${colour}">${first}/${r.total}</strong>${r.best !== first ? ` <span style="color:#8a93a6">(${r.best})</span>` : ""}</td>`;
      }).join("");
      return `<tr><td>${escapeHtml(st.name)}</td><td>${passedCount}/${setIds.size}</td>${cells}</tr>`;
    });
    byId("classResultsBody").innerHTML = rows.length ? rows.join("") : `<tr><td colspan="${2 + tests.length}">No students in this class yet.</td></tr>`;
  } catch (error) {
    console.error(error);
    byId("classResultsBody").innerHTML = `<tr><td colspan="${2 + tests.length}">${/unknown action/i.test(error.message || "") ? "Update the Apps Script to V20 to see results." : "Could not load results."}</td></tr>`;
  }
}


/* =========================================================
   V20 — 1-2-1 HOUR PACKS (Fees & Payments page)
   Apps Script getOneToOneHours: hours bought from fees whose plan
   is "N-hour pack", hours used from 1-2-1 attendance.
========================================================= */

let llsHourPacks = { loadedAt: 0, loading: false, students: [], error: "" };

function llsRenderHourPacks() {
  const card = byId("hourPacksCard");
  const body = byId("hourPacksBody");
  if (!card || !body) return;

  const signedIn = (typeof llsHasAdminSession !== "function" || llsHasAdminSession()) &&
    !(typeof llsIsTeacher === "function" && llsIsTeacher());
  if (signedIn && !llsHourPacks.loading && Date.now() - llsHourPacks.loadedAt > 60000) {
    llsHourPacks.loading = true;
    llsApiGet("getOneToOneHours")
      .then((data) => { llsHourPacks.students = data.students || []; llsHourPacks.error = ""; })
      .catch((error) => { llsHourPacks.error = error.message || "error"; })
      .finally(() => {
        llsHourPacks.loading = false;
        llsHourPacks.loadedAt = Date.now();
        llsRenderHourPacks();
        renderNotifications();
      });
  }

  const list = llsHourPacks.students.filter((e) => e.hoursBought > 0 || e.hoursUsed > 0);
  card.hidden = !list.length;
  if (!list.length) return;

  body.innerHTML = list
    .sort((a, b) => a.hoursLeft - b.hoursLeft)
    .map((e) => {
      const student = getStudent(e.studentId);
      const low = e.hoursLeft <= 2;
      const colour = e.hoursLeft <= 0 ? "#b3261e" : low ? "#9a5a0c" : "#177b52";
      const last = e.lessons && e.lessons[0];
      return `<tr>
        <td><strong>${escapeHtml(getStudentName(student) || e.studentId)}</strong></td>
        <td>${e.hoursBought} h</td>
        <td>${e.hoursUsed} h</td>
        <td><strong style="color:${colour}">${e.hoursLeft} h</strong></td>
        <td>${last ? `${escapeHtml(formatDate(llsDateOnly(last.date)))} · ${escapeHtml(last.status)}` : "—"}</td>
        <td class="table-actions-cell"><div class="row-actions">${low ? llsRenewLink(student, e) : ""}</div></td>
      </tr>`;
    })
    .join("");
}

function llsRenewLink(student, e) {
  if (!student) return "";
  const phone = llsWhatsAppNumber(student.phone);
  if (!phone) return "";
  const hours = String(e.hoursLeft).replace(".", ",");
  const left = e.hoursLeft <= 0 ? "le ore del pacchetto sono terminate"
    : e.hoursLeft === 1 ? "resta 1 ora" : `restano ${hours} ore`;
  const message =
    `Buongiorno! Vi informiamo che per le lezioni individuali${student.firstName ? " di " + student.firstName : ""} ${left}. ` +
    `Se volete continuare, potete rinnovare il pacchetto da 10 ore in segreteria o rispondendo a questo messaggio. ` +
    `Grazie! London Language School`;
  return `<a class="row-action" href="https://wa.me/${phone}?text=${encodeURIComponent(message)}" target="_blank" rel="noopener">WhatsApp renewal</a>`;
}


/* =========================================================
   V21 — STUDENT APP LINKS FOR A WHOLE CLASS
========================================================= */

function llsAppMessage(student, link, code) {
  const name = student?.firstName ? ` di ${student.firstName}` : "";
  const codeLine = code ? `Codice personale: ${code} (per entrare dal sito: londonlanguageschool.github.io/Bagheria- → ⭐ Student Portal)\n\n` : "";
  return `Ciao! Ecco l'app di inglese${name} della London Language School: compiti, esercizi e progressi.\n${link}\n\n` + codeLine +
    `Per averla come app sul telefono, apri il link e poi:\n` +
    `• iPhone (Safari): tocca Condividi, poi «Aggiungi alla schermata Home»\n` +
    `• Android (Chrome): tocca ⋮, poi «Aggiungi a schermata Home» o «Installa app»\n\n` +
    `Il link è personale: non condividerlo. Grazie!`;
}

function llsAppWhatsAppHref(student, link, code) {
  const phone = typeof llsWhatsAppNumber === "function" ? llsWhatsAppNumber(student?.phone) : "";
  return `https://wa.me/${phone}?text=${encodeURIComponent(llsAppMessage(student, link, code))}`;
}

async function llsOpenClassAppLinks(classId) {
  const cls = state.classes.find((c) => c.id === classId);
  if (!cls) return;
  const ids = new Set(
    (llsLivePortalData.enrolments || [])
      .filter((e) => String(e["Class ID"] || "").trim() === classId && String(e["Status"] || "").trim().toLowerCase() === "active")
      .map((e) => String(e["Student ID"] || "").trim())
  );
  const students = state.students.filter((s) => ids.has(s.id) && !llsIsRemovedStudent(s)).sort((a, b) => getStudentName(a).localeCompare(getStudentName(b)));
  text("appLinksTitle", `App links — ${cls.name}`);
  const list = byId("appLinksList");
  list.innerHTML = students.length
    ? students.map((s) => `
        <div class="homework-status-row" data-applink-row="${escapeHtml(s.id)}">
          <span>${escapeHtml(getStudentName(s))}${s.phone ? "" : ` <span style="color:#8a93a6;font-size:12px">(no phone saved)</span>`}</span>
          <span class="applink-actions" style="display:flex;gap:6px;flex-wrap:wrap">Creating link…</span>
        </div>`).join("")
    : `<div class="empty-state">No active students in this class.</div>`;
  openModal("appLinksModal");

  for (const s of students) {
    const row = list.querySelector(`[data-applink-row="${CSS.escape(s.id)}"] .applink-actions`);
    try {
      const result = await llsApiPost({ action: "createStudentLink", studentId: s.id });
      const link = llsHomeworkPageUrl(result.key);
      row.innerHTML = `${result.code ? `<code style="align-self:center;font-weight:700;letter-spacing:.06em">${escapeHtml(result.code)}</code>` : ""}
        <a class="button button-primary" href="${escapeHtml(llsAppWhatsAppHref(s, link, result.code))}" target="_blank" rel="noopener">Send on WhatsApp</a>
        <button class="button button-secondary" type="button" data-copy-link="${escapeHtml(link)}">Copy</button>`;
      row.querySelector("[data-copy-link]").addEventListener("click", async (event) => {
        const value_ = event.currentTarget.dataset.copyLink;
        try { await navigator.clipboard.writeText(llsAppMessage(s, value_, result.code)); showToast("Message and link copied.", "success"); }
        catch (_) { window.prompt("Copy this link:", value_); }
      });
    } catch (error) {
      row.textContent = "Could not create the link.";
    }
  }
}


function llsBooksForStudent(studentId) {
  const classIds = new Set(
    (llsLivePortalData.enrolments || [])
      .filter((e) => String(e["Student ID"] || "").trim() === studentId && String(e["Status"] || "").trim().toLowerCase() === "active")
      .map((e) => String(e["Class ID"] || "").trim())
  );
  const student = getStudent(studentId);
  if (student?.classId) classIds.add(student.classId);
  return state.classes
    .filter((c) => classIds.has(c.id) && c.book)
    .map((c) => ({ id: c.book, units: c.units, current: c.currentUnit }));
}


/* =========================================================
   V21 — TEACHERS' OWN TESTS (Homework page)
   Apps Script V21: createTeacherTest, getTeacherTestsForClass,
   deleteTeacherTest; students submit in the app and the server marks.
========================================================= */

let llsTeacherTests = { classId: "", tests: [], results: [] };
let llsOpenTestId = "";

// Quizzes can be made from the Homework page (office) or the Lesson page
// (teachers). llsTestClassId() is whichever class the teacher is working on.
let llsTestFromLesson = false;
function llsTestClassId() {
  return llsTestFromLesson ? (llsLesson.classId || "") : value("homeworkClassSelect");
}

async function renderTeacherTests() {
  if (llsTestFromLesson) { llsRenderLessonTests(); return; }
  const body = byId("teacherTestsBody");
  if (!body) return;
  const classId = value("homeworkClassSelect");
  if (!classId) { body.innerHTML = tableEmptyRow(5, "Choose a class."); return; }
  body.innerHTML = tableEmptyRow(5, "Loading…");
  try {
    const data = await llsApiGet("getTeacherTestsForClass", { classId });
    llsTeacherTests = { classId, tests: (data.tests || []).filter((t) => !(llsDeletedTests_ && llsDeletedTests_.has(t.testId))), results: data.results || [] };
    const totalStudents = llsStudentsForClass(classId).length;
    if (!llsTeacherTests.tests.length) {
      body.innerHTML = tableEmptyRow(5, "No tests yet for this class.");
      return;
    }
    body.innerHTML = llsTeacherTests.tests.map((t) => {
      const rs = llsTeacherTests.results.filter((r) => r.testId === t.testId);
      const avg = rs.length ? Math.round(rs.reduce((sum, r) => sum + (r.total ? r.first / r.total : 0), 0) / rs.length * 100) : null;
      return `<tr>
        <td><strong>${escapeHtml(t.title)}</strong><div style="font-size:12px;color:#56617a">${t.count} questions</div></td>
        <td>${t.dueDate ? escapeHtml(formatDate(llsDateOnly(t.dueDate))) : "—"}</td>
        <td>${rs.length} / ${totalStudents}</td>
        <td>${avg == null ? "—" : `${avg}%`}</td>
        <td class="table-actions-cell"><button class="row-action" type="button" data-test-results="${escapeHtml(t.testId)}">Results</button></td>
      </tr>`;
    }).join("");
    body.querySelectorAll("[data-test-results]").forEach((b) => b.addEventListener("click", () => llsOpenTestResults(b.dataset.testResults)));
  } catch (error) {
    body.innerHTML = tableEmptyRow(5, /unknown action/i.test(error.message || "")
      ? "Update the Apps Script to V21 to use tests."
      : "Could not load tests: " + error.message);
  }
}

function llsOpenTestResults(testId) {
  const t = llsTeacherTests.tests.find((x) => x.testId === testId);
  if (!t) return;
  llsOpenTestId = testId;
  text("testResultsTitle", t.title);
  const students = llsStudentsForClass(llsTeacherTests.classId);
  const rows = students.map((st) => {
    const id = String(st["Student ID"] || "").trim();
    const r = llsTeacherTests.results.find((x) => x.testId === testId && x.studentId === id);
    const pct = r && r.total ? Math.round((r.first / r.total) * 100) : 0;
    const colour = !r ? "#8a93a6" : pct >= 70 ? "#177b52" : pct >= 50 ? "#9a5a0c" : "#b3261e";
    return `<div class="homework-status-row">
      <span>${escapeHtml(llsStudentName(st))}</span>
      <strong style="color:${colour}">${r ? `${r.first}/${r.total}${r.best !== r.first ? ` (best ${r.best})` : ""}` : "Not taken"}</strong>
    </div>`;
  });
  byId("testResultsList").innerHTML = rows.join("") || `<div class="empty-state">No students in this class.</div>`;
  openModal("testResultsModal");
}

function llsAddTestQuestion(kind, data = {}) {
  const box = byId("testQuestions");
  const n = box.children.length + 1;
  const wrap = document.createElement("div");
  wrap.className = "panel";
  wrap.dataset.kind = kind;
  wrap.style.margin = "0";
  const uid = Math.random().toString(36).slice(2, 8);
  wrap.innerHTML = kind === "mc" ? `
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:center">
        <strong class="q-number">Question ${n} · multiple choice</strong>
        <button class="row-action delete" type="button" data-remove-q>Remove</button>
      </div>
      <div class="form-field" style="margin-top:8px"><label>Question</label><textarea rows="2" data-q placeholder="e.g. She ___ to school every day."></textarea></div>
      <div style="display:grid;gap:6px">
        <label style="font-weight:700;margin-top:4px">Answers: type each answer, then tick the correct one</label>
        ${[0, 1, 2, 3].map((i) => `<label style="display:flex;gap:8px;align-items:center;font-weight:500">
          <input type="radio" name="correct-${uid}" value="${i}" ${i === 0 ? "checked" : ""} aria-label="Correct answer">
          <input type="text" data-o="${i}" placeholder="Type answer ${String.fromCharCode(65 + i)}${i > 1 ? " (optional)" : ""}${i === 0 ? ", e.g. go" : i === 1 ? ", e.g. goes" : ""}" style="flex:1">
        </label>`).join("")}
        <span style="font-size:12px;color:#56617a">Tick the correct option. Leave C and D empty for 2 options.</span>
      </div>
      <div class="form-field" style="margin-top:8px"><label>Explanation (optional, shown after the test)</label><input type="text" data-e></div>`
    : `
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:center">
        <strong class="q-number">Question ${n} · typed answer</strong>
        <button class="row-action delete" type="button" data-remove-q>Remove</button>
      </div>
      <div class="form-field" style="margin-top:8px"><label>Question</label><textarea rows="2" data-q placeholder="e.g. I ___ (go) to Palermo yesterday."></textarea></div>
      <div class="form-field"><label>Correct answer(s), one per line</label><textarea rows="2" data-a placeholder="went"></textarea>
        <span style="font-size:12px;color:#56617a">Capitals, final full stops and short forms (don't / do not) are accepted automatically.</span></div>
      <div class="form-field"><label>Explanation (optional, shown after the test)</label><input type="text" data-e></div>`;
  wrap.querySelector("[data-remove-q]").addEventListener("click", () => {
    wrap.remove();
    byId("testQuestions").querySelectorAll(".q-number").forEach((el, i) => {
      el.textContent = el.textContent.replace(/Question \d+/, `Question ${i + 1}`);
    });
  });
  box.appendChild(wrap);
  wrap.querySelector("[data-q]").focus();
}

function llsOpenNewTest() {
  const session = llsGetTeacherSession();
  if (!session) { showToast("Log in first.", "error"); return; }
  if (!llsTestClassId()) { showToast("Choose a class first.", "error"); return; }
  byId("testForm").reset();
  byId("testQuestions").innerHTML = "";
  const cls = state.classes.find((c) => c.id === llsTestClassId()) || llsLessonClasses().find((c) => c.id === llsTestClassId());
  text("testModalTitle", `New test — ${cls ? cls.name : ""}`);
  llsAddTestQuestion("mc");
  openModal("testModal");
}

async function llsSaveTest(event) {
  event.preventDefault();
  const session = llsGetTeacherSession();
  const title = value("testTitle").trim();
  if (!title) { showToast("Give the test a title.", "error"); return; }
  const questions = [];
  for (const [i, box] of [...byId("testQuestions").children].entries()) {
    const q = box.querySelector("[data-q]").value.trim();
    const e = box.querySelector("[data-e]").value.trim();
    if (!q) { showToast(`Question ${i + 1} is empty.`, "error"); return; }
    if (box.dataset.kind === "mc") {
      const raw = [0, 1, 2, 3].map((k) => box.querySelector(`[data-o="${k}"]`).value.trim());
      const correct = Number(box.querySelector('input[type="radio"]:checked')?.value ?? 0);
      if (!raw[correct]) { showToast(`Question ${i + 1}: the ticked option is empty.`, "error"); return; }
      const options = [];
      let a = 0;
      raw.forEach((o, k) => { if (o) { if (k === correct) a = options.length; options.push(o); } });
      if (options.length < 2) { showToast(`Question ${i + 1} needs at least 2 options.`, "error"); return; }
      questions.push({ q, o: options, a, e });
    } else {
      const answers = box.querySelector("[data-a]").value.split("\n").map((x) => x.trim()).filter(Boolean);
      if (!answers.length) { showToast(`Question ${i + 1} needs the correct answer.`, "error"); return; }
      questions.push({ q, a: answers, e });
    }
  }
  if (!questions.length) { showToast("Add at least one question.", "error"); return; }

  const button = byId("testForm").querySelector('button[type="submit"]');
  // 30 Sept: the form closes at once; it reopens, filled in, only if Google refuses.
  llsBgStart("testModal");
  let bgOk = false;
  try {
    await llsApiPost({
      action: "createTeacherTest",
      classId: llsTestClassId(),
      teacherId: session?.teacherId || "",
      title,
      dueDate: value("testDue"),
      questions
    });
    closeModal("testModal");
    bgOk = true;
    showToast("Test saved. Students can take it in their app now.", "success");
    renderTeacherTests();
  } catch (error) {
    showToast(/unknown mutation/i.test(error.message || "") ? "Update the Apps Script to V21 first." : (error.message || "Could not save the test."), "error");
  } finally {
    button.disabled = false;
    button.textContent = "Save and give to class";
    llsBgEnd(bgOk, "testModal");
  }
}

async function llsDeleteOpenTest() {
  if (!llsOpenTestId) return;
  const button = byId("deleteTestButton");
  if (button.dataset.confirm !== "1") {
    button.dataset.confirm = "1";
    button.textContent = "Press again to delete";
    setTimeout(() => { button.dataset.confirm = ""; button.textContent = "Delete test"; }, 4000);
    return;
  }
  button.dataset.confirm = "";
  button.textContent = "Delete test";
  // 30 Sept: gone at once; Google catches up in the background.
  const testId = llsOpenTestId;
  llsDeletedTests_.add(testId);
  llsQueueSave("the test", { action: "deleteTeacherTest", testId });
  closeModal("testResultsModal");
  showToast("Test deleted.", "success");
  document.querySelectorAll(`[data-test-results="${CSS.escape(testId)}"]`).forEach((el) => el.closest("tr")?.remove());
  renderTeacherTests();
}

// Hide "Create with AI" until the AI key is set up (ping says aiReady).
// 27 Sept: also remembers the Apps Script version (V25+ = safe retries).
async function llsCheckAiPanel() {
  const panel = byId("homeworkAiPanel");
  try {
    const ping = await llsApiGet("ping");
    const m = String(ping.version || "").match(/V(\d+)/);
    window.llsServerVersion = m ? Number(m[1]) : 0;
    try { localStorage.setItem("lls_server_version", String(window.llsServerVersion)); } catch (_) {}
    if (panel) panel.hidden = ping.aiReady !== true;
  } catch (_) { /* leave as is */ }
}

// After a save whose reply was lost: reload what the current page shows.
function llsRefreshAfterUncertainSave_() {
  const page = (location.hash || "#dashboard").slice(1);
  setTimeout(async () => {
    try {
      if (page === "enquiries" && typeof llsLoadEnquiriesFromSheets === "function") { await llsLoadEnquiriesFromSheets(); return; }
      if (typeof loadLiveAttendanceFoundation === "function") await loadLiveAttendanceFoundation(true);
      if (typeof llsLoadCoreFromSheets === "function") await llsLoadCoreFromSheets(true);
      if (page === "fees" && typeof llsLoadFinanceFromSheets === "function") await llsLoadFinanceFromSheets(true);
      if (page === "teachers" && typeof llsLoadTeachersFromSheets === "function") await llsLoadTeachersFromSheets();
    } catch (_) {}
  }, 1500);
}

document.addEventListener("DOMContentLoaded", () => {
  byId("newTestButton")?.addEventListener("click", llsOpenNewTest);
  byId("addMcQuestion")?.addEventListener("click", () => llsAddTestQuestion("mc"));
  byId("addTypedQuestion")?.addEventListener("click", () => llsAddTestQuestion("typed"));
  byId("testForm")?.addEventListener("submit", llsSaveTest);
  byId("deleteTestButton")?.addEventListener("click", llsDeleteOpenTest);
  byId("homeworkClassSelect")?.addEventListener("change", () => { llsTestFromLesson = false; renderTeacherTests(); });
  // 30 Sept (speed): not on the login screen, where it would compete with the login itself.
  // Runs after the page-load data has been asked for, so it never takes a lane first.
  if (llsHasAdminSession()) window.addEventListener("load", () => setTimeout(llsCheckAiPanel, 0));
});


/* =========================================================
   V22 — ROLES: teacher logins see only the teaching pages;
   the office (admin) sees everything and can open any view.
========================================================= */

const LLS_TEACHER_PAGES = ["lesson", "classes", "timetable", "conversation"]; // 27 Sept: register, feedback, homework and quizzes all on ★ Lesson

function llsCoachRequestLabel(student) {
  if (!student?.coachRequest) return "";
  const [date, plan] = student.coachRequest.split(" ");
  return ` Requested in the app on ${formatDate(date)} (${plan === "year" ? "€25 school year" : "€3 a month"}): take payment, then set the date.`;
}

function llsApplyRole() {
  if (!llsIsTeacher()) return;
  document.body.classList.add("role-teacher");
  document.querySelectorAll(".nav-item[data-page]").forEach((button) => {
    if (LLS_TEACHER_PAGES.indexOf(button.dataset.page) === -1) button.hidden = true;
  });
  ["quickEnquiryButton", "quickStudentButton"].forEach((id) => { if (byId(id)) byId(id).hidden = true; });
  ["statCollected", "statEnquiries", "recentEnquiriesList", "paymentProgressBar"].forEach((id) => {
    const card = byId(id)?.closest("article");
    if (card) card.hidden = true;
  });
  const session = llsGetTeacherSession();
  const userCopy = document.querySelector("#userMenuButton .user-copy");
  if (userCopy && session) {
    userCopy.querySelector("strong").textContent = session.name || "Teacher";
    userCopy.querySelector("span").textContent = "Teacher";
    const avatar = document.querySelector("#userMenuButton .avatar");
    if (avatar) avatar.textContent = (session.name || "T").trim().charAt(0).toUpperCase();
  }
  document.querySelectorAll('#userDropdown [data-page-target="settings"]').forEach((b) => { b.hidden = true; });
  // 12 Dec (owner): Biology (IGCSE) – only in Colin's own teacher login, separate from the school.
  if (llsIsColin_() && byId("bioNav")) byId("bioNav").hidden = false;
  if (byId("homeworkLogoutButton")) byId("homeworkLogoutButton").hidden = true;
  const page = (location.hash || "").replace("#", "");
  if (!page || page === "dashboard" || (LLS_TEACHER_PAGES.indexOf(page) === -1 && !(page === "biology" && llsIsColin_()))) navigateTo("lesson");
}

// Teachers: class cards get "Change unit" instead of Edit / delete.
function llsTeacherClassControls() {
  if (!llsIsTeacher()) return;
  document.querySelectorAll("[data-edit-class], [data-delete-class]").forEach((b) => { b.hidden = true; });
  document.querySelectorAll("[data-class-results]").forEach((b) => {
    const classId = b.dataset.classResults;
    const cls = state.classes.find((c) => c.id === classId);
    if (!cls || !cls.book || b.parentElement.querySelector("[data-class-unit]")) return;
    const unit = document.createElement("button");
    unit.className = "row-action";
    unit.type = "button";
    unit.dataset.classUnit = classId;
    unit.textContent = `Unit ${cls.currentUnit || "?"} ✎`;
    unit.addEventListener("click", async () => {
      const next = window.prompt(`${cls.name}: which unit is the class on now?`, cls.currentUnit || "");
      if (next == null) return;
      const n = String(next).trim();
      if (n && !/^\d{1,2}$/.test(n)) { showToast("Type a unit number, e.g. 3.", "error"); return; }
      try {
        llsQueueSave(`${cls.name} unit`, { action: "updateClass", classId, fields: { "Current Unit": n } });
        cls.currentUnit = n;
        saveState();
        renderClasses();
        showToast(`${cls.name} is now on unit ${n}.`, "success");
      } catch (error) {
        showToast(error.message || "Could not save the unit.", "error");
      }
    });
    b.parentElement.prepend(unit);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  llsApplyRole();

  // Office: use the Homework page without a teacher PIN.
  byId("homeworkOfficeButton")?.addEventListener("click", () => {
    llsSetTeacherSession({ teacherId: "OFFICE", name: "Office", email: "", role: "Admin" });
    renderHomeworkLoginState();
  });
  if (llsIsTeacher() && byId("homeworkOfficeButton")) byId("homeworkOfficeButton").closest(".form-field").hidden = true;
});


/* ============================================================
   V23 — LESSON LOG (notes for the next teacher)
   Shown on the Attendance page for the chosen class and date.
   ============================================================ */
let llsLessonLogEntries = [];
let llsLessonLogClass = "";

// Special lessons (Halloween, Welcome back…) are stored in the Lesson Log
// "Unit" column as "Special: <title>". They count as a lesson but never
// change the class's Current Unit.
const LLS_SPECIAL_PREFIX = "Special: ";
function llsSpecialTitle(unit) {
  const m = String(unit || "").match(/^Special:\s*(.+)$/i);
  return m ? m[1].trim() : "";
}
function llsSetSpecial(on, title) {
  const box = byId("lessonSpecialOn");
  if (!box) return;
  box.checked = Boolean(on);
  byId("lessonSpecialPick").hidden = !on;
  byId("lessonSpecialBox").classList.toggle("on", Boolean(on));
  byId("lessonSpecialBox").hidden = !on;
  byId("lessonUnitPageField").hidden = Boolean(on) || llsChoiceOn() || llsHasPlans_();
  setValue("lessonSpecialTitle", on ? (title || "") : "");
  llsMarkSpecialChip();
  if (on && llsChoiceOn()) llsSetChoice(false);
  llsSyncLessonType_();
}

/* 5 Oct — "Teacher's choice" lessons: the teacher's own lesson instead of the
   book. Stored in the Lesson Log with Unit "Teacher's choice"; the title is
   the first line of "What we did" (🧑‍🏫 …), the links go in the private notes
   ("📎 Materials:"), photos/files in the Files sheet (V32). Skills are
   required as in a book lesson, so it counts towards progress the same way. */
const LLS_CHOICE_UNIT = "Teacher's choice";
const LLS_CHOICE_MARK = "🧑‍🏫 ";
const LLS_MATERIALS_MARK = "📎 Materials:";
let llsLessonFileMap = {}; // "classId|date" -> [files] (V32)
function llsIsChoiceUnit(unit) { return /^teacher'?s choice/i.test(String(unit || "").trim()); }
function llsChoiceOn() { return Boolean(byId("lessonChoiceBox") && !byId("lessonChoiceBox").hidden); }
function llsSetChoice(on, title, links) {
  const box = byId("lessonChoiceBox");
  if (!box) return;
  box.hidden = !on;
  if (on && byId("lessonSpecialOn")?.checked) llsSetSpecial(false);
  if (title !== undefined) setValue("lessonChoiceTitle", title || "");
  if (links !== undefined) setValue("lessonChoiceLinks", links || "");
  if (!on && title === undefined) { setValue("lessonChoiceTitle", ""); setValue("lessonChoiceLinks", ""); const f = byId("lessonChoiceFiles"); if (f) f.value = ""; llsChoiceFilesPicked_(); }
  byId("lessonUnitPageField").hidden = Boolean(on) || Boolean(byId("lessonSpecialOn")?.checked) || llsHasPlans_();
  const label = byId("lessonDoneLabel"), done = byId("lessonDone");
  if (label) label.innerHTML = on
    ? `Anything else? <span class="muted">(optional: extra details, pages, games… students see this)</span>`
    : `Anything else? <span class="muted">(optional: students see this)</span>`;
  if (done) { done.placeholder = on ? "e.g. Cambridge B1 Listening Part 1 (2 tests), then a speaking game" : "e.g. vocab game, p.19"; done.rows = 2; }
  llsMarkChoiceChip_();
  llsSyncLessonType_();
  if (typeof llsRenderHwIdeas === "function") llsRenderHwIdeas();
}
function llsMarkChoiceChip_() {
  const t = value("lessonChoiceTitle").trim().toLowerCase();
  document.querySelectorAll("#lessonChoiceChips [data-choice]").forEach((b) => b.classList.toggle("active", b.dataset.choice.toLowerCase() === t));
}
function llsLessonType_() { return byId("lessonSpecialOn")?.checked ? "special" : llsChoiceOn() ? "choice" : "book"; }
function llsSyncLessonType_() {
  const t = llsLessonType_();
  document.querySelectorAll("#lessonTypeBar [data-ltype]").forEach((b) => { const on = b.dataset.ltype === t; b.classList.toggle("active", on); b.setAttribute("aria-checked", on ? "true" : "false"); });
}
function llsPickLessonType_(t) {
  if (t === "special") { llsSetSpecial(true, value("lessonSpecialTitle")); byId("lessonSpecialTitle")?.focus(); }
  else if (t === "choice") { llsSetChoice(true); byId("lessonChoiceTitle")?.focus(); }
  else { if (byId("lessonSpecialOn")?.checked) llsSetSpecial(false); if (llsChoiceOn()) llsSetChoice(false); }
  llsRenderSkills();
}
function llsChoiceFilesPicked_() {
  const input = byId("lessonChoiceFiles"), label = byId("lessonChoiceFilesPicked");
  if (!input || !label) return;
  const n = (input.files || []).length;
  label.textContent = (window.llsServerVersion || 0) < 32
    ? "Photos can be added once the office installs Apps Script V32. Until then, add links or describe the materials."
    : n ? `${n} file${n === 1 ? "" : "s"} chosen: they go up when you save the lesson.` : "";
}
// Notes text <-> {notes, links}
function llsSplitMaterials(text) {
  const s = String(text || "");
  const i = s.indexOf(LLS_MATERIALS_MARK);
  if (i < 0) return { notes: s, links: [] };
  return { notes: s.slice(0, i).trim(), links: s.slice(i + LLS_MATERIALS_MARK.length).split(/\n+/).map((x) => x.trim()).filter(Boolean) };
}
// "What we did" rest text -> {title, rest} for a Teacher's choice lesson
function llsSplitChoiceTitle(rest) {
  const lines = String(rest || "").split("\n");
  const k = lines.findIndex((l) => l.startsWith(LLS_CHOICE_MARK.trim()));
  if (k < 0) return { title: "", rest: String(rest || "") };
  const title = lines[k].slice(LLS_CHOICE_MARK.trim().length).trim();
  lines.splice(k, 1);
  return { title, rest: lines.join("\n").trim() };
}
function llsLessonFilesFor_(date) {
  const ids = [llsLesson && llsLesson.classId, llsLessonLogClass].filter(Boolean);
  for (const id of ids) { const f = llsLessonFileMap[id + "|" + date]; if (f && f.length) return f; }
  return [];
}
function llsStoreLessonFiles_(classId, files) {
  Object.keys(llsLessonFileMap).forEach((k) => { if (k.startsWith(classId + "|")) delete llsLessonFileMap[k]; });
  (files || []).forEach((f) => { const k = classId + "|" + f.lessonDate; (llsLessonFileMap[k] = llsLessonFileMap[k] || []).push(f); });
}
async function llsUploadLessonFiles_(classId, lessonDate, files) {
  let sent = 0;
  for (let i = 0; i < files.length; i++) {
    try {
      showToast(`Uploading ${i + 1} of ${files.length}: ${files[i].name}…`, "info");
      const up = await llsReadUpload_(files[i]);
      const res = await llsApiPost(Object.assign({ action: "uploadLessonFile", classId, lessonDate }, up));
      if (res.file) { const k = classId + "|" + lessonDate; (llsLessonFileMap[k] = llsLessonFileMap[k] || []).push(res.file); }
      sent++;
    } catch (error) {
      showToast(llsFileError_(error), "error");
    }
  }
  if (sent) {
    showToast(`📷 ${sent} file${sent === 1 ? "" : "s"} added to the lesson.`, "success");
    if (llsLesson.classId === classId) llsRenderLessonLogList(byId("lessonHistory"), llsLesson.entries);
  }
}
document.addEventListener("click", (e) => {
  const b = e.target && e.target.closest ? e.target.closest("[data-open-lfile]") : null;
  if (!b) return;
  const all = Object.values(llsLessonFileMap).flat();
  llsOpenFile_(b.dataset.openLfile, all.find((f) => f.fileId === b.dataset.openLfile));
});
function llsMarkSpecialChip() {
  const t = value("lessonSpecialTitle").trim().toLowerCase();
  document.querySelectorAll("#lessonSpecialChips [data-special]").forEach((b) => b.classList.toggle("active", b.dataset.special.toLowerCase() === t));
}

function llsLessonLogEntryHtml(entry) {
  const special = llsSpecialTitle(entry.unit);
  // 30 Sept: skill lines show as one line each with their icon.
  const parsed = typeof llsParseSkills === "function" ? llsParseSkills(entry.whatWeDid) : { skills: {}, rest: entry.whatWeDid };
  const skillText = typeof LLS_SKILLS !== "undefined"
    ? LLS_SKILLS.filter((s) => parsed.skills[s.k]).map((s) => `${s.icon} ${s.k}: ${[parsed.skills[s.k].topic, parsed.skills[s.k].focus].filter(Boolean).join(" · ")}`).join("\n")
    : "";
  const choice = llsIsChoiceUnit(entry.unit);
  const ct = choice ? llsSplitChoiceTitle(parsed.rest) : { title: "", rest: parsed.rest };
  const mat = llsSplitMaterials(entry.notes);
  const rows = [
    [special ? "⭐ Special lesson" : choice ? "🧑‍🏫 Teacher's choice" : "Unit", special || (choice ? (ct.title || "—") : entry.unit)],
    ["What we did", [skillText, ct.rest].filter(Boolean).join("\n")],
    ["Homework", entry.homeworkSet],
    ["Notes", mat.notes]
  ].filter(([, v]) => String(v || "").trim());
  const date = entry.lessonDate ? new Date(entry.lessonDate + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) : "";
  const linkHtml = (l) => /^https?:\/\/\S+$/i.test(l)
    ? `<a href="${escapeAttribute(l)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.length > 70 ? l.slice(0, 67) + "…" : l)}</a>`
    : escapeHtml(l);
  const files = llsLessonFilesFor_(entry.lessonDate);
  const matHtml = (mat.links.length || files.length)
    ? `<dt>📎 Materials</dt><dd>${mat.links.map((l) => `<div>🔗 ${linkHtml(l)}</div>`).join("")}${files.length ? `<div class="hw-file-chips">${files.map((f) => `<span class="hw-file-chip"><button type="button" class="hw-file-open" data-open-lfile="${escapeAttribute(f.fileId)}" title="Open">${LLS_FILE_ICON(f.type)} ${escapeHtml(f.name)}</button></span>`).join("")}</div>` : ""}</dd>`
    : "";
  return `
    <div class="lesson-log-entry">
      <div class="lesson-log-meta"><strong>${escapeHtml(date)}</strong> · ${escapeHtml(entry.teacherName || "—")}</div>
      <dl>${rows.map(([k, v]) => `<dt>${escapeHtml(k)}</dt><dd style="white-space:pre-line">${escapeHtml(v)}</dd>`).join("")}${matHtml}</dl>
    </div>`;
}

function llsFillLessonLogForm() {
  const lessonDate = document.getElementById("attendanceDate")?.value || "";
  const classId = document.getElementById("attendanceClassSelect")?.value || "";
  const own = llsLessonLogEntries.find(e => e.lessonDate === lessonDate);
  const cls = (llsLivePortalData.classes || []).find(c => String(c["Class ID"] || "") === classId) || {};
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ""; };
  set("lessonLogUnit", own ? own.unit : String(cls["Current Unit"] || ""));
  set("lessonLogDone", own ? own.whatWeDid : "");
  set("lessonLogHomework", own ? own.homeworkSet : "");
  set("lessonLogNotes", own ? own.notes : "");
  const btn = document.getElementById("lessonLogSaveButton");
  if (btn) btn.textContent = own ? "Update lesson notes" : "Save lesson notes";

  const latestBox = document.getElementById("lessonLogLatest");
  const list = document.getElementById("lessonLogList");
  const earlier = llsLessonLogEntries.filter(e => !lessonDate || e.lessonDate < lessonDate);
  if (latestBox) {
    if (earlier.length) {
      latestBox.hidden = false;
      latestBox.innerHTML = `<h3>📝 Last lesson in this class</h3>${llsLessonLogEntryHtml(earlier[0])}
        <p class="muted" style="margin:8px 0 0;">Write ${escapeHtml(llsDayInfo_().poss)} notes at the bottom of this page after the register.</p>`;
    } else {
      latestBox.hidden = true;
      latestBox.innerHTML = "";
    }
  }
  if (list) llsRenderLessonLogList(list, llsLessonLogEntries);
}

async function llsLoadLessonLog(force = false) {
  const classId = document.getElementById("attendanceClassSelect")?.value || "";
  const list = document.getElementById("lessonLogList");
  if (!classId) {
    llsLessonLogEntries = []; llsLessonLogClass = "";
    if (list) list.innerHTML = `<p class="muted">Choose a class.</p>`;
    const latestBox = document.getElementById("lessonLogLatest"); if (latestBox) latestBox.hidden = true;
    return;
  }
  if (force || llsLessonLogClass !== classId) {
    if (list) list.innerHTML = `<p class="muted">Loading…</p>`;
    try {
      const data = await llsApiGet("getLessonLog", { classId, limit: 1000 });
      llsLessonLogEntries = Array.isArray(data.entries) ? data.entries : [];
      llsLessonLogClass = classId;
      if (Array.isArray(data.files)) llsStoreLessonFiles_(classId, data.files);
    } catch (error) {
      llsLessonLogEntries = []; llsLessonLogClass = "";
      const msg = /Unknown action/i.test(error.message || "")
        ? "The lesson log needs the latest Apps Script (V23). Ask the office to update it."
        : "Could not load lesson notes: " + (error.message || "");
      if (list) list.innerHTML = `<p class="muted">${escapeHtml(msg)}</p>`;
      const latestBox = document.getElementById("lessonLogLatest"); if (latestBox) latestBox.hidden = true;
      return;
    }
  }
  llsFillLessonLogForm();
}

async function llsSaveLessonLog() {
  const classId = document.getElementById("attendanceClassSelect")?.value || "";
  const lessonDate = document.getElementById("attendanceDate")?.value || "";
  const val = id => (document.getElementById(id)?.value || "").trim();
  if (!classId || !lessonDate) { showToast("Choose a class and lesson date.", "error"); return; }
  const body = {
    action: "saveLessonLog", classId, lessonDate,
    unit: val("lessonLogUnit"), whatWeDid: val("lessonLogDone"),
    homeworkSet: val("lessonLogHomework"), notes: val("lessonLogNotes")
  };
  if (!body.whatWeDid && !body.homeworkSet && !body.notes) { showToast("Write at least one line.", "error"); return; }
  const btn = document.getElementById("lessonLogSaveButton");
  const label = btn ? btn.textContent : "";
  if (btn) { btn.disabled = true; btn.textContent = "Saving…"; }
  try {
    llsQueueSave("lesson notes", body);
    showToast("✓ Lesson notes saved. Sending to Google in the background.", "success");
    if (btn) llsFlashSaved(btn, "✓ Saved");
  } catch (error) {
    console.error(error);
    showToast(/Unknown action/i.test(error.message || "") ? "Update the Apps Script to V23 first." : (error.message || "Notes could not be saved."), "error");
    if (btn) btn.textContent = label;
  } finally {
    if (btn) btn.disabled = false;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const classSelect = document.getElementById("attendanceClassSelect");
  const dateInput = document.getElementById("attendanceDate");
  document.getElementById("lessonLogSaveButton")?.addEventListener("click", llsSaveLessonLog);
  classSelect?.addEventListener("change", () => llsLoadLessonLog());
  dateInput?.addEventListener("change", () => llsLoadLessonLog());
});


/* ============================================================
   V23 — LESSON PAGE: one screen per class for teachers.
   Pick the class (today's lessons first) → register, lesson
   notes, homework and results → one "Save lesson" button.
   Uses the same Apps Script actions as the other pages:
   getAttendance/saveAttendance, getLessonLog/saveLessonLog,
   getHomeworkForClass/createHomework, updateClass (unit).
   ============================================================ */

// Whole-course history, newest first; first 5 shown, rest behind a button.
function llsRenderLessonLogList(container, entries, shown = 5) {
  if (!container) return;
  if (!entries.length) {
    container.innerHTML = `<p class="muted">No lesson notes for this class yet.</p>`;
    return;
  }
  const visible = entries.slice(0, shown);
  const more = entries.length - visible.length;
  container.innerHTML = visible.map(llsLessonLogEntryHtml).join("") +
    (more > 0 ? `<button class="button button-secondary lesson-log-more" type="button">Show all ${entries.length} lessons</button>` : "");
  container.querySelector(".lesson-log-more")?.addEventListener("click", () => llsRenderLessonLogList(container, entries, entries.length));
}

const LLS_DAY_ABBR = { monday: "mon", tuesday: "tue", wednesday: "wed", thursday: "thu", friday: "fri", saturday: "sat", sunday: "sun" };
let llsLesson = { classId: "", date: "", entries: [], homework: [], status: [], loadedKey: "", showAll: false };

function llsMyNames() {
  const session = llsGetTeacherSession();
  if (!llsIsTeacher() || !session) return null;
  const first = String(session.name || "").trim().split(/\s+/)[0].toLowerCase();
  const names = new Set([first]);
  if (first === "colin") names.add("cole"); // Cole = Colin Bouchard
  return names;
}

// Who teaches this class on a given weekday ("Cole (Tue) / Helen (Thu)" → Cole on Tuesday).
function llsTeacherOnDay(cls, dayName) {
  const field = String(cls.teacherName || "");
  if (!field.includes("(")) return field;
  const abbr = LLS_DAY_ABBR[String(dayName).toLowerCase()] || "";
  const seg = field.split("/").find((p) => p.toLowerCase().includes(`(${abbr}`));
  return seg ? seg.replace(/\(.*?\)/g, "").trim() : field;
}

function llsIsMine(teacherText, names) {
  if (!names) return true;
  const t = String(teacherText || "").toLowerCase();
  return [...names].some((n) => n && new RegExp(`\\b${n}\\b`).test(t));
}

function llsLessonClasses() {
  return (state.classes || []).filter((c) => !/inactive|archived/i.test(c.status || ""));
}

// Lessons on a date: [{cls, time, room}] sorted by time.
function llsLessonsOn(dateIso, onlyMine) {
  const dayName = new Date(dateIso + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long" }).toLowerCase();
  const names = onlyMine ? llsMyNames() : null;
  const out = [];
  llsLessonClasses().forEach((cls) => {
    [[cls.day, cls.time], [cls.day2, cls.time2]].forEach(([d, t]) => {
      if (String(d || "").toLowerCase() !== dayName) return;
      if (!llsIsMine(llsTeacherOnDay(cls, d), names)) return;
      out.push({ cls, time: t || "" });
    });
    // 19 Oct (owner: "chefs are still not showing on my lessons today"): a moved / make-up lesson.
    // Write it in the class Notes: "Make-up: 2026-10-19 17:00" (several allowed). The class then shows on that day.
    llsMakeups_(cls).forEach((m) => {
      if (m.date !== dateIso || out.some((o) => o.cls === cls)) return;
      if (!llsIsMine(llsTeacherOnDay(cls, cls.day), names)) return;
      out.push({ cls, time: m.time || cls.time || "", makeup: true });
    });
  });
  return out.sort((a, b) => a.time.localeCompare(b.time));
}
function llsMakeups_(cls) {
  const out = [];
  String((cls && cls.notes) || "").replace(/make-?\s?up:?\s*(\d{4}-\d{2}-\d{2})(?:\s+(\d{1,2}[:.]\d{2}))?/gi, (x, d, t) => { out.push({ date: d, time: t ? t.replace(".", ":").padStart(5, "0") : "" }); return x; });
  return out;
}

function llsNextLessonDate(cls, fromIso) {
  return (llsNextLessons_(cls, fromIso, 1)[0] || {}).date || "";
}
// 2 Oct: the class's next lessons after a date, skipping school holidays and
// cancelled lessons: [{ date, time }]. Used for homework due dates.
function llsNextLessons_(cls, fromIso, count) {
  const out = [];
  if (!cls) return out;
  const slots = [[cls.day, cls.time], [cls.day2, cls.time2]].filter(([d]) => d).map(([d, t]) => [String(d).toLowerCase(), t || ""]);
  if (!slots.length) return out;
  const d = new Date((fromIso || isoDate(new Date())) + "T12:00:00");
  for (let i = 1; i <= 120 && out.length < (count || 2); i++) {
    d.setDate(d.getDate() + 1);
    const iso = isoDate(d);
    const day = d.toLocaleDateString("en-GB", { weekday: "long" }).toLowerCase();
    const slot = slots.find(([sd]) => sd === day);
    if (!slot || llsSchoolClosed_(iso)) continue;
    if (typeof llsIsCancelled === "function" && llsIsCancelled(cls.id, iso)) continue;
    out.push({ date: iso, time: slot[1] });
  }
  return out;
}
// Tappable "next lessons" under a homework due-date box.
function llsRenderDueChips(inputId, cls, fromIso) {
  const input = byId(inputId);
  if (!input) return;
  let box = byId(inputId + "Chips");
  if (!box) {
    box = document.createElement("div");
    box.id = inputId + "Chips";
    box.className = "due-chips";
    input.insertAdjacentElement("afterend", box);
  }
  const next = llsNextLessons_(cls, fromIso, 2);
  if (!next.length) { box.innerHTML = ""; return; }
  const label = (x) => { const d = new Date(x.date + "T12:00:00"); return d.toLocaleDateString("en-GB", { weekday: "short" }) + " " + d.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit" }) + (x.time ? " " + x.time : ""); };
  box.innerHTML = `<span class="muted">Next lessons:</span> ${next.map((x) => `<button type="button" class="sk-chip${input.value === x.date ? " on" : ""}" data-due="${escapeAttribute(x.date)}">${escapeHtml(label(x))}</button>`).join("")}`;
  box.querySelectorAll("[data-due]").forEach((b) => b.addEventListener("click", () => {
    input.value = b.dataset.due;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    llsRenderDueChips(inputId, cls, fromIso);
  }));
  if (!input.dataset.dueChips) {
    input.dataset.dueChips = "1";
    input.addEventListener("change", () => box.querySelectorAll("[data-due]").forEach((b) => b.classList.toggle("on", b.dataset.due === input.value)));
  }
}
function llsHomeworkPageDueChips() {
  const classId = value("homeworkClassSelect");
  const cls = (state.classes || []).find((c) => String(c.id) === String(classId));
  if (!cls) { const b = byId("homeworkDueDateChips"); if (b) b.innerHTML = ""; return; }
  if (!value("homeworkDueDate")) setValue("homeworkDueDate", llsNextLessonDate(cls, isoDate(new Date())));
  llsRenderDueChips("homeworkDueDate", cls, isoDate(new Date()));
}
document.addEventListener("DOMContentLoaded", () => {
  byId("homeworkClassSelect")?.addEventListener("change", () => { setValue("homeworkDueDate", ""); llsHomeworkPageDueChips(); });
});

function llsRenderLessonPicker() {
  const box = byId("lessonPicker");
  if (!box) return;
  const date = byId("lessonDate")?.value || isoDate(new Date());
  const names = llsMyNames();
  const onlyMine = Boolean(names) && !llsLesson.showAll;
  const today = llsLessonsOn(date, onlyMine);
  const all = llsLessonClasses()
    .filter((c) => !onlyMine || llsIsMine(c.teacherName, names))
    .sort((a, b) => a.name.localeCompare(b.name));
  const chip = (cls, label) => {
    const st = llsLessonSaveState(cls.id, date);
    const off = typeof llsIsCancelled === "function" && llsIsCancelled(cls.id, date);
    const mark = off ? " 🚫" : st === "saved" ? " ✓" : st === "sending" ? " ⏳" : "";
    return `<button type="button" class="lesson-chip${cls.id === llsLesson.classId ? " active" : ""}${st ? " is-saved-" + st : ""}${off ? " is-cancelled" : ""}"${off ? ' title="Cancelled"' : ""} data-lesson-class="${escapeHtml(cls.id)}">${label}${mark}</button>`;
  };
  const dayLabel = new Date(date + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" });
  // 22 Oct (owner): show the class days on every chip, e.g. "Tue & Thu", for the teacher's reference.
  const daysOf = (c) => { const d = [c.day, c.day2].filter(Boolean).map((x) => String(x).slice(0, 3)); return d.length ? `<small class="chip-days">${escapeHtml(d.join(" & "))}</small>` : ""; };
  // 28 Sept: while Google is still sending the class list, say so (not "No lessons").
  const loading = !llsCoreSettled && !today.length;
  box.innerHTML = `
    <p class="section-label" style="margin:0 0 8px;">${onlyMine ? "My lessons" : "Lessons"} on ${escapeHtml(dayLabel)}</p>
    <div class="lesson-chips">${today.length ? today.map(({ cls, time }) => chip(cls, `<strong>${escapeHtml(time)}</strong> ${escapeHtml(cls.name)} ${daysOf(cls)}`)).join("") : (loading ? `<span class="muted">⏳ Loading your classes from Google… (up to 30 seconds)</span>` : !(state.classes || []).length ? (llsCoreLoadPromise ? `<span class="muted">⏳ Loading your classes from Google…</span>` : llsCoreLoadProblemHtml_()) : `<span class="muted">No lessons on this day.</span>`)}</div>
    <details class="lesson-all"${today.length ? "" : " open"}>
      <summary>${onlyMine ? "All my classes" : "All classes"} (${all.length})</summary>
      <div class="lesson-chips">${all.map((c) => chip(c, `${escapeHtml(c.name)} ${daysOf(c)}`)).join("")}</div>
    </details>
    ${names ? `<div class="cover-row"><button type="button" class="button button-secondary" id="lessonCoverBtn">🔄 Covering someone else's class?</button>
      <select id="lessonCoverPick"${llsLesson.coverOpen ? "" : " hidden"}><option value="">Choose the class you're teaching…</option>${llsLessonClasses().filter((c) => !llsIsMine(c.teacherName, names) && !/^demo/i.test(c.name || "")).sort((a, b) => a.name.localeCompare(b.name)).map((c) => `<option value="${escapeAttribute(c.id)}"${c.id === llsLesson.classId ? " selected" : ""}>${escapeHtml(c.name)} · ${escapeHtml(c.teacherName || "?")} · ${escapeHtml([c.day && c.day.slice(0, 3) + " " + (c.time || ""), c.day2 && c.day2.slice(0, 3) + " " + (c.time2 || "")].filter(Boolean).join(", "))}</option>`).join("")}</select></div>` : ""}`;
  box.querySelectorAll("[data-lesson-class]").forEach((b) => b.addEventListener("click", () => llsOpenLesson(b.dataset.lessonClass)));
  byId("lessonCoverBtn")?.addEventListener("click", () => { llsLesson.coverOpen = !llsLesson.coverOpen; llsRenderLessonPicker(); if (llsLesson.coverOpen) byId("lessonCoverPick")?.focus(); });
  byId("lessonCoverPick")?.addEventListener("change", (e) => { if (e.target.value) { llsOpenLesson(e.target.value); showToast("🔄 Covering: fill in the lesson as usual. It's saved under your name.", "info"); } });
}

async function llsOpenLesson(classId) {
  llsLesson.classId = classId; llsLesson.stopKindSet = false;
  llsLesson.loadedKey = "";
  llsRenderLessonPicker();
  await llsRenderLesson();
  byId("lessonWork")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

// 13 Oct (owner): when a teacher picks a past/future date, never say "today" – say the lesson's day and date.
function llsDayInfo_() {
  const date = byId("lessonDate")?.value || isoDate(new Date());
  const isToday = date === isoDate(new Date());
  const d = new Date(date + "T12:00:00");
  // 14 Oct (owner): UK date format everywhere on the Lesson page – "Tue 13/10/2026".
  const uk = d.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });
  const short = d.toLocaleDateString("en-GB", { weekday: "short" }) + " " + uk;
  const long = d.toLocaleDateString("en-GB", { weekday: "long" }) + " " + uk;
  return { date, isToday, short, long, uk, past: date < isoDate(new Date()),
    on: isToday ? "today" : "on " + short,            // "today" / "on Mon 12/10/2026"
    poss: isToday ? "today's" : short + "'s" };        // "today's" / "Mon 12/10/2026's"
}
function llsRenderDateBar_() {
  const bar = byId("lessonDateBar");
  if (!bar) return;
  const d = llsDayInfo_();
  bar.className = "lesson-date-bar" + (d.isToday ? "" : " not-today");
  bar.innerHTML = d.isToday
    ? `📅 <strong>Today · ${escapeHtml(d.long)}</strong>`
    : `✏️ You are ${d.past ? "editing" : "filling in"} the lesson of <strong>${escapeHtml(d.long)}</strong> <span>(not today)</span> <button type="button" class="row-action" data-date-today>Back to today</button>`;
  bar.hidden = false;
}
async function llsRenderLesson() {
  const work = byId("lessonWork");
  if (!work) return;
  const cls = llsLessonClasses().find((c) => c.id === llsLesson.classId);
  if (!cls) { work.hidden = true; return; }
  work.hidden = false;
  const date = byId("lessonDate")?.value || isoDate(new Date());
  const key = `${cls.id}|${date}`;
  const dayName = new Date(date + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long" });

  byId("lessonClassName").textContent = cls.name;
  llsRenderDateBar_();
  { const d = llsDayInfo_(), q = byId("lessonTeachQ"); if (q) q.textContent = d.isToday ? "At the end: what did you do today?" : `At the end: what did you do on ${d.short}?`; }
  byId("lessonClassMeta").textContent = [llsDayInfo_().short, llsTeacherOnDay(cls, dayName), cls.level, cls.book ? `${(window.LLS_COURSES && LLS_COURSES[cls.book]?.title) || cls.book}` : ""].filter(Boolean).join(" · ");
  const unitBox = byId("lessonUnitBox");
  unitBox.hidden = !cls.book;
  byId("lessonUnitValue").textContent = cls.currentUnit || "?";
  byId("lessonResultsButton").hidden = !cls.book;

  if (llsLesson.loadedKey === key) return;
  llsLesson.loadedKey = key;

  const regBody = byId("lessonRegister");
  const saveBtn = byId("lessonSaveButton");
  if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = "💾 Save lesson"; }
  byId("lessonLast").hidden = true;
  llsLesson.happen = ""; llsLesson.happenOpen = false; llsLesson.pagesDone = ""; setValue("lessonPagesDone", ""); llsPlanPick = ""; llsPlanForm = ""; llsPlanAutoKey_ = ""; llsHwAuto_ = ""; llsLesson.changeOpen = false;
  { const w = byId("lessonNotesWrap"); if (w) w.open = false; byId("lessonRegister")?.classList.remove("show-notes"); }
  { const tf = byId("lessonTrialForm"); if (tf) { tf.hidden = true; tf.innerHTML = ""; } const tb = byId("lessonTrialBtn"); if (tb) tb.hidden = llsRole() !== "teacher"; }
  setValue("lessonHwSet", "set"); llsHwSetApply_();
  ["lessonDone", "lessonNotes", "lessonHwTitle", "lessonHwText"].forEach((id) => setValue(id, ""));
  llsSetProgress_(0);
  llsSkillState = {}; llsSkillsAuto_ = "";
  byId("lessonSkills")?.classList.remove("needs");
  setValue("lessonUnitPage", cls.currentUnit || "");
  llsSetSpecial(false);
  llsSetChoice(false);
  setValue("lessonHwDue", llsNextLessonDate(cls, date));
  llsRenderDueChips("lessonHwDue", cls, date);
  llsRenderDueLine_();
  { const db = byId("lessonHwDueBox"), dc = byId("lessonHwDueChange"); if (db) db.hidden = true; if (dc) dc.textContent = "Change"; }
  llsLesson.entries = [];
  llsLesson.logFresh = false; try { const pm = byId("lessonPrevMissing"); if (pm) { pm.hidden = true; pm.innerHTML = ""; } } catch (_) {}
  llsPlanConfirm = "";
  llsRenderSkills();
  llsRenderHwSuggest(cls); llsRenderHwIdeas();
  if (llsWbState.lessonWbBox) delete llsWbState.lessonWbBox; // a new lesson starts with Workbook off
  llsLessonWb_();
  llsLesson.noteTouched = false;
  llsLesson.homework = [];
  llsLesson.status = [];
  llsLesson.hwAnother = false;
  llsRenderHwCheck_();
  llsRenderHwSetNow_();

  // 27 Sept: show the register straight away from the class list we already
  // have; saved marks and notes fill in when Google answers. A lesson saved on
  // this device but still being sent (outbox) wins over what Google has.
  const pending = llsOutboxFor(cls.id, date);
  // 30 Sept: a lesson Google has already confirmed is also kept on this
  // device, so reopening it shows everything at once (Google's reads can
  // take 20–30 s). Google's copy still fills in when it answers.
  const local = pending || llsSavedFor(cls.id, date);
  llsLesson.happen = llsAutoHappen_(cls, date, local && local.note ? local.note : null);
  llsRenderHappen_();
  llsPaintLessonState();
  try {
    if (!llsStudentsForClass(cls.id).length && !(llsLivePortalData.classes || []).length) {
      regBody.innerHTML = `<p class="muted">Loading…</p>`;
      await loadLiveAttendanceFoundation();
      if (llsLesson.loadedKey !== key) return;
    }
  } catch (_) { /* fall through: the register shows what we have */ }
  const students = llsStudentsForClass(cls.id);
  const fromPending = new Map(((local && local.rows) || []).map((r) => [r.studentId, { Status: r.status, Notes: r.notes }]));
  llsDrawRegister(regBody, students, fromPending);
  if (local && local.note) llsFillLessonNote(local.note, cls);
  llsNotesWrapSync_();

  // Saved register (only fills rows the teacher hasn't touched yet)
  llsApiGet("getAttendance", { classId: cls.id, lessonDate: date }).then((att) => {
    if (llsLesson.loadedKey !== key || pending) return;
    const saved = new Map((att.attendance || []).map((r) => [String(r["Student ID"] || "").trim(), r]));
    regBody.querySelectorAll(".reg-row:not([data-touched])").forEach((row) => {
      const rec = saved.get(row.dataset.student);
      if (rec) llsSetRegisterRow(row, String(rec["Status"] || "Present"), rec["Notes"]);
    });
    llsLessonCount();
    llsNotesWrapSync_();
  }).catch((e) => {
    if (llsLesson.loadedKey !== key) return;
    const n = document.createElement("p");
    n.className = "muted";
    n.textContent = "Couldn't fetch earlier marks for this date (" + (e.message || "no reply") + "). You can still take the register and save.";
    regBody.prepend(n);
  });

  // Lesson notes: this date's entry + last lesson + whole history.
  // 28 Sept: lessons saved on this device but still being sent show at once.
  llsLesson.entries = llsWithPendingEntries(cls.id, []);
  if (local && local.note && !llsLesson.entries.some((e) => e.lessonDate === date)) {
    llsLesson.entries = [{ lessonDate: date, ...local.note }, ...llsLesson.entries];
  }
  llsRenderLessonLogList(byId("lessonHistory"), llsLesson.entries);
  byId("lessonHistoryCount").textContent = llsLesson.entries.length ? `(${llsLesson.entries.length})` : "";
  const logCacheKey = "lls_cache_log_" + cls.id;
  const applyLog = (log) => {
    if (llsLesson.loadedKey !== key) return;
    llsLesson.entries = llsWithPendingEntries(cls.id, Array.isArray(log.entries) ? log.entries : []);
    if (Array.isArray(log.files)) llsStoreLessonFiles_(cls.id, log.files);
    llsNoteCancelFromEntries_(cls.id, Array.isArray(log.entries) ? log.entries : []);
    const own = llsLesson.entries.find((e) => e.lessonDate === date);
    if (own && !pending && !llsLesson.noteTouched && !llsIsCancelUnit(own.unit)) llsFillLessonNote(own, cls);
    else llsRenderSkills(); // class history now gives better suggestions
    if (own && !llsLesson.happen) { llsLesson.happen = llsAutoHappen_(cls, date, own); llsRenderHappen_(); }
    llsRenderLastLesson_(date);
    llsRenderLessonLogList(byId("lessonHistory"), llsLesson.entries);
    byId("lessonHistoryCount").textContent = llsLesson.entries.length ? `(${llsLesson.entries.length})` : "";
    llsRenderPlanPanel();
  };
  // 30 Sept: this class's notes as saved on this device, at once; Google's copy replaces them.
  try { const c = JSON.parse(localStorage.getItem(logCacheKey) || "null"); if (c && Array.isArray(c.entries)) applyLog(c); } catch (_) {}
  llsApiGet("getLessonLog", { classId: cls.id, limit: 1000 }).then((log) => {
    try { localStorage.setItem(logCacheKey, JSON.stringify({ entries: (log.entries || []).slice(0, 60) })); } catch (_) {}
    if (llsLesson.loadedKey === key) llsLesson.logFresh = true;
    applyLog(log);
    llsRenderPrevMissing_();
  }).catch((e) => {
    if (llsLesson.loadedKey !== key || llsLesson.entries.length) return;
    byId("lessonHistory").innerHTML = `<p class="muted">${escapeHtml(e.message || "")}</p>`;
  });

  llsRenderPlanPanel();
  llsRenderCancelBanner();
  if (typeof llsRenderTellOffice === "function") llsRenderTellOffice();
  llsTestFromLesson = true;
  llsRenderLessonTests();

  // Homework already set for this class
  const hwCacheKey = "lls_cache_hw_" + cls.id;
  const applyHw = (hw) => {
    if (llsLesson.loadedKey !== key) return;
    llsLesson.homework = Array.isArray(hw.homework) ? hw.homework : [];
    llsLesson.status = Array.isArray(hw.status) ? hw.status : [];
    llsLesson.files = Array.isArray(hw.files) ? hw.files : [];
    llsRenderLessonHomework(students.length);
  };
  try { const c = JSON.parse(localStorage.getItem(hwCacheKey) || "null"); if (c) applyHw(c); } catch (_) {}
  llsApiGet("getHomeworkForClass", { classId: cls.id }).then((hw) => {
    try { localStorage.setItem(hwCacheKey, JSON.stringify({ homework: (hw.homework || []).slice(-30), status: (hw.status || []).slice(-400), files: (hw.files || []).slice(-200) })); } catch (_) {}
    applyHw(hw);
  }).catch(() => {});
}

// Section 4 of the Lesson page: this class's quizzes.
async function llsRenderLessonTests() {
  const box = byId("lessonTests");
  const classId = llsLesson.classId;
  if (!box || !classId) return;
  box.innerHTML = `<p class="muted">Loading…</p>`;
  try {
    const data = await llsApiGet("getTeacherTestsForClass", { classId });
    if (llsLesson.classId !== classId) return;
    llsTeacherTests = { classId, tests: (data.tests || []).filter((t) => !(llsDeletedTests_ && llsDeletedTests_.has(t.testId))), results: data.results || [] };
    const total = llsStudentsForClass(classId).length;
    box.innerHTML = llsTeacherTests.tests.length ? llsTeacherTests.tests.map((t) => {
      const rs = llsTeacherTests.results.filter((r) => r.testId === t.testId);
      const avg = rs.length ? Math.round(rs.reduce((sum, r) => sum + (r.total ? r.first / r.total : 0), 0) / rs.length * 100) : null;
      return `<div class="lesson-hw-item"><span>📝 ${escapeHtml(t.title)}<span class="muted"> · ${t.count} questions</span></span>
        <span style="display:flex;gap:8px;align-items:center"><strong>${rs.length}/${total} done${avg == null ? "" : ` · ${avg}%`}</strong>
        <button class="row-action" type="button" data-lesson-test="${escapeHtml(t.testId)}">Results</button></span></div>`;
    }).join("") : `<p class="muted">No quizzes yet for this class.</p>`;
    box.querySelectorAll("[data-lesson-test]").forEach((b) => b.addEventListener("click", () => llsOpenTestResults(b.dataset.lessonTest)));
  } catch (error) {
    box.innerHTML = `<p class="muted">Couldn't load quizzes: ${escapeHtml(error.message || "")}</p>`;
  }
}

function llsFillLessonNote(entry, cls) {
  const sp = llsSpecialTitle(entry.unit);
  const choice = llsIsChoiceUnit(entry.unit);
  const parsed = llsParseSkills(entry.whatWeDid || "");
  const ct = choice ? llsSplitChoiceTitle(parsed.rest) : { title: "", rest: parsed.rest };
  const mat = choice ? llsSplitMaterials(entry.notes) : { notes: entry.notes || "", links: [] };
  if (sp) { llsSetSpecial(true, sp); setValue("lessonUnitPage", cls.currentUnit || ""); }
  else if (choice) { llsSetChoice(true, ct.title, mat.links.join("\n")); setValue("lessonUnitPage", cls.currentUnit || ""); }
  else setValue("lessonUnitPage", entry.unit || "");
  llsSkillState = parsed.skills;
  { const pg = String(ct.rest || "").match(LLS_PAGES_RE); llsLesson.pagesDone = pg ? pg[1].trim() : "";
    setValue("lessonDone", String(ct.rest || "").replace(LLS_PAGES_RE, "").replace(/^\n+|\n+$/g, "")); setValue("lessonPagesDone", llsLesson.pagesDone); }
  const stop = String(mat.notes || "").match(LLS_STOP_RE);
  setValue("lessonNotes", String(mat.notes || "").replace(LLS_STOP_STRIP, ""));
  llsSetProgress_(stop ? Number(stop[2]) : 0, stop ? stop[1] : "");
  llsRenderSkills();
  llsNotesWrapSync_();
}
// 16 Oct (owner): notes and per-student notes stay folded unless there is something in them.
function llsNotesWrapSync_() {
  const w = byId("lessonNotesWrap");
  if (w && value("lessonNotes").trim()) w.open = true; // 3 Nov: "anything else" now lives in Lesson details
  const reg = byId("lessonRegister");
  if (reg && [...reg.querySelectorAll(".reg-note")].some((i) => i.value.trim())) reg.classList.add("show-notes");
}
document.addEventListener("click", (e) => {
  if (!(e.target && e.target.closest && e.target.closest("#lessonNotesToggle"))) return;
  const reg = byId("lessonRegister"); if (!reg) return;
  reg.classList.toggle("show-notes");
  reg.querySelector(".reg-note")?.focus();
});
function llsSetProgress_(n, kind) {
  setValue("lessonProgress", n ? "stop" : "");
  setValue("lessonStopSlide", n ? String(n) : "");
  if (kind) setValue("lessonStopKind", kind);
  const i = byId("lessonStopSlide"); if (i) i.hidden = !n;
  const k = byId("lessonStopKind"); if (k) k.hidden = !n;
}
document.addEventListener("DOMContentLoaded", () => {
  byId("lessonProgress")?.addEventListener("change", (e) => {
    const i = byId("lessonStopSlide"); if (!i) return;
    i.hidden = e.target.value !== "stop"; if (!i.hidden) i.focus();
    const k = byId("lessonStopKind"); if (k) k.hidden = i.hidden;
    llsLesson.noteTouched = true;
  });
});

function llsSetRegisterRow(row, status, notes) {
  row.dataset.status = status;
  row.querySelectorAll(".reg-btn").forEach((x) => { const on = x.dataset.status === status; x.classList.toggle("on", on); x.setAttribute("aria-pressed", String(on)); });
  const parts = llsSplitRating(notes);
  const sel = row.querySelector(".reg-rating"); if (sel) sel.value = parts.rating;
  const note = row.querySelector(".reg-note"); if (note) note.value = parts.note;
  llsSyncStars_(row);
}
// 3 Nov 2026 (owner: "the whole system is a bit chunky"): "How did they do?" is 4 one-tap buttons next to the name
// (the hidden select still holds the value, so saving works as before). Absent / excused: no rating.
const LLS_RATES = [["Excellent", "⭐", "Excellent"], ["Good", "👍", "Good"], ["OK", "🙂", "OK"], ["Needs support", "🤝", "Needs support"]];
function llsSyncStars_(row) {
  const v = row.querySelector(".reg-rating")?.value || "";
  const off = !["Present", "Late"].includes(row.dataset.status || "Present");
  row.classList.toggle("reg-off", off);
  row.querySelectorAll("[data-rate]").forEach((b) => { const on = b.dataset.rate === v; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); b.disabled = off; });
}

function llsDrawRegister(regBody, students, saved) {
  regBody.innerHTML = students.length ? students.map((st) => {
    const id = String(st["Student ID"] || "").trim();
    const row = saved.get(id) || {};
    const status = String(row["Status"] || "Present");
    const btn = (s, label) => `<button type="button" class="reg-btn reg-${s.toLowerCase()}${status === s ? " on" : ""}" data-status="${s}" aria-pressed="${status === s}">${label}</button>`;
    return `<div class="reg-row" data-student="${escapeHtml(id)}" data-status="${escapeHtml(status)}">
      <div class="reg-name">${escapeHtml(llsStudentName(st))}</div>
      <div class="reg-stars" role="group" aria-label="How did they do?">${LLS_RATES.map(([v, e, t]) => `<button type="button" class="reg-star" data-rate="${v}" title="${t}" aria-label="${t}">${e}</button>`).join("")}</div>
      <div class="reg-btns">${btn("Present", "✓ Here")}${btn("Late", "Late")}${btn("Absent", "Absent")}${btn("Excused", "Excused")}</div>
      <div class="reg-how">
        <select class="reg-rating" aria-label="How did they do?">
          <option value="">How did they do?</option>
          ${["Excellent", "Good", "OK", "Needs support"].map((r) => `<option value="${r}" ${llsSplitRating(row["Notes"]).rating === r ? "selected" : ""}>${{ Excellent: "⭐ Excellent", Good: "👍 Good", OK: "🙂 OK", "Needs support": "🤝 Needs support" }[r]}</option>`).join("")}
        </select>
        <input class="reg-note" type="text" autocomplete="off" placeholder="Note (optional)" value="${escapeHtml(llsSplitRating(row["Notes"]).note)}">
      </div>
    </div>`;
  }).join("") : `<div class="reg-empty">
      <strong>⚠ No students are enrolled in this class yet</strong>, so there is nobody to mark Here or Absent.
      <br>The lesson is on your timetable because the class has you as its teacher; each student must also be <b>added and enrolled</b> in the class.
      <br>👉 Teachers: tell the office below with <b>🙋 Tell Rosanna → New student</b>. · Office: <b>Students → ➕ Add student</b>, then enrol them in this class.
    </div>`;
  regBody.querySelectorAll(".reg-row").forEach((row) => {
    const touch = () => { row.dataset.touched = "1"; row.classList.remove("needs"); };
    row.querySelectorAll(".reg-btn").forEach((b) => b.addEventListener("click", () => {
      touch();
      llsSetRegisterRow(row, b.dataset.status, llsJoinRating(row.querySelector(".reg-rating").value, row.querySelector(".reg-note").value));
      llsLessonCount();
    }));
    row.querySelector(".reg-rating").addEventListener("change", () => { touch(); llsSyncStars_(row); });
    row.querySelector(".reg-note").addEventListener("input", touch);
    row.querySelectorAll("[data-rate]").forEach((b) => b.addEventListener("click", () => {
      const sel = row.querySelector(".reg-rating");
      sel.value = sel.value === b.dataset.rate ? "" : b.dataset.rate;
      touch(); llsSyncStars_(row);
    }));
    llsSyncStars_(row);
  });
  llsLessonCount();
  byId("lessonAllHere").hidden = !students.length;
  if (llsLesson.webReg) llsApplyWebReg_();
}

function llsRenderLessonHomework(classSize) {
  const box = byId("lessonHwList");
  if (!box) return;
  const items = [...llsLesson.homework].sort((a, b) => String(b["Created At"] || b["Assigned Date"] || "").localeCompare(String(a["Created At"] || a["Assigned Date"] || ""))).slice(0, 4);
  // 16 Oct (owner): the lesson page shows only last lesson's homework (step 1) and this lesson's (step 4) – no older list.
  box.innerHTML = false ? `<details class="hw-recent"><summary>All recent homework (${items.length})</summary>` + items.map((h) => {
    const id = String(h["Homework ID"] || "");
    const done = llsLesson.status.filter((s) => String(s["Homework ID"] || "") === id && String(s["Status"] || "") === "Done").length;
    const due = h["Due Date"] ? ` · due ${formatDate(String(h["Due Date"]))}` : "";
    const f = id ? llsHwFileCounts_(id, llsLesson) : { teacher: 0, students: 0, toMark: 0 };
    return `<div class="lesson-hw-item"><span>${escapeHtml(String(h["Title"] || ""))}<span class="muted">${escapeHtml(due)}</span></span>
      <span class="lesson-hw-actions"><strong>${done}/${classSize} done</strong>
      ${id ? `<button type="button" class="row-action" data-lhw-files="${escapeAttribute(id)}">📎 Files${f.teacher ? " (" + f.teacher + ")" : ""}</button>
      <button type="button" class="row-action${f.toMark ? " has-new" : ""}" data-lhw-mark="${escapeAttribute(id)}">${f.students ? `📥 Mark their work (${f.students})${f.toMark ? " · " + f.toMark + " to mark" : ""}` : "✓ Mark who did it"}</button>` : ""}</span></div>`;
  }).join("") + `</details>` : "";
  const useLesson = () => { llsHomeworkCache = { classId: llsLesson.classId, homework: llsLesson.homework, status: llsLesson.status, files: llsLesson.files || [], fromLesson: true }; };
  box.querySelectorAll("[data-lhw-files]").forEach((b) => b.addEventListener("click", () => { useLesson(); llsOpenHwFiles(b.dataset.lhwFiles); }));
  box.querySelectorAll("[data-lhw-mark]").forEach((b) => b.addEventListener("click", () => { useLesson(); openHomeworkStatusModal(b.dataset.lhwMark); }));
  llsRenderHwCheck_();
  llsRenderHwSetNow_();
}

/* 15 Oct (owner): step 1 – the homework due today, marked together at the start of the lesson.
   One drop-down per student; it saves straight away (the student sees it in their app). */
const LLS_HWC_OPTS = [["correct", "✓ Done – all correct"], ["mistakes", "✏️ Done – some mistakes"], ["not", "✗ Not done"], ["forgot", "⏭ Forgot – bring next time"]];
function llsHwDueToday_() {
  const date = byId("lessonDate")?.value || "";
  const hw = (llsLesson.homework || []).filter((h) => h["Homework ID"]);
  const d10 = (x) => String(x || "").slice(0, 10);
  // 16 Oct (owner): ONLY the homework set in the previous lesson (whatever its due date) – that is what the class
  // checks, marks or hands in today. Nothing older.
  const setOn = (h) => d10(h["Assigned Date"] || h["Created At"]);
  const before = hw.filter((h) => setOn(h) && setOn(h) < date);
  if (!before.length) return [];
  const last = before.map(setOn).sort().pop();
  return before.filter((h) => setOn(h) === last);
}
// 16 Oct (owner): step 4 shows clearly the homework already set IN THIS lesson (no duplicates, no guessing).
function llsRenderHwSetNow_() {
  const box = byId("lessonHwSetNow");
  if (!box) return;
  const date = byId("lessonDate")?.value || "";
  const d10 = (x) => String(x || "").slice(0, 10);
  const mine = (llsLesson.homework || []).filter((h) => d10(h["Assigned Date"] || h["Created At"]) === date && h["Title"]);
  const sel = byId("lessonHwSet"), fields = byId("lessonHwFields");
  const yn = byId("lessonHwYesNo");
  if (!mine.length) { box.hidden = true; box.innerHTML = ""; if (yn) yn.hidden = false; llsHwSetApply_(); return; }
  const fmt = (iso) => iso ? new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "2-digit" }) : "";
  box.hidden = false;
  box.innerHTML = `<p class="hwnow-h">✓ Homework set in this lesson</p>` + mine.map((h) => `<div class="hwnow"><b>${escapeHtml(String(h["Title"]))}</b>${h["Due Date"] ? ` <span>· due ${escapeHtml(fmt(d10(h["Due Date"])))}</span>` : ""}${h["Description"] ? `<small>${escapeHtml(String(h["Description"]))}</small>` : ""}</div>`).join("") +
    `<button type="button" class="link-btn" id="lessonHwAnother">${llsLesson.hwAnother ? "− Close" : "+ Set another homework"}</button>`;
  if (yn) yn.hidden = true;
  if (fields) fields.hidden = !llsLesson.hwAnother;
  byId("lessonHwAnother")?.addEventListener("click", () => { llsLesson.hwAnother = !llsLesson.hwAnother; llsRenderHwSetNow_(); });
}
function llsHwCheckValue_(rec) {
  if (!rec) return "";
  const st = String(rec["Status"] || ""), mark = String(rec["Mark"] || "").trim(), notes = String(rec["Notes"] || "");
  if (st === "Done") return mark === "All correct" ? "correct" : mark === "Some mistakes" ? "mistakes" : "done";
  if (/forgot/i.test(notes)) return "forgot";
  return /not done/i.test(notes) ? "not" : "";
}
function llsStepNums_() {
  let n = 0;
  document.querySelectorAll("#lessonWork [data-step]").forEach((el) => { const pan = el.closest(".panel"); if (pan && pan.hidden) return; el.textContent = String(++n); });
}
// 16 Oct evening (owner): older homework still open = set BEFORE last lesson, with students who haven't done it
// or work handed in and not marked yet. Each row: who's missing + Mark button.
function llsRenderHwOlder_(lastList) {
  const panel = byId("lessonHwOlderPanel"), box = byId("lessonHwOlder");
  if (!panel || !box) return;
  const date = byId("lessonDate")?.value || "";
  const d10 = (x) => String(x || "").slice(0, 10);
  const setOn = (h) => d10(h["Assigned Date"] || h["Created At"]);
  const lastIds = new Set((lastList || []).map((h) => String(h["Homework ID"])));
  const students = llsStudentsForClass(llsLesson.classId);
  const from = { files: llsLesson.files || [], status: llsLesson.status || [] };
  const rows = (llsLesson.homework || []).filter((h) => h["Homework ID"] && setOn(h) && setOn(h) < date && !lastIds.has(String(h["Homework ID"]))).map((h) => {
    const id = String(h["Homework ID"]);
    const done = students.filter((st) => (from.status || []).some((r) => String(r["Homework ID"] || "") === id && String(r["Student ID"] || "").trim() === String(st["Student ID"] || "").trim() && String(r["Status"] || "") === "Done"));
    const missing = students.filter((st) => !done.includes(st));
    const f = llsHwFileCounts_(id, from);
    return { h, id, missing, toMark: f.toMark, files: f.teacher };
  }).filter((r) => r.missing.length || r.toMark).sort((a, b) => setOn(b.h).localeCompare(setOn(a.h))).slice(0, 6);
  panel.hidden = !rows.length;
  if (!rows.length) { box.innerHTML = ""; return; }
  const fmt = (iso) => iso ? new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) : "";
  // 21 Oct (owner): mark, see their work and send reminders right here (same card as "Homework for this lesson").
  const cls = llsLessonClasses().find((c) => c.id === llsLesson.classId);
  // 22 Oct (owner: "still confusing"): older homework = the same simple card, no fold-out.
  box.innerHTML = rows.map((r) => llsHwCardHtml_(r.h, { students, cls, from, older: true })).join("");
  llsBindHwCards_(box);
}
// 22 Oct (owner): "a note to the teacher: in this class you need to mark… and these students owe homework". Keep it simple.
function llsRenderHwTodo_() {
  const el = byId("lessonHwTodo");
  if (!el) return;
  const date = byId("lessonDate")?.value || "";
  const d10 = (x) => String(x || "").slice(0, 10);
  const students = llsStudentsForClass(llsLesson.classId);
  const open = (llsLesson.homework || []).filter((h) => h["Homework ID"] && d10(h["Assigned Date"] || h["Created At"]) && d10(h["Assigned Date"] || h["Created At"]) < date);
  const toMark = [], owe = {};
  open.forEach((h) => {
    const id = String(h["Homework ID"]), short = String(h["Title"] || "Homework").split(":")[0].replace(/ homework$/i, "");
    students.forEach((st) => {
      const sid = String(st["Student ID"] || "").trim();
      const rec = (llsLesson.status || []).find((r) => String(r["Homework ID"] || "") === id && String(r["Student ID"] || "").trim() === sid);
      const files = (llsLesson.files || []).filter((x) => x.kind === "Work" && x.homeworkId === id && x.studentId === sid);
      const marked = rec && (String(rec["Mark"] || "").trim() || String(rec["Feedback"] || "").trim());
      if (files.length && !marked) toMark.push(llsStudentName(st) + " (" + short + ")");
      else if (!files.length && !(rec && String(rec["Status"] || "") === "Done")) (owe[llsStudentName(st)] = owe[llsStudentName(st)] || []).push(short);
    });
  });
  const oweList = Object.entries(owe).map(([n, hw]) => n + " (" + hw.join(", ") + ")");
  if (!toMark.length && !oweList.length) { el.hidden = true; el.innerHTML = ""; return; }
  el.hidden = false;
  el.innerHTML = `<b>📌 Homework in this class</b>
    ${toMark.length ? `<div>✍️ <b>To mark (${toMark.length}):</b> ${escapeHtml(toMark.join(" · "))}</div>` : ""}
    ${oweList.length ? `<div>⏳ <b>Still due (${oweList.length}):</b> ${escapeHtml(oweList.join(" · "))}</div>` : ""}
    <small>Mark it below: one drop-down per student. 👀 opens their file.</small>`;
}
function llsRenderHwCheck_() {
  // 26 Oct 2026 (owner: "I'm totally lost… keep it super simple"): ONE line per homework with three counts
  // (done · to mark · missing) and a Mark button. Marking happens in its own screen, one student at a time.
  const panel = byId("lessonHwCheckPanel"), box = byId("lessonHwCheck");
  if (!panel || !box) return;
  const older = byId("lessonHwOlderPanel"); if (older) older.hidden = true;
  const todo = byId("lessonHwTodo"); if (todo) { todo.hidden = true; todo.innerHTML = ""; }
  const rows = llsHwmRows_();
  panel.hidden = !rows.length;
  { const h = byId("lessonHwCheckWhen"); if (h) h.textContent = rows.length ? "tap Mark to check their work" : ""; }
  llsStepNums_();
  if (!rows.length) { box.innerHTML = ""; return; }
  const fmt = (iso) => iso ? new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "2-digit" }) : "";
  box.innerHTML = `<div class="hwm-list">` + rows.map((r) => {
    const all = r.toMark === 0 && r.missing === 0;
    return `<div class="hwm-row">
      <div class="hwm-t"><b>${escapeHtml(r.short)}</b> <span class="hwm-when">· set ${escapeHtml(fmt(r.set))}${r.last ? " (last lesson)" : ""}</span>
        <div class="hwm-chips"><span class="hwm-chip c-done">✅ ${r.done}/${r.total} done</span>${r.toMark ? `<span class="hwm-chip c-mark">📥 ${r.toMark} to mark</span>` : ""}${r.missing ? `<span class="hwm-chip c-miss">⏳ ${r.missing} missing</span>` : ""}${all ? `<span class="hwm-chip c-done">✓ all marked</span>` : ""}</div></div>
      <button type="button" class="hwm-go${all || !r.toMark ? " ghost" : ""}" data-hwm-open="${escapeAttribute(r.id)}">${r.toMark ? "Mark ▸" : "Open ▸"}</button>
    </div>`;
  }).join("") + `</div>`;
  box.querySelectorAll("[data-hwm-open]").forEach((b) => b.addEventListener("click", () => llsHwmOpen_(b.dataset.hwmOpen)));
}
// Who is where for one homework. "toMark" = handed in (file) or ticked done in the app, and no mark yet.
function llsHwmState_(h) {
  const id = String(h["Homework ID"]);
  const students = llsStudentsForClass(llsLesson.classId);
  return students.map((st) => {
    const sid = String(st["Student ID"] || "").trim();
    const rec = (llsLesson.status || []).find((r) => String(r["Homework ID"] || "") === id && String(r["Student ID"] || "").trim() === sid);
    const work = (llsLesson.files || []).filter((x) => x.kind === "Work" && x.homeworkId === id && x.studentId === sid);
    const mark = String((rec && rec["Mark"]) || "").trim(), fb = String((rec && rec["Feedback"]) || "").trim();
    const notes = String((rec && rec["Notes"]) || "");
    const doneTick = rec && String(rec["Status"] || "") === "Done";
    let state = "missing";
    // A "Redo" that comes back (handed in again / ticked done again) needs marking again.
    if (mark || fb) state = /redo/i.test(mark) ? (doneTick && work.length ? "tomark" : "redo") : "marked";
    else if (/^not done|forgot/i.test(notes)) state = "notdone";
    // 26 Oct (owner): a "done" tick WITHOUT a file is not evidence – it stays missing ("said done, no photo").
    else if (work.length) state = "tomark";
    return { st, sid, rec, work, state, mark, fb, reminded: /^reminder/i.test(notes), saidDone: !work.length && !!doneTick && !(mark || fb) };
  });
}
function llsHwmRows_() {
  const date = byId("lessonDate")?.value || "";
  const d10 = (x) => String(x || "").slice(0, 10);
  const setOn = (h) => d10(h["Assigned Date"] || h["Created At"]);
  const lastIds = new Set(llsHwDueToday_().map((h) => String(h["Homework ID"])));
  return (llsLesson.homework || []).filter((h) => h["Homework ID"] && setOn(h) && setOn(h) < date).map((h) => {
    const st = llsHwmState_(h);
    const id = String(h["Homework ID"]);
    return {
      h, id, set: setOn(h), last: lastIds.has(id),
      short: String(h["Title"] || "Homework").split(":")[0].replace(/ homework$/i, "").slice(0, 60),
      total: st.length,
      done: st.filter((x) => ["tomark", "marked", "redo"].includes(x.state)).length,
      toMark: st.filter((x) => x.state === "tomark").length,
      missing: st.filter((x) => x.state === "missing").length
    };
  }).filter((r) => {
    // Older homework only while there is something to do: work to mark, or missing work from the last 2 weeks.
    const recent = (new Date(date + "T12:00:00") - new Date(r.set + "T12:00:00")) / 86400000 <= 14;
    return r.last || r.toMark || (r.missing && recent);
  }).sort((a, b) => b.set.localeCompare(a.set)).slice(0, 6);
}
// The marking screen: task + answers at the top, then one student at a time with three big buttons.
let llsHwm = null;
function llsHwmOpen_(hwId) {
  const h = (llsLesson.homework || []).find((x) => String(x["Homework ID"]) === String(hwId));
  if (!h) return;
  const set = String(h["Assigned Date"] || h["Created At"] || "").slice(0, 10);
  const entry = (llsLesson.entries || []).find((e) => String(e.lessonDate || "").slice(0, 10) === set);
  const cls = llsLessonClasses().find((c) => c.id === llsLesson.classId);
  const code = entry ? llsPlanCode_(entry.unit) : "";
  const plan = cls && code ? llsPlansFor_(cls).find((x) => x.id === code) : null;
  const key = plan ? llsPlanUrl_(plan, "key") : "";
  const teacherFiles = llsHwFileCounts_(String(hwId), { files: llsLesson.files || [], status: llsLesson.status || [] }).teacher;
  const queue = llsHwmState_(h).filter((x) => x.state === "tomark").map((x) => x.sid);
  llsHwm = { hwId: String(hwId), h, key, teacherFiles, queue, i: 0, done: 0, ai: {} };
  let el = byId("hwmView");
  if (!el) { el = document.createElement("div"); el.id = "hwmView"; el.className = "hwm-view"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); document.body.appendChild(el); }
  el.hidden = false;
  document.body.classList.add("hwm-open");
  llsHwmDraw_();
}
function llsHwmClose_() {
  const el = byId("hwmView"); if (el) { el.hidden = true; el.innerHTML = ""; }
  document.body.classList.remove("hwm-open");
  llsHwm = null;
  llsRenderHwCheck_();
}
function llsHwmDraw_() {
  const m = llsHwm, el = byId("hwmView");
  if (!m || !el) return;
  const all = llsHwmState_(m.h);
  const cur = m.queue[m.i] ? all.find((x) => x.sid === m.queue[m.i]) : null;
  const missing = all.filter((x) => x.state === "missing");
  const day = (x) => x ? new Date(String(x).slice(0, 10) + "T12:00:00").toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit" }) : "";
  const desc = m.h["Description"] ? escapeHtml(String(m.h["Description"])).replace(/\n/g, "<br>") : escapeHtml(String(m.h["Title"] || ""));
  const studentCard = cur ? `<div class="hwm-card">
      <div class="hwm-who"><b>${escapeHtml(llsStudentName(cur.st))}</b>
        <span>${cur.work.length ? cur.work.map((w, k) => `<button type="button" class="hwm-file" data-hwm-file="${escapeAttribute(w.fileId)}">👀 ${cur.work.length > 1 ? "File " + (k + 1) : "Open their work"}</button>`).join("") : `<span class="hwm-muted">no file – done in the app</span>`}</span></div>
      <div class="hwm-muted">${cur.work.length ? "Handed in" : "Ticked done"}${cur.rec && cur.rec["Completed Date"] ? " " + escapeHtml(day(cur.rec["Completed Date"])) : ""} · ${m.i + 1} of ${m.queue.length}</div>
      ${llsHwmAiHtml_(cur)}
      ${llsHwmManHtml_(cur)}
      <div class="hwm-big">
        <button type="button" class="b-good${(m.ai[cur.sid] && m.ai[cur.sid].res && m.ai[cur.sid].res.suggest === "good") || llsHwmManSug_(cur.sid) === "good" ? " sug" : ""}" data-hwm-mark="good">✅ Good</button>
        <button type="button" class="b-redo${(m.ai[cur.sid] && m.ai[cur.sid].res && m.ai[cur.sid].res.suggest === "redo") || llsHwmManSug_(cur.sid) === "redo" ? " sug" : ""}" data-hwm-mark="redo">🔁 Redo</button>
        <button type="button" class="b-not" data-hwm-mark="not">✗ Not done</button>
      </div>
      <div class="hwm-foot">${m.ai[cur.sid] && m.ai[cur.sid].res && m.ai[cur.sid].res.feedback ? "<span></span>" : `<button type="button" class="hwm-link" id="hwmCmBtn">+ add a comment</button>`}<button type="button" class="hwm-link" id="hwmSkip">Skip ▸</button></div>
      <textarea id="hwmCm" class="hwm-cm" rows="2" maxlength="300" placeholder="Comment (optional) – the student sees it in the app"${m.ai[cur.sid] && m.ai[cur.sid].res && m.ai[cur.sid].res.feedback ? "" : " hidden"}>${escapeHtml((m.ai[cur.sid] && m.ai[cur.sid].res && m.ai[cur.sid].res.feedback) || "")}</textarea>
    </div>`
    : `<div class="hwm-card hwm-donecard">${m.queue.length ? "🎉 All marked!" : "Nothing to mark right now."}<small>Students see the result in their app.</small></div>`;
  el.innerHTML = `<div class="hwm-wrap">
    <div class="hwm-top"><button type="button" class="hwm-back" id="hwmBack">◂ Back to the lesson</button></div>
    <h2 class="hwm-h">${escapeHtml(String(m.h["Title"] || "Homework").split(":")[0])}</h2>
    <div class="hwm-task">📋 ${desc}</div>
    <div class="hwm-tools">
      ${m.key ? `<a class="hwm-tool" href="${escapeAttribute(m.key)}" target="_blank" rel="noopener">🔑 Show answers</a>` : `<span class="hwm-tool off" title="No answer key for this lesson yet">🔑 No answer key yet</span>`}
      ${m.teacherFiles ? `<button type="button" class="hwm-tool" id="hwmExFile">📎 The exercise</button>` : ""}
    </div>
    ${studentCard}
    ${missing.length ? `<div class="hwm-card hwm-miss"><div class="hwm-who"><b>⏳ No work handed in (${missing.length})</b><button type="button" class="hwm-file" id="hwmRemind">⏰ Remind all</button></div>
      ${missing.map((x) => `<div class="hwm-mrow"><span>${escapeHtml(llsStudentName(x.st))}${x.saidDone ? ` <small class="hwm-muted">· ticked done, no photo</small>` : ""}${x.reminded ? ` <small class="hwm-muted">· reminded</small>` : ""}</span><span><button type="button" class="hwm-link" data-hwm-ok="${escapeAttribute(x.sid)}" title="You saw it in class">✅ Seen in class</button> <button type="button" class="hwm-link" data-hwm-nd="${escapeAttribute(x.sid)}">✗ Not done</button></span></div>`).join("")}</div>` : ""}
  </div>`;
  byId("hwmBack").addEventListener("click", llsHwmClose_);
  el.querySelectorAll("[data-hwm-file]").forEach((b) => b.addEventListener("click", () => llsOpenFile_(b.dataset.hwmFile)));
  byId("hwmExFile")?.addEventListener("click", () => { llsHomeworkCache = { classId: llsLesson.classId, homework: llsLesson.homework, status: llsLesson.status, files: llsLesson.files || [], fromLesson: true }; llsOpenHwFiles(m.hwId); });
  byId("hwmCmBtn")?.addEventListener("click", () => { const t = byId("hwmCm"); t.hidden = false; t.focus(); });
  byId("hwmSkip")?.addEventListener("click", () => { m.i++; llsHwmDraw_(); });
  el.querySelectorAll("[data-hwm-mark]").forEach((b) => b.addEventListener("click", () => {
    if (!cur) return;
    b.classList.add("sel");
    llsHwmSave_(cur.sid, b.dataset.hwmMark, (byId("hwmCm")?.value || "").trim());
    setTimeout(() => { m.i++; llsHwmDraw_(); }, 250);
  }));
  el.querySelectorAll("[data-hwm-flip]").forEach((row) => row.addEventListener("click", () => {
    const a = cur && m.ai[cur.sid] && m.ai[cur.sid].res; if (!a) return;
    const [si, ii] = row.dataset.hwmFlip.split(".").map(Number); const it = a.sections[si] && a.sections[si].items[ii]; if (!it) return;
    it.ok = it.ok === true ? false : true; a.feedbackKeep = byId("hwmCm")?.value; llsHwmDraw_();
  }));
  el.querySelectorAll("[data-hwm-sec]").forEach((b) => b.addEventListener("click", () => { const a = m.ai[cur.sid].res; a.open = a.open || {}; a.open[b.dataset.hwmSec] = !a.open[b.dataset.hwmSec]; a.feedbackKeep = byId("hwmCm")?.value; llsHwmDraw_(); }));
  byId("hwmAiRetry")?.addEventListener("click", () => { delete m.ai[cur.sid]; llsHwmDraw_(); });
  el.querySelectorAll("[data-hwm-part]").forEach((b) => b.addEventListener("click", () => {
    const [pi, v] = b.dataset.hwmPart.split(":"); const st = llsHwmMan_(cur.sid);
    st.parts[pi] = st.parts[pi] === v ? "" : v; st.extraKeep = byId("hwmCm")?.value; llsHwmDraw_();
  }));
  const addPart = () => { const i = byId("hwmAddPart"); const v = (i && i.value.trim()) || ""; if (!v || !cur) return; const st = llsHwmMan_(cur.sid);
    v.split(/[,;]+/).map((x) => x.trim()).filter(Boolean).forEach((p) => { st.extra = (st.extra || []).concat(p); }); st.extraKeep = byId("hwmCm")?.value; m.partsExtra = st.extra; llsHwmDraw_(); };
  byId("hwmAddPartBtn")?.addEventListener("click", addPart);
  byId("hwmAddPart")?.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addPart(); } });
  el.querySelectorAll("[data-hwm-chip]").forEach((b) => b.addEventListener("click", () => {
    const st = llsHwmMan_(cur.sid), c = b.dataset.hwmChip;
    st.chips = st.chips.includes(c) ? st.chips.filter((x) => x !== c) : st.chips.concat(c); st.extraKeep = byId("hwmCm")?.value; llsHwmDraw_();
  }));
  if (cur && llsHwmAiCan_(cur) && !m.ai[cur.sid]) llsHwmAi_(cur.sid);
  { const a = cur && m.ai[cur.sid] && m.ai[cur.sid].res; const t = byId("hwmCm"); if (a && t && a.feedbackKeep != null) t.value = a.feedbackKeep; }
  { const st = cur && m.man && m.man[cur.sid]; const t = byId("hwmCm"); if (st && t && st.extraKeep != null) { t.value = st.extraKeep; if (st.extraKeep) t.hidden = false; } }
  el.querySelectorAll("[data-hwm-nd]").forEach((b) => b.addEventListener("click", () => { llsHwmSave_(b.dataset.hwmNd, "not", ""); llsHwmDraw_(); }));
  el.querySelectorAll("[data-hwm-ok]").forEach((b) => b.addEventListener("click", () => { llsHwmSave_(b.dataset.hwmOk, "good", "Checked in class"); llsHwmDraw_(); }));
  byId("hwmRemind")?.addEventListener("click", () => {
    const today = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit" });
    const notes = `Reminder ${today} – please finish it and hand it in`;
    missing.forEach((x) => {
      const rec = llsHwmRec_(x.sid); Object.assign(rec, { Status: "Not started", Notes: notes });
      llsQueueSave("homework reminder", { action: "markHomeworkStatus", homeworkId: m.hwId, studentId: x.sid, status: "Not started", notes });
    });
    showToast(`Reminder sent to ${missing.length} student${missing.length > 1 ? "s" : ""} – they see it in the app.`, "success");
    llsHwmDraw_();
  });
}
// 26 Oct (stage 2): the AI pre-marks photos / PDFs (Apps Script V39 aiMarkHomework). It only SUGGESTS:
// the teacher taps a line to change ✓/✗ and presses Good / Redo. Nothing is saved until then.
function llsHwmAiCan_(cur) {
  return (window.llsServerVersion || 0) >= 39 && cur && cur.work.some((w) => /^(image\/(jpeg|png|webp|gif)|application\/pdf)$/i.test(w.type || ""));
}
function llsHwmAiScore_(a) {
  const items = (a.sections || []).flatMap((s) => s.items).filter((it) => it.ok !== null);
  return { got: items.filter((it) => it.ok).length, total: items.length };
}
async function llsHwmAi_(sid) {
  const m = llsHwm; if (!m) return;
  m.ai[sid] = { loading: true };
  try {
    const payload = { action: "aiMarkHomework", homeworkId: m.hwId, studentId: sid, answerKey: m.keyText || "",
      token: sessionStorage.getItem(LLS_ADMIN_TOKEN_KEY) || "", requestId: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "r" + Date.now() };
    const url = new URL(LLS_API_URL);
    url.searchParams.set("action", "mutate"); url.searchParams.set("payload", JSON.stringify(payload)); url.searchParams.set("_", String(Date.now()));
    const response = await llsFetch_(url.toString(), { method: "GET", cache: "no-store", redirect: "follow" }, { timeoutMs: 150000 });
    const data = JSON.parse(await response.text());
    if (!data.success) throw new Error(data.error || "The AI could not check it.");
    if (llsHwm !== m) return;
    m.ai[sid] = { res: data };
  } catch (error) {
    if (llsHwm !== m) return;
    const msg = /AI_NOT_SET_UP/.test(error.message || "") ? "The AI isn't switched on yet." : (error.message || "The AI could not check it.");
    m.ai[sid] = { err: msg };
  }
  if (llsHwm === m && m.queue[m.i] === sid) llsHwmDraw_();
}
function llsHwmAiHtml_(cur) {
  const m = llsHwm;
  if (!cur || !llsHwmAiCan_(cur)) return "";
  const st = m.ai[cur.sid];
  if (!st || st.loading) return `<div class="hwm-ai">🤖 <b>The AI is checking the work…</b> <span class="hwm-muted">about 20–40 seconds. You can mark it yourself meanwhile.</span></div>`;
  if (st.err) return `<div class="hwm-ai">🤖 ${escapeHtml(st.err)} <button type="button" class="hwm-link" id="hwmAiRetry">Try again</button></div>`;
  const a = st.res, sc = llsHwmAiScore_(a);
  const secs = (a.sections || []).map((s, si) => {
    const known = s.items.filter((it) => it.ok !== null), right = known.filter((it) => it.ok).length;
    const allOk = known.length && right === known.length && known.length === s.items.length;
    const open = (a.open && a.open[si]) || !allOk;
    const head = `<div class="hwm-ex"><span>${escapeHtml(s.title || "Exercise")}</span><span class="hwm-sc${allOk ? "" : " some"}">${right} / ${known.length}</span></div>`;
    if (!open) return `<div class="hwm-sec">${head}<button type="button" class="hwm-link" data-hwm-sec="${si}">All correct ✓ – show the answers</button></div>`;
    return `<div class="hwm-sec">${head}${s.items.map((it, ii) => `<div class="hwm-q ${it.ok === true ? "ok" : it.ok === false ? "no" : "un"}" data-hwm-flip="${si}.${ii}" role="button" tabindex="0">
      <span class="mk">${it.ok === true ? "✓" : it.ok === false ? "✗" : "?"}</span>
      <span>${escapeHtml(it.n ? it.n + " " : "")}${escapeHtml(it.q || "")} → <b class="ans">${escapeHtml(it.given || "(nothing)")}</b>${it.ok === false && it.correct ? ` <span class="fix">${escapeHtml(it.correct)}</span>` : ""}${it.ok === null ? ` <span class="hwm-muted">can't read it – tap to mark</span>` : ""}</span></div>`).join("")}</div>`;
  }).join("");
  const wr = (a.writing || []).map((w) => {
    let t = escapeHtml(w.text || "");
    (w.mistakes || []).forEach((x) => { const wrong = escapeHtml(x.wrong || ""); if (!wrong) return; const i = t.indexOf(wrong); if (i >= 0) t = t.slice(0, i) + `<mark>${wrong}</mark><span class="fixw"> ${escapeHtml(x.right || "")}</span>` + t.slice(i + wrong.length); });
    return `<div class="hwm-sec"><div class="hwm-ex"><span>✍️ ${escapeHtml(w.title || "Writing")}</span>${w.words ? `<span class="hwm-muted">${w.words} words</span>` : ""}</div>
      <div class="hwm-essay">${t}</div>${w.comment ? `<div class="hwm-muted" style="margin-top:4px">🤖 ${escapeHtml(w.comment)}</div>` : ""}</div>`;
  }).join("");
  return `<div class="hwm-ai on">
    <div class="hwm-ai-h">🤖 <b>AI pre-marked this</b>${a.usedKey ? " with the answer key" : ""}. <span class="hwm-muted">Tap a line to change ✓ / ✗.</span>${sc.total ? `<span class="hwm-tot">${sc.got} / ${sc.total}</span>` : ""}</div>
    ${a.note ? `<div class="hwm-note">⚠ ${escapeHtml(a.note)}</div>` : ""}
    ${secs}${wr}
    <div class="hwm-muted" style="margin-top:6px">AI suggests: <b>${a.suggest === "redo" ? "🔁 Redo" : "✅ Good"}</b> · its comment for the student is in the box below (change it or leave it).</div>
  </div>`;
}
// 28 Oct (owner): mark it yourself when the AI isn't on (or can't read it): tap ✓ / ~ / ✗ for each part of the
// homework and pick quick comments. They become the student's feedback; "+ add a comment" adds your own words.
const LLS_HWM_CHIPS = ["🌟 Well done!", "💪 Great effort!", "✏️ Check your spelling", "🔠 Remember capital letters", "📖 Read the instructions carefully", "🧹 Write more neatly", "🙋 Ask me in class if you're stuck"];
function llsHwmParts_() {
  const m = llsHwm; const lines = String(m.h["Description"] || "").split(/\n/).map((x) => x.trim()).filter(Boolean);
  const bul = lines.filter((x) => /^[•\-*]/.test(x)).map((x) => x.replace(/^[•\-*]\s*/, ""));
  const plain = lines.filter((x) => !/:\s*$/.test(x));
  return bul.length ? bul : plain.length ? plain.slice(0, 8) : [String(m.h["Title"] || "The homework").replace(/^[^:]*homework:\s*/i, "") || "The homework"];
}
function llsHwmMan_(sid) { const m = llsHwm; m.man = m.man || {}; return (m.man[sid] = m.man[sid] || { parts: {}, chips: [], extra: (m.partsExtra || []).slice() }); }
function llsHwmManScore_(sid) {
  const st = llsHwm && llsHwm.man && llsHwm.man[sid]; if (!st) return null;
  const v = Object.values(st.parts).filter(Boolean); return v.length ? { got: v.filter((x) => x === "ok").length, total: v.length } : null;
}
function llsHwmManSug_(sid) {
  const st = llsHwm && llsHwm.man && llsHwm.man[sid]; if (!st) return "";
  const v = Object.values(st.parts).filter(Boolean); return !v.length ? "" : v.includes("no") ? "redo" : "good";
}
function llsHwmManText_(sid) {
  const st = llsHwm && llsHwm.man && llsHwm.man[sid]; if (!st) return "";
  const parts = llsHwmParts_().concat((st.extra || [])), say = { ok: "✅ all right", some: "⚠️ some mistakes – check them", no: "❌ please do it again" };
  const lines = parts.map((p, i) => st.parts[i] ? `${p}: ${say[st.parts[i]]}` : "").filter(Boolean);
  return lines.concat(st.chips).join("\n");
}
function llsHwmManHtml_(cur) {
  const m = llsHwm; if (!cur) return "";
  const a = m.ai[cur.sid]; if (a && (a.res || a.loading)) return "";
  const st = (m.man && m.man[cur.sid]) || { parts: {}, chips: [], extra: (m.partsExtra || []).slice() };
  const parts = llsHwmParts_().concat(st.extra || []);
  const btn = (i, v, label, cls) => `<button type="button" class="hwm-pb ${cls}${st.parts[i] === v ? " on" : ""}" data-hwm-part="${i}:${v}">${label}</button>`;
  const preview = llsHwmManText_(cur.sid);
  return `<div class="hwm-man">
    <div class="hwm-man-h">✍️ <b>Mark it</b> <span class="hwm-muted">tap for each part – the student sees it</span></div>
    ${parts.map((p, i) => `<div class="hwm-part"><span class="hwm-pt">${escapeHtml(p)}</span><span class="hwm-pbs">${btn(i, "ok", "✓ Right", "ok")}${btn(i, "some", "~ Some mistakes", "some")}${btn(i, "no", "✗ Wrong", "no")}</span></div>`).join("")}
    <div class="hwm-addpart"><input type="text" id="hwmAddPart" placeholder="+ Add a part to mark, e.g. 1a, 1b, 1c" maxlength="60"><button type="button" class="hwm-link" id="hwmAddPartBtn">Add</button></div>
    <div class="hwm-qcs">${LLS_HWM_CHIPS.map((c) => `<button type="button" class="hwm-qc${st.chips.includes(c) ? " on" : ""}" data-hwm-chip="${escapeAttribute(c)}">${escapeHtml(c)}</button>`).join("")}</div>
    ${preview ? `<div class="hwm-preview"><span class="hwm-muted">The student will see:</span><br>${escapeHtml(preview).replace(/\n/g, "<br>")}</div>` : ""}
  </div>`;
}
// 30 Oct (owner): "Try this game with this lesson" – 2–3 games from the Quick activities A–Z (activities.js)
// that fit the lesson's grammar / topic. Tap one to see how to play.
const LLS_GAME_RULES = [
  [/reported|said|told/, ["Guess who said it", "Reported mingle", "Backshift or not?"]],
  [/past continuous/, ["Alibi", "Excuses, excuses!"]],
  [/past modal|must have|might have|can't have|should have|deduction|speculat/, ["Zoom in", "Agony aunt"]],
  [/present perfect|have you ever|\bever\b|for \/ since/, ["Never have I ever", "Stand up if you've ever…", "Find someone who…"]],
  [/past simple|past tense|narrative|story|stories|sequenc|connector/, ["Liar, liar!", "Chain story", "Two truths and a lie"]],
  [/used to|be used to|get used to/, ["Two truths and a lie", "Unfinished sentences"]],
  [/conditional|\bwould\b|wish/, ["Desert island", "Would you rather…?", "Unfinished sentences"]],
  [/future|going to|\bwill\b|might|predict/, ["Fortune teller", "Find someone who…"]],
  [/should|advice|problem/, ["Agony aunt"]],
  [/present continuous|right now|at the moment/, ["Mime the adverb", "Find someone who…"]],
  [/present simple|routine|habit|every day|adverbs of frequency/, ["eXpert minute", "Find someone who…", "Two truths and a lie"]],
  [/\bcan\b|ability/, ["Find someone who…", "Two truths and a lie"]],
  [/food|eat|cook|meal|restaurant|menu/, ["I went to the market…", "A to Z race"]],
  [/family|friend|relationship|parents/, ["Hot seat", "Two truths and a lie"]],
  [/travel|holiday|trip|city|place/, ["Chain story", "Would you rather…?"]],
  [/superstition|luck|lucky|sport/, ["Two truths and a lie", "Opinion corners"]],
  [/manners|rules|tidy|personality/, ["Opinion corners", "Odd one out"]],
  [/education|school|subject|exam/, ["Opinion corners", "Find someone who…"]],
  [/stereotype|men and women|men, women/, ["Debate ladder", "Opinion corners"]],
  [/imperative|instruction|command/, ["Role-play on the spot", "Whisper challenge"]],
  [/comparative|superlative/, ["Line-up", "Would you rather…?"]],
  [/question|word order|interview/, ["Hot seat", "Question tennis", "Twenty questions"]],
  [/adverb/, ["Mime the adverb"]],
  [/preposition|there is|there are|house|room/, ["Kim's game", "Picture dictation"]],
  [/gerund|infinitive|verb pattern|-ing/, ["Unfinished sentences", "Sentence auction"]],
  [/opinion|argu|debate|agree|discuss/, ["Debate ladder", "Opinion corners"]],
  [/restaurant|shop|hotel|coffee|caf|practical english|phone|order|complain/, ["Role-play on the spot"]],
  [/describ|people|appearance|personality|job|work/, ["Taboo", "Hot seat"]],
  [/revis|review|revise and check/, ["Sentence auction", "Back to the board", "Taboo"]]
];
const LLS_KID_RULES = [
  [/animal/, ["Animal charades", "Draw and guess"]],
  [/colou?r/, ["Colour touch", "I spy"]],
  [/number|time|clock|birthday/, ["What's the time, Mr Wolf?", "Bingo", "Line up!"]],
  [/body|action|imperative|verb|can\b/, ["Simon says", "Zombie freeze", "Animal charades"]],
  [/preposition|where/, ["Under the cup"]],
  [/toy|object|classroom|school/, ["Feely bag", "Kim's game (kids)"]],
  [/food|fruit|clothes|family|weather/, ["Flashcard slap", "Memory pairs"]],
  [/question|what's your|personal/, ["Ball questions", "Spin the pen"]],
  [/letter|alphabet|spell/, ["Pass the ball and spell"]],
  [/sound|phonic|rhyme/, ["Rhyme time", "Echo chant"]]
];
function llsGamesFor_(plan, cls) {
  const A = window.LLS_ACTIVITIES; if (!A || !plan) return [];
  const kids = /young/i.test(String(cls && cls.level || "")) || /^PU-/i.test(String(cls && cls.book || ""));
  const list = kids ? A.KIDS : A.ADULTS, rules = kids ? LLS_KID_RULES : LLS_GAME_RULES;
  const text = [plan.title, plan.focus, plan.id, ...Object.entries(plan.skills || {}).flat()].join(" ").toLowerCase();
  const names = [];
  rules.forEach(([re, ns]) => { if (re.test(text)) ns.forEach((n) => { if (!names.includes(n)) names.push(n); }); });
  (kids ? ["Flashcard slap", "Run and touch", "What's missing? (board)"] : ["A to Z race", "Taboo", "Back to the board"]).forEach((n) => names.push(n));
  const out = [];
  names.forEach((n) => { const g = list.find((x) => x.n === n); if (g && !out.includes(g) && out.length < 3) out.push(g); });
  return out;
}
function llsGamesHtml_(plan, cls) {
  const games = llsGamesFor_(plan, cls); if (!games.length) return "";
  llsPlayPlan = plan;
  return `<div class="start-games"><span class="start-k">🎲 Try a game with this lesson:</span>${games.map((g) => `<details class="sg-card"><summary>${escapeHtml(g.n)} <small>${escapeHtml(String(g.m || ""))} min · ${escapeHtml(g.s || "")}</small></summary>
    <div class="sg-body"><div class="muted">Fits: ${escapeHtml(g.lang || "")} · prep: ${escapeHtml(g.p || "none")}</div><ol>${(g.how || []).map((h) => `<li>${escapeHtml(h)}</li>`).join("")}</ol>${g.eg ? `<div class="sg-eg">💬 ${escapeHtml(g.eg)}</div>` : ""}${window.LLS_ACT_KITS ? LLS_ACT_KITS.kitHtml(g, escapeHtml) : ""}
    <button type="button" class="sg-play" data-sg-play="${escapeAttribute(g.n)}">▶ Play on the screen</button></div></details>`).join("")}</div>`;
}
// 10 Nov (owner): "make the games lesson ready" – ▶ Play opens the game full-screen for the class: big rules, timer,
// team scores and TODAY'S words (plan.words in lesson-plans.js: "word" or "word|banned1,banned2,banned3").
// No words in the plan yet → the teacher types a few (one line, commas) and they're remembered for that lesson on this computer.
const LLS_PLAY_CARD = /password|taboo|back to the board|charades|mime|draw and guess|pictionary|twenty questions|flashcard|hot seat|one-word|run and touch|swat|slap|backwards/i;
let llsPlayCtx = null, llsPlayPlan = null;
// The timer uses the round time in the rules ("Team guesses in 1 minute", "2 minutes: …"), otherwise the game length.
function llsPlaySecs_(g) { const m = (g.how || []).join(" ").match(/(\d+)\s*minutes?|(\d+)\s*seconds/i); return m ? (m[1] ? +m[1] * 60 : +m[2]) : (Number(g.m) || 5) * 60; }
function llsPlayWords_(plan) {
  const key = "llsPlayWords:" + (plan && plan.id || "") + ":" + (plan && plan.title || "");
  let w = (plan && plan.words) || null;
  if (!w || !w.length) { try { const v = localStorage.getItem(key); if (v) w = v.split(",").map((x) => x.trim()).filter(Boolean); } catch (_) {} }
  return { key, words: (w || []).map((x) => { const [a, b] = String(x).split("|"); return { w: a.trim(), ban: b ? b.split(",").map((y) => y.trim()).filter(Boolean) : [] }; }) };
}
function llsPlayOpen_(name) {
  const A = window.LLS_ACTIVITIES || {}; const g = [...(A.ADULTS || []), ...(A.KIDS || [])].find((x) => x.n === name); if (!g) return;
  const plan = llsPlayPlan || null;
  const W = llsPlayWords_(plan);
  llsPlayCtx = { g, plan, W, i: -1, shown: false, sc: [0, 0], left: llsPlaySecs_(g), run: false, t: null, set: 0, ans: false, done: {}, own: false };
  llsPlayCtx.set = llsPlayDefaultSet_(llsPlayCtx);
  let ov = document.getElementById("llsPlay");
  if (!ov) { ov = document.createElement("div"); ov.id = "llsPlay"; document.body.appendChild(ov); }
  llsPlayRender_();
  ov.hidden = false;
  try { if (ov.requestFullscreen) ov.requestFullscreen().catch(() => {}); } catch (_) {}
}
// 17 Nov (owner): "these games are ready to go, so they need the sentences or whatever ready for the teacher".
// Sets = today's words (if the teacher typed them) + the game's ready kit (activities-kits.js). The set that matches
// the lesson topic opens first (e.g. "Animals" bingo for an animals lesson).
function llsPlaySets_(c) {
  const sets = [];
  if (c.W.words.length) sets.push(["Today's words", c.W.words.map((w) => w.w + (w.ban.length ? "|" + w.ban.join(",") : ""))]);
  (c.g.kit || []).forEach((k) => sets.push(k));
  return sets;
}
function llsPlayDefaultSet_(c) {
  if (c.W.words.length) return 0;
  const sets = llsPlaySets_(c), p = c.plan || {};
  const text = [p.title, p.focus, p.id, ...Object.entries(p.skills || {}).flat()].join(" ").toLowerCase();
  const i = sets.findIndex(([t]) => String(t).toLowerCase().replace(/\(.*?\)/g, "").split(/[^a-z]+/).some((w) => w.length > 3 && text.includes(w.replace(/s$/, ""))));
  return i > -1 ? i : 0;
}
function llsPlayItems_(c) {
  const set = llsPlaySets_(c)[c.set];
  const P = window.LLS_ACT_KITS;
  return set ? set[1].map((x) => (P ? P.parseItem(x) : { t: String(x), a: "", ban: [] })) : [];
}
function llsPlayClose_() {
  const c = llsPlayCtx; if (c && c.t) clearInterval(c.t);
  const ov = document.getElementById("llsPlay"); if (ov) ov.hidden = true;
  try { if (document.fullscreenElement) document.exitFullscreen(); } catch (_) {}
  llsPlayCtx = null;
}
function llsPlayRender_() {
  const c = llsPlayCtx, ov = document.getElementById("llsPlay"); if (!c || !ov) return;
  const { g, plan, W } = c;
  const mm = Math.floor(c.left / 60), ss = String(c.left % 60).padStart(2, "0");
  const isCard = LLS_PLAY_CARD.test(g.n), isAZ = /a to z/i.test(g.n);
  const topic = plan ? `${plan.id ? plan.id + " · " : ""}${plan.title || ""}` : "";
  const sets = llsPlaySets_(c), items = llsPlayItems_(c), hasAns = items.some((x) => x.a);
  const setBar = `<div class="lp-sets">${sets.map(([t], k) => `<button type="button" data-lp="set:${k}" class="${k === c.set && !c.own ? "on" : ""}">${escapeHtml(t)}</button>`).join("")}<button type="button" data-lp="own" class="${c.own || !sets.length ? "on" : ""}">✏️ Your own words</button></div>`;
  const ans = (x) => (x.a ? `<span class="lp-ans${c.ans ? "" : " lp-off"}">${escapeHtml(x.a)}</span>` : "");
  let mid = "";
  if (c.own || !sets.length) mid = `<div class="lp-need">Type today's words (commas). For Taboo add banned words after |<br><input id="lpWords" placeholder="embarrassed|red,shy,face, astonished, scared stiff"><button type="button" data-lp="words">Save</button></div>`;
  else if (isAZ) mid = `<div class="lp-topic">Topic: <b>${escapeHtml(plan && plan.title || "today's lesson")}</b></div><div class="lp-az">${"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((l) => `<span>${l}</span>`).join("")}</div><div class="lp-items lp-small">${items.map((x, k) => `<button type="button" data-lp="done:${k}" class="${c.done[c.set + ":" + k] ? "lp-done" : ""}">${escapeHtml(x.t)}</button>`).join("")}</div>`;
  else if (isCard) {
    if (c.i < 0 || c.i >= items.length) mid = `<div class="lp-card lp-start">${items.length} cards ready<br><small>Press ▶ Next card</small></div>`;
    else { const w = items[c.i]; mid = c.shown ? `<div class="lp-card${w.t.length > 24 ? " lp-long" : ""}">${escapeHtml(w.t)}${w.ban.length ? `<div class="lp-ban">🚫 ${w.ban.map(escapeHtml).join(" · ")}</div>` : ""}${w.a ? `<div class="lp-cans">${ans(w)}</div>` : ""}<small>${c.i + 1} / ${items.length}</small></div>` : `<div class="lp-card lp-hidden">Card ${c.i + 1}<br><small>Tap 👁 Show when ready</small></div>`; }
  } else mid = `<div class="lp-items">${items.map((x, k) => `<button type="button" data-lp="done:${k}" class="${c.done[c.set + ":" + k] ? "lp-done" : ""}"><span>${escapeHtml(x.t)}</span>${x.ban.length ? `<small class="lp-ban">🚫 ${x.ban.map(escapeHtml).join(" · ")}</small>` : ""}${ans(x)}</button>`).join("")}</div>`;
  ov.innerHTML = `<div class="lp-wrap">
    <div class="lp-top"><div><div class="lp-name">${escapeHtml(g.n)}</div><div class="lp-sub">${escapeHtml(topic)}</div></div><button type="button" class="lp-x" data-lp="close" aria-label="Close">✕</button></div>
    <ol class="lp-how">${(g.how || []).map((h) => `<li>${escapeHtml(h)}</li>`).join("")}</ol>
    ${g.eg && !isCard ? `<div class="lp-eg">💬 ${escapeHtml(g.eg)}</div>` : ""}
    ${setBar}
    <div class="lp-mid">${mid}</div>
    <div class="lp-bar">
      <div class="lp-timer${c.left <= 10 ? " lp-low" : ""}${c.run && c.left > 0 && c.left <= 30 ? " lls-tense" : ""}">${mm}:${ss}</div>
      <button type="button" data-lp="time">${c.run ? "⏸ Pause" : "⏱ Start"}</button><button type="button" data-lp="reset">↺</button>${window.LLSTension ? `<button type="button" data-lp="mute" title="Last-30-seconds tension sound on/off">${LLSTension.muted() ? "🔇" : "🔊"}</button>` : ""}
      ${isCard && items.length && !c.own ? `<button type="button" data-lp="next">▶ Next card</button><button type="button" data-lp="show">👁 Show</button>` : ""}
      ${hasAns && !c.own ? `<button type="button" data-lp="ans">${c.ans ? "🙈 Hide answers" : "✅ Answers"}</button>` : ""}
      <div class="lp-teams">${["A", "B"].map((t, k) => `<div class="lp-team lp-t${k}"><b>Team ${t}</b><span>${c.sc[k]}</span><button type="button" data-lp="sc:${k}:1">+1</button><button type="button" data-lp="sc:${k}:-1">−1</button></div>`).join("")}</div>
    </div></div>`;
}
function llsPlayTick_() {
  const c = llsPlayCtx; if (!c) return;
  c.left = Math.max(0, c.left - 1);
  if (window.LLSTension) LLSTension.tick(c.left);
  if (!c.left) { c.run = false; clearInterval(c.t); c.t = null; llsPlayBeep_(); }
  llsPlayRender_();
}
function llsPlayBeep_() { if (window.LLSTension) { LLSTension.end(); return; } try { const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(); o.frequency.value = 880; o.connect(a.destination); o.start(); o.stop(a.currentTime + 0.6); } catch (_) {} }
document.addEventListener("click", (e) => {
  const pb = e.target.closest && e.target.closest("[data-sg-play]");
  if (pb) { e.preventDefault(); llsPlayOpen_(pb.getAttribute("data-sg-play")); return; }
  const b = e.target.closest && e.target.closest("#llsPlay [data-lp]"); if (!b || !llsPlayCtx) return;
  const c = llsPlayCtx, a = b.getAttribute("data-lp");
  if (a === "close") return llsPlayClose_();
  if (a === "time") { c.run = !c.run; if (c.run) { if (window.LLSTension) LLSTension.unlock(); if (!c.left) c.left = llsPlaySecs_(c.g); c.t = setInterval(llsPlayTick_, 1000); } else { clearInterval(c.t); c.t = null; } }
  if (a === "reset") { c.run = false; clearInterval(c.t); c.t = null; c.left = llsPlaySecs_(c.g); }
  if (a === "next") { const n = llsPlayItems_(c).length; if (n) { c.i = (c.i + 1) % n; c.shown = false; c.ans = false; } }
  if (a === "show") { if (c.i < 0) c.i = 0; c.shown = !c.shown; }
  if (a === "ans") c.ans = !c.ans;
  if (a === "mute" && window.LLSTension) LLSTension.toggleMute();
  if (a === "own") c.own = true;
  if (a.startsWith("set:")) { c.set = +a.slice(4); c.own = false; c.i = -1; c.shown = false; c.ans = false; }
  if (a.startsWith("done:")) { const k = c.set + ":" + a.slice(5); c.done[k] = !c.done[k]; }
  if (a.startsWith("sc:")) { const [, k, d] = a.split(":"); c.sc[+k] = Math.max(0, c.sc[+k] + Number(d)); }
  if (a === "words") { const v = (document.getElementById("lpWords") || {}).value || ""; if (v.trim()) { try { localStorage.setItem(c.W.key, v); } catch (_) {} c.W = llsPlayWords_(c.plan); c.i = -1; c.set = 0; c.own = false; } }
  llsPlayRender_();
});
document.addEventListener("keydown", (e) => {
  if (!llsPlayCtx) return;
  if (e.key === "Escape") llsPlayClose_();
  else if (e.key === "ArrowRight" && llsPlayItems_(llsPlayCtx).length) { llsPlayCtx.i = (llsPlayCtx.i + 1) % llsPlayItems_(llsPlayCtx).length; llsPlayCtx.shown = false; llsPlayCtx.ans = false; llsPlayRender_(); }
  else if (e.key === " " && document.activeElement && document.activeElement.id !== "lpWords") { e.preventDefault(); llsPlayCtx.shown = !llsPlayCtx.shown; if (llsPlayCtx.i < 0) llsPlayCtx.i = 0; llsPlayRender_(); }
});
function llsHwmRec_(sid) {
  const m = llsHwm;
  let rec = (llsLesson.status || []).find((r) => String(r["Homework ID"] || "") === m.hwId && String(r["Student ID"] || "").trim() === sid);
  if (!rec) { rec = { "Homework ID": m.hwId, "Student ID": sid }; llsLesson.status.push(rec); }
  return rec;
}
// Good = done and fine · Redo = they must do it again (they get a reminder in the app) · Not done.
function llsHwmSave_(sid, kind, comment) {
  const m = llsHwm; if (!m) return;
  const rec = llsHwmRec_(sid);
  if (kind === "good" || kind === "redo") {
    const a = m.ai[sid] && m.ai[sid].res, sc = a ? llsHwmAiScore_(a) : llsHwmManScore_(sid);
    const mark = (kind === "good" ? "✅ Good" : "🔁 Redo") + (sc && sc.total ? ` · ${sc.got}/${sc.total}${a ? "" : " parts right"}` : "");
    if (!a) comment = [llsHwmManText_(sid), comment].filter(Boolean).join("\n");
    Object.assign(rec, { Status: "Done", Mark: mark, Feedback: comment || String(rec["Feedback"] || "") });
    llsQueueSave("homework mark", { action: "markHomeworkFeedback", homeworkId: m.hwId, studentId: sid, mark, feedback: String(rec["Feedback"] || "") });
    if (kind === "redo") {
      const notes = "Reminder – please do it again and hand it in";
      Object.assign(rec, { Status: "Not started", Notes: notes });
      llsQueueSave("homework redo", { action: "markHomeworkStatus", homeworkId: m.hwId, studentId: sid, status: "Not started", notes });
    }
  } else {
    Object.assign(rec, { Status: "Not started", Notes: "Not done" });
    llsQueueSave("homework ticks", { action: "markHomeworkStatus", homeworkId: m.hwId, studentId: sid, status: "Not started", notes: "Not done" });
  }
  m.done++;
}
// 21 Oct: one homework card (who handed it in · open their work · mark · feedback · remind). Used for this lesson's
// homework AND for older homework still open.
function llsHwCardHtml_(h, ctx) {
  const { students, cls, from } = ctx;
    const id = String(h["Homework ID"]);
    const set = String(h["Assigned Date"] || h["Created At"] || "").slice(0, 10);
    const due = String(h["Due Date"] || "").slice(0, 10);
    const fmt = (iso) => iso ? new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "2-digit" }) : "";
    const f = llsHwFileCounts_(id, from);
    // The answer key of the lesson the homework was set in.
    const entry = (llsLesson.entries || []).find((e) => String(e.lessonDate || "").slice(0, 10) === set);
    const code = entry ? llsPlanCode_(entry.unit) : "";
    const plan = cls && code ? llsPlansFor_(cls).find((x) => x.id === code) : null;
    const key = plan ? llsPlanUrl_(plan, "key") : "";
    const recs = students.map((st) => {
      const sid = String(st["Student ID"] || "").trim();
      const rec = (llsLesson.status || []).find((r) => String(r["Homework ID"] || "") === id && String(r["Student ID"] || "").trim() === sid);
      const work = from.files.filter((x) => x.kind === "Work" && x.homeworkId === id && x.studentId === sid);
      return { st, sid, rec, v: llsHwCheckValue_(rec), sent: work.length, work };
    });
    // 20 Oct (owner): open the lesson → see straight away who handed it in → open their work → give feedback there.
    recs.sort((a, b) => (b.sent ? 2 : b.v ? 1 : 0) - (a.sent ? 2 : a.v ? 1 : 0));
    const done = recs.filter((r) => ["correct", "mistakes", "done"].includes(r.v)).length;
    const remind = recs.filter((r) => !r.v || r.v === "not" || r.v === "forgot").filter((r) => !r.sent);
    return `<div class="hwc${ctx.older ? " hwc-older" : ""}">
      <div class="hwc-head">
        <div class="hwc-title"><b>${escapeHtml(String(h["Title"] || "Homework"))}</b>
          <small>Set ${escapeHtml(fmt(set))}${due ? " · due " + escapeHtml(fmt(due)) : ""} · ${done} of ${recs.length} done</small></div>
        <div class="hwc-acts">
          ${f.teacher ? `<button type="button" class="row-action" data-lhw-files="${escapeAttribute(id)}">📎 Exercise file</button>` : ""}
          ${key ? `<a class="row-action" href="${escapeAttribute(key)}" target="_blank" rel="noopener">🔑 Answer key</a>` : ""}
          ${f.students ? `<button type="button" class="row-action${f.toMark ? " has-new" : ""}" data-lhw-mark="${escapeAttribute(id)}">📥 Their work (${f.students})${f.toMark ? " · " + f.toMark + " to mark" : ""}</button>` : ""}
          ${remind.length ? `<button type="button" class="row-action hwc-remind" data-hwc-remind="${escapeAttribute(id)}" data-hwc-who="${escapeAttribute(remind.map((r) => r.sid).join(","))}" title="They see a reminder in the app">⏰ Remind (${remind.length})</button>` : ""}
        </div>
      </div>
      <div class="hwc-what"><span>📋 What was set:</span> ${h["Description"] ? escapeHtml(String(h["Description"])).replace(/\n/g, "<br>") : escapeHtml(String(h["Title"] || ""))}</div>
      <div class="hwc-rows">${recs.map((r) => {
        // 22 Oct (owner): one simple line per student – name · where it is · file · ONE drop-down.
        const ticked = r.rec && String(r.rec["Status"] || "") === "Done";
        const day = (x) => x ? new Date(x + "T12:00:00").toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit" }) : "";
        const when = r.rec && r.rec["Completed Date"] ? " " + escapeHtml(day(String(r.rec["Completed Date"]).slice(0, 10))) : "";
        const late = due && due < (byId("lessonDate")?.value || "");
        const state = r.sent ? `<span class="hwc-in in">📥 Handed in${when}</span>`
          : ticked ? `<span class="hwc-in tick">✓ Done in the app${when}</span>`
          : r.v === "not" || r.v === "forgot" ? `<span class="hwc-in no">✗ ${r.v === "forgot" ? "Bring next time" : "Not done"}</span>`
          : `<span class="hwc-in ${late ? "late" : "no"}">⏳ Still due${due ? " · due " + escapeHtml(day(due)) : ""}</span>`;
        const rem = /^reminder/i.test(String((r.rec && r.rec["Notes"]) || "")) ? `<span class="hwc-in rem">⏰ reminded</span>` : "";
        const fb = String((r.rec && r.rec["Feedback"]) || "");
        const file = r.work.map((w, k) => `<button type="button" class="row-action hwc-open" data-hwc-open="${escapeAttribute(w.fileId)}">👀 File${r.work.length > 1 ? " " + (k + 1) : ""}</button>`).join("") || `<span class="hwc-nofile">no file</span>`;
        return `<div class="hwc-line">
        <span class="hwc-name">${escapeHtml(llsStudentName(r.st))}</span>
        <span class="hwc-state">${state}${rem}</span>
        <span class="hwc-file">${file}</span>
        <select data-hwc="${escapeAttribute(id)}" data-hwc-st="${escapeAttribute(r.sid)}" class="hwc-sel${r.v ? " set v-" + r.v : ""}" aria-label="${escapeAttribute(llsStudentName(r.st))}: homework">
          ${r.v ? "" : `<option value="" selected>Mark it…</option>`}
          ${r.v === "done" ? `<option value="done" selected>Done – to mark</option>` : ""}
          ${LLS_HWC_OPTS.map(([v, t]) => `<option value="${v}"${r.v === v ? " selected" : ""}>${t}</option>`).join("")}
        </select>
        ${r.sent || ticked || fb ? `<input type="text" class="hwc-fb" maxlength="300" data-hwc-fb="${escapeAttribute(id)}" data-hwc-st="${escapeAttribute(r.sid)}" value="${escapeAttribute(fb)}" placeholder="Feedback (optional) – the student sees it in the app" aria-label="Feedback for ${escapeAttribute(llsStudentName(r.st))}">` : ""}</div>`;
      }).join("")}</div>
    </div>`;
}
function llsBindHwCards_(box) {
  const rerender = () => llsRenderHwCheck_();
  box.querySelectorAll("[data-hwc-remind]").forEach((b) => b.addEventListener("click", () => {
    const hwId = b.dataset.hwcRemind, sids = String(b.dataset.hwcWho || "").split(",").filter(Boolean);
    const today = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit" });
    const notes = `Reminder ${today} – please finish it and hand it in`;
    sids.forEach((sid) => {
      let rec = (llsLesson.status || []).find((r) => String(r["Homework ID"] || "") === hwId && String(r["Student ID"] || "").trim() === sid);
      if (!rec) { rec = { "Homework ID": hwId, "Student ID": sid }; llsLesson.status.push(rec); }
      Object.assign(rec, { Status: "Not started", Notes: notes });
      llsQueueSave("homework reminder", { action: "markHomeworkStatus", homeworkId: hwId, studentId: sid, status: "Not started", notes });
    });
    showToast(`Reminder sent to ${sids.length} student${sids.length > 1 ? "s" : ""} – they see it in the app.`, "success");
    rerender();
  }));
  const useLesson = () => { llsHomeworkCache = { classId: llsLesson.classId, homework: llsLesson.homework, status: llsLesson.status, files: llsLesson.files || [], fromLesson: true }; };
  box.querySelectorAll("[data-lhw-files]").forEach((b) => b.addEventListener("click", () => { useLesson(); llsOpenHwFiles(b.dataset.lhwFiles); }));
  box.querySelectorAll("[data-lhw-mark]").forEach((b) => b.addEventListener("click", () => { useLesson(); openHomeworkStatusModal(b.dataset.lhwMark); }));
  box.querySelectorAll("[data-hwc-open]").forEach((b) => b.addEventListener("click", () => llsOpenFile_(b.dataset.hwcOpen)));
  box.querySelectorAll("[data-hwc-fb]").forEach((inp) => inp.addEventListener("change", () => {
    const hwId = inp.dataset.hwcFb, sid = inp.dataset.hwcSt, feedback = inp.value.trim();
    let rec = (llsLesson.status || []).find((r) => String(r["Homework ID"] || "") === hwId && String(r["Student ID"] || "").trim() === sid);
    if (!rec) { rec = { "Homework ID": hwId, "Student ID": sid }; llsLesson.status.push(rec); }
    Object.assign(rec, { Status: "Done", Feedback: feedback });
    llsQueueSave("homework feedback", { action: "markHomeworkFeedback", homeworkId: hwId, studentId: sid, mark: String(rec["Mark"] || ""), feedback });
    showToast("Feedback saved – the student sees it in the app.", "success");
  }));
  box.querySelectorAll("[data-hwc]").forEach((sel) => sel.addEventListener("change", () => {
    const hwId = sel.dataset.hwc, sid = sel.dataset.hwcSt, v = sel.value;
    if (!v || v === "done") return;
    let rec = (llsLesson.status || []).find((r) => String(r["Homework ID"] || "") === hwId && String(r["Student ID"] || "").trim() === sid);
    if (!rec) { rec = { "Homework ID": hwId, "Student ID": sid }; llsLesson.status.push(rec); }
    if (v === "correct" || v === "mistakes") {
      const mark = v === "correct" ? "All correct" : "Some mistakes";
      Object.assign(rec, { Status: "Done", Mark: mark });
      llsQueueSave("homework mark", { action: "markHomeworkFeedback", homeworkId: hwId, studentId: sid, mark, feedback: String(rec["Feedback"] || "") });
    } else {
      const notes = v === "forgot" ? "Forgot – bring it next time" : "Not done";
      Object.assign(rec, { Status: "Not started", Notes: notes });
      llsQueueSave("homework ticks", { action: "markHomeworkStatus", homeworkId: hwId, studentId: sid, status: "Not started", notes });
    }
    rerender();
  }));
}

// "How did they do?" lives at the start of the attendance note: "[Good] note".
function llsSplitRating(notes) {
  const m = String(notes || "").match(/^\[(Excellent|Good|OK|Needs support)\]\s*/);
  return { rating: m ? m[1] : "", note: m ? String(notes).slice(m[0].length) : String(notes || "") };
}
function llsJoinRating(rating, note) {
  return [rating ? `[${rating}]` : "", note].filter(Boolean).join(" ");
}

function llsLessonCount() {
  const rows = [...document.querySelectorAll("#lessonRegister .reg-row")];
  const here = rows.filter((r) => ["Present", "Late"].includes(r.dataset.status)).length;
  const el = byId("lessonRegCount");
  if (el) el.textContent = rows.length ? `${here}/${rows.length} here` : "";
}

async function llsChangeLessonUnit(step) {
  const cls = llsLessonClasses().find((c) => c.id === llsLesson.classId);
  if (!cls) return;
  const current = Number(cls.currentUnit) || 0;
  const maxUnit = (window.LLS_COURSES && LLS_COURSES[cls.book] && LLS_COURSES[cls.book].unitCount) || 12;
  const next = Math.max(1, Math.min(maxUnit, current + step));
  if (next === current) return;
  try {
    llsQueueSave(`${cls.name} unit`, { action: "updateClass", classId: cls.id, fields: { "Current Unit": String(next) } });
    cls.currentUnit = String(next);
    saveState();
    byId("lessonUnitValue").textContent = next;
    llsRenderHwSuggest(cls); llsRenderHwIdeas();
    llsRenderSkills();
    if (/^\d+$/.test(value("lessonUnitPage")) || !value("lessonUnitPage")) setValue("lessonUnitPage", String(next));
    showToast(`${cls.name} is now on unit ${next}. Practice in the app follows it.`, "success");
  } catch (error) {
    showToast(error.message || "Could not change the unit.", "error");
  }
}

const LLS_NOBODY_CAME = "No lesson: all students absent.";
function llsStoppedNumber_() {
  const number = Number(value("lessonStopSlide"));
  return Number.isInteger(number) && number >= 1 && number <= 400 ? number : 0;
}
function llsStopLine_() {
  if (value("lessonProgress") !== "stop") return "";
  const n = llsStoppedNumber_();
  // 19 Oct (owner): page numbers too – not all courses have slides yet.
  return n > 0 ? `⏸ Stopped at ${value("lessonStopKind") === "page" ? "page" : "slide"} ${n}` : "";
}
async function llsSaveLesson() {
  const cls = llsLessonClasses().find((c) => c.id === llsLesson.classId);
  const date = byId("lessonDate")?.value || "";
  if (!cls || !date) { showToast("Choose a class and date.", "error"); return; }
  const specialOn = byId("lessonSpecialOn")?.checked;
  const specialTitle = value("lessonSpecialTitle").trim();
  if (specialOn && !specialTitle) {
    showToast("Give the special lesson a name (e.g. Halloween), or untick ⭐ Special lesson.", "error");
    byId("lessonSpecialTitle")?.focus();
    return;
  }
  // 5 Oct: Teacher's choice needs a title and a clear description (it counts like a book lesson).
  const choiceOn = !specialOn && llsChoiceOn();
  // 11 Oct (Helen): the title is optional – if empty, use the first skill ticked (e.g. "Grammar: past simple").
  const choiceTitle = value("lessonChoiceTitle").trim() || (() => {
    const first = LLS_SKILLS.find((sk) => llsSkillState[sk.k]?.on);
    const topic = first ? String(llsSkillState[first.k].topic || "").trim() : "";
    return first ? (topic ? `${first.k}: ${topic}` : first.k).slice(0, 60) : "Teacher's choice";
  })();
  const choiceLinks = value("lessonChoiceLinks").split(/\n+/).map((x) => x.trim()).filter(Boolean);
  if (false && choiceOn && !choiceTitle) {
    showToast("Give your lesson a title (e.g. Cambridge B1 Listening Part 1).", "error");
    byId("lessonChoiceTitle")?.classList.add("needs");
    byId("lessonChoiceTitle")?.focus();
    return;
  }
  byId("lessonChoiceTitle")?.classList.remove("needs");

  // Required (owner, 27 Sept): a rating for every student who was there,
  // and "What we did" (filled automatically for a special lesson).
  const rowEls = [...document.querySelectorAll("#lessonRegister .reg-row")];
  // 6 Oct (owner): if every student is absent/excused there was no lesson to describe, so don't
  // demand skills / "What we did" – save the register only, marked "nobody came".
  const nobodyHere = rowEls.length > 0 && !rowEls.some((r) => ["Present", "Late"].includes(r.dataset.status || "Present"));
  if (nobodyHere && !specialOn && !choiceOn && !llsLesson.skipNobodyConfirm && !window.confirm("Everyone is marked absent. Save the register as \"nobody came\" (no lesson taught)?")) return;
  const unrated = rowEls.filter((r) => ["Present", "Late"].includes(r.dataset.status) && !r.querySelector(".reg-rating")?.value);
  rowEls.forEach((r) => r.classList.toggle("needs", unrated.includes(r)));
  // 30 Sept: normal lessons need at least one skill ticked, each with a topic.
  const skillBox = byId("lessonSkills");
  const ticked = LLS_SKILLS.filter((s) => llsSkillState[s.k]?.on);
  const noTopic = ticked.filter((s) => !String(llsSkillState[s.k].topic || "").trim());
  byId("lessonSkillText")?.classList.toggle("needs", noTopic.length > 0);
  const needSkill = !specialOn && !nobodyHere && !ticked.length;
  skillBox?.classList.toggle("needs", needSkill);
  // 25 Nov (owner): teachers write the book pages they did (classes teaching from the book, no slides).
  const pagesDone = String((llsHasPlans_() ? llsLesson.pagesDone : (byId("lessonUnitPageField")?.hidden ? "" : value("lessonPagesDone"))) || "").trim();
  const doneText = [...llsSkillLines(llsSkillState), choiceOn ? LLS_CHOICE_MARK + choiceTitle : "", pagesDone ? LLS_PAGES_MARK + pagesDone : "", value("lessonDone").trim()].filter(Boolean).join("\n") || (specialOn ? specialTitle + " lesson" : nobodyHere ? LLS_NOBODY_CAME : "");
  const needDone = false; // 11 Oct (Helen): the skills + topics already say what was done; no extra description required
  const tracksCoursebook = !specialOn && !choiceOn && !nobodyHere;
  if (tracksCoursebook && value("lessonProgress") === "stop" && !llsStoppedNumber_()) {
    const kind = value("lessonStopKind") === "page" ? "book page" : "slide";
    showToast(`Enter a whole ${kind} number from 1 to 400 (What did you teach? · Did you finish it?).`, "error");
    (byId("planStopSlide") || byId("lessonStopSlide"))?.focus();
    return;
  }
  byId("lessonDone")?.classList.toggle("needs", needDone);
  const errBox = byId("lessonSaveErrors");
  if (unrated.length || needSkill || (noTopic.length && !nobodyHere) || needDone) {
    // 6 Oct (owner): say exactly what is missing, in a box that stays on screen, and jump to it.
    const missing = [];
    if (unrated.length) missing.push(`<b>${document.querySelector("[data-step-reg]")?.textContent || 2} · Register</b>: choose "How did they do?" for ${unrated.map((r) => escapeHtml(r.querySelector(".reg-name")?.textContent || "")).join(", ")}.`);
    if (needSkill) missing.push(`<b>${document.querySelector("[data-step-teach]")?.textContent || 3} · What did you teach in the lesson?</b> Skills: tap at least one: Grammar, Vocabulary, Reading…`);
    if (noTopic.length && !nobodyHere) missing.push(...noTopic.map((s) => `<b>${escapeHtml(s.k)}</b>: in Lesson details, write the topic after "${escapeHtml(s.k)}:" (e.g. ${escapeHtml(s.k === "Games & songs" ? "animals bingo" : s.k === "Grammar" ? "past simple" : s.k === "Vocabulary" ? "clothes" : "the topic you covered")}) – or untick ${escapeHtml(s.k)}.`));
    if (needDone) missing.push(`<b>What exactly did you do?</b> Write at least a couple of clear lines (activities in order).`);
    if (errBox) { errBox.innerHTML = `<strong>⚠ Not saved yet – please fix:</strong><ul>${missing.map((m) => `<li>${m}</li>`).join("")}</ul>`; errBox.hidden = false; }
    showToast(`Not saved yet: ${missing.length} thing${missing.length === 1 ? "" : "s"} to fix (see the red box above the Save button).`, "error");
    if (needSkill || (noTopic.length && !nobodyHere)) { const w = byId("lessonSkillsWrap"); if (w) w.open = true; }
    const target = unrated[0]?.querySelector(".reg-star") || (noTopic.length && !nobodyHere ? byId("lessonSkillText") : null) || (needSkill ? byId("lessonSkills")?.querySelector(".sk-check input") : null) || (needDone ? byId("lessonDone") : null);
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
    target?.focus({ preventScroll: true });
    return;
  }
  if (errBox) { errBox.hidden = true; errBox.innerHTML = ""; }

  const rows = rowEls.map((r) => ({
    studentId: r.dataset.student,
    status: r.dataset.status || "Present",
    // 28 Sept: a rating only counts for students who were there.
    notes: llsJoinRating(["Present", "Late"].includes(r.dataset.status || "Present") ? (r.querySelector(".reg-rating")?.value || "") : "", r.querySelector(".reg-note")?.value.trim() || "")
  }));
  // 15 Oct (owner): "No homework today" in step 4 means no homework and no question.
  const hwNone = value("lessonHwSet") === "none";
  const hwTitle = hwNone ? "" : value("lessonHwTitle").trim();
  // 11 Oct (owner): homework is never forgotten by accident – ask once if the box is empty
  // (not when nobody came, and not when re-saving a lesson that already has homework).
  const ownSaved = llsLesson.entries.find((e) => e.lessonDate === date);
  if (!hwTitle && !hwNone && !nobodyHere && !(ownSaved && ownSaved.homeworkSet) && byId("lessonHwSetNow")?.hidden !== false) { // 11 Oct (owner): homework for ALL groups, every lesson
    const ok = window.confirm("No homework for this class " + llsDayInfo_().on + "?\n\nOK = save without homework\nCancel = go back and add homework (step 4)");
    if (!ok) { const pk = byId("lessonHwPick"); const hw = pk && !pk.hidden ? pk : byId("lessonHwTitle"); hw?.scrollIntoView({ behavior: "smooth", block: "center" }); hw?.focus({ preventScroll: true }); return; }
  }
  const note = {
    // nobody came: no unit, so the lesson plan isn't marked as taught
    unit: specialOn ? LLS_SPECIAL_PREFIX + specialTitle : choiceOn ? LLS_CHOICE_UNIT : nobodyHere && !ticked.length ? "" : value("lessonUnitPage").trim(),
    whatWeDid: doneText,
    notes: [tracksCoursebook ? llsStopLine_() : "", value("lessonNotes").trim(), choiceOn && choiceLinks.length ? LLS_MATERIALS_MARK + "\n" + choiceLinks.join("\n") : ""].filter(Boolean).join("\n")
  };
  const own = llsLesson.entries.find((e) => e.lessonDate === date);
  const homeworkSet = hwTitle || (own ? own.homeworkSet : "");
  const session = llsGetTeacherSession();
  const rid = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : `r${Date.now()}${Math.random().toString(36).slice(2)}`;

  const steps = [];
  if (rows.length) steps.push({ what: "register", body: { action: "saveAttendance", classId: cls.id, lessonDate: date, rows, requestId: rid() } });
  if (hwTitle) steps.push({ what: "homework", body: { action: "createHomework", classId: cls.id, teacherId: session?.teacherId || "", title: hwTitle, description: value("lessonHwText").trim(), assignedDate: date, dueDate: value("lessonHwDue"), requestId: rid() } });
  // 2 Oct: files chosen for this homework go up once Google gives it a number.
  const hwFiles = Array.from(byId("lessonHwFiles")?.files || []);
  const hwRequestId = hwTitle && hwFiles.length ? steps[steps.length - 1].body.requestId : "";
  steps.push({ what: "notes", body: { action: "saveLessonLog", classId: cls.id, lessonDate: date, ...note, homeworkSet, requestId: rid() } });

  // A newer save of the same lesson replaces one still waiting to be sent
  // (the homework part is kept, so it is never lost).
  const box = llsOutboxLoad();
  const older = box.filter((j) => j.classId === cls.id && j.date === date && !j.sending);
  older.forEach((j) => j.steps.filter((st) => st.what === "homework" && !st.done).forEach((st) => steps.splice(1, 0, st)));
  const next = box.filter((j) => !older.includes(j));
  next.push({ id: rid(), classId: cls.id, className: cls.name, date, rows, note: { ...note, homeworkSet }, steps, createdAt: Date.now(), tries: 0 });
  if (!llsOutboxSave(next)) {
    showToast("Lesson not saved: this browser couldn't store it. Keep this page open and try saving again.", "error");
    return;
  }
  if (hwRequestId) llsPendingHwFiles[hwRequestId] = { files: hwFiles, classId: cls.id };
  // Photos/files of the materials go up now (they are linked by class + date, not by the log row).
  const choiceFiles = choiceOn ? Array.from(byId("lessonChoiceFiles")?.files || []) : [];
  if (choiceFiles.length) {
    if ((window.llsServerVersion || 0) >= 32) llsUploadLessonFiles_(cls.id, date, choiceFiles);
    else showToast("Photos need Apps Script V32 (ask the office). Your lesson, links and description are saved.", "info");
    const fi = byId("lessonChoiceFiles"); if (fi) fi.value = ""; llsChoiceFilesPicked_();
  }

  // Update the screen now, without waiting for Google.
  llsLesson.entries = [{ lessonDate: date, teacherName: session?.name || "", unit: note.unit, whatWeDid: note.whatWeDid, homeworkSet, notes: note.notes }, ...llsLesson.entries.filter((e) => e.lessonDate !== date)];
  // A cancelled lesson that took place after all: saving it replaces the cancellation.
  if (llsIsCancelled(cls.id, date)) { delete llsCancelled[cls.id + "|" + date]; llsCancelStore_(); llsAfterCancelChange_(); }
  llsRenderLessonLogList(byId("lessonHistory"), llsLesson.entries);
  if (hwTitle) {
    llsLesson.homework = [{ Title: hwTitle, Description: value("lessonHwText").trim(), "Assigned Date": date, "Due Date": value("lessonHwDue"), "Created At": new Date().toISOString() }, ...llsLesson.homework];
    llsLesson.hwAnother = false;
    llsRenderLessonHomework(rows.length);
    setValue("lessonHwTitle", ""); setValue("lessonHwText", "");
    delete llsWbState.lessonWbBox; llsLessonWb_();
    if (byId("lessonHwFiles")) { byId("lessonHwFiles").value = ""; llsLessonFilesPicked_(); }
  }
  const savedBtn = byId("lessonSaveButton");
  if (savedBtn) {
    savedBtn.textContent = "✓ Saved on this device";
    savedBtn.classList.add("is-saved");
    savedBtn.disabled = true;
    setTimeout(() => { savedBtn.textContent = "💾 Save lesson"; savedBtn.classList.remove("is-saved"); savedBtn.disabled = false; }, 4000);
  }
  showToast(`✓ ${cls.name} saved on this device. It's being sent to Google in the background: you can go to your next class.`, "success");
  llsRenderLessonPicker();
  llsPaintLessonState();
  llsOutboxRun();
  // 9 Oct (owner): after saving, go back to the top so it's clear the lesson is done and the next class can be chosen.
  try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (_) { window.scrollTo(0, 0); }
}

/* ---------- Lesson outbox (27 Sept) ----------
   Saving a lesson used to wait for three slow Google calls (up to 1–2
   minutes). Now the lesson is kept on this device first ("lls_outbox"),
   then sent in the background, retrying until Google confirms. Each part
   carries a receipt number, so a re-send never saves twice (Apps Script V25). */
const LLS_OUTBOX_KEY = "lls_outbox";
let llsOutboxBusy = false;
let llsOutboxTimer = null;

function llsOutboxLoad() {
  try { return JSON.parse(localStorage.getItem(LLS_OUTBOX_KEY) || "[]") || []; } catch (_) { return []; }
}
function llsOutboxSave(list) {
  try {
    localStorage.setItem(LLS_OUTBOX_KEY, JSON.stringify(list));
  } catch (_) {
    return false;
  }
  llsOutboxPaint();
  return true;
}
function llsOutboxFor(classId, date) {
  return llsOutboxLoad().find((j) => j.classId === classId && j.date === date) || null;
}

function llsOutboxPaint() {
  const box = llsOutboxLoad();
  let pill = byId("lessonOutbox");
  const bar = document.querySelector(".lesson-save-bar");
  if (!pill && bar) {
    pill = document.createElement("button");
    pill.type = "button";
    pill.id = "lessonOutbox";
    pill.className = "outbox-pill";
    pill.addEventListener("click", () => { llsOutboxRun(true); llsSaveQRun(true); });
    bar.prepend(pill);
  }
  let top = byId("topOutbox");
  const actions = document.querySelector(".topbar-actions");
  if (!top && actions) {
    top = document.createElement("button");
    top.type = "button";
    top.id = "topOutbox";
    top.className = "outbox-pill in-topbar";
    top.addEventListener("click", () => { llsOutboxRun(true); llsSaveQRun(true); });
    actions.insertBefore(top, actions.firstChild);
  }
  const failed = box.filter((j) => j.error);
  const queue = typeof llsSaveQLoad === "function" ? llsSaveQLoad() : [];
  const qFailed = queue.filter((j) => j.error);
  const count = box.length + queue.length;
  let text = "";
  if (failed.length) text = `⚠ ${failed.length === 1 ? failed[0].className + " " + failed[0].date : failed.length + " lessons"} not sent: ${failed[0].error}. Tap to retry`;
  else if (qFailed.length) text = `⚠ ${qFailed.length === 1 ? qFailed[0].label : qFailed.length + " changes"} not sent: ${qFailed[0].error}. Tap to retry`;
  else if (box.length && !queue.length) text = `⏳ Sending ${box.length === 1 ? box[0].className : box.length + " lessons"} to Google…`;
  else if (count === 1) text = `⏳ Sending ${queue[0].label} to Google…`;
  else if (count) text = `⏳ Sending ${count} changes to Google…`;
  [pill, top].forEach((el) => {
    if (!el) return;
    el.hidden = !count;
    el.textContent = text;
    el.classList.toggle("is-error", Boolean(failed.length || qFailed.length));
  });
  llsPaintLessonState();
}

async function llsOutboxRun(manual) {
  clearTimeout(llsOutboxTimer);
  if (llsOutboxBusy) return;
  if (!sessionStorage.getItem(LLS_ADMIN_TOKEN_KEY)) return; // resumes after login
  llsOutboxBusy = true;
  try {
    // 30 Sept: work from a snapshot but always write through llsOutboxPatch_,
    // which re-reads the list first, so a lesson saved while another is being
    // sent is never overwritten.
    const box = llsOutboxLoad();
    for (const job of box) {
      if (job.error && !manual) continue;
      if (!llsOutboxLoad().some((j) => j.id === job.id)) continue; // replaced by a newer save
      job.sending = true; job.error = ""; llsOutboxPatch_(job);
      let problem = "";
      // 30 Sept (Apps Script V27): the whole lesson in ONE call instead of
      // three. Older Apps Script answers "Unknown mutation action": then the
      // parts are sent one by one as before.
      const combined = llsCombinedLessonBody_(job);
      if (combined) {
        try {
          const res = await llsApiPost(combined);
          const hwStep = job.steps.find((st) => st.what === "homework");
          if (hwStep && res && res.homework && res.homework.homeworkId) llsAfterHomeworkSaved_(hwStep.body.requestId, res.homework.homeworkId);
          job.steps.forEach((st) => { st.done = true; });
          llsOutboxPatch_(job);
        } catch (e) {
          // Apps Script before V27: "Unknown mutation action" (office) or
          // "Teachers can't do that" (teacher login, action not on its list).
          if (/Unknown mutation action|Teachers can't do that/i.test(e?.message || "")) {
            window.llsNoSaveLesson = true;
          } else if (e && (e.transport || e.uncertain || /didn't answer|didn't confirm|no connection|HTTP/i.test(e.message || ""))) {
            problem = "retry";
          } else {
            problem = e?.message || "error";
          }
        }
      }
      for (const step of job.steps) {
        if (problem) break;
        if (step.done) continue;
        try {
          const res = await llsApiPost(step.body);
          if (step.what === "homework" && res && res.homeworkId) llsAfterHomeworkSaved_(step.body.requestId, res.homeworkId);
          step.done = true;
          llsOutboxPatch_(job);
        } catch (e) {
          if (e && (e.transport || e.uncertain || /didn't answer|didn't confirm|no connection|HTTP/i.test(e.message || ""))) { problem = "retry"; }
          else problem = e?.message || "error";
          break;
        }
      }
      job.sending = false;
      job.tries = (job.tries || 0) + 1;
      if (!problem) {
        llsSavedRemember(job);
        llsOutboxSave(llsOutboxLoad().filter((j) => j.id !== job.id));
        if (llsIsCurrentLesson(job)) llsAttendanceLoadedKey = "";
        llsRenderLessonPicker();
        showToast(`✓ ${job.className} (${job.date}) is safely in Google Sheets.`, "success");
      } else if (problem === "retry") {
        llsOutboxPatch_(job);
        break; // Google is slow or unreachable: try again later
      } else {
        job.error = problem === "UNAUTHORIZED" ? "please log in again" : problem;
        llsOutboxPatch_(job);
      }
    }
  } finally {
    llsOutboxBusy = false;
    const left = llsOutboxLoad().filter((j) => !j.error);
    if (left.length) {
      const tries = Math.max(...left.map((j) => j.tries || 0));
      llsOutboxTimer = setTimeout(() => llsOutboxRun(), Math.min(120000, 8000 * Math.max(1, tries)));
    }
  }
}

// 30 Sept: one saveLesson call for a whole outbox job (register + homework
// + notes). Its receipt number is kept with the job, so sending it again
// (retry, or the "closing the page" send below) never saves twice.
function llsCombinedLessonBody_(job) {
  if (window.llsNoSaveLesson || !job || !Array.isArray(job.steps)) return null;
  if (job.steps.some((st) => st.done)) return null;
  const reg = job.steps.find((st) => st.what === "register");
  const notes = job.steps.find((st) => st.what === "notes");
  const hws = job.steps.filter((st) => st.what === "homework");
  if (!notes || hws.length > 1) return null;
  if (!job.combinedId) {
    job.combinedId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : `r${Date.now()}${Math.random().toString(36).slice(2)}`;
    const box = llsOutboxLoad();
    const same = box.find((j) => j.id === job.id);
    if (same) { same.combinedId = job.combinedId; try { localStorage.setItem(LLS_OUTBOX_KEY, JSON.stringify(box)); } catch (_) {} }
  }
  const n = notes.body, h = hws[0] && hws[0].body;
  return {
    action: "saveLesson",
    classId: job.classId,
    lessonDate: job.date,
    rows: reg ? reg.body.rows : [],
    homework: h ? { title: h.title, description: h.description, assignedDate: h.assignedDate, dueDate: h.dueDate, teacherId: h.teacherId } : null,
    log: { unit: n.unit, whatWeDid: n.whatWeDid, notes: n.notes, homeworkSet: n.homeworkSet, teacherId: n.teacherId },
    requestId: job.combinedId
  };
}

// 30 Sept: if the page is closed (or the phone switches app) while lessons
// are still waiting, hand them to Google one last time. The browser sends
// this even as the page closes. The lesson stays in the outbox until Google
// confirms it on the next visit, so nothing depends on this working.
function llsOutboxBeacon_() {
  try {
    if (!navigator.sendBeacon || window.llsNoSaveLesson) return;
    const token = sessionStorage.getItem(LLS_ADMIN_TOKEN_KEY);
    if (!token) return;
    llsOutboxLoad().filter((j) => !j.error).forEach((job) => {
      const body = llsCombinedLessonBody_(job);
      if (!body) return;
      const form = new URLSearchParams();
      form.set("action", "saveLesson");
      form.set("payload", JSON.stringify(Object.assign({}, body, { token })));
      navigator.sendBeacon(LLS_API_URL, form);
    });
  } catch (_) { /* the normal outbox still has it */ }
}

// Lesson-log entries for a class, with lessons still in the outbox on top
// (newest first, one per date).
function llsWithPendingEntries(classId, entries) {
  const pending = llsOutboxLoad().filter((j) => j.classId === classId && j.note).map((j) => ({
    lessonDate: j.date, teacherName: (llsGetTeacherSession() || {}).name || "", unit: j.note.unit || "",
    whatWeDid: j.note.whatWeDid || "", homeworkSet: j.note.homeworkSet || "", notes: j.note.notes || ""
  }));
  const dates = new Set(pending.map((e) => e.lessonDate));
  return [...pending, ...entries.filter((e) => !dates.has(e.lessonDate))]
    .sort((a, b) => String(b.lessonDate || "").localeCompare(String(a.lessonDate || "")));
}

function llsIsCurrentLesson(job) {
  return job.classId === llsLesson.classId && job.date === (byId("lessonDate")?.value || "");
}

document.addEventListener("DOMContentLoaded", () => {
  // 22 Oct (owner: "I logged in and out – the alert is still there"): after a new login, lessons and changes that
  // failed only because the session had expired are sent again automatically.
  if (sessionStorage.getItem(LLS_ADMIN_TOKEN_KEY)) {
    try {
      const box = llsOutboxLoad();
      if (box.some((j) => /log in/i.test(j.error || ""))) llsOutboxSave(box.map((j) => /log in/i.test(j.error || "") ? Object.assign(j, { error: "", sending: false }) : j));
      const q = llsSaveQLoad();
      if (q.some((j) => /log in/i.test(j.error || ""))) llsSaveQStore(q.map((j) => /log in/i.test(j.error || "") ? Object.assign(j, { error: "" }) : j));
    } catch (_) {}
  }
  llsOutboxPaint();
  setTimeout(() => { llsOutboxRun(); if (typeof llsSaveQRun === "function") llsSaveQRun(); }, 1500);
  window.addEventListener("online", () => llsOutboxRun());
  // 30 Sept: back on the page (phone unlocked, tab re-opened): send at once.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") llsOutboxRun();
    else llsOutboxBeacon_();
  });
  window.addEventListener("pagehide", llsOutboxBeacon_);
  window.addEventListener("beforeunload", (e) => {
    if (llsOutboxLoad().some((j) => !j.error)) { e.preventDefault(); e.returnValue = ""; }
  });
});

function llsInitLessonPage() {
  if (llsRole() === "teacher") llsScheduleWeekPanels_();
  const dateInput = byId("lessonDate");
  if (dateInput && !dateInput.value) dateInput.value = isoDate(new Date());
  if (!llsLesson.classId) {
    const mine = llsLessonsOn(dateInput?.value || isoDate(new Date()), Boolean(llsMyNames()));
    if (mine.length) {
      // Pre-select the lesson on now (started < 60 min ago) or the next one.
      const d = new Date(), nowMin = d.getHours() * 60 + d.getMinutes();
      const mins = (t) => { const m = String(t).match(/^(\d{1,2}):(\d{2})/); return m ? Number(m[1]) * 60 + Number(m[2]) : -1; };
      const upcoming = mine.filter((l) => mins(l.time) >= nowMin - 60);
      llsLesson.classId = (upcoming[0] || mine[mine.length - 1]).cls.id;
    }
  }
  llsRenderLessonPicker();
  llsRenderLesson();
}

document.addEventListener("DOMContentLoaded", () => {
  byId("lessonDate")?.addEventListener("change", () => { llsLesson.loadedKey = ""; llsRenderLessonPicker(); llsRenderLesson(); });
  document.addEventListener("click", (ev) => {
    if (!ev.target.closest("[data-date-today]")) return;
    const di = byId("lessonDate"); if (!di) return;
    di.value = isoDate(new Date()); di.dispatchEvent(new Event("change"));
  });
  byId("lessonSaveButton")?.addEventListener("click", llsSaveLesson);
  byId("lessonNewTest")?.addEventListener("click", () => { llsTestFromLesson = true; llsOpenNewTest(); });
  ["lessonUnitPage", "lessonDone", "lessonNotes", "lessonChoiceTitle", "lessonChoiceLinks"].forEach((id) => byId(id)?.addEventListener("input", () => { llsLesson.noteTouched = true; byId("lessonDone")?.classList.remove("needs"); }));
  byId("lessonSpecialOn")?.addEventListener("change", (e) => { llsSetSpecial(e.target.checked, value("lessonSpecialTitle")); if (e.target.checked) byId("lessonSpecialTitle")?.focus(); });
  byId("lessonSpecialTitle")?.addEventListener("input", llsMarkSpecialChip);
  document.querySelectorAll("#lessonTypeBar [data-ltype]").forEach((b) => b.addEventListener("click", () => { llsLesson.noteTouched = true; llsPickLessonType_(b.dataset.ltype); }));
  byId("lessonChoiceTitle")?.addEventListener("input", () => { llsMarkChoiceChip_(); byId("lessonChoiceTitle").classList.remove("needs"); });
  byId("lessonChoiceTitle")?.addEventListener("change", () => llsRenderSkills());
  document.querySelectorAll("#lessonChoiceChips [data-choice]").forEach((b) => b.addEventListener("click", () => { setValue("lessonChoiceTitle", b.dataset.choice); llsMarkChoiceChip_(); llsRenderSkills(); byId("lessonChoiceTitle")?.focus(); }));
  byId("lessonChoiceFiles")?.addEventListener("change", llsChoiceFilesPicked_);
  byId("lessonChoiceFiles")?.addEventListener("click", (e) => { if ((window.llsServerVersion || 0) < 32) { e.preventDefault(); llsChoiceFilesPicked_(); } });
  document.querySelectorAll("#lessonSpecialChips [data-special]").forEach((b) => b.addEventListener("click", () => { setValue("lessonSpecialTitle", b.dataset.special); llsMarkSpecialChip(); }));
  byId("lessonUnitMinus")?.addEventListener("click", () => llsChangeLessonUnit(-1));
  byId("lessonUnitPlus")?.addEventListener("click", () => llsChangeLessonUnit(1));
  byId("lessonResultsButton")?.addEventListener("click", () => llsOpenClassResults(llsLesson.classId));
  byId("lessonAllHere")?.addEventListener("click", () => {
    document.querySelectorAll("#lessonRegister .reg-row").forEach((r) => r.querySelector('.reg-btn[data-status="Present"]')?.click());
  });
});


/* =========================================================
   28 Sept — VOID A PAYMENT (never delete money records)
   Payments tab gets Status / Voided Date / Voided By / Void Reason
   (Apps Script V26 adds the columns on first use). A voided payment
   stays in the sheet, is shown crossed out, and no longer counts
   towards the balance, reports or reminders. Rows with no Status
   (everything before V26) count as Active.
   Also: every payment says which instalment it is, and the form
   warns before saving the same payment twice.
========================================================= */

function llsPaymentIsVoid(payment) {
  return /^void/i.test(String((payment && payment["Status"]) || "").trim());
}

function llsFeeRecord(feeId) {
  return (llsLiveFinanceData.fees || []).find(
    (item) => String(item["Fee ID"] || "").trim() === String(feeId || "").trim()
  ) || null;
}

function llsActivePaymentsForFee(feeId) {
  return (llsLiveFinanceData.payments || []).filter(
    (item) => String(item["Fee ID"] || "").trim() === String(feeId || "").trim() && !llsPaymentIsVoid(item)
  );
}

// Best guess for "Which payment is this?", so the office rarely has to change it.
function llsDefaultInstalment(plan, fee, paid) {
  plan = String(plan || "");
  if (/hour pack/i.test(plan)) return "Hour pack";
  if (plan === "Monthly") return "Monthly";
  if (plan === "Full payment") return "Full payment";
  if (plan === "3 instalments") {
    if (!fee) return "Instalment 1";
    let cumulative = 0;
    for (let i = 1; i <= 3; i++) {
      const amount = number(fee[`Instalment ${i} Amount`]);
      if (!(amount > 0)) continue;
      cumulative += amount;
      if (cumulative - number(paid) > 0.001) return `Instalment ${i}`;
    }
    return "Other";
  }
  return "Other";
}

function llsSetInstalmentDefault() {
  const select = byId("paymentInstalment");
  if (!select) return;
  if (paymentModalMode === "payment") {
    const feeId = value("paymentId");
    const fee = llsFeeRecord(feeId);
    const row = (state.payments || []).find((p) => p.id === feeId);
    select.value = llsDefaultInstalment(fee ? fee["Payment Plan"] : "", fee, row ? row.paid : 0);
  } else {
    select.value = llsDefaultInstalment(value("paymentPlan") || "Full payment", null, 0);
  }
}

function llsHideDuplicateWarning() {
  const box = byId("paymentDuplicateWarning");
  if (box) { box.hidden = true; box.textContent = ""; }
  const form = byId("paymentForm");
  if (form) delete form.dataset.dupOk;
  const button = form?.querySelector('button[type="submit"]');
  if (button && button.dataset.normalLabel) { button.textContent = button.dataset.normalLabel; delete button.dataset.normalLabel; }
}

function llsPaymentFormReady() {
  llsHideDuplicateWarning();
  llsSetInstalmentDefault();
}

// Returns true when it's fine to save. The first time a likely duplicate is
// found it shows a warning and asks for a second press ("Save anyway").
function llsDuplicateCheckPassed(feeId, amount, date, instalment) {
  const form = byId("paymentForm");
  const signature = [feeId, amount, date, instalment].join("|");
  if (form && form.dataset.dupOk === signature) return true;

  const matches = llsActivePaymentsForFee(feeId).filter((p) => {
    const sameAmountAndDay = Math.abs(number(p["Amount"]) - number(amount)) < 0.005 &&
      llsDateOnly(p["Payment Date"]) === date;
    const sameInstalment = /^Instalment \d$/.test(instalment) &&
      String(p["Instalment"] || "").trim() === instalment;
    return sameAmountAndDay || sameInstalment;
  });
  if (!matches.length) return true;

  const first = matches[0];
  const box = byId("paymentDuplicateWarning");
  if (box) {
    box.textContent = `Possible duplicate: ${formatMoney(number(first["Amount"]))} on ${formatDate(llsDateOnly(first["Payment Date"]))}` +
      (String(first["Instalment"] || "").trim() ? ` (${String(first["Instalment"]).trim()})` : "") +
      " is already recorded for this fee. Check before saving. If it really is a second payment, press Save anyway.";
    box.hidden = false;
  }
  const button = form?.querySelector('button[type="submit"]');
  if (button) {
    if (!button.dataset.normalLabel) button.dataset.normalLabel = button.textContent;
    button.textContent = "Save anyway";
  }
  if (form) form.dataset.dupOk = signature;
  return false;
}

let llsFeePaymentsOpenId = "";

function llsOpenFeePayments(feeId) {
  const fee = llsFeeRecord(feeId);
  if (!fee) {
    showToast("That fee record could not be found. Try refreshing.", "error");
    return;
  }
  llsFeePaymentsOpenId = feeId;
  const student = getStudent(String(fee["Student ID"] || "").trim());
  text("feePaymentsTitle", `Payments — ${getStudentName(student) || "Student"}`);
  llsRenderFeePayments();
  openModal("feePaymentsModal");
}

function llsRenderFeePayments() {
  const body = byId("feePaymentsBody");
  if (!body) return;
  const feeId = llsFeePaymentsOpenId;
  const rows = (llsLiveFinanceData.payments || [])
    .filter((p) => String(p["Fee ID"] || "").trim() === feeId)
    .sort((a, b) => String(a["Payment Date"] || "").localeCompare(String(b["Payment Date"] || "")));

  if (!rows.length) {
    body.innerHTML = tableEmptyRow(6, "No payments recorded for this fee yet.");
    return;
  }

  body.innerHTML = rows.map((p) => {
    const id = String(p["Payment ID"] || "").trim();
    const isVoid = llsPaymentIsVoid(p);
    const strike = isVoid ? ' style="text-decoration: line-through; color: #8a93a6;"' : "";
    let action;
    if (isVoid) {
      action = `<span style="font-size: 12px; color: #b3261e; font-weight: 700;">Void</span>
        <div style="font-size: 12px; color: #56617a;">${escapeHtml(String(p["Void Reason"] || ""))}${p["Voided Date"] ? " · " + escapeHtml(formatDate(llsDateOnly(p["Voided Date"]))) : ""}${p["Voided By"] ? " · " + escapeHtml(String(p["Voided By"])) : ""}</div>`;
    } else if (!id) {
      action = `<span style="font-size: 12px; color: #56617a;">Still saving…</span>`;
    } else {
      action = `<button class="row-action delete" type="button" data-void-payment="${escapeHtml(id)}">Void payment</button>
        <div class="lls-void-box" data-void-box="${escapeHtml(id)}" hidden style="margin-top: 8px; gap: 6px; min-width: 200px;">
          <input type="text" data-void-reason placeholder="Reason, e.g. entered twice" maxlength="200">
          <input type="text" data-void-name placeholder="Your name" maxlength="60">
          <button class="button button-primary" type="button" data-void-confirm="${escapeHtml(id)}">Confirm void</button>
        </div>`;
    }
    return `<tr>
      <td${strike}>${escapeHtml(p["Payment Date"] ? formatDate(llsDateOnly(p["Payment Date"])) : "—")}</td>
      <td${strike}><strong>${escapeHtml(formatMoney(number(p["Amount"])))}</strong></td>
      <td${strike}>${escapeHtml(String(p["Instalment"] || "—"))}</td>
      <td${strike}>${escapeHtml(String(p["Payment Method"] || "—"))}</td>
      <td${strike}>${escapeHtml(String(p["Notes"] || ""))}</td>
      <td class="table-actions-cell">${action}</td>
    </tr>`;
  }).join("");

  let savedName = "";
  try { savedName = localStorage.getItem("lls_staff_name") || ""; } catch (_) {}

  body.querySelectorAll("[data-void-payment]").forEach((button) => {
    button.addEventListener("click", () => {
      const box = body.querySelector(`[data-void-box="${CSS.escape(button.dataset.voidPayment)}"]`);
      if (!box) return;
      box.hidden = false;
      box.style.display = "grid";
      button.hidden = true;
      const nameInput = box.querySelector("[data-void-name]");
      if (nameInput && !nameInput.value) nameInput.value = savedName;
      box.querySelector("[data-void-reason]")?.focus();
    });
  });
  body.querySelectorAll("[data-void-confirm]").forEach((button) => {
    button.addEventListener("click", () => llsVoidPayment(button.dataset.voidConfirm, button));
  });
}

async function llsVoidPayment(paymentId, button) {
  const box = button.closest("[data-void-box]");
  const reason = String(box?.querySelector("[data-void-reason]")?.value || "").trim();
  const name = String(box?.querySelector("[data-void-name]")?.value || "").trim();
  if (reason.length < 3) {
    showToast("Write why this payment is being voided (e.g. entered twice).", "error");
    box?.querySelector("[data-void-reason]")?.focus();
    return;
  }
  try { if (name) localStorage.setItem("lls_staff_name", name); } catch (_) {}

  const label = button.textContent;
  llsBgSaving++;
  try {
    llsQueueSave("the voided payment", { action: "voidPayment", paymentId, reason, voidedBy: name || "Office" });
    const result = null;
    const row = (llsLiveFinanceData.payments || []).find((p) => String(p["Payment ID"] || "").trim() === paymentId);
    if (row) {
      row["Status"] = "Void";
      row["Void Reason"] = reason;
      row["Voided By"] = (result && result.voidedBy) || name || "Office";
      row["Voided Date"] = (result && result.voidedDate) || isoDate(new Date());
    }
    llsRebuildPaymentsState();
    saveState();
    renderAll();
    llsRenderFeePayments();
    showToast("Payment voided. It no longer counts towards the balance.", "success");
  } catch (error) {
    console.error(error);
    const msg = String(error && error.message || "");
    showToast(
      /Unknown mutation action/i.test(msg)
        ? "Voiding needs the new Apps Script (V26). Paste and deploy it, then try again."
        : (msg || "The payment could not be voided."),
      "error"
    );
    button.disabled = false;
    button.textContent = label;
  } finally {
    llsBgSaving = Math.max(0, llsBgSaving - 1);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  // Runs after the V19 "open fee for this student" listener, so the
  // instalment guess uses the fee it picked.
  byId("paymentStudent")?.addEventListener("change", llsPaymentFormReady);
  byId("paymentPlan")?.addEventListener("change", () => { if (paymentModalMode !== "payment") llsSetInstalmentDefault(); });
  ["paymentPaid", "paymentDate", "paymentInstalment"].forEach((id) =>
    byId(id)?.addEventListener("input", llsHideDuplicateWarning)
  );
  byId("paymentInstalment")?.addEventListener("change", llsHideDuplicateWarning);
});


/* =========================================================
   TIMETABLE (29 Sept 2026)
   The whole week on one screen, like the board in the office.
   Read-only: built from state.classes (Classes sheet). Rows are
   start times, columns are weekdays; each lesson is a chip with
   class, time, teacher and room for THAT day ("Josie (Mon) /
   Helen (Wed)" → Josie on Monday). Archived/Inactive classes are
   left out; Provisional ones are shown dashed.
========================================================= */

const LLS_TT_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const LLS_TT_ROOM_CLASS = { oxf: "tt-room-oxf", pic: "tt-room-pic", lei: "tt-room-lei", online: "tt-room-online" };

// Same rule as llsTeacherOnDay, for the Room field ("Lei (Mon) / Pic (Wed)").
function llsRoomOnDay(cls, dayName) {
  const field = String(cls.room || "");
  if (!field.includes("(")) return field.trim();
  const abbr = LLS_DAY_ABBR[String(dayName).toLowerCase()] || "";
  const seg = field.split("/").find((p) => p.toLowerCase().includes(`(${abbr}`));
  return (seg || field).replace(/\(.*?\)/g, "").trim();
}

function llsTtAddMinutes(time, minutes) {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(time || ""));
  if (!m) return "";
  const total = Number(m[1]) * 60 + Number(m[2]) + (Number(minutes) || 0);
  return `${String(Math.floor(total / 60) % 24).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function llsTimetableLessons() {
  const out = [];
  llsLessonClasses().forEach((cls) => {
    [[cls.day, cls.time], [cls.day2, cls.time2]].forEach(([d, t]) => {
      const day = LLS_TT_DAYS.find((x) => x.toLowerCase() === String(d || "").trim().toLowerCase());
      const time = String(t || cls.time || "").slice(0, 5);
      if (!day || !/^\d{1,2}:\d{2}$/.test(time)) return;
      const start = time.padStart(5, "0");
      out.push({
        cls,
        day,
        start,
        end: llsTtAddMinutes(start, cls.duration || 60),
        teacher: llsTeacherOnDay(cls, day) || "—",
        room: llsRoomOnDay(cls, day) || "—"
      });
    });
  });
  return out;
}

function llsTtFillSelect(select, label, values, keep) {
  if (!select) return "all";
  const current = keep ?? select.value ?? "all";
  select.innerHTML = [`<option value="all">${escapeHtml(label)}</option>`]
    .concat(values.map((v) => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`)).join("");
  select.value = values.includes(current) ? current : "all";
  return select.value;
}

let llsTtTeacherDefaultSet = false;

function llsRenderTimetable() {
  const board = byId("timetableBoard");
  if (!board) return;
  const all = llsTimetableLessons();

  // Filters (teachers start on their own lessons; they can pick "All teachers").
  const teachers = [...new Set(all.map((l) => l.teacher).filter((t) => t && t !== "—"))].sort();
  const rooms = [...new Set(all.map((l) => l.room).filter((r) => r && r !== "—"))].sort();
  let keepTeacher = null;
  if (!llsTtTeacherDefaultSet && all.length) {
    llsTtTeacherDefaultSet = true;
    const names = typeof llsMyNames === "function" ? llsMyNames() : null;
    if (names) keepTeacher = teachers.find((t) => llsIsMine(t, names)) || "all";
  }
  const teacher = llsTtFillSelect(byId("timetableTeacher"), "All teachers", teachers, keepTeacher);
  const room = llsTtFillSelect(byId("timetableRoom"), "All rooms", rooms);

  const legend = byId("timetableLegend");
  if (legend) {
    legend.innerHTML = rooms.map((r) =>
      `<span class="tt-key ${LLS_TT_ROOM_CLASS[r.toLowerCase()] || "tt-room-other"}"><i></i>${escapeHtml(r)}</span>`
    ).join("");
  }

  const lessons = all.filter((l) =>
    (teacher === "all" || l.teacher === teacher) && (room === "all" || l.room === room)
  );

  if (!all.length) {
    board.innerHTML = `<div class="empty-state"><p>${escapeHtml(llsCoreSettled ? "No lessons yet. Add a day and time to a class in Classes." : "Loading classes…")}</p></div>`;
    return;
  }

  const days = LLS_TT_DAYS.filter((d) => d !== "Saturday" || all.some((l) => l.day === "Saturday"));
  const times = [...new Set(lessons.map((l) => l.start))].sort();
  const today = new Date().toLocaleDateString("en-GB", { weekday: "long" });

  // Clashes: same day, overlapping times, and the same room (not Online) or the same teacher.
  const mins = (t) => { const m = /^(\d{2}):(\d{2})/.exec(t || ""); return m ? Number(m[1]) * 60 + Number(m[2]) : 0; };
  const clash = new Map();
  all.forEach((a, i) => all.slice(i + 1).forEach((b) => {
    if (a.day !== b.day || mins(a.start) >= mins(b.end) || mins(b.start) >= mins(a.end)) return;
    const sameRoom = a.room !== "—" && a.room.toLowerCase() !== "online" && a.room.toLowerCase() === b.room.toLowerCase();
    const sameTeacher = a.teacher !== "—" && a.teacher.toLowerCase() === b.teacher.toLowerCase();
    if (!sameRoom && !sameTeacher) return;
    const why = sameRoom ? "Room clash" : "Teacher clash";
    clash.set(a, why); clash.set(b, why);
  }));

  const counts = {};
  days.forEach((d) => { counts[d] = lessons.filter((l) => l.day === d).length; });

  const chip = (l) => {
    const n = getClassStudents(l.cls.id).length;
    const provisional = /provisional/i.test(l.cls.status || "");
    const roomClass = LLS_TT_ROOM_CLASS[l.room.toLowerCase()] || "tt-room-other";
    return `<div class="tt-chip ${roomClass}${provisional ? " tt-provisional" : ""}" title="${escapeHtml([l.cls.name, l.cls.level, l.cls.notes].filter(Boolean).join(" · "))}">
      <strong>${escapeHtml(l.cls.name)}</strong>
      <span class="tt-time">${escapeHtml(l.start)}–${escapeHtml(l.end)}</span>
      <span class="tt-who"><span>${escapeHtml(l.teacher)}</span> · <span>${escapeHtml(l.room)}</span></span>
      <span class="tt-count">${n === 1 ? "1 student" : `${n} students`}</span>
      ${provisional ? `<span class="tt-flag">Provisional</span>` : ""}
      ${clash.has(l) ? `<span class="tt-flag tt-clash">${clash.get(l)}</span>` : ""}
    </div>`;
  };

  const head = `<div class="tt-corner"></div>` + days.map((d) =>
    `<div class="tt-day${d === today ? " tt-today" : ""}"><span>${d}</span><small>${counts[d] === 1 ? "1 lesson" : `${counts[d]} lessons`}</small></div>`
  ).join("");

  const rows = times.map((t) =>
    `<div class="tt-time-label">${escapeHtml(t)}</div>` + days.map((d) => {
      const here = lessons.filter((l) => l.day === d && l.start === t)
        .sort((a, b) => a.room.localeCompare(b.room));
      return `<div class="tt-cell${d === today ? " tt-today" : ""}">${here.map(chip).join("")}</div>`;
    }).join("")
  ).join("");

  board.innerHTML = lessons.length
    ? `<div class="tt-grid" style="grid-template-columns: 64px repeat(${days.length}, minmax(150px, 1fr))">${head}${rows}</div>`
    : `<div class="empty-state"><p>No lessons match these filters.</p></div>`;
}

document.addEventListener("DOMContentLoaded", () => {
  ["timetableTeacher", "timetableRoom"].forEach((id) =>
    byId(id)?.addEventListener("change", llsRenderTimetable)
  );
});


/* 30 Sept — lessons stay "saved" on screen.
   When Google confirms a lesson, a copy stays on this device (last 30 days,
   up to 120 lessons), so going back to it shows the register and notes at
   once and says "✓ Saved", instead of looking empty while Google's slow
   reads arrive. The lesson buttons get ✓ (in Google) or ⏳ (sending). */
const LLS_SAVED_KEY = "lls_saved_lessons";

function llsSavedLoad() {
  try { return JSON.parse(localStorage.getItem(LLS_SAVED_KEY) || "[]") || []; } catch (_) { return []; }
}
function llsSavedFor(classId, date) {
  return llsSavedLoad().find((j) => j.classId === classId && j.date === date) || null;
}
function llsSavedRemember(job) {
  try {
    const cutoff = Date.now() - 30 * 24 * 3600 * 1000;
    const list = llsSavedLoad().filter((j) => !(j.classId === job.classId && j.date === job.date) && (j.savedAt || 0) > cutoff);
    list.unshift({ classId: job.classId, className: job.className, date: job.date, rows: job.rows || [], note: job.note || null, savedAt: Date.now() });
    localStorage.setItem(LLS_SAVED_KEY, JSON.stringify(list.slice(0, 120)));
  } catch (_) { /* storage full or blocked: Google still has it */ }
}
function llsLessonSaveState(classId, date) {
  const job = llsOutboxFor(classId, date);
  if (job) return job.error ? "error" : "sending";
  return llsSavedFor(classId, date) ? "saved" : "";
}

function llsPaintLessonState() {
  const meta = byId("lessonClassMeta");
  if (!meta) return;
  let badge = byId("lessonSavedState");
  if (!badge) {
    badge = document.createElement("div");
    badge.id = "lessonSavedState";
    badge.setAttribute("role", "status");
    badge.style.cssText = "display:inline-block;margin-top:8px;padding:6px 12px;border-radius:999px;font-weight:700;font-size:14px;";
    meta.insertAdjacentElement("afterend", badge);
  }
  const date = byId("lessonDate")?.value || "";
  const st = llsLesson.classId ? llsLessonSaveState(llsLesson.classId, date) : "";
  const look = {
    saved: ["✓ Saved · in Google Sheets", "#e3f6ec", "#177b52"],
    sending: ["✓ Saved on this device · sending to Google…", "#fff4d6", "#6b5200"],
    error: ["⚠ Not sent yet: tap the orange pill to retry", "#fde8e6", "#b3261e"]
  }[st];
  badge.hidden = !look;
  if (look) { badge.textContent = look[0]; badge.style.background = look[1]; badge.style.color = look[2]; }
}


/* =========================================================
   30 Sept — SAVE QUEUE for every quick change (all pages)
   The screen changes at once; the change is kept on this device
   ("lls_save_queue") and sent to Google in the background, retrying
   until Google confirms (the receipt number means a re-send never saves
   twice). It survives closing the page and is sent as the page closes.
   Same pill as lessons: "⏳ Sending … to Google…".
   If Google refuses a change (a real error, not a slow reply) it is
   dropped, the person is told, and the page reloads Google's data.
========================================================= */
const LLS_SAVEQ_KEY = "lls_save_queue";
let llsSaveQBusy = false;
let llsSaveQTimer = null;
let llsSaveQSent = 0;
let llsSaveQNeedsRefresh = false;

function llsRid_() {
  return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : `r${Date.now()}${Math.random().toString(36).slice(2)}`;
}
function llsSaveQLoad() {
  try { return JSON.parse(localStorage.getItem(LLS_SAVEQ_KEY) || "[]") || []; } catch (_) { return []; }
}
function llsSaveQStore(list) {
  try { localStorage.setItem(LLS_SAVEQ_KEY, JSON.stringify(list)); } catch (_) {}
  llsOutboxPaint();
}

// label: what the person would call it ("A2 Adults unit", "Giada's fee").
// bodies: one or more changes, sent in order.
function llsQueueSave(label, bodies) {
  const list = llsSaveQLoad();
  list.push({
    id: llsRid_(),
    label,
    steps: (Array.isArray(bodies) ? bodies : [bodies]).map((b) => ({ body: { ...b, requestId: b.requestId || llsRid_() }, done: false })),
    createdAt: Date.now(),
    tries: 0
  });
  llsSaveQStore(list);
  llsSaveQRun();
  try { (Array.isArray(bodies) ? bodies : [bodies]).forEach(llsQueueHomeworkHook_); } catch (_) {}
}

async function llsSaveQRun(manual) {
  clearTimeout(llsSaveQTimer);
  if (llsSaveQBusy) return;
  if (!sessionStorage.getItem(LLS_ADMIN_TOKEN_KEY)) return; // resumes after login
  llsSaveQBusy = true;
  try {
    const list = llsSaveQLoad();
    const patch = (job) => {
      const fresh = llsSaveQLoad();
      const i = fresh.findIndex((j) => j.id === job.id);
      if (i >= 0) { fresh[i] = job; llsSaveQStore(fresh); }
    };
    const drop = (job) => llsSaveQStore(llsSaveQLoad().filter((j) => j.id !== job.id));
    for (const job of list) {
      if (job.error && !manual) continue;
      job.error = "";
      let problem = "";
      for (const step of job.steps) {
        if (step.done) continue;
        try {
          await llsApiPost(step.body);
          step.done = true;
          patch(job);
        } catch (e) {
          const msg = String(e?.message || "");
          if (/not found/i.test(msg) && /^delete/i.test(String(step.body.action || ""))) { step.done = true; continue; } // already gone
          if (e && (e.transport || e.uncertain || e.timeout || /didn't answer|didn't confirm|no connection|HTTP|too long/i.test(msg))) problem = "retry";
          else if (/UNAUTHORIZED/i.test(msg)) problem = "login";
          else problem = msg || "error";
          break;
        }
      }
      job.tries = (job.tries || 0) + 1;
      if (!problem) {
        drop(job);
        llsSaveQSent++;
        if (job.steps.some((st) => /^(updateClass|updateStudent|endEnrolment|updateTeacher)$/.test(String(st.body.action || "")))) llsSaveQNeedsRefresh = true;
      } else if (problem === "retry") {
        patch(job);
        break; // Google slow or unreachable: try again shortly
      } else if (problem === "login") {
        job.error = "please log in again";
        patch(job);
      } else {
        drop(job);
        showToast(`Google didn't accept the change to ${job.label}: ${problem}. Showing Google's data again.`, "error");
        void llsRefreshCoreAfterSaveInBackground();
      }
    }
  } finally {
    llsSaveQBusy = false;
    const left = llsSaveQLoad().filter((j) => !j.error);
    if (left.length) {
      const tries = Math.max(...left.map((j) => j.tries || 0));
      llsSaveQTimer = setTimeout(() => llsSaveQRun(), Math.min(60000, 4000 * Math.max(1, tries)));
    } else if (llsSaveQSent) {
      llsSaveQSent = 0;
      showToast("✓ All changes are safely in Google Sheets.", "success");
      if (llsSaveQNeedsRefresh) { llsSaveQNeedsRefresh = false; void llsRefreshCoreAfterSaveInBackground(); }
    }
  }
}

// Page closing / phone switching app: hand what's waiting to Google one
// last time. It stays queued until Google confirms on the next visit.
function llsSaveQBeacon_() {
  try {
    if (!navigator.sendBeacon) return;
    const token = sessionStorage.getItem(LLS_ADMIN_TOKEN_KEY);
    if (!token) return;
    llsSaveQLoad().filter((j) => !j.error).forEach((job) => {
      const step = job.steps.find((st) => !st.done);
      if (!step) return;
      const form = new URLSearchParams();
      form.set("action", String(step.body.action || ""));
      form.set("payload", JSON.stringify(Object.assign({}, step.body, { token })));
      navigator.sendBeacon(LLS_API_URL, form);
    });
  } catch (_) {}
}

document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => llsSaveQRun(), 1200);
  window.addEventListener("online", () => llsSaveQRun());
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") llsSaveQRun();
    else llsSaveQBeacon_();
  });
  window.addEventListener("pagehide", llsSaveQBeacon_);
  window.addEventListener("beforeunload", (e) => {
    if (llsSaveQLoad().some((j) => !j.error)) { e.preventDefault(); e.returnValue = ""; }
  });
});

// 30 Sept: repaint the homework table from what we have (no Google call).
function llsRepaintHomeworkCounts_() {
  // 2 Oct: the same file/mark windows open from the Lesson page too.
  if (llsHomeworkCache.fromLesson) {
    if (llsLesson.classId === llsHomeworkCache.classId) {
      llsLesson.files = llsHomeworkCache.files; llsLesson.status = llsHomeworkCache.status;
      llsRenderLessonHomework(llsStudentsForClass(llsLesson.classId).length);
    }
    return;
  }
  renderHomeworkList("cache");
}
// Ticks and new homework still on their way to Google stay visible after a reload.
function llsApplyQueuedHomework_(cache) {
  llsSaveQLoad().forEach((job) => job.steps.forEach((st) => {
    const b = st.body || {};
    if (b.action === "markHomeworkStatus") {
      const rec = cache.status.find((x) => String(x["Homework ID"] || "") === b.homeworkId && String(x["Student ID"] || "").trim() === b.studentId);
      if (rec) { rec["Status"] = b.status; if (b.notes != null) rec["Notes"] = b.notes; }
      else cache.status.push({ "Homework ID": b.homeworkId, "Student ID": b.studentId, "Status": b.status, "Notes": b.notes || "" });
    }
    if (b.action === "markHomeworkFeedback") {
      const rec = cache.status.find((x) => String(x["Homework ID"] || "") === b.homeworkId && String(x["Student ID"] || "").trim() === b.studentId);
      if (rec) Object.assign(rec, { Status: "Done", Mark: b.mark, Feedback: b.feedback });
      else cache.status.push({ "Homework ID": b.homeworkId, "Student ID": b.studentId, Status: "Done", Mark: b.mark, Feedback: b.feedback });
    }
  }));
}

// 30 Sept: tests deleted on this device stay hidden while Google catches up.
var llsDeletedTests_ = new Set();

// 30 Sept: update one lesson in the outbox without touching the others.
function llsOutboxPatch_(job) {
  const list = llsOutboxLoad();
  const i = list.findIndex((j) => j.id === job.id);
  if (i >= 0) {
    // keep a newer receipt number if one was stored meanwhile
    list[i] = { ...list[i], steps: job.steps, sending: job.sending, error: job.error, tries: job.tries, combinedId: list[i].combinedId || job.combinedId };
    llsOutboxSave(list);
  }
}

// 30 Sept: App link window: Open / WhatsApp / Copy only work once the link is ready.
function llsLinkButtonsReady_(ready) {
  ["homeworkLinkOpen", "homeworkLinkWhatsApp"].forEach((id) => {
    const el = byId(id);
    if (!el) return;
    if (!ready) el.removeAttribute("href"); // no link at all: nothing can open
    el.setAttribute("aria-disabled", String(!ready));
    el.classList.toggle("is-waiting", !ready);
  });
  const copy = byId("homeworkLinkCopy");
  if (copy) copy.disabled = !ready;
}
document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest("#homeworkLinkOpen, #homeworkLinkWhatsApp");
  if (a && a.getAttribute("aria-disabled") === "true") {
    e.preventDefault();
    showToast("One moment: the link is being made.", "info");
  }
}, true);


/* =========================================================
   30 Sept — "What did you do today?" skill ticks (Lesson page)
   Teachers tap the skills they covered and add a short topic (tap a
   suggestion: from the book unit, or for classes without a book / special
   lessons from this class's own recent lessons). Saved as short lines at
   the top of "What we did", e.g.
       Grammar: past simple
       Reading: a holiday blog · gist
   so the sheet stays readable and no Apps Script change is needed.
   The student app turns these lines into the road map's skill badges.
========================================================= */
const LLS_SKILLS = [
  { k: "Grammar", icon: "📘", ph: "e.g. past simple", focus: [] },
  { k: "Vocabulary", icon: "🔤", ph: "e.g. holidays, food", focus: [] },
  { k: "Reading", icon: "📖", ph: "topic, e.g. a holiday blog", focus: ["gist", "detail", "new words"] },
  { k: "Listening", icon: "🎧", ph: "topic, e.g. at the airport", focus: ["gist", "detail", "song"] },
  { k: "Speaking", icon: "🗣️", ph: "topic, e.g. my last weekend", focus: ["pairs", "groups", "role-play", "presentation"] },
  { k: "Writing", icon: "✍️", ph: "e.g. an email to a friend", focus: ["sentences", "email", "story", "paragraph"] },
  { k: "Games & songs", icon: "🎲", ph: "e.g. animals bingo, colours song", focus: [] }
];
const LLS_SKILL_RE = new RegExp("^(" + LLS_SKILLS.map((s) => s.k.replace(/[&]/g, "\\&")).join("|") + "):\\s*(.*)$", "i");
let llsSkillState = {};

// "Grammar: past simple\nReading: blog · gist\nfree text" -> { skills, rest }
function llsParseSkills(text) {
  const skills = {};
  const rest = [];
  String(text || "").split(/\r?\n/).forEach((line) => {
    const m = line.trim().match(LLS_SKILL_RE);
    if (m) {
      const def = LLS_SKILLS.find((s) => s.k.toLowerCase() === m[1].toLowerCase());
      const parts = m[2].split(" · ");
      let focus = "";
      if (def.focus.length && parts.length > 1 && def.focus.includes(parts[parts.length - 1].trim())) focus = parts.pop().trim();
      skills[def.k] = { on: true, topic: parts.join(" · ").trim(), focus };
    } else if (line.trim()) rest.push(line);
  });
  return { skills, rest: rest.join("\n") };
}
function llsSkillLines(state) {
  return LLS_SKILLS.filter((s) => state[s.k]?.on).map((s) => {
    const st = state[s.k];
    return `${s.k}: ${[st.topic.trim(), st.focus].filter(Boolean).join(" · ")}`;
  });
}

function llsSkillSuggestions(skill, cls) {
  const out = [];
  const add = (t) => { t = String(t || "").trim(); if (t && !out.some((x) => x.toLowerCase() === t.toLowerCase())) out.push(t); };
  const course = cls && cls.book && window.LLS_COURSES && LLS_COURSES[cls.book];
  // 9 Nov (owner): suggestions must match TODAY'S lesson (the picked / continued plan), not the class's saved unit.
  const plan = typeof llsPickedPlan_ === "function" ? llsPickedPlan_() : null;
  const special = byId("lessonSpecialOn")?.checked || llsChoiceOn();
  if (plan && !special) {
    if (plan.skills && plan.skills[skill]) add(plan.skills[skill]);
    const f = String(plan.focus || "").split(" · ");
    if (skill === "Grammar") add(f[0]);
    else if (skill === "Vocabulary" && f[1]) add(f[1]);
    else if (skill !== "Games & songs") add(`${plan.id} ${plan.title}`);
  }
  const unit = (plan && parseInt(plan.id, 10)) || Number(cls && cls.currentUnit) || 0;
  if (course && unit && !special) {
    const lessons = course.lessons.filter((l) => parseInt(l.code, 10) === unit);
    lessons.forEach((l) => {
      if (skill === "Grammar") l.grammar.split(/,\s*(?![^()]*\))/).forEach(add);
      else if (skill === "Vocabulary") l.vocab.split(/,\s*(?![^()]*\))/).forEach(add);
      else if (skill !== "Games & songs") add(course.practice === false ? l.title : `${l.code} ${l.title}`);
      if (course.practice === false && (skill === "Vocabulary" || skill === "Games & songs")) add(l.title);
    });
  }
  // This class's own recent topics (the only source for classes without a book).
  (llsLesson.entries || []).slice(0, 12).forEach((e) => {
    const p = llsParseSkills(e.whatWeDid).skills[skill];
    if (p && p.topic) add(p.topic);
  });
  if (byId("lessonSpecialOn")?.checked && value("lessonSpecialTitle").trim()) add(value("lessonSpecialTitle").trim());
  if (llsChoiceOn() && value("lessonChoiceTitle").trim()) add(value("lessonChoiceTitle").trim());
  return out.slice(0, 8);
}

function llsRenderSkills() {
  const box = byId("lessonSkills");
  if (!box) return;
  const cls = llsLessonClasses().find((c) => c.id === llsLesson.classId);
  const rows = LLS_SKILLS.filter((s) => llsSkillState[s.k]?.on);
  // 3 Nov 2026 (owner): tick boxes + ONE box for the lesson details (not one box per skill). Ticking a skill adds its
  // line ("Grammar: past simple"), filled in from the book lesson when there is one; unticking removes it. The teacher
  // can type anything in the box; lines that start with a skill tick it, other lines are kept as extra notes.
  const plan = typeof llsPickedPlan_ === "function" ? llsPickedPlan_() : null;
  const text = () => [...llsSkillLines(llsSkillState), value("lessonDone").trim()].filter(Boolean).join("\n");
  const ta = byId("lessonSkillText");
  const typing = ta && document.activeElement === ta;
  if (!typing) {
    box.innerHTML = `
      <p class="sk-q">What did you do ${escapeHtml(llsDayInfo_().on)}? <span class="muted" style="font-weight:600">${plan && plan.skills && Object.keys(plan.skills).length ? `Filled in from ${escapeHtml(plan.id)}: untick or change what you didn't do` : "Tick what you did, then write the topic after each one"} · students see this on their road map</span></p>
      <div class="sk-grid">${LLS_SKILLS.map((s) => `<label class="sk-check${llsSkillState[s.k]?.on ? " on" : ""}"><input type="checkbox" data-skill="${escapeHtml(s.k)}"${llsSkillState[s.k]?.on ? " checked" : ""}> ${escapeHtml(s.k)}</label>`).join("")}</div>
      <label class="sk-text-label" for="lessonSkillText">Lesson details</label>
      <textarea id="lessonSkillText" class="sk-text" rows="${Math.max(3, rows.length + 1)}" placeholder="Grammar: past simple – holidays&#10;Listening: I lost my passport&#10;Speaking: what was your worst holiday?">${escapeHtml(text())}</textarea>`;
  }
  const t = byId("lessonSkillText");
  box.querySelectorAll("[data-skill]").forEach((b) => b.addEventListener("change", () => {
    const k = b.dataset.skill;
    const st = llsSkillState[k] || { on: false, topic: "", focus: "" };
    st.on = b.checked;
    if (st.on && !String(st.topic || "").trim()) st.topic = llsSkillSuggestions(k, cls)[0] || "";
    llsSkillState[k] = st;
    llsLesson.noteTouched = true;
    box.classList.remove("needs");
    llsRenderSkills();
    if (st.on) {
      // Put the cursor at the end of the skill's line so the teacher can type or change the topic.
      const area = byId("lessonSkillText");
      const lines = area.value.split("\n");
      let pos = 0;
      for (const line of lines) { pos += line.length; if (line.toLowerCase().startsWith(k.toLowerCase() + ":")) break; pos += 1; }
      area.focus(); area.setSelectionRange(pos, pos);
    }
  }));
  t?.addEventListener("input", () => {
    const parsed = llsParseSkills(t.value);
    LLS_SKILLS.forEach((s) => {
      const p = parsed.skills[s.k];
      const st = llsSkillState[s.k] || { on: false, topic: "", focus: "" };
      if (p) { st.on = true; st.topic = p.topic; st.focus = p.focus; } else st.on = false;
      llsSkillState[s.k] = st;
      const cb = box.querySelector(`[data-skill="${CSS.escape(s.k)}"]`);
      if (cb) { cb.checked = st.on; cb.closest(".sk-check")?.classList.toggle("on", st.on); }
    });
    setValue("lessonDone", parsed.rest);
    llsLesson.noteTouched = true;
    t.classList.remove("needs");
    t.rows = Math.max(3, t.value.split("\n").length + 1);
    const sum = byId("lessonSkillsSum"), on = LLS_SKILLS.filter((s) => llsSkillState[s.k]?.on);
    if (sum) sum.innerHTML = on.length ? `✓ Skills: <b>${on.map((r) => escapeHtml(r.k)).join(", ")}</b> <span class="muted">· tap to change</span>` : `Skills: tick what you did`;
    clearTimeout(llsHwIdeasTimer_); llsHwIdeasTimer_ = setTimeout(llsRenderHwIdeas, 400);
  });
  t?.addEventListener("blur", () => { if (!t.value.trim() || LLS_SKILLS.some((s) => llsSkillState[s.k]?.on)) llsRenderSkills(); });
  // 15 Oct (owner): skills fold away once ticked (they fill in from the slides); open when nothing is ticked.
  const sum = byId("lessonSkillsSum"), wrap = byId("lessonSkillsWrap");
  if (sum) sum.innerHTML = rows.length ? `✓ Skills: <b>${rows.map((r) => escapeHtml(r.k)).join(", ")}</b> <span class="muted">· tap to change</span>` : `Skills: tick what you did`;
  if (wrap && !rows.length) wrap.open = true;
  llsRenderHwIdeas();
}

/* 11 Oct (owner) — homework ideas for classes without a course book (or a Teacher's choice /
   special lesson): 2–3 one-tap ideas made from the skills and topics ticked in step 4.
   Simple templates – the teacher can change anything before saving. */
let llsHwIdeasTimer_ = null;
function llsIsYoungClass_(cls) {
  return /young learners/i.test(String(cls?.level || "")) || /tiny|pre-?starters|starters|movers|flyers/i.test(String(cls?.name || ""));
}
function llsHwIdeaList_(cls) {
  const kids = llsIsYoungClass_(cls);
  const out = [];
  LLS_SKILLS.forEach((sk) => {
    const st = llsSkillState[sk.k];
    if (!st || !st.on) return;
    const t = String(st.topic || "").trim();
    const about = t ? ` (${t})` : "";
    if (sk.k === "Grammar") out.push(kids
      ? [`Grammar practice${about}`, `Write 4 sentences about you or your family${t ? " using " + t : ""}. Draw a picture for one of them.`]
      : [`Grammar practice${about}`, `Write 6 sentences about your week${t ? " using " + t : " using today's grammar"}. Bring them to the next lesson.`]);
    if (sk.k === "Vocabulary") out.push(kids
      ? [`Learn the new words${about}`, `Draw and colour 5 of today's words${t ? " (" + t + ")" : ""}. Say them to someone in your family.`]
      : [`Learn the new words${about}`, `Learn today's words${t ? " (" + t + ")" : ""} and write a sentence with each one.`]);
    if (sk.k === "Reading") out.push([`Reading${about}`, kids
      ? "Read today's text again at home, out loud, to someone in your family."
      : "Read today's text again and underline 5 new words. Look them up and bring them to the next lesson."]);
    if (sk.k === "Listening") out.push([`Listening practice${about}`, kids
      ? "Listen to an English song or cartoon (5 minutes). Tell the teacher one word you heard."
      : "Listen to an English song, podcast or video (5–10 minutes) and write down 5 words or phrases you understood."]);
    if (sk.k === "Speaking") out.push([`Speaking${about}`, kids
      ? `Tell someone at home about ${t || "today's lesson"} in English: 3 sentences!`
      : `Practise talking about ${t || "today's topic"} for 1 minute (record yourself on your phone if you can).`]);
    if (sk.k === "Writing") out.push([`Writing${about}`, kids
      ? `Write 3–4 sentences about ${t || "today's topic"} and draw a picture.`
      : `Write 60–80 words about ${t || "today's topic"}.`]);
    if (sk.k === "Games & songs") out.push([`Practise the song / game${about}`, kids
      ? "Sing today's song at home or teach today's game to someone in your family."
      : "Teach today's game or words to someone at home – in English!"]);
  });
  return out.slice(0, 3);
}
function llsRenderHwIdeas() {
  const box = byId("lessonHwIdeas");
  if (!box) return;
  const cls = llsLessonClasses().find((c) => c.id === llsLesson.classId);
  const ideas = llsHwIdeaList_(cls); // 11 Oct: ideas for every class (book classes also get the workbook suggestions)
  // 14 Oct (owner): a lesson from the slides gets ONE suggestion – the homework on its slides – not three ideas.
  if (typeof llsPickedPlan_ === "function" && llsPickedPlan_()) { box.hidden = true; box.innerHTML = ""; return; }
  if (!ideas.length) { box.hidden = true; box.innerHTML = ""; return; }
  box.hidden = false;
  box.innerHTML = `<span class="muted" style="font-weight:700;">💡 Ideas from today's lesson:</span> ` +
    ideas.map(([title, text], i) => `<button type="button" class="sk-chip" data-hw-idea="${i}" title="${escapeHtml(text)}">${escapeHtml(title)}</button>`).join("");
  box.querySelectorAll("[data-hw-idea]").forEach((b) => b.addEventListener("click", () => {
    const [title, text] = ideas[Number(b.dataset.hwIdea)];
    setValue("lessonHwTitle", title);
    setValue("lessonHwText", text);
    byId("lessonHwText")?.focus();
  }));
}

// 30 Sept: restore the student/class lists saved on this device, so the
// register opens without waiting for Google; Google's copy replaces them.
document.addEventListener("DOMContentLoaded", () => {
  try {
    if (!sessionStorage.getItem(LLS_ADMIN_TOKEN_KEY)) return;
    if ((llsLivePortalData.classes || []).length) return;
    const c = JSON.parse(localStorage.getItem("lls_core_rows") || "null");
    if (c && Array.isArray(c.classes) && c.classes.length) llsLivePortalData = c;
  } catch (_) {}
});
// Logging out forgets the school data kept on this device (shared computers).
function llsForgetCachedData_() {
  try {
    Object.keys(localStorage).filter((k) => k === "lls_core_rows" || k === "lls_saved_lessons" || k.startsWith("lls_cache_")).forEach((k) => localStorage.removeItem(k));
  } catch (_) {}
}


/* =========================================================
   30 Sept — "TUT TUT" reminder (owner's request)
   When a teacher logs in, check their lessons on the last school days
   (up to 7 days back, from 28 Sept, skipping closures). Any lesson with
   no notes in the Lesson Log gets a cheeky reminder with a "Fill it in
   now" button. Once per login. Reads Google in the background, so
   logging in is never slowed down.
========================================================= */
const LLS_SCHOOL_START = "2026-09-28";
const LLS_CLOSED_DAYS = (window.LLS_CLOSED && window.LLS_CLOSED.length) ? window.LLS_CLOSED.map((c) => [c.from, c.to]) : [["2026-12-07", "2026-12-08"], ["2026-12-23", "2027-01-07"], ["2027-03-19", "2027-03-19"], ["2027-03-25", "2027-03-30"], ["2027-05-31", "2027-06-02"]];

function llsSchoolClosed_(iso) {
  return iso < LLS_SCHOOL_START || LLS_CLOSED_DAYS.some(([a, b]) => iso >= a && iso <= b);
}

// This conversation class stays on the timetable, but has no required register.
// Key by the class ID so other conversation or 1-to-1 classes keep their normal rules.
function llsRegisterRequired_(cls) {
  return cls?.id !== "CLS0026";
}

async function llsTutTutCheck() {
  if (llsRole() !== "teacher") return;
  const session = llsGetTeacherSession();
  if (!session) return;
  const flag = "lls_tuttut_" + (session.teacherId || session.name || "t");
  try { if (sessionStorage.getItem(flag)) return; sessionStorage.setItem(flag, "1"); } catch (_) {}

  // The teacher's lessons on the last school days before today.
  const today = isoDate(new Date());
  const due = [];
  const d = new Date(today + "T12:00:00");
  for (let i = 1; i <= 7; i++) {
    d.setDate(d.getDate() - 1);
    const iso = isoDate(d);
    if (llsSchoolClosed_(iso)) continue;
    llsLessonsOn(iso, true).forEach(({ cls, time }) => {
      if (llsRegisterRequired_(cls)) due.push({ cls, time, date: iso });
    });
  }
  if (!due.length) return;

  // Saved on this device (sending or confirmed) already counts as done,
  // and so do notes this device already knows about.
  const knownDone = (classId, date) => {
    try {
      const c = JSON.parse(localStorage.getItem("lls_cache_log_" + classId) || "null");
      return Boolean(c && Array.isArray(c.entries) && c.entries.some((e) => String(e.lessonDate || "").slice(0, 10) === date));
    } catch (_) { return false; }
  };
  const todo = due.filter((x) => !llsLessonSaveState(x.cls.id, x.date) && !knownDone(x.cls.id, x.date));
  if (!todo.length) return;
  const missing = [];
  const byClass = {};
  todo.forEach((x) => { (byClass[x.cls.id] = byClass[x.cls.id] || []).push(x); });
  // 2 Oct: this check waits in the background lane, so it never holds up
  // what the teacher opens. With Apps Script V29 it is ONE call for all
  // classes (it used to be one call per class, ~10 calls after each login).
  for (let i = 0; i < 20 && window.llsServerVersion === undefined; i++) await new Promise((r) => setTimeout(r, 500));
  if ((window.llsServerVersion || 0) >= 29) {
    try {
      const since = todo.map((x) => x.date).sort()[0];
      const res = await llsApiGet("getLessonDates", { classIds: Object.keys(byClass).join(","), since: LLS_SCHOOL_START > since ? LLS_SCHOOL_START : since }, { background: true });
      // A lesson someone reported (covered / cancelled / not my class) isn't nagged about.
      const reported = new Set((res.issues || []).map((i) => i.classId + "|" + i.lessonDate));
      Object.keys(byClass).forEach((classId) => {
        const done = new Set((res.dates && res.dates[classId]) || []);
        byClass[classId].forEach((x) => { if (!done.has(x.date) && !reported.has(classId + "|" + x.date)) missing.push(x); });
      });
      // Lessons this teacher covered for someone else.
      (res.cover || []).forEach((c) => {
        const cls = (llsLessonClasses() || []).find((k) => k.id === c.classId);
        const done = new Set((res.dates && res.dates[c.classId]) || []);
        if (cls && llsRegisterRequired_(cls) && c.lessonDate < today && !done.has(c.lessonDate) && !llsLessonSaveState(c.classId, c.lessonDate) && !missing.some((m) => m.cls.id === c.classId && m.date === c.lessonDate)) {
          missing.push({ cls, time: c.lessonTime || "", date: c.lessonDate, cover: c.reportedBy || true });
        }
      });
    } catch (_) { return; /* Google didn't answer: don't nag on a guess */ }
  } else {
    for (const classId of Object.keys(byClass)) {
      try {
        const log = await llsApiGet("getLessonLog", { classId, limit: 20 }, { background: true });
        const done = new Set((log.entries || []).map((e) => String(e.lessonDate || "").slice(0, 10)));
        byClass[classId].forEach((x) => { if (!done.has(x.date)) missing.push(x); });
      } catch (_) { /* Google didn't answer: don't nag on a guess */ }
    }
  }
  if (!missing.length) return;
  missing.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  llsShowTutTut(session, missing);
}

function llsShowTutTut(session, missing) {
  const first = String(session.name || "").split(/\s+/)[0] || "you";
  let modal = byId("tutTutModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.className = "modal-backdrop";
    modal.id = "tutTutModal";
    document.body.appendChild(modal);
  }
  const when = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  modal.innerHTML = `
    <div class="modal modal-small" role="dialog" aria-modal="true" aria-labelledby="tutTutTitle" style="text-align:center;">
      <div style="font-size:54px;line-height:1;margin:4px 0 6px;">👀</div>
      <h2 id="tutTutTitle" style="margin:0 0 6px;">TUT TUT, ${escapeHtml(first)}!</h2>
      <p style="margin:0 0 12px;">Cole can see you haven't filled in ${missing.length === 1 ? "this lesson" : "these lessons"}:</p>
      <div style="display:grid;gap:8px;text-align:left;margin-bottom:14px;">
        ${missing.map((x, i) => `<div class="tut-row" data-tut-row="${i}">
          <div class="tut-line">
            <span><strong>${escapeHtml(when(x.date))}</strong> · ${escapeHtml(x.time)} ${escapeHtml(x.cls.name)}${x.cover ? ` <em class="muted">(you covered${typeof x.cover === "string" ? " for " + escapeHtml(x.cover) : ""})</em>` : ""}</span>
            <span class="tut-buttons">
              <button type="button" class="button button-primary" data-tuttut="${i}" style="min-height:40px;padding:6px 14px;">Fill it in now</button>
              ${x.cover || (window.llsServerVersion || 0) < 29 ? "" : `<button type="button" class="button button-secondary" data-tut-other="${i}" style="min-height:40px;padding:6px 12px;">Not mine / cancelled?</button>`}
            </span>
          </div>
          <div class="tut-other" hidden>
            <label><input type="radio" name="tutKind${i}" value="Covered" checked> 👥 Another teacher covered it:</label>
            <select data-tut-cover>${llsTutTeacherOptions_(session)}</select>
            <label><input type="radio" name="tutKind${i}" value="Cancelled"> 🚫 The lesson was cancelled</label>
            <label><input type="radio" name="tutKind${i}" value="Not my class"> ❓ This isn't my class</label>
            <input type="text" data-tut-note maxlength="300" placeholder="Anything Rosanna should know? (optional)">
            <button type="button" class="button button-primary" data-tut-send="${i}">Tell Rosanna</button>
          </div>
        </div>`).join("")}
      </div>
      ${(window.llsServerVersion || 0) < 29 ? "" : `<p class="muted" style="margin:0 0 10px;font-size:14px;">Not your lesson, or it didn't happen? Press <strong>Not mine / cancelled?</strong> and Rosanna will sort it out.</p>`}
      <p style="margin:0 0 4px;font-weight:800;font-size:18px;">PWWWEEEAAASSSEEEE do it when you get a chance 🙏</p>
      <p style="margin:0 0 16px;">Cole is watching you ❤️</p>
      <button type="button" class="button button-secondary" data-tuttut-later>Later, I promise</button>
    </div>`;
  modal.querySelectorAll("[data-tuttut]").forEach((b) => b.addEventListener("click", () => {
    const x = missing[Number(b.dataset.tuttut)];
    closeModal("tutTutModal");
    llsGoToLesson(x.cls.id, x.date);
  }));
  modal.querySelectorAll("[data-tut-other]").forEach((b) => b.addEventListener("click", () => {
    const box = b.closest("[data-tut-row]").querySelector(".tut-other");
    box.hidden = !box.hidden;
  }));
  modal.querySelectorAll("[data-tut-send]").forEach((b) => b.addEventListener("click", () => {
    const row = b.closest("[data-tut-row]");
    const x = missing[Number(b.dataset.tutSend)];
    const kind = row.querySelector('input[type="radio"]:checked')?.value || "Covered";
    const sel = row.querySelector("[data-tut-cover]");
    if (kind === "Covered" && !sel.value) { showToast("Choose who covered the lesson.", "error"); return; }
    const opt = sel.options[sel.selectedIndex];
    const coveredById = kind === "Covered" && sel.value !== "other" ? sel.value : "";
    const coveredBy = kind === "Covered" ? (sel.value === "other" ? "Someone else" : opt.textContent.trim()) : "";
    llsQueueSave("lesson report", { action: "reportLessonIssue", classId: x.cls.id, lessonDate: x.date, lessonTime: x.time, kind, coveredBy, coveredById, note: row.querySelector("[data-tut-note]").value.trim() });
    row.innerHTML = `<div class="tut-line"><span><strong>${escapeHtml(when(x.date))}</strong> · ${escapeHtml(x.cls.name)}</span><span class="tut-sent">✓ Sent to Rosanna${kind === "Covered" ? " · " + escapeHtml(coveredBy) + " will be reminded" : ""}</span></div>`;
  }));
  modal.querySelector("[data-tuttut-later]")?.addEventListener("click", () => closeModal("tutTutModal"));
  openModal("tutTutModal");
}

// Run once the class list is there (from this device or Google).
document.addEventListener("DOMContentLoaded", () => {
  let tries = 0;
  const wait = setInterval(() => {
    tries++;
    const ready = (state.classes || []).length && sessionStorage.getItem(LLS_ADMIN_TOKEN_KEY) && llsRole() === "teacher";
    if (ready) { clearInterval(wait); setTimeout(() => llsTutTutCheck().catch(() => {}), 2500); }
    else if (tries > 600) clearInterval(wait); // ~10 minutes: covers logging in later
  }, 1000);
});


// 1 Oct: who is reporting a problem (report.js). Never contact details.
window.llsReportWho = function () {
  const t = typeof llsGetTeacherSession === "function" ? llsGetTeacherSession() : null;
  const role = typeof llsRole === "function" ? llsRole() : "";
  return t ? `Teacher: ${t.name || t.teacherId || ""}` : (role ? `Office (${role})` : "Not logged in");
};
window.llsReportExtra = function () {
  const page = document.querySelector(".page.active")?.id || "";
  const parts = [];
  if (page) parts.push("Portal page: " + page.replace(/^page-/, ""));
  if (window.llsServerVersion) parts.push("Apps Script: V" + window.llsServerVersion);
  try {
    const waiting = (typeof llsOutboxLoad === "function" ? llsOutboxLoad().length : 0) + (typeof llsSaveQLoad === "function" ? llsSaveQLoad().length : 0);
    if (waiting) parts.push("Changes still waiting to be sent: " + waiting);
  } catch (_) {}
  return parts.join("\n");
};


/* =========================================================
   1 Oct — in-app GUIDE (❓ Guide in the left menu)
   Two short how-tos, Teachers and Office, in English and Italian.
   Opens on the right tab for who is logged in and in the portal's
   language. The words in quotes match the buttons on screen.
========================================================= */
const LLS_GUIDE = {
  teacher: {
    en: {
      intro: "Everything for a lesson is on one page. It takes a couple of minutes between classes.",
      steps: [
        ["Log in", "Choose Teacher, then your Teacher ID (e.g. TCH0002) or email, and your PIN."],
        ["★ Lesson", "Today's lessons are buttons at the top. Tap yours. ✓ = saved, ⏳ = still sending."],
        ["📋 My registers", "At the top of the Lesson page: only the classes with a register still to fill in (since the course started). Tap a class to see the missing dates, tap a date and the lesson opens, ready to fill in. \"📅 See the whole week\" shows every lesson of the week (‹ goes back a week, ✏️ Edit changes one already saved). The office sees the same list for every teacher."],
        ["📚 Lesson plans", "Classes with a course (English File A2, B1 exam, Kitchen English) show the PowerPoint lessons in order. ✓ = this class has already had it (date and teacher), ➡ = next one. \"Teach today\" fills in Unit / page, What we did and the skills for you: check them and save as usual. A lesson already taught asks you to tap twice, so nobody repeats it by mistake."],
        ["🚫 Cancelled lessons and make-ups", "A cancelled lesson shows 🚫 and doesn't need filling in. If it took place after all, fill it in as usual. A make-up lesson: open the class on the day you teach it (Lesson page → date → All my classes) and save as usual; it counts as a make-up by itself."],
        ["1 · Who is teaching?", "Tap \"I'm teaching it\". If someone else is teaching, tap \"Another teacher\" and choose their name. \"Nobody came\" and \"Cancelled\" are there too."],
        ["3 · Register", "Tap Here / Late / Absent / Excused (\"Everyone here\" does it in one go). Choose \"How did they do?\" for everyone who came: it counts towards their progress."],
        ["4 · What did you do today?", "Tick the skills you covered (Grammar, Reading, Speaking…). Each tick adds a line to the Lesson details box (from the book lesson when there is one), e.g. \"Grammar: past simple\". Change or add anything in that one box. Students see it on their road map. For a ⭐ Special lesson (Halloween, Christmas…) tick the box instead."],
        ["Notes for the next teacher", "Private: only staff see them. \"Anything else?\" is optional and students can see it."],
        ["5 · Homework (optional)", "Title + instructions. The due date is the next lesson. It goes straight to the students' app. \"📎 Attach files\" adds a worksheet, a photo of the page or audio."],
        ["📎 Files and 📥 work to mark", "Under \"Recent homework\": \"📎 Files\" adds or removes files. When students hand in photos of their work you see \"📥 Work · to mark\": open each photo, write a mark and a comment, press \"Save mark\". Students see it in their app."],
        ["💾 Save lesson", "It's saved on your device at once and sent to Google in the background: you can go to your next class. The badge turns \"✓ Saved · in Google Sheets\"."],
        ["Unit − / +", "When the class starts a new unit of the book, press + (the practice in the students' app follows)."],
        ["Tests", "Homework page → \"+ New test\": multiple choice or typed answers. Students take it in their app; you see the results."],
        ["Forgot a lesson?", "When you log in, a \"TUT TUT\" reminder lists lessons without notes. Tap \"Fill it in now\". Not your lesson, or cancelled? Tap \"Not mine / cancelled?\" and choose: another teacher covered it, it was cancelled, or it isn't your class. Rosanna sorts it out; whoever covered gets the reminder."]
      ],
      tip: "Something not working? Use 🐞 Report a problem in the left menu: it emails the school with the details."
    },
    it: {
      intro: "Tutto quello che serve per una lezione è in una pagina. Bastano un paio di minuti tra una classe e l'altra.",
      steps: [
        ["Accesso", "Scegli Insegnante, poi il tuo ID (es. TCH0002) o la tua email, e il PIN."],
        ["★ Lezione", "Le lezioni di oggi sono i pulsanti in alto. Tocca la tua. ✓ = salvata, ⏳ = in invio."],,
        ["📋 La mia settimana", "In cima alla pagina Lezione: tutte le tue lezioni della settimana. ✅ compilata, ⚠ da compilare. Tocca \"✏️ Compila ora\" (o la lezione) e si apre, pronta da compilare; \"✏️ Modifica\" cambia una già salvata. ‹ torna alla settimana prima. La segreteria vede lo stesso elenco."],
        ["📚 Piani di lezione", "Le classi con un corso (English File A2, B1 esame, Kitchen English) mostrano le lezioni PowerPoint in ordine. ✓ = la classe l'ha già fatta (data e insegnante), ➡ = la prossima. \"Faccio questa oggi\" compila Unità / pagina, Cosa abbiamo fatto e le abilità: controlla e salva come sempre. Una lezione già fatta chiede due tocchi, così nessuno la ripete per sbaglio."],
        ["🚫 Lezioni annullate e recuperi", "Una lezione annullata ha 🚫 e non va compilata. Se invece si è fatta, compilala come sempre. Un recupero: apri la classe il giorno in cui lo fai (pagina Lezione → data → Tutte le mie classi) e salva come sempre; conta da solo come recupero."]
        ["1 · Appello", "Tocca Presente / In ritardo / Assente / Giustificato (\"Tutti presenti\" li segna tutti). Scegli \"Com'è andata?\" per ogni studente presente: conta nei suoi progressi."],
        ["2 · Cosa avete fatto oggi?", "Tocca le abilità (Grammatica, Lettura, Parlato…) e tocca un argomento suggerito o scrivilo. Gli studenti lo vedono nel loro percorso. Per una ⭐ lezione speciale (Halloween, Natale…) spunta la casella."],
        ["Note per il prossimo insegnante", "Private: le vede solo lo staff. \"Altro?\" è facoltativo e lo vedono gli studenti."],
        ["3 · Compiti (facoltativi)", "Titolo + istruzioni. La consegna è la lezione successiva. Vanno subito nell'app degli studenti. \"📎 Attach files\" aggiunge una scheda, la foto della pagina o un audio."],
        ["📎 File e 📥 lavori da correggere", "Sotto \"Recent homework\": \"📎 Files\" aggiunge o toglie file. Quando gli studenti consegnano le foto dei compiti vedi \"📥 Work · to mark\": apri ogni foto, scrivi voto e commento, premi \"Save mark\". Gli studenti li vedono nell'app."],
        ["💾 Salva lezione", "Si salva subito sul dispositivo e parte verso Google in sottofondo: puoi andare alla classe successiva. Il badge diventa \"✓ Salvata · su Google Sheets\"."],
        ["Unità − / +", "Quando la classe inizia una nuova unità del libro, premi + (gli esercizi nell'app seguono)."],
        ["Test", "Pagina Compiti → \"+ Nuovo test\": scelta multipla o risposta scritta. Gli studenti lo fanno nell'app; tu vedi i risultati."],
        ["Lezione dimenticata?", "Quando entri, il promemoria \"TUT TUT\" mostra le lezioni senza note. Tocca \"Fill it in now\". Non era tua, o è stata annullata? Tocca \"Not mine / cancelled?\" e scegli: l'ha coperta un altro insegnante, è stata annullata, o non è la tua classe. Rosanna sistema; il promemoria va a chi l'ha coperta."]
      ],
      tip: "Qualcosa non funziona? Usa 🐞 Segnala un problema nel menu a sinistra: manda un'email alla scuola con i dettagli."
    }
  },
  office: {
    en: {
      intro: "The office side of the portal: students, payments, enquiries and app links.",
      steps: [
        ["Log in", "Choose Office / Admin and the office password."],
        ["Students", "\"+ Add student\" and choose the class. \"Edit\" to change details. \"Deactivate\" when someone leaves (their history is kept)."],
        ["📱 App link", "On a student: open their app (\"Open app\"), copy the link or \"Send on WhatsApp\" (private chats only, never groups). \"Make new link\" if a slip is lost: the old one stops working."],
        ["Fees & Payments · new course", "\"+ Record payment\": total fee, payment plan and due dates, plus the first payment if they pay now."],
        ["Fees & Payments · later payments", "\"Add payment\" on the fee and choose \"Which payment is this?\". A yellow warning appears if it looks like a duplicate."],
        ["A payment entered by mistake", "\"Payments\" on the fee → \"Void payment\" with a reason. It's never deleted: it stays crossed out and stops counting."],
        ["Reminders", "Filter \"Overdue\" and use the WhatsApp reminder button on the fee."],
        ["Enquiries", "\"+ New enquiry\" for calls and visits (the website form adds them by itself). Move the stage, then \"Convert to Student\" when they enrol."],
        ["Classes & Teachers", "Edit days, times, rooms and book unit. \"📱 App links\" on a class gives every student's link. Teachers: \"+ Add teacher\" with a PIN."],
        ["🛠 Lessons to sort out", "On the Dashboard: lessons a teacher says were covered by someone else, cancelled, or not theirs. Do what it says (\"Open lesson\" / \"Open class\"), then press \"Sorted ✓\"."],,
        ["💶 In class, but no payment details", "On the Dashboard (and in 🔔): students coming to lessons with no course fee recorded. Press \"+ Record payment\", put the total fee and payment plan, Amount paid = what they paid today (or 0), Save. They leave the list. \"How to fix it\" on the panel has the steps."],
        ["📋 This week's lessons", "On the Dashboard: which lessons teachers haven't filled in yet this week, with a count per teacher. \"Show all\" lists every lesson. A gentle WhatsApp to the teacher is usually enough."],
        ["🚫 Cancel lessons", "Dashboard → \"🚫 Cancel lessons\": choose the teacher (or class), the dates and the times they're away. Check the list (lessons that only partly clash are explained), then \"Cancel N lessons\". Copy the ready-made message for each class and send it on WhatsApp. Cancelled lessons don't count for attendance or progress; \"Lessons owed\" shows how many to add at the end of the course. A teacher's \"cancelled\" report has \"🚫 Record as cancelled\"."]
        ["The ⏳ pill at the top", "Changes still on their way to Google. Wait for it to go before closing the page. If it turns ⚠, tap it to try again."]
      ],
      tip: "Something not working? 🐞 Report a problem (left menu) emails the school with the details."
    },
    it: {
      intro: "La parte segreteria del portale: studenti, pagamenti, richieste e link dell'app.",
      steps: [
        ["Accesso", "Scegli Segreteria / Direzione e la password della segreteria."],
        ["Studenti", "\"+ Aggiungi studente\" e scegli la classe. \"Modifica\" per cambiare i dati. \"Disattiva\" chi lascia la scuola (lo storico resta)."],
        ["📱 Link app", "Su uno studente: apri la sua app, copia il link o \"Invia su WhatsApp\" (solo in privato, mai nei gruppi). \"Nuovo link\" se perde il foglietto: quello vecchio smette di funzionare."],
        ["Quote e pagamenti · nuovo corso", "\"+ Registra pagamento\": quota totale, piano di pagamento e scadenze, più il primo pagamento se paga subito."],
        ["Quote e pagamenti · pagamenti successivi", "\"Aggiungi pagamento\" sulla quota e scegli \"Quale pagamento è?\". Se sembra un doppione compare un avviso giallo."],
        ["Pagamento inserito per errore", "\"Pagamenti\" sulla quota → \"Annulla pagamento\" con il motivo. Non si cancella mai: resta barrato e non conta più."],
        ["Promemoria", "Filtra \"Scaduto\" e usa il pulsante WhatsApp di promemoria sulla quota."],
        ["Richieste", "\"+ Nuova richiesta\" per telefonate e visite (il modulo del sito le aggiunge da solo). Aggiorna la fase, poi \"Trasforma in studente\" quando si iscrive."],
        ["Classi e insegnanti", "Modifica giorni, orari, aule e unità del libro. \"📱 Link app\" su una classe dà i link di tutti gli studenti. Insegnanti: \"+ Add teacher\" con un PIN."],
        ["🛠 Lezioni da sistemare", "Nella Dashboard: lezioni che un insegnante segnala come coperte da un collega, annullate o non sue. Fai quello che dice (\"Open lesson\" / \"Open class\"), poi premi \"Sorted ✓\"."],,
        ["💶 In classe, ma senza dati di pagamento", "Nella Dashboard (e nelle 🔔): studenti che vengono a lezione senza quota del corso registrata. Premi \"+ Registra pagamento\", inserisci quota totale e piano di pagamento, Importo pagato = quanto hanno pagato oggi (o 0), Salva. Spariscono dall'elenco. \"Come sistemarlo\" nel riquadro ha i passaggi."],
        ["📋 Le lezioni della settimana", "Nella Dashboard: le lezioni che gli insegnanti non hanno ancora compilato questa settimana, con il conto per insegnante. \"Mostra tutte\" elenca ogni lezione. Di solito basta un WhatsApp gentile all'insegnante."],
        ["🚫 Annulla lezioni", "Dashboard → \"🚫 Annulla lezioni\": scegli l'insegnante (o la classe), le date e gli orari in cui manca. Controlla l'elenco (le lezioni che si sovrappongono solo in parte sono spiegate), poi \"Annulla N lezioni\". Copia il messaggio pronto per ogni classe e mandalo su WhatsApp. Le lezioni annullate non contano per presenze e progressi; \"Lezioni da recuperare\" dice quante aggiungere alla fine del corso. La segnalazione \"annullata\" di un insegnante ha \"🚫 Registra come annullata\"."]
        ["Il pulsante ⏳ in alto", "Modifiche ancora in viaggio verso Google. Aspetta che sparisca prima di chiudere la pagina. Se diventa ⚠, toccalo per riprovare."]
      ],
      tip: "Qualcosa non funziona? 🐞 Segnala un problema (menu a sinistra) manda un'email alla scuola con i dettagli."
    }
  }
};
let llsGuideState = { tab: "", lang: "" };

function llsRenderGuide() {
  const body = byId("guideBody");
  if (!body) return;
  // 11 Oct: third tab "How we teach" (English only: it is about teaching English).
  if (llsGuideState.tab === "methods") {
    body.innerHTML = `<div class="methods-guide">${LLS_METHODS_HTML}</div>`;
    document.querySelectorAll("[data-guide-tab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.guideTab === "methods")));
    return;
  }
  const g = LLS_GUIDE[llsGuideState.tab][llsGuideState.lang];
  body.innerHTML = `<p class="guide-intro">${escapeHtml(g.intro)}</p>
    <ol>${g.steps.map(([t, d]) => `<li><div><strong>${escapeHtml(t)}</strong><span>${escapeHtml(d)}</span></div></li>`).join("")}</ol>
    <p class="guide-tip">🐞 ${escapeHtml(g.tip.replace(/^🐞\s*/, ""))}</p>`;
  document.querySelectorAll("[data-guide-tab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.guideTab === llsGuideState.tab)));
  const lb = document.querySelector("[data-guide-lang]");
  if (lb) lb.textContent = llsGuideState.lang === "it" ? "🇬🇧 English" : "🇮🇹 Italiano";
}

/* =========================================================
   11 Oct (owner) — "📘 How we teach": a short methods guide for teachers,
   in the Guide (third tab) and one tap from the Lesson page. Our preferred
   way is TPRS (+ TPR for young learners) and "We make English fun!".
========================================================= */
const LLS_METHODS_HTML = `
<div class="mg-hero">
  <div class="mg-star">★ Our way at LLS</div>
  <h3>TPRS + the communicative approach, blended · “We make English fun!”</h3>
  <p>We teach through <b>stories, questions and lots of repetition</b> (TPRS), so students hear the new language many times in a way that makes sense to them, and through <b>real communication</b> (communicative approach): students spend most of the lesson <i>using</i> English with each other for a reason. With young children we add <b>TPR</b> (moving, miming, songs). Every lesson has <b>at least one game</b> and <b>homework</b>.</p>
</div>
<div class="mg-principle">🧭 <b>Method is a principle, not a rulebook.</b> Plan from the lesson aim and the book; then choose the <b>best activity for that aim</b>. Use TPRS and communicative ideas wherever they fit, but a good activity that fits the lesson always beats forcing a method.</div>

<h4>✅ Golden rules (every lesson)</h4>
<ul class="mg-rules">
  <li><b>Plan first:</b> “Students can… by the end.” Max new words: 6 (A1–A2), 8 (B1), 10–12 (B2+).</li>
  <li><b>English first, then Italian.</b> Students try to explain in English; Italian only to check or consolidate.</li>
  <li><b>Show an example before every task.</b> Do the first one together.</li>
  <li><b>Questions before reading or listening</b>; answers after, one by one.</li>
  <li><b>Controlled first, then free</b> (gap-fill → personal speaking).</li>
  <li><b>Games:</b> adults at least 1, children at least 3. Add an <b>extension</b> question for fast finishers.</li>
  <li><b>Correct errors later</b>, not mid-sentence: note them, then go through 3–4 at the end.</li>
  <li><b>Finish with retrieval</b> (“3 things you learnt”), not “Any questions?”.</li>
</ul>

<details class="mg-card mg-main" open><summary>★ 1 · TPRS: Teaching Proficiency through Reading and Storytelling <span>our main method</span></summary>
  <p><b>What:</b> you build a short story <i>with</i> the class, using 2–3 target structures, and ask lots of easy questions about every line (“circling”). Students understand everything, hear the structure 30–50 times, and then read and retell it.</p>
  <p><b>The steps:</b></p>
  <ol class="mg-steps">
    <li><b>PQA</b> – personal questions with the target: “Do you <u>want</u> a dog? Who <u>wants</u> a dog? Marco <u>wants</u> a dog!”</li>
    <li><b>Establish meaning</b> – write the structure on the board; English, then Italian (<i>wants = vuole</i>).</li>
    <li><b>Ask the story</b> – students choose the details (names, places, funny problems). Circle every line. Students act it out.</li>
    <li><b>Read</b> – the class version of the story, then the book text.</li>
    <li><b>Pop-up grammar</b> – 10 seconds: “Why <i>wants</i> with an s? Because it's <i>he</i>.”</li>
    <li><b>Retell and change</b> – pairs retell with new details; then personal speaking or writing.</li>
  </ol>
  <p><b>Circling</b> = asking about the same sentence in different ways:</p>
  <div class="mg-ex"><b>Teacher:</b> “Class, Marco wants a dog.” <i>(Ohhh!)</i><br>
  “Does Marco want a dog?” – <i>Yes!</i> · “Does Marco want a cat?” – <i>No!</i><br>
  “Does Marco want a cat or a dog?” – <i>A dog!</i> · “What does Marco want?” – <i>A dog!</i><br>
  “Does Giulia want a dog?” – <i>No!</i> · “Who wants a dog?” – <i>Marco!</i></div>
  <p><b>Example A2 (past simple, “went / saw / bought”):</b> “Last Saturday Sara <u>went</u> to Palermo. She <u>saw</u> a giant cannolo. She <u>bought</u> it…” Students choose the place, what she saw and what went wrong. Then they read it and retell it as “Last Saturday <i>I</i> went…”.</p>
  <p><b>Example B1–B2 (deduction, “must / might / can't”):</b> a mystery story: “A man is standing outside the school at midnight with a ladder…” The class asks and decides: “He <u>must</u> be a thief!” “He <u>might</u> be the caretaker.” “He <u>can't</u> be a student – it's midnight!”</p>
  <p class="mg-tip">💡 Keep it slow, point at the board every time you say the structure, and check understanding with your fingers (1–10). If they are lost, go back and circle more.</p>
</details>

<details class="mg-card mg-main"><summary>★ 2 · The communicative approach (CLT) <span>our second main method</span></summary>
  <p><b>What it means in practice:</b> English is a tool for doing things, so the lesson is built around students <b>talking to each other to exchange real information, opinions or solve a problem</b> – not just repeating or filling gaps. Grammar is there to help them say what they want to say.</p>
  <p><b>What it looks like in class:</b></p>
  <ul class="mg-rules">
    <li><b>Students talk more than the teacher</b> – most speaking in pairs and groups (aim: you talk less than 30% of the time).</li>
    <li><b>A real reason to speak</b> – an <b>information gap</b> (A knows something B doesn't), an opinion gap or a problem to solve.</li>
    <li><b>Meaning first, accuracy after</b> – during fluency tasks don't interrupt; note mistakes and correct them at the end.</li>
    <li><b>Real-life language and situations</b> – ordering food, asking the way, a job interview, a phone call.</li>
    <li><b>Personalisation</b> – students talk about <i>their</i> lives, opinions and town.</li>
    <li><b>Useful phrases on the board</b> before a speaking task (“What do you think? · I agree because… · Really?”).</li>
  </ul>
  <p><b>Typical activities:</b></p>
  <div class="mg-ex"><b>Information gap:</b> A has a timetable with the times missing, B has the times – they ask “What time does the bus to Palermo leave?”<br>
  <b>Role-play:</b> at the restaurant, at the doctor's, returning something to a shop (role cards for A and B).<br>
  <b>Survey / Find someone who…:</b> “Find someone who has been to London. Ask one more question!”<br>
  <b>Opinion line / ranking:</b> stand on a line from “agree” to “disagree”; rank 6 things and agree as a group.<br>
  <b>Problem-solving:</b> “You have €50 for a class party. Decide together what to buy.”<br>
  <b>Jigsaw reading/listening:</b> each pair reads a different part, then they tell each other.</div>
  <p class="mg-tip">💡 <b>TPRS + communicative together:</b> use TPRS to give students lots of understandable input with the new language (the story), then a communicative task so they use it for real (interview each other, role-play the story, solve a problem in it).</p>
</details>

<details class="mg-card mg-main"><summary>★ 3 · TPR: Total Physical Response <span>young learners & beginners</span></summary>
  <p><b>What:</b> students show they understand by <b>doing</b> – moving, pointing, miming – before they have to speak.</p>
  <div class="mg-ex">“Stand up! · Touch your nose! · Jump three times! · Point to something red!”<br>Game: <b>Teacher says…</b> (Simon says) – only move if you hear “Teacher says”.<br>Songs: <i>Head, shoulders, knees and toes</i> · story with actions (<i>Brown bear, brown bear…</i>).</div>
  <p class="mg-tip">💡 Do it yourself first, then with them, then let a child be the teacher. Great as a warmer for teens too (body parts, actions, prepositions).</p>
</details>

<h4>🧰 Other methods to use when they fit</h4>

<details class="mg-card"><summary>PPP: Presentation, Practice, Production <span>new grammar, low levels</span></summary>
  <p>Show the new form in a context → check meaning with simple questions → controlled practice → free speaking.</p>
  <div class="mg-ex">Past simple: picture of your weekend → “I <u>went</u> to the beach. <u>Did</u> I go to school? No!” → gap-fill → pairs: “What did you do last weekend?”</div>
</details>

<details class="mg-card"><summary>Guided discovery <span>English File texts</span></summary>
  <p>Students read or listen first, then <b>find</b> the examples in the text and work out the rule with your questions.</p>
  <div class="mg-ex">“Find 3 sentences with <i>used to</i>. Is it about now or the past? Does it still happen?” → students complete the rule → practice.</div>
</details>

<details class="mg-card"><summary>TTT: Test, Teach, Test <span>revision, B1 and above</span></summary>
  <p>A quick task first, teach only what they got wrong, then a second task.</p>
  <div class="mg-ex">10 present perfect / past simple sentences → most get “since/for” wrong → teach just that → new set + “How long have you…?” questions.</div>
  <p class="mg-tip">Don't use it for brand-new grammar: it only shows them what they can't do.</p>
</details>

<details class="mg-card"><summary>Task-based learning <span>teens & adults</span></summary>
  <p>Give a real task first; teach the language they needed afterwards.</p>
  <div class="mg-ex">“Plan a day in Palermo for a British visitor: budget €30.” Groups plan and present → you collect the useful phrases and mistakes on the board → they improve and present again.</div>
</details>

<details class="mg-card"><summary>Communicative games & speaking tasks <span>every level</span></summary>
  <div class="mg-ex"><b>Find someone who…</b> (mingle) · <b>Describe and draw</b> · <b>Taboo / Describe it!</b> · <b>Information gap</b> (A and B have different facts) · <b>Hot seat</b> (one student is a character, the class asks questions) · <b>Spot the error</b> team game.</div>
  <p class="mg-tip">Always give the useful phrases for the task (“I think… / I'm not sure… / Me too!”), and a clear goal (“find 3 people who…”).</p>
</details>

<h4>🎯 Which one when?</h4>
<table class="mg-table">
  <tr><th>Class</th><th>Main</th><th>Plus</th></tr>
  <tr><td>Tiny Talkers, Pre-Starters</td><td>TPR, songs, picture stories</td><td>very simple TPRS (“Is it a red cat?”)</td></tr>
  <tr><td>Starters, Movers, Flyers</td><td>TPRS stories + TPR</td><td>3+ games, PPP for new grammar</td></tr>
  <tr><td>Teens (B1–B2)</td><td>TPRS + communicative + guided discovery</td><td>games, exam tasks, TTT for revision</td></tr>
  <tr><td>Adults</td><td>Communicative + TPRS + guided discovery</td><td>task-based, real-life role-plays</td></tr>
  <tr><td>1-2-1</td><td>Communicative: real conversation about their life and needs + PQA</td><td>task-based on their real needs</td></tr>
</table>
<h4>📝 Homework</h4>
<p>Every group, every lesson – short and linked to what you did (the portal suggests ideas in step 5). Young children: drawing, colouring, a song to sing at home.</p>
<p class="mg-foot">Questions or a better idea? Tell Cole: this guide grows with what works in our classrooms.</p>`;

function llsOpenMethods() {
  llsGuideState.tab = "methods";
  if (!llsGuideState.lang) { try { llsGuideState.lang = localStorage.getItem("lls_lang") === "it" ? "it" : "en"; } catch (_) { llsGuideState.lang = "en"; } }
  llsRenderGuide();
  openModal("guideModal");
}
document.addEventListener("click", (e) => {
  const b = e.target && e.target.closest ? e.target.closest("[data-open-methods]") : null;
  if (!b) return;
  e.preventDefault();
  llsOpenMethods();
});

function llsOpenGuide() {
  let lang = "en";
  try { lang = localStorage.getItem("lls_lang") === "it" ? "it" : "en"; } catch (_) {}
  const teacher = typeof llsRole === "function" && llsRole() === "teacher";
  llsGuideState = { tab: llsGuideState.tab || (teacher ? "teacher" : "office"), lang: llsGuideState.lang || lang };
  llsRenderGuide();
  openModal("guideModal");
}

document.addEventListener("DOMContentLoaded", () => {
  byId("openGuide")?.addEventListener("click", (e) => { e.preventDefault(); llsOpenGuide(); });
  document.querySelectorAll("[data-guide-tab]").forEach((b) => b.addEventListener("click", () => { llsGuideState.tab = b.dataset.guideTab; llsRenderGuide(); }));
  document.querySelector("[data-guide-lang]")?.addEventListener("click", () => { llsGuideState.lang = llsGuideState.lang === "it" ? "en" : "it"; llsRenderGuide(); });
});


/* 1 Oct — homework suggestion from the book (Power Up 1 for Starters):
   one tap fills the homework with the current unit and its Pupil's Book
   pages. The teacher can change anything before saving. */
function llsRenderHwSuggest(cls) {
  const box = byId("lessonHwSuggest");
  if (!box) return;
  const course = cls && cls.book && window.LLS_COURSES && LLS_COURSES[cls.book];
  const unit = Number(cls && cls.currentUnit) || 0;
  const lesson = course && course.pages && course.lessons.find((l) => l.unit === unit);
  if (!lesson) { box.hidden = true; box.innerHTML = ""; return; }
  const from = course.pages[unit];
  const next = course.pages[unit + 1];
  const pages = from ? (next ? `p. ${from}–${next - 1}` : `p. ${from}`) : "";
  const title = `${course.title} · Unit ${unit}: ${lesson.title}`;
  const text = [pages ? `${course.pagesLabel || "Book"} ${pages}` : "", "Activity Book: Unit " + unit].filter(Boolean).join(" · ");
  box.hidden = false;
  box.innerHTML = `<button type="button" class="sk-chip" title="${escapeHtml(text)}">📗 Unit ${unit} · ${escapeHtml(lesson.title)}${pages ? ` (${escapeHtml(pages)})` : ""}</button>`;
  box.querySelector("button").addEventListener("click", () => {
    setValue("lessonHwTitle", title);
    if (!value("lessonHwText").trim()) setValue("lessonHwText", text);
    byId("lessonHwText")?.focus();
  });
}



/* =========================================================
   2 Oct — HOMEWORK FILES (needs Apps Script V29)
   Teachers attach worksheets / photos / audio to a homework; every
   teacher and the students of that class can open them. Students hand
   in photos or PDFs of their work from the app; here the teacher opens
   it and saves a mark + comment the student sees in the app.
   Files live privately in the school's Google Drive; they are opened
   through Apps Script after a login check (no public links).
========================================================= */
const LLS_FILE_MAX = 8 * 1024 * 1024;
const LLS_FILE_ICON = (type) => /^image\//.test(type) ? "🖼️" : /pdf/.test(type) ? "📄" : /^audio\//.test(type) ? "🎧" : "📎";

function llsHwFileCounts_(homeworkId, from) {
  from = from || llsHomeworkCache;
  const files = (from.files || []).filter((f) => f.homeworkId === homeworkId);
  const studentsIn = new Set(files.filter((f) => f.kind === "Work").map((f) => f.studentId));
  let toMark = 0;
  studentsIn.forEach((sid) => {
    const rec = (from.status || []).find((s) => String(s["Homework ID"] || "") === homeworkId && String(s["Student ID"] || "").trim() === sid);
    if (!rec || (!String(rec["Mark"] || "").trim() && !String(rec["Feedback"] || "").trim())) toMark++;
  });
  return { teacher: files.filter((f) => f.kind === "Homework").length, students: studentsIn.size, toMark };
}

function llsHwWorkFor_(homeworkId, studentId) {
  return (llsHomeworkCache.files || []).filter((f) => f.kind === "Work" && f.homeworkId === homeworkId && f.studentId === studentId);
}

function llsFileChip_(f, removable) {
  const when = f.addedAt ? new Date(f.addedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "";
  return `<span class="hw-file-chip"><button type="button" class="hw-file-open" data-open-file="${escapeAttribute(f.fileId)}" title="Open">${LLS_FILE_ICON(f.type)} ${escapeHtml(f.name)}</button>${when ? `<small>${escapeHtml(when)}${f.addedBy && f.kind === "Homework" ? " · " + escapeHtml(f.addedBy) : ""}</small>` : ""}${removable ? `<button type="button" class="hw-file-remove" data-remove-file="${escapeAttribute(f.fileId)}" title="Remove" aria-label="Remove ${escapeAttribute(f.name)}">✕</button>` : ""}</span>`;
}

function llsWireFileChips_(root, onRemoved) {
  root.querySelectorAll("[data-open-file]").forEach((b) => b.addEventListener("click", () => {
    const f = (llsHomeworkCache.files || []).find((x) => x.fileId === b.dataset.openFile);
    llsOpenFile_(b.dataset.openFile, f);
  }));
  root.querySelectorAll("[data-remove-file]").forEach((b) => b.addEventListener("click", async () => {
    const f = (llsHomeworkCache.files || []).find((x) => x.fileId === b.dataset.removeFile);
    if (!window.confirm(`Remove "${f ? f.name : "this file"}"? Students won't see it any more.`)) return;
    b.disabled = true;
    try {
      await llsApiPost({ action: "removeFile", fileId: b.dataset.removeFile });
      llsHomeworkCache.files = (llsHomeworkCache.files || []).filter((x) => x.fileId !== b.dataset.removeFile);
      showToast("File removed.", "success");
      if (onRemoved) onRemoved();
      llsRepaintHomeworkCounts_();
    } catch (error) {
      b.disabled = false;
      showToast(llsFileError_(error), "error");
    }
  }));
}

function llsFileError_(error) {
  const m = String(error && error.message || error || "");
  return /Unknown (mutation )?action/.test(m) ? "Files need the Google update V29. Ask Cole to install it." : m;
}

// Opens the file in a new tab (the tab is opened straight away so the
// browser doesn't block it, then filled when Google sends the file).
// 31 Oct (owner): "I can't zoom in on her homework" – images open in a zoom viewer (buttons, wheel, pinch, drag).
function llsZoomView_(src, title) {
  let el = byId("llsZoom");
  if (!el) { el = document.createElement("div"); el.id = "llsZoom"; el.className = "lls-zoom"; document.body.appendChild(el); }
  el.innerHTML = `<div class="lz-bar"><b>${escapeHtml(title)}</b><span><button type="button" data-z="-">−</button><button type="button" data-z="fit">Fit</button><button type="button" data-z="+">+</button><button type="button" data-z="r">⟳</button><button type="button" data-z="x">✕ Close</button></span></div><div class="lz-stage"><img alt="" draggable="false"></div>`;
  el.hidden = false;
  const img = el.querySelector("img"), stage = el.querySelector(".lz-stage");
  let z = 1, rot = 0, x = 0, y = 0;
  const apply = () => { img.style.transform = `translate(${x}px,${y}px) scale(${z}) rotate(${rot}deg)`; };
  img.onload = apply; img.src = src;
  el.querySelectorAll("[data-z]").forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.z;
    if (k === "x") { el.hidden = true; el.innerHTML = ""; return; }
    if (k === "+") z = Math.min(8, z * 1.4); else if (k === "-") z = Math.max(0.3, z / 1.4); else if (k === "r") rot = (rot + 90) % 360; else { z = 1; x = 0; y = 0; }
    apply();
  }));
  stage.addEventListener("wheel", (e) => { e.preventDefault(); z = Math.min(8, Math.max(0.3, z * (e.deltaY < 0 ? 1.15 : 1 / 1.15))); apply(); }, { passive: false });
  const pts = new Map(); let last = null, pinch = 0;
  stage.addEventListener("pointerdown", (e) => { stage.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY]; });
  stage.addEventListener("pointermove", (e) => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) { z = Math.min(8, Math.max(0.3, z * d / pinch)); apply(); } pinch = d; return; }
    if (last) { x += e.clientX - last[0]; y += e.clientY - last[1]; last = [e.clientX, e.clientY]; apply(); }
  });
  const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; if (!pts.size) last = null; };
  stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
  stage.addEventListener("dblclick", () => { z = z > 1.5 ? 1 : 2.5; if (z === 1) { x = 0; y = 0; } apply(); });
}
async function llsOpenFile_(fileId, meta) {
  const win = window.open("", "_blank");
  if (win) { try { win.document.title = "Opening…"; win.document.body.innerHTML = '<p style="font:16px system-ui;padding:24px;color:#16275c">Opening the file…</p>'; } catch (_) {} }
  try {
    const url = new URL(LLS_API_URL);
    url.searchParams.set("action", "getFile");
    url.searchParams.set("fileId", fileId);
    url.searchParams.set("token", sessionStorage.getItem(LLS_ADMIN_TOKEN_KEY) || "");
    url.searchParams.set("t", Date.now());
    const response = await llsFetch_(url.toString(), { method: "GET", cache: "no-store", redirect: "follow" }, { timeoutMs: 90000, save: true });
    const data = JSON.parse(await response.text());
    if (!data.success) throw new Error(data.error || "Could not open the file.");
    const file = data.file || meta || {};
    const bytes = Uint8Array.from(atob(data.data), (c) => c.charCodeAt(0));
    const blobUrl = URL.createObjectURL(new Blob([bytes], { type: file.type || "application/octet-stream" }));
    const viewable = /^(image\/|audio\/|application\/pdf|text\/plain)/.test(file.type || "");
    if (/^image\//.test(file.type || "")) { if (win) win.close(); llsZoomView_(blobUrl, file.name || "Image"); return; }
    if (win && viewable) { win.location.href = blobUrl; }
    else {
      if (win) win.close();
      const a = document.createElement("a");
      a.href = blobUrl; a.download = file.name || "file"; document.body.appendChild(a); a.click(); a.remove();
    }
    setTimeout(() => URL.revokeObjectURL(blobUrl), 120000);
  } catch (error) {
    if (win) win.close();
    showToast(llsFileError_(error.timeout ? new Error("The file took too long to arrive. Try again.") : error), "error");
  }
}

// Photos are made smaller (max 1800 px, JPEG) so they upload fast on a phone.
async function llsReadUpload_(file) {
  let blob = file, type = file.type || "", name = file.name || "file";
  if (/^image\/(jpeg|png|webp|heic|heif)$/i.test(type) && file.size > 500 * 1024 && typeof createImageBitmap === "function") {
    try {
      const img = await createImageBitmap(file);
      const scale = Math.min(1, 1800 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const small = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
      if (small && small.size < file.size) { blob = small; type = "image/jpeg"; name = name.replace(/\.[a-z0-9]+$/i, "") + ".jpg"; }
    } catch (_) { /* keep the original */ }
  }
  if (!type && /\.pdf$/i.test(name)) type = "application/pdf";
  if (blob.size > LLS_FILE_MAX) throw new Error(`"${name}" is too big (max 8 MB).`);
  const data = await new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).replace(/^data:[^,]*,/, ""));
    r.onerror = () => reject(new Error(`Couldn't read "${name}".`));
    r.readAsDataURL(blob);
  });
  return { name, type, data };
}

async function llsUploadHwFiles_(homeworkId, files) {
  let sent = 0;
  for (let i = 0; i < files.length; i++) {
    try {
      showToast(`Uploading ${i + 1} of ${files.length}: ${files[i].name}…`, "info");
      const up = await llsReadUpload_(files[i]);
      const res = await llsApiPost(Object.assign({ action: "uploadHomeworkFile", homeworkId }, up));
      if (res.file) llsHomeworkCache.files = (llsHomeworkCache.files || []).concat(res.file);
      sent++;
    } catch (error) {
      showToast(llsFileError_(error), "error");
    }
  }
  return sent;
}

function llsOpenHwFiles(homeworkId) {
  const hw = (llsHomeworkCache.homework || []).find((h) => String(h["Homework ID"] || "") === homeworkId);
  if (!hw) return;
  const render = () => {
    const files = (llsHomeworkCache.files || []).filter((f) => f.kind === "Homework" && f.homeworkId === homeworkId);
    text("homeworkFilesTitle", String(hw["Title"] || "Homework"));
    const list = byId("homeworkFilesList");
    list.innerHTML = files.length
      ? `<div class="hw-file-chips">${files.map((f) => llsFileChip_(f, true)).join("")}</div>`
      : `<p class="muted" style="margin:0;">No files yet. Add a worksheet, a photo of the page or an audio file.</p>`;
    llsWireFileChips_(list, render);
  };
  render();
  const input = byId("homeworkFilesAdd");
  input.value = "";
  input.onchange = async () => {
    const picked = Array.from(input.files || []);
    if (!picked.length) return;
    input.disabled = true;
    const sent = await llsUploadHwFiles_(homeworkId, picked);
    input.disabled = false; input.value = "";
    if (sent) showToast(sent + " file" + (sent === 1 ? "" : "s") + " added. Students can open " + (sent === 1 ? "it" : "them") + " in their app.", "success");
    render();
    llsRepaintHomeworkCounts_();
  };
  openModal("homeworkFilesModal");
}

async function llsSaveHwMark_(homeworkId, studentId, mark, feedback) {
  mark = String(mark || "").trim(); feedback = String(feedback || "").trim();
  if (!mark && !feedback) { showToast("Write a mark or a comment first.", "error"); return; }
  const rec = llsHomeworkCache.status.find((s) => String(s["Homework ID"] || "") === homeworkId && String(s["Student ID"] || "").trim() === studentId);
  if (rec) Object.assign(rec, { Status: "Done", Mark: mark, Feedback: feedback });
  else llsHomeworkCache.status.push({ "Homework ID": homeworkId, "Student ID": studentId, Status: "Done", Mark: mark, Feedback: feedback });
  llsQueueSave("homework mark", { action: "markHomeworkFeedback", homeworkId, studentId, mark, feedback });
  showToast("Mark saved. The student sees it in their app.", "success");
  openHomeworkStatusModal(homeworkId);
  llsRepaintHomeworkCounts_();
}

function llsHwFilesPickedLabel_() {
  const input = byId("homeworkFiles");
  const label = byId("homeworkFilesPicked");
  if (!input || !label) return;
  const n = (input.files || []).length;
  label.textContent = n ? `${n} file${n === 1 ? "" : "s"} chosen: ${Array.from(input.files).map((f) => f.name).join(", ")}` : "";
}

document.addEventListener("DOMContentLoaded", () => {
  byId("homeworkFiles")?.addEventListener("change", llsHwFilesPickedLabel_);
});



/* =========================================================
   2 Oct — LESSON PROBLEMS (needs Apps Script V29)
   From the TUT TUT reminder a teacher can say a lesson was covered by
   another teacher, cancelled, or isn't their class. The covering teacher
   gets the reminder instead; the office sees a "Lessons to sort out"
   box on the Dashboard with what to do and a button to go there.
========================================================= */
function llsTutTeacherOptions_(session) {
  const me = String(session?.teacherId || "");
  const list = (state.teachers || []).filter((t) => t.id && t.id !== me && String(t.status || "Active") === "Active");
  return `<option value="">Choose…</option>${list.map((t) => `<option value="${escapeAttribute(t.id)}">${escapeHtml(t.name || t.id)}</option>`).join("")}<option value="other">Someone else</option>`;
}

let llsIssues = { open: [], sorted: [] };
async function llsLoadLessonIssues() {
  if (llsRole() !== "admin" || !llsHasAdminSession()) return;
  try {
    const res = await llsApiGet("getLessonIssues", {}, { background: true });
    llsIssues = { open: res.open || [], sorted: res.sorted || [] };
  } catch (_) { llsIssues = { open: [], sorted: [] }; }
  llsRenderLessonIssues();
}

function llsIssueWhatToDo_(i) {
  if (i.kind === "Add student") return `Add ${escapeHtml(i.studentName || "the student")} to ${escapeHtml(i.className || "the class")} (Students → Add student, choose the class), then record the course fee.`;
  if (i.kind === "Remove student") return `Take ${escapeHtml(i.studentName || "the student")} off ${escapeHtml(i.className || "the class")} (open the student → class → end the enrolment) and check their fees.`;
  if (i.kind === "Covered") return `${escapeHtml(i.coveredBy || "The covering teacher")} covered it. ${i.coveredById ? "They get a reminder to fill in the lesson notes." : "Fill in the lesson notes (or ask who covered)."} If the class has a new teacher for good, change it in Classes.`;
  if (i.kind === "Cancelled") return llsIsCancelled(i.classId, i.lessonDate) ? "Already recorded as cancelled (a make-up is owed). Press Sorted." : "Press \"🚫 Record as cancelled\": the class is owed a make-up lesson at the end of the course. Tell the families.";
  return "The timetable may be wrong: check who teaches this class (Classes → Edit → Teacher).";
}

function llsRenderLessonIssues() {
  const box = byId("lessonIssuesPanel");
  if (!box) return;
  const open = llsIssues.open || [];
  // 3 Nov (owner): "a note for Rosanna that says allocate a date for these" – every class owed make-ups
  // (cancelled lessons, including past ones) until a date is booked for each.
  let owed = [];
  try {
    if (llsRole() === "admin") {
      owed = llsOwedByClass_().filter((o) => o.owed > 0);
      if (!llsOwedInfo) llsLoadOwed_();
    }
  } catch (_) { owed = []; }
  box.hidden = !open.length && !owed.length;
  if (!open.length && !owed.length) { box.innerHTML = ""; return; }
  const sd = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  const owedHtml = owed.map((o) => {
    const sug = llsSuggestMakeup_(o.cls, 0);
    return `<div class="issue-row makeup-row">
      <div>
        <strong>📅 Allocate a date for ${o.owed} make-up lesson${o.owed === 1 ? "" : "s"}</strong> · ${escapeHtml(o.cls.name)}
        <div class="muted" style="font-size:14px;margin-top:2px;">Cancelled: ${o.cancelled.map((c) => escapeHtml(sd(c.date))).join(", ")}${o.booked.length ? ` · already booked: ${o.booked.map((d) => escapeHtml(sd(d))).join(", ")}` : ""}${o.makeups.length ? ` · made up: ${o.makeups.length}` : ""}</div>
        <div style="font-size:14px;margin-top:4px;">👉 Pick a date (suggested: the first free lesson day after the course ends), press Book, tell the families.</div>
      </div>
      <div class="issue-actions makeup-pick">
        <input type="date" data-mk-date="${escapeAttribute(o.cls.id)}" value="${escapeAttribute(sug.date)}" aria-label="Make-up date">
        <input type="time" data-mk-time="${escapeAttribute(o.cls.id)}" value="${escapeAttribute(sug.time)}" aria-label="Make-up time">
        <button type="button" class="button button-primary" data-mk-book="${escapeAttribute(o.cls.id)}">📅 Book</button>
      </div>
    </div>`;
  }).join("");
  const when = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  const icon = { Covered: "👥", Cancelled: "🚫", "Not my class": "❓", "Add student": "➕", "Remove student": "➖" };
  const head = (i) => i.kind === "Covered" ? `Change the teacher: ${i.reportedBy || "the teacher"} → ${i.coveredBy || "another teacher"}`
    : i.kind === "Cancelled" ? "Lesson cancelled" : i.kind === "Add student" ? `Add ${i.studentName || "a student"} to the class`
    : i.kind === "Remove student" ? `Take ${i.studentName || "a student"} off the class` : "Not my class";
  box.innerHTML = `
    <p class="section-label" style="margin-top:0;">📋 Rosanna's to-do (${open.length + owed.length})</p>
    ${owedHtml}
    ${open.length ? `<p class="muted" style="margin:${owed.length ? "14px" : "4px"} 0 12px;">Teachers sent these. Do what it says, then press <strong>Sorted</strong>.</p>` : ""}
    ${open.map((i) => `<div class="issue-row">
      <div>
        <strong>${icon[i.kind] || "•"} ${escapeHtml(head(i))}</strong>
        · ${escapeHtml(i.className || i.classId)} · ${escapeHtml(when(i.lessonDate))}${i.lessonTime ? " " + escapeHtml(i.lessonTime) : ""}
        <div class="muted" style="font-size:14px;margin-top:2px;">Reported by ${escapeHtml(i.reportedBy || "a teacher")}${i.note ? ` — “${escapeHtml(i.note)}”` : ""}</div>
        <div style="font-size:14px;margin-top:4px;">👉 ${llsIssueWhatToDo_(i)}</div>
      </div>
      <div class="issue-actions">
        ${i.kind === "Add student"
          ? `<button type="button" class="button button-secondary" data-issue-addst="${escapeAttribute(i.issueId)}">➕ Add student</button>`
          : i.kind === "Remove student"
          ? `<button type="button" class="button button-secondary" data-issue-st="${escapeAttribute(i.studentId)}" ${i.studentId ? "" : "disabled"}>Open student</button>`
          : i.kind === "Not my class"
          ? `<button type="button" class="button button-secondary" data-issue-class="${escapeAttribute(i.classId)}">Open class</button>`
          : i.kind === "Cancelled" && !llsIsCancelled(i.classId, i.lessonDate)
          ? `<button type="button" class="button button-secondary" data-issue-cancel="${escapeAttribute(i.issueId)}" title="Records it as cancelled (a make-up is owed) and marks it sorted">🚫 Record as cancelled</button>`
          : `<button type="button" class="button button-secondary" data-issue-lesson="${escapeAttribute(i.issueId)}">Open lesson</button>`}
        <button type="button" class="button button-primary" data-issue-sorted="${escapeAttribute(i.issueId)}">Sorted ✓</button>
      </div>
    </div>`).join("")}`;
  box.querySelectorAll("[data-mk-book]").forEach((b) => b.addEventListener("click", () => {
    const id = b.dataset.mkBook;
    const cls = llsLessonClasses().find((c) => c.id === id);
    const date = box.querySelector(`[data-mk-date="${CSS.escape(id)}"]`)?.value || "";
    const time = box.querySelector(`[data-mk-time="${CSS.escape(id)}"]`)?.value || "";
    if (!cls) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { showToast("Choose the make-up date first.", "error"); return; }
    if (llsSchoolClosed_(date)) { showToast("The school is closed that day. Choose another date.", "error"); return; }
    llsBookMakeup_(cls, date, time);
    showToast(`📅 ${cls.name}: make-up booked for ${sd(date)}${time ? " " + time : ""}. It shows on the teacher's lessons that day. Tell the families.`, "success");
  }));
  box.querySelectorAll("[data-issue-addst]").forEach((b) => b.addEventListener("click", () => {
    const i = open.find((x) => x.issueId === b.dataset.issueAddst);
    if (!i) return;
    navigateTo("students");
    openNewStudent();
    const parts = String(i.studentName || "").trim().split(/\s+/);
    setValue("studentFirstName", parts.shift() || "");
    setValue("studentLastName", parts.join(" "));
    if (byId("studentClass") && [...byId("studentClass").options].some((o) => o.value === i.classId)) setValue("studentClass", i.classId);
    if (i.note) setValue("studentNotes", i.note);
  }));
  box.querySelectorAll("[data-issue-st]").forEach((b) => b.addEventListener("click", () => {
    navigateTo("students");
    try { openEditStudent(b.dataset.issueSt); } catch (_) {}
  }));
  box.querySelectorAll("[data-issue-class]").forEach((b) => b.addEventListener("click", () => {
    navigateTo("classes");
    try { openEditClass(b.dataset.issueClass); } catch (_) {}
  }));
  box.querySelectorAll("[data-issue-lesson]").forEach((b) => b.addEventListener("click", () => {
    const i = open.find((x) => x.issueId === b.dataset.issueLesson);
    if (!i) return;
    navigateTo("lesson");
    const dateInput = byId("lessonDate");
    if (dateInput) dateInput.value = i.lessonDate;
    llsLesson.loadedKey = "";
    llsLesson.showAll = true;
    llsRenderLessonPicker();
    llsOpenLesson(i.classId);
  }));
  box.querySelectorAll("[data-issue-cancel]").forEach((b) => b.addEventListener("click", () => {
    const i = open.find((x) => x.issueId === b.dataset.issueCancel);
    const cls = i && llsLessonClasses().find((c) => c.id === i.classId);
    if (!i || !cls) return;
    llsCancelLessons_([{ cls, date: i.lessonDate, time: i.lessonTime || "" }], i.note || "Reported by " + (i.reportedBy || "the teacher"));
    llsIssues.open = llsIssues.open.filter((x) => x.issueId !== i.issueId);
    llsQueueSave("lesson sorted", { action: "resolveLessonIssue", issueId: i.issueId });
    llsRenderLessonIssues();
    showToast(`${cls.name} recorded as cancelled: a make-up lesson is owed.`, "success");
  }));
  box.querySelectorAll("[data-issue-sorted]").forEach((b) => b.addEventListener("click", () => {
    const id = b.dataset.issueSorted;
    llsIssues.open = llsIssues.open.filter((x) => x.issueId !== id);
    llsQueueSave("lesson sorted", { action: "resolveLessonIssue", issueId: id });
    llsRenderLessonIssues();
    showToast("Marked as sorted.", "success");
  }));
}

document.addEventListener("DOMContentLoaded", () => {
  // After the page has its data; quietly, so opening is never slowed down.
  setTimeout(() => {
    const wait = () => (window.llsServerVersion === undefined ? setTimeout(wait, 1000) : (window.llsServerVersion >= 29 && llsLoadLessonIssues()));
    wait();
  }, 3000);
});


// Lesson page: files chosen with the homework wait here (this tab only) until
// the lesson is saved and Google gives the homework its number.
const llsPendingHwFiles = {};
async function llsAfterHomeworkSaved_(requestId, homeworkId) {
  const pending = llsPendingHwFiles[requestId];
  if (!pending) return;
  delete llsPendingHwFiles[requestId];
  const keep = llsHomeworkCache;
  llsHomeworkCache = { classId: pending.classId, homework: [], status: [], files: [] };
  const sent = await llsUploadHwFiles_(homeworkId, pending.files);
  const added = llsHomeworkCache.files;
  llsHomeworkCache = keep;
  if (sent) showToast(`📎 ${sent} file${sent === 1 ? "" : "s"} added to the homework. Students can open ${sent === 1 ? "it" : "them"} in their app.`, "success");
  if (llsLesson.classId === pending.classId) {
    llsLesson.files = (llsLesson.files || []).concat(added);
    const own = llsLesson.homework.find((h) => !h["Homework ID"]);
    if (own) own["Homework ID"] = homeworkId;
    llsRenderLessonHomework(llsStudentsForClass(llsLesson.classId).length);
  }
}
function llsLessonFilesPicked_() {
  const input = byId("lessonHwFiles"), label = byId("lessonHwFilesPicked");
  if (!input || !label) return;
  const n = (input.files || []).length;
  label.textContent = n ? `${n} file${n === 1 ? "" : "s"} chosen: they go up when you save the lesson.` : "";
}
document.addEventListener("DOMContentLoaded", () => {
  byId("lessonHwFiles")?.addEventListener("change", llsLessonFilesPicked_);
});


/* =========================================================
   2 Oct — owner's requests:
   1. Lesson plans: the owner's PowerPoint lessons for each course appear
      on the Lesson page. Teachers open the slides, press "Teach today",
      and see which lessons this class has already had (and when, and by
      whom), so the same lesson is never taught twice by mistake.
      A lesson counts as taught when its code (e.g. 4B, 6B-1, L3, R1-2)
      starts "Unit / page" in the class's lesson notes.
   2. The week's lessons: every scheduled lesson this week, filled in or
      still to complete. Teachers see theirs (Lesson page), the office
      sees everyone's (Dashboard).
   3. Office reminder: students in a class with no course fee recorded.
========================================================= */

// ---------- 1. Lesson plans ----------
function llsPlanCode_(unit) {
  const m = String(unit || "").trim().replace(/^(unit|lesson)\s+/i, "").match(/^(R\d{1,2}-\d{1,2}|\d{1,2}[A-C]-\d{1,2}[A-C]|\d{1,2}[A-C](?:-\d)?|L\d{1,2}|U\d{1,2}-L\d|U\d{1,2}-\d{1,2}|[SR]-L\d|PE\d{1,2}|H)(?![\w])/i);
  return m ? m[1].toUpperCase() : "";
}
function llsPlansFor_(cls) {
  const all = (window.LLS_PLANS && LLS_PLANS.courses && cls && LLS_PLANS.courses[cls.book]) || [];
  const m = String((cls && cls.units) || "").match(/^(\d+)\s*-\s*(\d+)$/);
  return m ? all.filter((p) => p.unit >= Number(m[1]) && p.unit <= Number(m[2])) : all;
}
function llsPlanUrl_(p, field) {
  const P = window.LLS_PLANS || {};
  const f = p && p[field || "file"];
  if (!f) return "";
  if (P.links && P.links[f]) return P.links[f];
  return P.base ? P.base + f.split("/").map(encodeURIComponent).join("/") : "";
}
// 4 Oct — the materials a teacher can use for one lesson (all optional).
function llsPlanMaterials_(p) {
  return { slides: llsPlanUrl_(p, "file"), hw: llsPlanUrl_(p, "hw"), easy: llsPlanUrl_(p, "easy"), key: llsPlanUrl_(p, "key"), pcm: llsPlanUrl_(p, "pcm") };
}
function llsPlanMaterialLinks_(p, big) {
  const m = llsPlanMaterials_(p), c = big ? "button button-secondary" : "row-action";
  // 6 Oct: Drive opens .pptx in Google Slides, which drops the embedded audio/video. A direct download link
  // fails with 403 when the browser's first Google account isn't the one the file is shared with, so the
  // button opens the Drive page (it picks the right account) and the teacher clicks ⬇ Download there.
  const vb = llsDeckBase_(p);
  return [vb ? `<button type="button" class="${c}" data-view-deck="${escapeAttribute(vb)}" data-view-title="${escapeAttribute(p.id + " " + p.title)}" title="See the slides here, without downloading">👀 View slides</button>` : "",
    m.slides ? `<a class="${c}" href="${escapeAttribute(m.slides)}" target="_blank" rel="noopener" title="Opens the file in Google Drive: click the ⬇ arrow next to the page number (or File → Download), then open it in PowerPoint – audio, video and click-reveals work there">🖥 Slides (PowerPoint)</a>` : "",
    m.hw ? `<a class="${c}" href="${escapeAttribute(m.hw)}" target="_blank" rel="noopener">📝 Homework sheet</a>` : "",
    m.easy ? `<a class="${c}" href="${escapeAttribute(m.easy)}" target="_blank" rel="noopener">📝 Easier homework</a>` : "",
    m.key ? `<a class="${c}" href="${escapeAttribute(m.key)}" target="_blank" rel="noopener">🔑 Answer key</a>` : "",
    m.pcm ? `<a class="${c}" href="${escapeAttribute(m.pcm)}" target="_blank" rel="noopener">🖨 Photocopiables</a>` : ""].join("");
}
// 6 Oct: make the audio route obvious. Drive/Google Slides drop the sound inside a .pptx, so teachers must
// download the deck and open it in PowerPoint. Courses whose decks carry their audio are listed in LLS_PLANS.audioInside.
function llsPlanAudioTip_(cls, plan) {
  // 7 Oct: per lesson. true = whole course; a list = only those lessons (B1 units 1–3 and 7–10 have no audio yet).
  const a = window.LLS_PLANS && LLS_PLANS.audioInside && cls ? LLS_PLANS.audioInside[cls.book] : null;
  const inside = Array.isArray(a) ? !!(plan && a.includes(plan.id)) : !!a;
  return `<div class="plan-audio"><strong>🔊 Listening and video</strong>
    <ol>
      <li>Click <b>🖥 Slides (PowerPoint)</b>: the file opens in Google Drive. Click the <b>⬇ download arrow</b> in the grey bar at the top (next to "Page 1 / 28") – or <b>File → Download</b>.</li>
      <li>Open the downloaded file in <b>PowerPoint</b> (not Google Slides) and start the Slide Show: answers appear on click only in PowerPoint.</li>
      ${inside ? `<li>On a listening slide, click the <b>🔈 speaker icon</b> (top of the slide) to play the track. Videos play on the slide too.</li>`
        : `<li><b>⚠ This lesson has no sound inside the slides yet.</b> Play the track number shown on the slide (🎧 e.g. 1.14) from the book's audio (CD, or the English File app/website).</li>`}
    </ol>
    <span class="plan-audio-warn">⚠ Don't click "Open with Google Slides": there is <b>no sound</b> there. Download it and use PowerPoint.</span></div>`;
}
// 14 Oct (owner): homework is tied to the lesson actually taught – the homework on that deck's last slides.
function llsHasPlans_() { const b = byId("lessonPlanPanel"); return Boolean(b && !b.hidden); }
function llsPickedPlan_() {
  const cls = llsLessonClasses().find((c) => c.id === llsLesson.classId);
  const code = llsPlanCode_(value("lessonUnitPage"));
  return cls && code && llsLessonType_() === "book" ? (llsPlansFor_(cls).find((x) => x.id === code) || null) : null;
}
function llsDeckHw_(cls, p) {
  const all = window.LLS_DECK_HW || {};
  const fromSlides = (cls && p && all[cls.book] && all[cls.book][p.id]) || [];
  if (fromSlides.length) return fromSlides;
  // 1 Dec (owner): newer decks are not in deck-homework.js – use the homework written on the lesson itself.
  const own = p && String(p.homework || "").trim();
  // 4 Dec (owner: "no hw slides for B1 adults"): one choice per part, so the Workbook part becomes the page buttons
  // and the Grammar Bank / Writing parts stay as their own ticks.
  return own ? own.replace(/^[A-Z0-9-]+ homework:\s*/i, "").split(/\s+·\s+/).map((x) => x.trim()).filter(Boolean) : [];
}
function llsRenderHwSheetHint_() {
  const box = byId("lessonHwSheetHint");
  const card = byId("lessonHwFromSlides");
  const cls = llsLessonClasses().find((c) => c.id === llsLesson.classId);
  const p = llsPickedPlan_();
  const url = p ? llsPlanUrl_(p, "hw") : "";
  if (box) {
    box.hidden = !url;
    box.innerHTML = url ? `📝 <strong>${escapeHtml(p.id)} has a homework sheet.</strong> <a href="${escapeAttribute(url)}" target="_blank" rel="noopener">Open it</a>, download the PDF and attach it here. Students get it in their app.` : "";
  }
  if (!card) return;
  const items = llsDeckHw_(cls, p);
  if (!p) { card.hidden = true; card.innerHTML = ""; llsHwPickRender_("", "", [], [], true); llsRenderHwIdeas(); return; }
  // 16 Oct (owner): the homework from the slides is filled in for the teacher (they can change it).
  // Never when this lesson was already saved with homework (no duplicate homework).
  const dateNow = byId("lessonDate")?.value || "";
  const savedHw = (llsLesson.entries || []).some((e) => String(e.lessonDate || "").slice(0, 10) === dateNow && String(e.homeworkSet || "").trim());
  const autoFill = (title, text) => {
    const cur = value("lessonHwTitle").trim();
    if (savedHw || (cur && cur !== llsHwAuto_)) return;
    setValue("lessonHwTitle", title); setValue("lessonHwText", text); llsHwAuto_ = title;
    byId("lessonHwTitle")?.classList.remove("needs");
  };
  // 15 Oct (owner): a class with its own homework (e.g. B1.1 Young: easier, no book) gets that instead of the book homework.
  const own = cls && window.LLS_CLASS_HW && LLS_CLASS_HW[cls.id];
  const ownSet = own && own.lessons && own.lessons[p.id];
  const locked = savedHw || (value("lessonHwTitle").trim() && value("lessonHwTitle").trim() !== llsHwAuto_);
  if (ownSet && ownSet.length) {
    card.hidden = true; card.innerHTML = "";
    llsHwPickRender_(p.id, p.title, ownSet.map(([t, x]) => ({ t, x })), [0], locked);
    llsRenderHwIdeas();
    return;
  }
  if (false) {
    card.hidden = ownSet.length < 2;
    card.innerHTML = `<p class="hw-slides-h">Other homework for this class: ${ownSet.map(([t], i) => `<button type="button" class="row-action" data-hw-own="${i}">${escapeHtml(t)}</button>`).join(" ")}</p>`;
    card.querySelectorAll("[data-hw-own]").forEach((b) => b.addEventListener("click", () => {
      const [t, x] = ownSet[Number(b.dataset.hwOwn)];
      setValue("lessonHwTitle", `${p.id}: ${t}`);
      setValue("lessonHwText", x); llsHwAuto_ = `${p.id}: ${t}`;
      byId("lessonHwTitle")?.classList.remove("needs");
      showToast(`Homework set: ${t}. Check the due date, then save.`, "success");
    }));
    llsRenderHwIdeas();
    return;
  }
  card.hidden = true; card.innerHTML = "";
  llsHwPickRender_(p.id, p.title, items.map((t) => ({ t })), items.map((_, i) => i), locked);
  llsRenderHwIdeas();
}
// 14 Oct (owner): the due date as one clear line ("Thu 15/10/2026 · next lesson") with a Change button.
function llsRenderDueLine_() {
  const line = byId("lessonHwDueLine");
  const input = byId("lessonHwDue");
  if (!line || !input) return;
  const v = input.value;
  const cls = llsLessonClasses().find((c) => c.id === llsLesson.classId);
  const next = cls && typeof llsNextLessonDate === "function" ? llsNextLessonDate(cls, byId("lessonDate")?.value || isoDate(new Date())) : "";
  const d = v ? new Date(v + "T12:00:00") : null;
  line.innerHTML = d
    ? `<span class="hw-due-l">Due</span> <strong>${escapeHtml(d.toLocaleDateString("en-GB", { weekday: "short" }) + " " + d.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }))}</strong>${v === next ? ' <span class="muted">next lesson</span>' : ""}`
    : `<span class="hw-due-l">Due</span> <span class="muted">no date</span>`;
}
document.addEventListener("DOMContentLoaded", () => {
  byId("lessonHwDue")?.addEventListener("change", llsRenderDueLine_);
  byId("lessonHwDueChange")?.addEventListener("click", () => {
    const box = byId("lessonHwDueBox"); if (!box) return;
    box.hidden = !box.hidden;
    byId("lessonHwDueChange").textContent = box.hidden ? "Change" : "Done";
  });
});
// When each plan was taught with this class: { code: [{ date, teacher }] }.
// 7 Oct (owner): a lesson that wasn't finished is saved with "⏸ Stopped at slide N" as the first line of the
// notes for the next teacher. It doesn't count as taught: the plan panel says "Continue … from slide N".
const LLS_STOP_RE = /^⏸ Stopped at (slide|page) (\d+)/;
const LLS_PAGES_MARK = "📖 Book pages: ";
const LLS_PAGES_RE = /^📖 Book pages: (.*)$\n?/m;
// llsStopSlide_ = the number (slide OR page); llsStopKind_ = "slide" / "page". Slide viewers only use slide numbers.
function llsStopSlide_(e) { const m = String((e && e.notes) || "").match(LLS_STOP_RE); return m ? Number(m[2]) : 0; }
function llsStopKind_(e) { const m = String((e && e.notes) || "").match(LLS_STOP_RE); return m ? m[1] : "slide"; }
const LLS_STOP_STRIP = /^⏸ Stopped at (?:slide|page) \d+\n?/;
function llsPlanTaught_(entries) {
  const out = {};
  (entries || []).forEach((e) => {
    const code = llsPlanCode_(e.unit);
    if (!code) return;
    (out[code] = out[code] || []).push({ date: String(e.lessonDate || "").slice(0, 10), teacher: String(e.teacherName || "").split(/\s+/)[0], stop: llsStopSlide_(e), kind: llsStopKind_(e) });
  });
  return out;
}
// Lessons started but not finished: { code: {slide, date, teacher} } – only if no later entry finished it.
// 12 Dec (owner): web lesson pages (lessons/web-lessons.js) – the page link for a course + plan, and the
// "⏸ I stopped here" button there, which leaves {course, plan, slide, at} in localStorage for the register.
function llsWebLesson_(cls, plan) {
  const map = window.LLS_WEB_LESSONS || {};
  return cls && plan && map[cls.book + "|" + plan.id] ? map[cls.book + "|" + plan.id] : "";
}
function llsApplyWebStop_(cls, plan) {
  let p = null;
  try { p = JSON.parse(localStorage.getItem("lls_web_stop") || "null"); } catch (_) { return; }
  if (!p || !cls || !plan) return;
  if (Date.now() - (Number(p.at) || 0) > 18 * 3600 * 1000) { try { localStorage.removeItem("lls_web_stop"); } catch (_) {} return; }
  if (p.course !== cls.book || p.plan !== plan.id) return;
  const n = Number(p.slide);
  try { localStorage.removeItem("lls_web_stop"); } catch (_) {}
  if (!(n >= 1 && n <= 400)) return;
  llsSetProgress_(n, "slide"); llsLesson.stopKindSet = true; llsLesson.noteTouched = true;
  // 14 Dec (owner): the lesson page's end-of-lesson panel also sends the register and the homework choice.
  if (p.register && typeof p.register === "object") { llsLesson.webReg = p.register; llsApplyWebReg_(); }
  llsLesson.webHwDone = !(p.homework && p.homework.mode);
  if (p.homework && p.homework.mode) setTimeout(() => { llsApplyWebHw_(p.homework); llsLesson.webHwDone = true; }, 900);
  if (p.autoSave && p.register) setTimeout(llsWebAutoSave_, 1200);
  showToast(p.autoSave ? `From the lesson page: slide ${n}, register and homework – saving now…` : p.register ? `From the lesson page: slide ${n}, register and homework filled in. Nothing is saved until you press Save lesson.` : `From the lesson page: you stopped at slide ${n}. Nothing is saved until you press Save lesson.`, "success");
}
// Fills the register rows from the lesson page (once the rows exist; called again after the register is drawn).
function llsApplyWebReg_() {
  const reg = llsLesson.webReg; if (!reg) return;
  const rows = [...document.querySelectorAll("#lessonRegister .reg-row")];
  if (!rows.length) return;
  rows.forEach((row) => {
    const r = reg[row.dataset.student]; if (!r) return;
    const st = ["Present", "Late", "Absent", "Excused"].includes(r.status) ? r.status : "Present";
    const rating = ["Present", "Late"].includes(st) && ["Excellent", "Good", "OK", "Needs support"].includes(r.rating) ? r.rating : "";
    row.dataset.touched = "1"; row.classList.remove("needs");
    llsSetRegisterRow(row, st, llsJoinRating(rating, row.querySelector(".reg-note")?.value || ""));
  });
  llsLesson.webReg = null;
  llsLessonCount();
}
function llsApplyWebHw_(hw) {
  if (hw.mode === "none") { const sel = byId("lessonHwSet"); if (sel) { sel.value = "none"; sel.dispatchEvent(new Event("change", { bubbles: true })); } return; }
  const sel = byId("lessonHwSet"); if (sel && sel.value === "none") { sel.value = "set"; sel.dispatchEvent(new Event("change", { bubbles: true })); }
  const title = hw.mode === "pick" ? String(hw.title || "").trim() : hw.mode === "text" ? String(hw.text || "").trim() : "";
  if (title) {
    // the teacher chose on the lesson page: use exactly that (the tick list here is hidden so it can't change it)
    setValue("lessonHwTitle", title.slice(0, 160)); llsHwAuto_ = ""; byId("lessonHwTitle")?.classList.remove("needs");
    const pk = byId("lessonHwPick"); if (pk) pk.hidden = true; const tw = byId("lessonHwTitleWrap"); if (tw) tw.hidden = false;
  }
  if (hw.mode === "pick" && String(hw.text || "").trim()) setValue("lessonHwText", String(hw.text).trim().slice(0, 400));
}
// 14 Dec (owner: "select the homework, add a comment, hit save and we're good"): 💾 Save lesson on the lesson page
// presses the portal's own Save lesson once everything is filled in, so the usual checks and saving are used.
function llsWebAutoSave_() {
  let tries = 0;
  const t = setInterval(() => {
    tries++;
    const ready = document.querySelectorAll("#lessonRegister .reg-row").length && !llsLesson.webReg && llsLesson.webHwDone;
    if (ready) { clearInterval(t); const b = byId("lessonSaveButton"); if (b && !b.disabled) { b.scrollIntoView({ behavior: "smooth", block: "center" }); b.click(); } return; }
    if (tries > 40) { clearInterval(t); showToast("Couldn't save automatically – check the register and homework, then press 💾 Save lesson.", "error"); }
  }, 500);
}
// 14 Dec (owner): opening a lesson page from the portal hands it this class's list (first name + surname initial and
// the student ID only, this browser only, 18 h) so the page's end-of-lesson panel can take the register.
document.addEventListener("click", (e) => {
  const a = e.target && e.target.closest && e.target.closest("a[data-web-roster]");
  if (!a) return;
  const [classId, course, plan] = a.dataset.webRoster.split("|");
  try {
    const students = llsStudentsForClass(classId).map((st) => ({ id: String(st["Student ID"] || "").trim(), name: [String(st["First Name"] || "").trim(), String(st["Surname"] || "").trim().slice(0, 1) ? String(st["Surname"]).trim().slice(0, 1) + "." : ""].join(" ").trim() || String(st["Student ID"] || "") })).filter((x) => x.id);
    const cls = (typeof llsLessonClasses === "function" ? llsLessonClasses() : []).find((c) => c.id === classId) || (state.classes || []).find((c) => c.id === classId);
    let hw = [];
    try { const pl = cls && (typeof llsPlansFor_ === "function" ? llsPlansFor_(cls) : []).find((x) => x.id === plan); hw = (pl ? llsDeckHw_(cls, pl) : []).map(String).slice(0, 8); } catch (_) {}
    localStorage.setItem("lls_web_roster", JSON.stringify({ course, plan, classId, at: Date.now(), students, hw }));
  } catch (_) {}
}, true);
function llsPlanPartial_(taught) {
  const out = {};
  Object.entries(taught).forEach(([code, list]) => {
    const real = list.filter((x) => !x.earlier).sort((a, b) => String(b.date).localeCompare(String(a.date)));
    if (real.length && real[0].stop) out[code] = { slide: real[0].stop, kind: real[0].kind || "slide", date: real[0].date, teacher: real[0].teacher };
  });
  return out;
}
let llsPlanShowAll = false;
let llsPlanConfirm = "";
let llsPlanPick = "";   // 7 Oct: "other" = the teacher is choosing a different lesson from the book
let llsPlanAutoKey_ = "";
let llsHwAuto_ = "";
let llsPlanForm = "";   // 7 Oct: "done" | "skip" = the little form under today's lesson is open
// 7 Oct: "Plans Done" (Classes column S) = comma list of tokens: "1A-1" (done, old format),
// "1A-1|done|2026-09-30|Helen" (done, when, who) or "1A-1|skip|Not right for this class".
function llsPlansDoneMap_(cls) {
  const map = {};
  String((cls && cls.plansDone) || "").split(/\s*,\s*/).map((x) => x.trim()).filter(Boolean).forEach((tok) => {
    const [code, kind, a, b] = tok.split("|").map((x) => String(x || "").trim());
    if (!code) return;
    map[code.toUpperCase()] = kind === "skip" ? { kind: "skip", reason: a || "" } : { kind: "done", date: a || "", who: b || "" };
  });
  return map;
}
function llsPlansDoneSave_(cls, map) {
  // 7 Oct: no version gate (V34 is installed; an unknown/late version check blocked teachers by mistake).
  cls.plansDone = Object.entries(map).map(([code, v]) => v.kind === "skip"
    ? [code, "skip", String(v.reason || "").replace(/[,|]/g, " ")].join("|")
    : (v.date || v.who ? [code, "done", v.date || "", String(v.who || "").replace(/[,|]/g, " ")].join("|") : code)).join(", ");
  llsQueueSave(`${cls.name} lessons done`, { action: "updateClass", classId: cls.id, fields: { "Plans Done": cls.plansDone } });
  saveState();
  return true;
}
let llsSkillsAuto_ = ""; // the skills as the last book lesson filled them in
// Use a lesson plan as today's lesson (fills the unit box and ticks the deck's skills).
function llsApplyPlan_(p) {
  llsPlanConfirm = "";
  if (byId("lessonSpecialOn")?.checked) llsSetSpecial(false);
  if (llsChoiceOn()) llsSetChoice(false);
  setValue("lessonUnitPage", p.id + (p.pages ? " · " + p.pages : ""));
  try { const st = llsWbState.lessonWbBox; if (!st || !st.touchedLesson) llsLessonWb_(); } catch (_) {}
  // 14 Oct: switching to another book lesson replaces the ticks the previous lesson filled in
  // (unless the teacher changed them by hand).
  if (llsSkillsAuto_ && JSON.stringify(llsSkillState) === llsSkillsAuto_) llsSkillState = {};
  Object.entries(p.skills || {}).forEach(([k, topic]) => {
    const st = llsSkillState[k];
    if (st && st.on && String(st.topic || "").trim()) return;
    llsSkillState[k] = { on: true, topic: String(topic || ""), focus: (st && st.focus) || "" };
  });
  llsSkillsAuto_ = JSON.stringify(llsSkillState);
  if (p.skills) { byId("lessonSkills")?.classList.remove("needs"); llsRenderSkills(); const w = byId("lessonSkillsWrap"); if (w) w.open = false; }
  llsLesson.noteTouched = true;
  byId("lessonDone")?.classList.remove("needs");
}
let llsPlanRedraws_ = 0;
function llsCoursebookResumeIndex_(entries, plans, partial, date, bookFrom) {
  const planIds = new Set(plans.map((plan) => plan.id));
  const recent = (entries || []).map((entry) => ({
    date: String(entry.lessonDate || "").slice(0, 10),
    code: llsPlanCode_(entry.unit)
  })).filter((entry) => entry.date && entry.date < date && entry.date >= bookFrom && planIds.has(entry.code))
    .sort((a, b) => b.date.localeCompare(a.date))[0];
  return recent && partial[recent.code] ? plans.findIndex((plan) => plan.id === recent.code) : -1;
}
function llsRenderPlanPanel() {
  const box = byId("lessonPlanPanel");
  if (!box) return;
  const cls = llsLessonClasses().find((c) => c.id === llsLesson.classId);
  const plans = cls ? llsPlansFor_(cls) : [];
  box.hidden = !plans.length;
  const startBox = byId("lessonStart");
  if (!plans.length) {
    box.innerHTML = "";
    if (startBox) startBox.textContent = "Choose the lesson type in Lesson details below.";
    byId("lessonStartOpen")?.replaceChildren();
    byId("lessonStartChange")?.replaceChildren();
    byId("lessonTypeBar") && (byId("lessonTypeBar").hidden = false);
    byId("lessonProgressField") && (byId("lessonProgressField").hidden = false);
    byId("lessonUnitPageField") && (byId("lessonUnitPageField").hidden = llsLessonType_() !== "book");
    llsRenderHwSheetHint_(); return;
  }
  const date = byId("lessonDate")?.value || "";
  // 19 Oct: a class that changed book (class Notes "Book from: 2026-10-19") – earlier lessons were in the OLD book
  // and don't count as done in the new one (B1.1 Young: green book 1A ≠ Prepare 1A).
  const bookFrom = ((cls && String(cls.notes || "").match(/book from:?\s*(\d{4}-\d{2}-\d{2})/i)) || [])[1] || "";
  const taught = llsPlanTaught_((llsLesson.entries || []).filter((e) => String(e.lessonDate || "").slice(0, 10) !== date && String(e.lessonDate || "").slice(0, 10) >= bookFrom));
  // 4 Nov (owner): a combined deck (e.g. Prepare 2A-2B) finishes the first lesson too.
  Object.keys(taught).forEach((c) => { const m = c.match(/^(\d{1,2}[A-C])-\d{1,2}[A-C]$/); if (m) taught[m[1]] = (taught[m[1]] || []).concat(taught[c].map((x) => Object.assign({}, x, { stop: 0 }))); });
  const marks = llsPlansDoneMap_(cls);
  Object.entries(marks).forEach(([code, m]) => { if (!taught[code]) taught[code] = [{ date: m.date || "", teacher: m.who || "", earlier: true, skip: m.kind === "skip", reason: m.reason || "" }]; });
  const partial = llsPlanPartial_(taught);
  // 21 Oct (owner): "I finished the last slides in 10 minutes, then started the next lesson" – a lesson marked done
  // on/after the day it was stopped is finished, not partial.
  Object.keys(partial).forEach((code) => { const m = marks[code]; if (m && m.kind === "done" && String(m.date || "") >= String(partial[code].date || "")) delete partial[code]; });
  Object.keys(partial).forEach((code) => { delete taught[code]; });
  const todayCode = llsPlanCode_(value("lessonUnitPage"));
  const day = llsDayInfo_();
  const DAY = day.isToday ? "TODAY" : day.short.toUpperCase();
  const doneCount = plans.filter((p) => taught[p.id]).length;
  let lastIdx = -1;
  // 3 Nov (owner): a Revise & Check lesson done early (e.g. R7-8 before 8B-2) must not jump the class past the lessons
  // it hasn't done yet – only real lessons move "the furthest lesson taught".
  plans.forEach((p, i) => { if (taught[p.id] && !/^R\d/.test(p.id)) lastIdx = i; });
  let nextIdx = plans.findIndex((p, i) => i > lastIdx && !taught[p.id]);
  // 15 Oct (owner): if the class's LAST lesson wasn't finished, that lesson is the one to continue,
  // wherever it is in the course.
  {
    const resumeIndex = llsCoursebookResumeIndex_(llsLesson.entries, plans, partial, date, bookFrom);
    if (resumeIndex >= 0) nextIdx = resumeIndex;
  }
  // 9 Dec (owner: "why can't I see the slides" – 4A stopped at page 11, the new 4A-4B deck finishes it):
  // a lesson marked "finishes": "<id>" replaces the rest of that part-taught lesson.
  if (nextIdx >= 0 && partial[plans[nextIdx].id]) {
    const fin = plans.findIndex((p, i) => i > nextIdx && p.finishes === plans[nextIdx].id && !taught[p.id]);
    if (fin >= 0) nextIdx = fin;
  }
  const next = nextIdx >= 0 ? plans[nextIdx] : null;
  const when = (iso) => iso ? new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "";
  const status = (p) => {
    const t = taught[p.id];
    if (!t) return "";
    if (t.every((x) => x.skip)) return "⏭ Skipped" + (t[0].reason ? ": " + t[0].reason : "");
    if (t.every((x) => x.earlier)) return "✓ Done" + (t[0].date ? " " + when(t[0].date) : "") + (t[0].teacher ? " (" + t[0].teacher + ")" : "");
    return "✓ Taught " + t.filter((x) => !x.earlier).map((x) => when(x.date) + (x.teacher ? " (" + x.teacher + ")" : "")).join(", ");
  };
  const name = (LLS_PLANS.names && LLS_PLANS.names[cls.book]) || cls.book;
  const type = llsLessonType_();
  const picked = plans.find((p) => p.id === todayCode);
  const feat = picked || next;
  // 15 Oct (owner): if the class stopped part-way, the teacher chooses: continue from that slide, or start the next lesson.
  const part = next && partial[next.id];
  // 4 Dec (owner: "10A isn't in the drop-down" – the class skipped PE5): always offer the lesson after the planned one,
  // not only when the planned one was stopped part-way.
  const after = next ? plans.find((p, i) => i > nextIdx && !taught[p.id]) : null;
  const sel = picked ? (next && picked.id === next.id && llsPlanPick !== "other" ? "plan" : after && picked.id === after.id && llsPlanPick === "after" ? "after" : "other") : type === "choice" ? "choice" : type === "special" ? "special" : llsPlanPick;
  const teachers = typeof llsOtherTeachers_ === "function" ? llsOtherTeachers_(true) : [];
  const form = llsPlanForm && next ? (llsPlanForm === "done" ? `
      <div class="today-form">
        <label><span>📅 When did the class do <b>${escapeHtml(next.id)}</b>? <span class="muted">(leave empty if you don't know)</span></span><input type="date" id="planDoneDate" max="${escapeAttribute(date)}"></label>
        <label><span>🧑‍🏫 Who taught it?</span><select id="planDoneWho"><option value="">I don't know</option>${teachers.map((t) => `<option>${escapeHtml(t.name)}</option>`).join("")}</select></label>
        <div class="today-form-btns"><button type="button" class="button button-primary" data-plan-save="done">✓ Save: move to the next lesson</button><button type="button" class="button button-secondary" data-plan-form="">Cancel</button></div>
      </div>` : `
      <div class="today-form">
        <label><span>⏭ Why skip <b>${escapeHtml(next.id)}</b>?</span><select id="planSkipWhy"><option value="">Choose…</option><option>Already covered in another lesson</option><option>Not right for this class</option><option>We'll do it later</option><option value="other">Another reason…</option></select></label>
        <input type="text" id="planSkipOther" maxlength="80" placeholder="Write the reason" hidden>
        <div class="today-form-btns"><button type="button" class="button button-primary" data-plan-save="skip">⏭ Skip: move to the next lesson</button><button type="button" class="button button-secondary" data-plan-form="">Cancel</button></div>
      </div>`) : "";
  // 12 Dec (owner): "⏸ I stopped here" on a lesson page (lessons/*.html) fills in where the class stopped.
  llsApplyWebStop_(cls, picked);
  // 14 Oct (owner): simpler step 2 – the lesson, then two questions: what did you teach? did you finish it?
  const showFinish = sel === "plan" || sel === "other" || sel === "after";
  const stopN = Number(value("lessonStopSlide")) || 0;
  const stopOn = value("lessonProgress") === "stop";
  // 19 Oct (owner): page numbers when the course has no slides yet (default), slide numbers when it has.
  if (!stopN && picked && !llsLesson.stopKindSet) setValue("lessonStopKind", llsDeckBase_(picked) ? "slide" : "page");
  const stopKind = value("lessonStopKind") === "page" ? "page" : "slide";
  const radio = (v, label, extra) => `<label class="plan-opt${sel === v ? " on" : ""}"><input type="radio" name="planTaught" value="${v}"${sel === v ? " checked" : ""}><span>${label}</span>${extra ? `<small>${extra}</small>` : ""}</label>`;
  ["lessonTypeBar", "lessonProgressField", "lessonUnitPageField"].forEach((id) => { const el = byId(id); if (el) el.hidden = true; });
  // 15 Oct (owner): "Start here" (top of the page) = the lesson to teach + its materials. Step 3 = two drop-downs.
  const startTitle = part && feat && feat.id === next.id
    ? `Continue <span class="plan-code">${escapeHtml(feat.id)}</span> ${escapeHtml(feat.title)} from <b>${part.kind || "slide"} ${part.slide}</b>`
    : feat ? `${picked ? "" : "Next: "}<span class="plan-code">${escapeHtml(feat.id)}</span> ${escapeHtml(feat.title)}` : "";
  // 16 Oct evening (owner's order): 1 today's lesson · 2 where last lesson finished + its slides (#lessonLast) ·
  // 3 change today's lesson? · 4 open / download today's slides.
  const todayLbl = day.isToday ? "Today's lesson" : `Lesson on ${day.short}`;
  if (startBox) startBox.innerHTML = feat ? `<div class="start-today"><span class="start-k">${escapeHtml(todayLbl)}:</span> <span class="start-title">${startTitle.replace(/^Next: /, "")}</span></div>`
    : `<div class="start-today"><strong>🎉 This class has done every lesson in the course.</strong></div>`;
  const chBox = byId("lessonStartChange"), opBox = byId("lessonStartOpen");
  const changed = sel && sel !== "plan" && llsPlanAutoKey_ === "manual";
  const showSel = llsLesson.changeOpen || changed || !sel;
  if (chBox) chBox.innerHTML = `<div class="start-change">
      <span class="start-k">Change today's lesson?</span>
      <button type="button" class="chg-btn${showSel ? "" : " on"}" data-chg="no">No, keep it</button>
      <button type="button" class="chg-btn${showSel ? " on" : ""}" data-chg="yes">Yes, choose another</button>
    </div>
    ${showSel ? `<div class="start-change-sel">
      <select id="planTaughtSel" class="teach-sel${sel ? "" : " needs-pick"}" aria-label="Today's lesson">
        ${sel ? "" : `<option value="" selected>Choose…</option>`}
        ${next ? `<option value="plan"${sel === "plan" ? " selected" : ""}>${part ? `Continue ${escapeHtml(next.id)} · ${escapeHtml(next.title)} (from ${part.kind || "slide"} ${part.slide})` : `${escapeHtml(next.id)} · ${escapeHtml(next.title)} (planned)`}</option>` : ""}
        ${after ? `<option value="after"${sel === "after" ? " selected" : ""}>${part ? "Next lesson" : "Skip " + escapeHtml(next.id) + " – teach the lesson after"}: ${escapeHtml(after.id)} · ${escapeHtml(after.title)}</option>` : ""}
        <option value="other"${sel === "other" ? " selected" : ""}>Another lesson from the book…</option>
        <option value="choice"${sel === "choice" ? " selected" : ""}>My own lesson (not from the book)</option>
        <option value="special"${sel === "special" ? " selected" : ""}>Special lesson (Halloween, Christmas…)</option>
      </select>
      ${sel === "other" ? `<select id="planOther" class="today-select" aria-label="Which lesson from the book?"><option value="">Choose the lesson…</option>${plans.map((p) => `<option value="${escapeAttribute(p.id)}"${picked && picked.id === p.id ? " selected" : ""}>${escapeHtml(p.id)} ${escapeHtml(p.title)} – ${escapeHtml(p.focus)}${partial[p.id] ? "  [⏸ stopped at " + (partial[p.id].kind || "slide") + " " + partial[p.id].slide + "]" : status(p) ? "  [" + escapeHtml(status(p)) + "]" : ""}</option>`).join("")}</select>` : ""}
    </div>` : ""}`;
  const opPlan = (sel === "choice" || sel === "special") ? null : (picked || feat);
  const ovb = opPlan ? llsDeckBase_(opPlan) : "";
  const om = opPlan ? llsPlanMaterials_(opPlan) : {};
  const moreLinks = opPlan ? [om.hw ? `<a class="row-action" href="${escapeAttribute(om.hw)}" target="_blank" rel="noopener">📝 Homework sheet</a>` : "",
    om.easy ? `<a class="row-action" href="${escapeAttribute(om.easy)}" target="_blank" rel="noopener">📝 Easier homework</a>` : "",
    om.key ? `<a class="row-action" href="${escapeAttribute(om.key)}" target="_blank" rel="noopener">🔑 Answer key</a>` : "",
    om.pcm ? `<a class="row-action" href="${escapeAttribute(om.pcm)}" target="_blank" rel="noopener">🖨 Photocopiables</a>` : ""].join("") : "";
  if (opBox) opBox.innerHTML = opPlan ? `<div class="start-open">
      <span class="start-k">${escapeHtml(opPlan.id)} ${escapeHtml(opPlan.title)}:</span>
      ${(() => { const wu = llsWebLesson_(cls, opPlan); if (!wu) return ""; const rs = part && part.kind !== "page" && opPlan.id === next.id ? part.slide : 0; return `<a class="button button-primary" data-web-roster="${escapeAttribute(cls.id)}|${escapeAttribute(cls.book)}|${escapeAttribute(opPlan.id)}" href="${escapeAttribute(wu)}#${rs || 1}">▶ ${rs ? "Continue lesson from slide " + rs : "Open lesson page"}</a>`; })()}
      ${ovb && !llsWebLesson_(cls, opPlan) ? `<button type="button" class="button button-primary" data-view-deck="${escapeAttribute(ovb)}" data-view-title="${escapeAttribute(opPlan.id + " " + opPlan.title)}"${part && part.kind !== "page" && opPlan.id === next.id ? ` data-view-stop="${part.slide}"` : ""}>${part && part.kind !== "page" && opPlan.id === next.id ? "▶ Resume lesson at slide " + part.slide : "▶ Open lesson slides"}</button>` : ""}
      ${om.slides ? `<a class="button button-secondary" href="${escapeAttribute(om.slides)}" target="_blank" rel="noopener">⬇ Download PowerPoint</a>` : ""}
      ${!ovb && !om.slides ? `<span class="muted">No slides for this lesson yet – teach from the book (${escapeHtml(opPlan.pages || "Student's Book")}). At the end, write the <b>page</b> where you stopped.</span>` : ""}
    </div>
    ${llsGamesHtml_(opPlan, cls)}
    ${part && after && opPlan.id === next.id ? `<div class="start-open start-then">
      <span class="start-k">Then (if you finish early): ${escapeHtml(after.id)} ${escapeHtml(after.title)}:</span>
      ${llsDeckBase_(after) ? `<button type="button" class="button button-secondary" data-view-deck="${escapeAttribute(llsDeckBase_(after))}" data-view-title="${escapeAttribute(after.id + " " + after.title)}">▶ Open the next slides</button>` : ""}
      ${llsPlanUrl_(after, "file") ? `<a class="button button-secondary" href="${escapeAttribute(llsPlanUrl_(after, "file"))}" target="_blank" rel="noopener">⬇ Download</a>` : ""}
    </div>` : ""}
    ${moreLinks || llsPlanUrl_(opPlan, "file") ? `<details class="start-more"><summary>Homework sheet, answer key${llsPlanUrl_(opPlan, "file") ? ", how to play the audio" : ""}</summary><div class="start-more-links">${moreLinks}</div>${llsPlanUrl_(opPlan, "file") ? llsPlanAudioTip_(cls, opPlan) : ""}</details>` : ""}`
    : (sel === "choice" || sel === "special") ? `<p class="muted" style="margin:8px 0 0">Your own / special lesson: describe it at the end of the lesson.</p>` : "";
  chBox?.querySelectorAll("[data-chg]").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.chg === "no") {
      llsLesson.changeOpen = false;
      if (next && llsPlanAutoKey_ === "manual") { llsPlanAutoKey_ = next.id; llsPlanPick = ""; llsApplyPlan_(next); }
    } else llsLesson.changeOpen = true;
    llsRenderPlanPanel();
  }));
  box.innerHTML = `
    <div class="teach-grid">
      <div class="form-field"><label>Lesson</label><div class="teach-what">${sel === "choice" ? "My own lesson" : sel === "special" ? "Special lesson" : picked ? escapeHtml(picked.id + " · " + picked.title) : "Choose it at the top (Start here)"}</div></div>
      <div class="form-field"><label for="planPagesDone">📖 Book pages you did <span class="muted">(optional)</span></label><input id="planPagesDone" type="text" maxlength="80" placeholder="${escapeAttribute(picked && picked.pages ? "e.g. " + picked.pages : "e.g. PB pp.8–9, AB p.8")}" value="${escapeAttribute(llsLesson.pagesDone || "")}"></div>
      ${showFinish ? `<div class="form-field">
        <label for="planFinSel">Did you finish it?</label>
        <div class="teach-fin">
          <select id="planFinSel">
            <option value="yes"${stopOn ? "" : " selected"}>Yes, all of it</option>
            <option value="stop"${stopOn ? " selected" : ""}>No, we stopped at…</option>
            ${sel === "plan" && part && after ? `<option value="both">Yes – and we started the next lesson (${escapeHtml(after.id)})</option>` : ""}
          </select>
          <input id="planStopSlide" type="number" min="1" max="400" inputmode="numeric" placeholder="e.g. 14" aria-label="Number where you stopped" value="${stopN || ""}"${stopOn ? "" : " hidden"}>
          <select id="planStopKind" aria-label="Slide or page"${stopOn ? "" : " hidden"}><option value="slide"${stopKind === "slide" ? " selected" : ""}>slide</option><option value="page"${stopKind === "page" ? " selected" : ""}>page (book)</option></select>
        </div>
        ${stopOn && stopKind === "slide" && picked && llsDeckBase_(picked) ? `<button type="button" class="row-action teach-look" data-view-deck="${escapeAttribute(llsDeckBase_(picked))}" data-view-title="${escapeAttribute(picked.id + " " + picked.title)}" data-view-pick="1" data-view-stop="${stopN || ""}">👀 Not sure? Pick it on the slides</button>` : ""}
      </div>` : ""}
    </div>
    <details class="plan-all"${llsPlanShowAll ? " open" : ""}><summary>All lessons (${doneCount}/${plans.length} done) · mark done or skip · report a problem</summary>
      ${next && !picked ? `<div class="today-acts">
        <button type="button" class="today-act${llsPlanForm === "done" ? " on" : ""}" data-plan-form="done">✓ Class already did ${escapeHtml(next.id)}</button>
        <button type="button" class="today-act${llsPlanForm === "skip" ? " on" : ""}" data-plan-form="skip">⏭ Skip ${escapeHtml(next.id)}</button>
      </div>${form}` : ""}
      <div class="plan-list">${plans.map((p, i) => {
        const t = taught[p.id], st = partial[p.id] ? "⏸ Stopped at " + (partial[p.id].kind || "slide") + " " + partial[p.id].slide : status(p), isToday = p.id === todayCode, earlier = t && t.every((x) => x.earlier);
        return `<div class="plan-row ${isToday ? "today" : t ? "done" : i === nextIdx ? "next" : ""}">
          <span class="plan-code">${escapeHtml(p.id)}</span>
          <span class="plan-text"><strong>${escapeHtml(p.title)}</strong><small>${escapeHtml(p.focus)}${p.pages ? " · " + escapeHtml(p.pages) : ""}</small>${isToday ? `<em>📌 ${day.isToday ? "Today" : escapeHtml(day.short)}</em>` : st ? `<em>${escapeHtml(st)}</em>` : i === nextIdx ? "<em>📅 Next</em>" : ""}</span>
          <span class="plan-actions">${llsPlanMaterialLinks_(p)}<a class="plan-flag" href="#" title="Report a problem with this lesson" aria-label="Report a problem with ${escapeAttribute(p.id)}" data-report-lesson="${escapeAttribute(p.id + " " + p.title + " · " + name)}">⚠</a>${earlier ? `<button type="button" class="row-action" data-plan-undone="${escapeAttribute(p.id)}" title="Put it back on the list">↩ Undo</button>` : ""}</span>
        </div>`;
      }).join("")}</div>
      <p class="plan-report" style="margin-bottom:4px;">Need a lesson from another course (trial lesson, revision)? <a href="#" data-open-library>📚 Lesson library</a></p>
      <p class="plan-report">Mistake in a lesson? <a href="#" data-report-lesson="${escapeAttribute((feat ? feat.id + " " + feat.title : "") + " · " + name)}">⚠ Report a problem</a> (lesson, slide number, what's wrong).</p>
    </details>`;
  byId("planPagesDone")?.addEventListener("input", (e) => { llsLesson.pagesDone = e.target.value; llsLesson.noteTouched = true; });
  byId("planFinSel")?.addEventListener("change", (e) => {
    if (e.target.value === "both" && part && after) {
      // finished the old lesson today → mark it done; today's lesson becomes the next one
      const m = llsPlansDoneMap_(cls);
      m[next.id] = { kind: "done", date, who: (llsMyNames ? [...(llsMyNames() || [])][0] : "") || "" };
      if (!llsPlansDoneSave_(cls, m)) return;
      llsPlanAutoKey_ = "manual"; llsPlanPick = "";
      setValue("lessonProgress", ""); setValue("lessonStopSlide", "");
      llsApplyPlan_(after);
      setValue("lessonDone", (`Finished ${next.id} first. ` + (value("lessonDone") || "")).trim()); llsRenderSkills();
      llsLesson.noteTouched = true;
      llsRenderPlanPanel();
      showToast(`${next.id} saved as finished. Today's lesson is now ${after.id} – did you finish it?`, "success");
      return;
    }
    const stop = e.target.value === "stop";
    setValue("lessonProgress", stop ? "stop" : "");
    if (!stop) setValue("lessonStopSlide", "");
    llsLesson.noteTouched = true;
    llsRenderPlanPanel();
    if (stop) byId("planStopSlide")?.focus();
  });
  byId("planStopSlide")?.addEventListener("input", (e) => { setValue("lessonStopSlide", e.target.value); llsLesson.noteTouched = true; });
  byId("planStopKind")?.addEventListener("change", (e) => { llsLesson.stopKindSet = true; setValue("lessonStopKind", e.target.value); llsLesson.noteTouched = true; llsRenderPlanPanel(); });
  llsRenderHwSheetHint_();
  box.querySelector(".plan-all")?.addEventListener("toggle", (e) => { llsPlanShowAll = e.target.open; });
  box.querySelectorAll("[data-plan-form]").forEach((b) => b.addEventListener("click", () => { llsPlanForm = llsPlanForm === b.dataset.planForm ? "" : b.dataset.planForm; llsRenderPlanPanel(); }));
  byId("planSkipWhy")?.addEventListener("change", (e) => { const o = byId("planSkipOther"); if (o) { o.hidden = e.target.value !== "other"; if (!o.hidden) o.focus(); } });
  box.querySelectorAll("[data-plan-save]").forEach((b) => b.addEventListener("click", () => {
    if (!next) return;
    const m = llsPlansDoneMap_(cls);
    if (b.dataset.planSave === "done") {
      m[next.id] = { kind: "done", date: value("planDoneDate"), who: value("planDoneWho") };
    } else {
      let why = value("planSkipWhy");
      if (why === "other") why = value("planSkipOther").trim();
      if (!why) { showToast("Choose why you're skipping it.", "error"); byId("planSkipWhy")?.focus(); return; }
      m[next.id] = { kind: "skip", reason: why };
    }
    if (!llsPlansDoneSave_(cls, m)) return;
    llsPlanForm = "";
    llsRenderPlanPanel();
    const after = llsPlansFor_(cls).find((p, i) => i > nextIdx && !taught[p.id]);
    showToast(`${next.id} ${b.dataset.planSave === "done" ? "saved as done" : "skipped"}.${after ? ` Next lesson is now ${after.id}.` : ""}`, "success");
  }));
  box.querySelectorAll("[data-plan-undone]").forEach((b) => b.addEventListener("click", () => {
    const m = llsPlansDoneMap_(cls);
    delete m[String(b.dataset.planUndone).toUpperCase()];
    if (llsPlansDoneSave_(cls, m)) { llsRenderPlanPanel(); showToast(`${b.dataset.planUndone} is back on the list.`, "success"); }
  }));
  byId("planTaughtSel")?.addEventListener("change", (e) => {
    const v = e.target.value;
    llsPlanAutoKey_ = "manual";
    if (!v) return;
    llsPlanPick = v === "other" ? "other" : v === "after" ? "after" : "";
    if (v === "after" && after) { llsApplyPlan_(after); showToast(`${after.id} "${after.title}" is the lesson ${llsDayInfo_().on}.`, "info"); }
    else if (v === "plan" && next) { llsApplyPlan_(next); showToast(`${next.id} "${next.title}" is the lesson ${llsDayInfo_().on}. Now take the register (step 3).`, "info"); }
    else if (v === "choice" || v === "special") { if (llsPlanCode_(value("lessonUnitPage"))) setValue("lessonUnitPage", cls.currentUnit || ""); llsPickLessonType_(v); }
    else if (v === "other") { if (llsLessonType_() !== "book") llsPickLessonType_("book"); }
    llsRenderPlanPanel();
  });
  if (part && part.kind !== "page" && feat && feat.id === next.id && startBox) { const vb = startBox.querySelector("[data-view-deck]"); if (vb) { vb.dataset.viewStop = String(part.slide); vb.textContent = `See the slides (from ${part.kind || "slide"} ${part.slide})`; } }
  // 16 Oct (owner): the planned (or unfinished) lesson is already chosen – the teacher only changes it if needed.
  const autoable = !sel || (llsPlanAutoKey_ && llsPlanAutoKey_ !== "manual" && picked && picked.id === llsPlanAutoKey_);
  if (autoable && next && (!picked || picked.id !== next.id) && llsLessonType_() === "book" && !(llsLesson.entries || []).some((e) => String(e.lessonDate || "").slice(0, 10) === date)) {
    llsPlanAutoKey_ = next.id;
    const touched = llsLesson.noteTouched;
    llsApplyPlan_(next);
    llsLesson.noteTouched = touched;
    // 24 Nov: redraw – but never more than a few times in a row (an unreadable lesson code made this loop forever and froze the page).
    if ((llsPlanRedraws_ = (llsPlanRedraws_ || 0) + 1) <= 3) { try { llsRenderPlanPanel(); } finally { llsPlanRedraws_--; } }
    return;
  }
  byId("planOther")?.addEventListener("change", (e) => {
    const p = plans.find((x) => x.id === e.target.value);
    if (!p) return;
    llsPlanAutoKey_ = "manual";
    llsPlanPick = "other";
    llsApplyPlan_(p);
    llsRenderPlanPanel();
    showToast(`${p.id} "${p.title}" is the lesson ${llsDayInfo_().on}.`, "info");
  });
}
document.addEventListener("DOMContentLoaded", () => {
  byId("lessonUnitPage")?.addEventListener("input", () => { llsPlanConfirm = ""; llsRenderPlanPanel(); });
});

// ---------- 2. The week's lessons ----------
let llsWeekOffset = 0;
const llsWeekCache = {};
let llsWeekShowAll = false;
function llsMonday_(offset) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + offset * 7);
  return isoDate(d);
}
function llsWeekLessons_(monday, mine) {
  const out = [];
  const d = new Date(monday + "T12:00:00");
  for (let i = 0; i < 6; i++) {
    const iso = isoDate(d);
    const dayName = d.toLocaleDateString("en-GB", { weekday: "long" });
    if (!llsSchoolClosed_(iso)) {
      llsLessonsOn(iso, mine).forEach(({ cls, time }) => {
        if (/^demo/i.test(cls.name || "")) return;
        out.push({ cls, time, date: iso, teacher: llsTeacherOnDay(cls, dayName) });
      });
    }
    d.setDate(d.getDate() + 1);
  }
  return out;
}
async function llsLoadWeek_(monday, classIds, force) {
  const key = monday + "|" + classIds.slice().sort().join(",");
  const hit = llsWeekCache[key];
  if (hit && !force && Date.now() - hit.at < 5 * 60 * 1000) return hit;
  for (let i = 0; i < 20 && window.llsServerVersion === undefined; i++) await new Promise((r) => setTimeout(r, 500));
  const info = { dates: {}, issues: [], at: Date.now(), failed: false };
  if ((window.llsServerVersion || 0) >= 29) {
    try {
      const res = await llsApiGet("getLessonDates", { classIds: classIds.join(","), since: monday }, { background: true });
      info.dates = res.dates || {};
      info.issues = res.issues || [];
      llsNoteCancelMap_(res.cancelled, classIds, monday);
    } catch (_) { info.failed = true; }
  } else {
    for (const id of classIds) {
      try {
        const log = await llsApiGet("getLessonLog", { classId: id, limit: 30 }, { background: true });
        info.dates[id] = (log.entries || []).map((e) => String(e.lessonDate || "").slice(0, 10));
        llsNoteCancelFromEntries_(id, log.entries);
      } catch (_) { info.failed = true; }
    }
  }
  if (!info.failed) llsWeekCache[key] = info;
  return info;
}
function llsWeekStatus_(x, info) {
  const now = new Date();
  const today = isoDate(now);
  const hhmm = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
  if (llsIsCancelled(x.cls.id, x.date)) return "cancelled";
  const saved = llsLessonSaveState(x.cls.id, x.date);
  if (saved === "saved" || ((info && info.dates[x.cls.id]) || []).includes(x.date)) return "done";
  if (saved === "sending") return "sending";
  if (info && (info.issues || []).some((i) => i.classId === x.cls.id && i.lessonDate === x.date)) return "reported";
  if (x.date > today || (x.date === today && String(x.time || "") > hhmm)) return "upcoming";
  if (!llsRegisterRequired_(x.cls)) return "optional";
  return info ? "todo" : "checking";
}
const LLS_WEEK_LABEL = { done: "✅ Filled in", sending: "⏳ Sending", reported: "🛠 Reported", upcoming: "🔜 Coming up", todo: "⚠ To complete", cancelled: "🚫 Cancelled", optional: "Register optional", checking: "…" };
/* 3 Nov 2026 (owner: "this list is quite long… just show classes that are missing registers and have a drop down").
   The panel now shows ONLY the registers still to fill in (since the start of the course), one line per class. Tap a class: its
   missing dates drop down; tap a date: the lesson opens, ready to fill in. The full week (✅ / 🔜 / 🚫) is folded
   away under "See the whole week". */
const LLS_TODO_DAYS = 28;
let llsWeekOpen_ = false;
const llsTodoOpen_ = new Set();
function llsLessonsBetween_(from, to, mine) {
  const out = [];
  const d = new Date(from + "T12:00:00");
  while (isoDate(d) <= to) {
    const iso = isoDate(d);
    const dayName = d.toLocaleDateString("en-GB", { weekday: "long" });
    if (d.getDay() !== 0 && !llsSchoolClosed_(iso)) {
      llsLessonsOn(iso, mine).forEach(({ cls, time }) => {
        if (/^demo/i.test(cls.name || "")) return;
        out.push({ cls, time, date: iso, teacher: llsTeacherOnDay(cls, dayName) });
      });
    }
    d.setDate(d.getDate() + 1);
  }
  return out;
}
async function llsRenderWeekPanel(boxId, mine) {
  const box = byId(boxId);
  if (!box) return;
  const today = isoDate(new Date());
  const monday = llsMonday_(llsWeekOffset);
  // 3 Nov (owner): "they all need to be completed at some point" – every register since the course started.
  const from = [LLS_SCHOOL_START, monday].sort()[0];
  const recent = llsLessonsBetween_(LLS_SCHOOL_START, today, mine);
  const lessons = llsWeekLessons_(monday, mine);
  const classIds = [...new Set(recent.concat(lessons).map((x) => x.cls.id))];
  const when = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  const draw = (info) => {
    const todo = recent.map((x) => ({ ...x, status: llsWeekStatus_(x, info) })).filter((r) => r.status === "todo");
    const rows = lessons.map((x) => ({ ...x, status: llsWeekStatus_(x, info) }));
    const count = (s) => rows.filter((r) => r.status === s).length;
    const sat = new Date(monday + "T12:00:00"); sat.setDate(sat.getDate() + 5);
    const range = `${new Date(monday + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" })} – ${sat.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`;
    // One group per class (office: per class and teacher), oldest missing date first.
    const groups = [];
    todo.sort((p, q) => (p.date + p.time).localeCompare(q.date + q.time)).forEach((r) => {
      const k = r.cls.id;
      let g = groups.find((x) => x.key === k);
      if (!g) groups.push(g = { key: k, cls: r.cls, items: [] });
      g.items.push(r);
    });
    box.hidden = false;
    box.innerHTML = `
      <div class="week-head">
        <p class="section-label" style="margin:0;">📋 ${mine ? "My registers" : "Registers"}</p>
        ${!info ? `<span class="muted" style="font-size:13px;">${lessons.length || recent.length ? "checking with Google…" : ""}</span>`
          : info.failed ? `<span class="muted" style="font-size:13px;">Google didn't answer – try again later</span>`
          : todo.length ? `<span class="todo-badge">⚠ ${todo.length} to fill in</span>` : `<span class="todo-badge ok">✅ All filled in</span>`}
      </div>
      ${info && groups.length ? `<div class="todo-list">${groups.map((g) => `
        <details class="todo-class" data-todo-key="${escapeAttribute(g.key)}"${llsTodoOpen_.has(g.key) ? " open" : ""}>
          <summary><span class="todo-name">${escapeHtml(g.cls.name)}</span>${mine ? "" : `<span class="muted todo-who">${escapeHtml([...new Set(g.items.map((i) => i.teacher || "?"))].join(", "))}</span>`}<span class="todo-count">${g.items.length} missing</span></summary>
          <div class="todo-dates">${g.items.map((r) => `<button type="button" class="todo-date" data-week-open="${escapeAttribute(r.cls.id + "|" + r.date)}">✏️ ${escapeHtml(when(r.date))} · ${escapeHtml(r.time)}</button>`).join("")}</div>
        </details>`).join("")}</div>`
        : info && !info.failed && (recent.length || lessons.length) ? `<p class="muted todo-none">Nothing to fill in. Thank you! 🎉</p>`
        : !(state.classes || []).length ? `<p style="margin:6px 0 0;">${!llsCoreSettled || llsCoreLoadPromise ? `<span class="muted">⏳ Loading your classes from Google…</span>` : llsCoreLoadProblemHtml_()}</p>` : ""}
      <details class="week-all"${llsWeekOpen_ ? " open" : ""}>
        <summary>📅 See the whole week <span class="muted">· ${escapeHtml(range)}${info ? ` · ✅ ${count("done")}${count("upcoming") ? ` · 🔜 ${count("upcoming")}` : ""}${count("cancelled") ? ` · 🚫 ${count("cancelled")}` : ""}` : ""}</span></summary>
        <div class="week-nav" style="margin:8px 0;">
          <button type="button" class="row-action" data-week="-1" aria-label="Previous week">‹</button>
          <strong>${escapeHtml(range)}</strong>
          <button type="button" class="row-action" data-week="1" aria-label="Next week"${llsWeekOffset >= 0 ? " disabled" : ""}>›</button>
        </div>
        <div class="week-list">${rows.length ? rows.map((r) => `
          <div class="week-row ${r.status}">
            <span class="week-when">${escapeHtml(when(r.date))} ${escapeHtml(r.time)}</span>
            <span class="week-class">${escapeHtml(r.cls.name)}${mine ? "" : ` <span class="muted">· ${escapeHtml(r.teacher || "?")}</span>`}</span>
            <span class="week-status">${LLS_WEEK_LABEL[r.status]}</span>
            ${["todo", "done", "optional"].includes(r.status) ? `<button type="button" class="row-action" data-week-open="${escapeAttribute(r.cls.id + "|" + r.date)}">${r.status === "todo" ? "✏️ Fill in" : r.status === "done" ? "✏️ Edit" : "Open lesson"}</button>` : "<span></span>"}
          </div>`).join("") : `<p class="muted" style="margin:6px 0 0;">No lessons in the timetable this week.</p>`}</div>
      </details>`;
    box.querySelectorAll("details.todo-class").forEach((d) => d.addEventListener("toggle", () => { if (d.open) llsTodoOpen_.add(d.dataset.todoKey); else llsTodoOpen_.delete(d.dataset.todoKey); }));
    box.querySelector("details.week-all")?.addEventListener("toggle", (e) => { llsWeekOpen_ = e.target.open; });
    box.querySelectorAll("[data-week]").forEach((b) => b.addEventListener("click", () => { llsWeekOffset = Math.min(0, llsWeekOffset + Number(b.dataset.week)); llsWeekOpen_ = true; llsRenderWeekPanel(boxId, mine); }));
    box.querySelectorAll("[data-week-open]").forEach((b) => b.addEventListener("click", (e) => {
      e.stopPropagation();
      const [classId, date] = b.dataset.weekOpen.split("|");
      llsGoToLesson(classId, date);
    }));
  };
  draw(null);
  if (!classIds.length) return;
  const info = await llsLoadWeek_(from, classIds, false);
  if (llsMonday_(llsWeekOffset) === monday) draw(info);
}
// 3 Oct: open one lesson (class + date) ready to fill in or edit.
function llsGoToLesson(classId, date) {
  navigateTo("lesson");
  const dateInput = byId("lessonDate");
  if (dateInput) dateInput.value = date;
  llsLesson.loadedKey = "";
  llsRenderLessonPicker();
  llsOpenLesson(classId).then(() => {
    const cls = llsLessonClasses().find((c) => c.id === classId);
    const day = new Date(date + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
    const work = byId("lessonWork");
    if (work) { work.classList.remove("lesson-flash"); void work.offsetWidth; work.classList.add("lesson-flash"); }
    showToast(`✏️ ${cls ? cls.name : "Lesson"} · ${day}: fill it in and press Save lesson.`, "info");
  });
}
let llsWeekPanelTimer = null;
function llsScheduleWeekPanels_() {
  clearTimeout(llsWeekPanelTimer);
  llsWeekPanelTimer = setTimeout(() => {
    if (!llsHasAdminSession()) return;
    if (llsRole() === "teacher") llsRenderWeekPanel("myWeekPanel", true);
    else llsRenderWeekPanel("weekPanel", false);
  }, 1500);
}

// ---------- 3. Students in class with no payment details ----------
let llsNoFeeShowAll = false;
function llsStudentsWithoutFee_() {
  if (llsRole() !== "admin" || !window.llsFinanceReady) return [];
  const today = isoDate(new Date());
  const classById = new Map((state.classes || []).map((c) => [String(c.id), c]));
  const feeTotal = new Map();
  (llsLiveFinanceData.fees || []).forEach((f) => {
    const sid = String(f["Student ID"] || "").trim();
    feeTotal.set(sid, (feeTotal.get(sid) || 0) + number(f["Amount Due"]));
  });
  const bySid = new Map();
  (llsLivePortalData.enrolments || []).forEach((e) => {
    if (String(e["Status"] || "").trim().toLowerCase() !== "active") return;
    const start = String(e["Start Date"] || "").slice(0, 10);
    if (start && start > today) return;
    const cls = classById.get(String(e["Class ID"] || "").trim());
    if (!cls || /inactive|archived/i.test(cls.status || "") || /^demo/i.test(cls.name || "")) return;
    const sid = String(e["Student ID"] || "").trim();
    const st = getStudent(sid);
    if (!st || String(st.status || "Active") !== "Active") return;
    if (feeTotal.has(sid) && feeTotal.get(sid) > 0) return;
    const row = bySid.get(sid) || { sid, name: getStudentName(st) || sid, classes: [], zero: feeTotal.has(sid) };
    row.classes.push(cls.name);
    bySid.set(sid, row);
  });
  return [...bySid.values()].sort((a, b) => a.name.localeCompare(b.name));
}
function llsRenderNoFeePanel() {
  const box = byId("noFeePanel");
  if (!box) return;
  const list = llsStudentsWithoutFee_();
  box.hidden = !list.length;
  if (!list.length) { box.innerHTML = ""; return; }
  const shown = llsNoFeeShowAll ? list : list.slice(0, 8);
  box.innerHTML = `
    <p class="section-label" style="margin-top:0;">💶 In class, but no payment details (${list.length})</p>
    <p class="muted" style="margin:4px 0 10px;">These students are coming to lessons, but no course fee has been recorded for them yet.</p>
    <details class="nofee-how"><summary>How to fix it</summary>
      <ol>
        <li>Press "+ Record payment" next to the student (or: Fees &amp; payments → "+ Record payment").</li>
        <li>Fill in the total fee agreed with the family and the payment plan (one payment, 3 instalments, monthly…).</li>
        <li>If they paid something today, put it in "Amount paid". If not, put 0: the fee is recorded and the portal reminds you when each instalment is due.</li>
        <li>Press "Save payment". The student disappears from this list.</li>
      </ol>
      <p class="muted">"Fee is €0" means a fee exists but has no amount: press "Edit plan" on Fees &amp; payments and put the real amount.</p>
    </details>
    <div class="nofee-list">${shown.map((r) => `
      <div class="nofee-row">
        <span><strong>${escapeHtml(r.name)}</strong> <span class="muted">· ${escapeHtml(r.classes.join(", "))}${r.zero ? " · fee is €0" : ""}</span></span>
        <button type="button" class="row-action" data-nofee="${escapeAttribute(r.sid)}">${r.zero ? "Fees & payments" : "+ Record payment"}</button>
      </div>`).join("")}</div>
    ${list.length > 8 ? `<button type="button" class="row-action" data-nofee-all style="margin-top:8px;">${llsNoFeeShowAll ? "Show fewer" : `Show all ${list.length}`}</button>` : ""}`;
  box.querySelector("[data-nofee-all]")?.addEventListener("click", () => { llsNoFeeShowAll = !llsNoFeeShowAll; llsRenderNoFeePanel(); });
  box.querySelectorAll("[data-nofee]").forEach((b) => b.addEventListener("click", () => {
    const row = list.find((r) => r.sid === b.dataset.nofee);
    if (row && row.zero) { navigateTo("fees"); return; }
    openNewPayment();
    setValue("paymentStudent", b.dataset.nofee);
    if (!value("paymentDescription")) setValue("paymentDescription", "Course 2026/27");
    setValue("paymentPaid", "0");
  }));
}

/* =========================================================
   2 Oct (afternoon) — CANCELLED LESSONS AND MAKE-UPS
   A cancelled lesson is a Lesson Log row whose Unit is "CANCELLED"
   (saved with the normal saveLessonLog, so it works on every Apps
   Script version). A cancelled lesson:
   - isn't a lesson to fill in (no TUT TUT, "🚫 Cancelled" in the week);
   - doesn't count against anyone's attendance or progress (no register);
   - is owed to the class: a lesson logged on a day the class is NOT in
     the timetable (or the school is closed) counts as a make-up.
   If a cancelled lesson did take place after all, the teacher fills it
   in as usual: saving replaces the cancellation.
========================================================= */
const LLS_CANCEL_UNIT = "CANCELLED";
const LLS_CANCEL_KEY = "lls_cancelled";
function llsIsCancelUnit(u) { return String(u || "").trim().toUpperCase() === LLS_CANCEL_UNIT; }
let llsCancelled = (() => { try { return JSON.parse(localStorage.getItem(LLS_CANCEL_KEY) || "{}") || {}; } catch (_) { return {}; } })();
function llsCancelStore_() { try { localStorage.setItem(LLS_CANCEL_KEY, JSON.stringify(llsCancelled)); } catch (_) {} }
function llsIsCancelled(classId, date) { return Boolean(llsCancelled[classId + "|" + String(date || "").slice(0, 10)]); }
let llsCancelRenderTimer = null;
function llsAfterCancelChange_() {
  clearTimeout(llsCancelRenderTimer);
  llsCancelRenderTimer = setTimeout(() => {
    try { if (byId("lessonPicker")) llsRenderLessonPicker(); } catch (_) {}
    try { llsRenderCancelBanner(); } catch (_) {}
    try { llsRenderCancelPanel(); } catch (_) {}
    try { if (llsRole() === "admin" && byId("todayClassesList")) renderTodayClasses(); } catch (_) {}
    try { llsScheduleWeekPanels_(); } catch (_) {}
  }, 300);
}
// Entries from getLessonLog (or a lesson just saved) say exactly which of those dates are cancelled.
function llsNoteCancelFromEntries_(classId, entries) {
  let changed = false;
  (entries || []).forEach((e) => {
    const k = classId + "|" + String(e.lessonDate || "").slice(0, 10);
    if (llsIsCancelUnit(e.unit)) {
      if (!llsCancelled[k] || llsCancelled[k].pending) { llsCancelled[k] = { note: e.notes || (llsCancelled[k] || {}).note || "" }; changed = true; }
    } else if (llsCancelled[k] && !llsCancelled[k].pending) { delete llsCancelled[k]; changed = true; }
  });
  if (changed) { llsCancelStore_(); llsAfterCancelChange_(); }
}
// Apps Script V30: getLessonDates also says which dates are cancelled ({classId: [{date, note}]}).
function llsNoteCancelMap_(map, classIds, since) {
  if (!map) return;
  let changed = false;
  classIds.forEach((id) => {
    const list = map[id] || [];
    const want = new Set(list.map((x) => x.date));
    Object.keys(llsCancelled).forEach((k) => {
      const [c, d] = k.split("|");
      if (c !== id || d < since || want.has(d)) return;
      if (llsCancelled[k].pending && Date.now() - (llsCancelled[k].at || 0) < 10 * 60 * 1000) return; // still on its way
      delete llsCancelled[k]; changed = true;
    });
    list.forEach((x) => {
      const k = id + "|" + x.date;
      if (!llsCancelled[k] || llsCancelled[k].pending) { llsCancelled[k] = { note: x.note || "" }; changed = true; }
    });
  });
  if (changed) { llsCancelStore_(); llsAfterCancelChange_(); }
}

function llsCancelBody_(classId, date, reason) {
  const why = String(reason || "").trim();
  return {
    action: "saveLessonLog", classId, lessonDate: date, unit: LLS_CANCEL_UNIT,
    whatWeDid: `Lesson cancelled${why ? " (" + why + ")" : ""}. It will be made up at the end of the course.`,
    homeworkSet: "", notes: why || "Lesson cancelled"
  };
}
function llsCancelLessons_(items, reason) {
  if (!items.length) return;
  items.forEach((x) => { llsCancelled[x.cls.id + "|" + x.date] = { note: reason || "", pending: true, at: Date.now() }; });
  llsCancelStore_();
  llsQueueSave(items.length === 1 ? `${items[0].cls.name} cancelled` : `${items.length} lessons cancelled`, items.map((x) => llsCancelBody_(x.cls.id, x.date, reason)));
  Object.keys(llsWeekCache).forEach((k) => delete llsWeekCache[k]);
  llsAfterCancelChange_();
}
function llsUndoCancel_(classId, date) {
  delete llsCancelled[classId + "|" + date];
  llsCancelStore_();
  const cls = llsLessonClasses().find((c) => c.id === classId);
  llsQueueSave(`${cls ? cls.name : classId} reinstated`, {
    action: "saveLessonLog", classId, lessonDate: date, unit: "", whatWeDid: "", homeworkSet: "",
    notes: "Cancellation undone by the office: the lesson goes ahead."
  });
  Object.keys(llsWeekCache).forEach((k) => delete llsWeekCache[k]);
  llsAfterCancelChange_();
}

function llsLessonEnd_(time, minutes) {
  const [h, m] = String(time || "00:00").split(":").map(Number);
  const t = (h || 0) * 60 + (m || 0) + (Number(minutes) || 60);
  return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0");
}
function llsDayLabel_(iso, long) {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-GB", long ? { weekday: "long", day: "numeric", month: "long" } : { weekday: "short", day: "numeric", month: "short" });
}
const LLS_IT_DAYS = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
const LLS_IT_MONTHS = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
function llsItDay_(iso) {
  const d = new Date(iso + "T12:00:00");
  return `${LLS_IT_DAYS[d.getDay()]} ${d.getDate()} ${LLS_IT_MONTHS[d.getMonth()]}`;
}

// ---------- Lesson page: banner on a cancelled lesson ----------
function llsRenderCancelBanner() {
  const box = byId("lessonCancelBanner");
  if (!box) return;
  const date = byId("lessonDate")?.value || isoDate(new Date());
  const c = llsLesson.classId && llsCancelled[llsLesson.classId + "|" + date];
  const admin = llsRole() === "admin";
  // 12 Oct (owner: "you can't cancel lessons as admin, only as teacher"): the teacher's step-1 tiles are
  // hidden for the office, so the office gets its own "Cancel this lesson" bar here (same as Dashboard →
  // 🚫 Cancel lessons, for one lesson).
  if (!c && admin && llsLesson.classId) {
    const cls = llsLessonClasses().find((x) => x.id === llsLesson.classId);
    if (!cls) { box.hidden = true; box.innerHTML = ""; return; }
    box.hidden = false;
    box.classList.add("office-mode");
    box.innerHTML = `
      <details class="office-cancel"${llsLesson.officeCancelOpen ? " open" : ""}>
        <summary style="cursor:pointer;font-weight:800;">🚫 Cancel this lesson (${escapeHtml(cls.name)} · ${escapeHtml(llsDayLabel_(date))})</summary>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px;">
          <select id="officeCancelWhy"><option value="">Why?</option><option>Teacher not available</option><option>School closed / holiday</option><option>Families asked to move it</option><option>Other</option></select>
          <input type="text" id="officeCancelNote" maxlength="200" placeholder="More details (optional)" style="flex:1;min-width:160px;">
          <button type="button" class="button button-secondary" data-office-cancel>🚫 Cancel this lesson</button>
        </div>
        <p class="muted" style="margin:8px 0 0;font-size:13px;">The class is owed a make-up lesson at the end of the course. To cancel several lessons (e.g. a teacher away for a week) and get the WhatsApp message for families, use Dashboard → 🚫 Cancel lessons.</p>
      </details>`;
    const det = box.querySelector("details.office-cancel");
    det?.addEventListener("toggle", () => { llsLesson.officeCancelOpen = det.open; });
    box.querySelector("[data-office-cancel]")?.addEventListener("click", () => {
      const why = value("officeCancelWhy");
      if (!why) { showToast("Choose why the lesson is cancelled.", "error"); byId("officeCancelWhy")?.focus(); return; }
      const note = [why, value("officeCancelNote").trim()].filter(Boolean).join(" · ");
      llsLesson.officeCancelOpen = false;
      llsCancelLessons_([{ cls, date, time: String(cls.time || "").slice(0, 10) }], note);
      showToast(`${cls.name} on ${llsDayLabel_(date)} cancelled: a make-up lesson is owed.`, "success");
    });
    return;
  }
  box.classList.remove("office-mode");
  box.hidden = !c;
  if (!c) { box.innerHTML = ""; return; }
  box.innerHTML = `
    <p style="margin:0;font-weight:800;">🚫 This lesson is cancelled${c.note ? ` <span class="muted" style="font-weight:600;">· ${escapeHtml(c.note)}</span>` : ""}</p>
    <p class="muted" style="margin:4px 0 0;">It doesn't count for attendance or progress, and it will be made up at the end of the course. If it took place after all, fill it in as usual: saving replaces the cancellation.</p>
    ${admin ? `<button type="button" class="row-action" data-cancel-undo style="margin-top:8px;">Undo cancellation</button>` : ""}`;
  box.querySelector("[data-cancel-undo]")?.addEventListener("click", () => {
    llsUndoCancel_(llsLesson.classId, date);
    showToast("Cancellation undone: the lesson goes ahead.", "success");
  });
}

// ---------- Office: "Cancel lessons" window ----------
function llsCancelTeachers_() {
  const set = new Set();
  llsLessonClasses().forEach((cls) => {
    [cls.day, cls.day2].filter(Boolean).forEach((d) => {
      const t = llsTeacherOnDay(cls, d);
      if (t && !/^demo/i.test(t)) set.add(t.trim());
    });
  });
  return [...set].sort();
}
function llsCancelMatches_(teacher, classId, rows) {
  const out = [];
  rows.forEach((r) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date)) return;
    const dayName = new Date(r.date + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long" });
    const closed = llsSchoolClosed_(r.date);
    llsLessonsOn(r.date, false).forEach(({ cls, time }) => {
      if (/^demo/i.test(cls.name || "")) return;
      if (classId && cls.id !== classId) return;
      const who = llsTeacherOnDay(cls, dayName);
      if (teacher) {
        const names = new Set([teacher.toLowerCase().split(/\s+/)[0]]);
        if (names.has("cole")) names.add("colin");
        if (names.has("colin")) names.add("cole");
        if (!llsIsMine(who, names)) return;
      }
      const end = llsLessonEnd_(time, cls.duration);
      const from = r.from || "00:00";
      const to = r.to || "23:59";
      if (!(time < to && end > from)) return; // no overlap
      // Starts while the teacher is away = it can't go ahead (ticked). Started
      // before = the teacher would leave half-way (not ticked: the office decides).
      const full = time >= from && time < to;
      const runsOver = full && end > to;
      out.push({ cls, time, end, date: r.date, teacher: who, full, runsOver, closed, already: llsIsCancelled(cls.id, r.date) });
    });
  });
  const seen = new Set();
  return out.filter((x) => { const k = x.cls.id + "|" + x.date; if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}
function llsFamilyMessage_(items) {
  const byClass = {};
  items.forEach((x) => { (byClass[x.cls.id] = byClass[x.cls.id] || { cls: x.cls, list: [] }).list.push(x); });
  return Object.values(byClass).map(({ cls, list }) => {
    const when = list.map((x) => `• ${llsItDay_(x.date)} alle ${x.time}`).join("\n");
    const one = list.length === 1;
    return {
      cls,
      text: `Gentili famiglie e studenti,\nvi informiamo che ${one ? "la lezione" : "le lezioni"} di inglese del corso ${cls.name} ${one ? "è annullata" : "sono annullate"}:\n${when}\n\n${one ? "La lezione sarà recuperata" : "Le lezioni saranno recuperate"} alla fine del corso, quindi non perderete nessuna ora. Ci scusiamo per il disagio.\n\nGrazie,\nLondon Language School`
    };
  });
}
let llsCancelForm = null;
function llsOpenCancelModal(prefill) {
  let modal = byId("cancelLessonsModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.className = "modal-backdrop";
    modal.id = "cancelLessonsModal";
    document.body.appendChild(modal);
  }
  llsCancelForm = Object.assign({ teacher: "", classId: "", rows: [{ date: "", from: "", to: "" }], reason: (() => { try { return localStorage.getItem("lls_lang") === "it" ? "Insegnante non disponibile" : "Teacher not available"; } catch (_) { return "Teacher not available"; } })(), unticked: {}, ticked: {}, done: null }, prefill || {});
  llsDrawCancelModal();
  openModal("cancelLessonsModal");
}
function llsDrawCancelModal() {
  const modal = byId("cancelLessonsModal");
  const f = llsCancelForm;
  if (!modal || !f) return;
  if (f.done) {
    const msgs = llsFamilyMessage_(f.done);
    modal.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="cancelTitle">
        <h2 id="cancelTitle" style="margin:0 0 6px;">✓ ${f.done.length} lesson${f.done.length === 1 ? "" : "s"} cancelled</h2>
        <p class="muted" style="margin:0 0 12px;">They're off the teacher's list, they don't count for attendance or progress, and each class is owed a make-up lesson at the end of the course. Now tell the families: copy the message for each class and send it on WhatsApp.</p>
        ${msgs.map((m, i) => `<div class="cancel-msg">
          <p style="margin:0 0 6px;font-weight:800;">${escapeHtml(m.cls.name)}</p>
          <textarea readonly rows="8" data-no-translate>${escapeHtml(m.text)}</textarea>
          <button type="button" class="button button-secondary" data-cancel-copy="${i}">📋 Copy message</button>
        </div>`).join("")}
        <div class="modal-actions" style="margin-top:12px;"><button type="button" class="button button-primary" data-cancel-close>Done</button></div>
      </div>`;
    modal.querySelectorAll("[data-cancel-copy]").forEach((b) => b.addEventListener("click", async () => {
      const text = msgs[Number(b.dataset.cancelCopy)].text;
      try { await navigator.clipboard.writeText(text); } catch (_) { const t = b.previousElementSibling; t.select(); document.execCommand("copy"); }
      b.textContent = "✓ Copied";
    }));
    modal.querySelector("[data-cancel-close]").addEventListener("click", () => closeModal("cancelLessonsModal"));
    return;
  }
  const matches = llsCancelMatches_(f.teacher, f.classId, f.rows);
  const isTicked = (x) => {
    const k = x.cls.id + "|" + x.date;
    if (x.already || x.closed) return false;
    if (f.unticked[k]) return false;
    return x.full || Boolean(f.ticked[k]);
  };
  const chosen = matches.filter(isTicked);
  const classes = llsLessonClasses().filter((c) => !/^demo/i.test(c.name || "")).sort((a, b) => a.name.localeCompare(b.name));
  modal.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="cancelTitle">
      <h2 id="cancelTitle" style="margin:0 0 4px;">🚫 Cancel lessons</h2>
      <p class="muted" style="margin:0 0 12px;">For a teacher who isn't available, or a class that can't take place. Cancelled lessons are made up at the end of the course.</p>
      <div class="cancel-grid">
        <label>Teacher<select data-cf="teacher"><option value="">Any teacher</option>${llsCancelTeachers_().map((t) => `<option value="${escapeAttribute(t)}"${t === f.teacher ? " selected" : ""}>${escapeHtml(t)}</option>`).join("")}</select></label>
        <label>Class<select data-cf="classId"><option value="">All their classes</option>${classes.map((c) => `<option value="${escapeAttribute(c.id)}"${c.id === f.classId ? " selected" : ""}>${escapeHtml(c.name)}</option>`).join("")}</select></label>
      </div>
      <p class="section-label" style="margin:12px 0 6px;">Dates and times</p>
      <div class="cancel-rows">${f.rows.map((r, i) => `<div class="cancel-row">
        <label>Date<input type="date" data-cr="${i}" data-k="date" value="${escapeAttribute(r.date)}"></label>
        <label>From<input type="time" data-cr="${i}" data-k="from" value="${escapeAttribute(r.from)}"></label>
        <label>To<input type="time" data-cr="${i}" data-k="to" value="${escapeAttribute(r.to)}"></label>
        ${f.rows.length > 1 ? `<button type="button" class="row-action" data-cr-del="${i}" aria-label="Remove this date">✕</button>` : "<span></span>"}
      </div>`).join("")}</div>
      <button type="button" class="row-action" data-cr-add style="margin-top:6px;">+ Add another date</button>
      <p class="muted" style="margin:4px 0 0;font-size:13px;">No times = the whole day.</p>
      <label style="display:block;margin-top:12px;">Reason <span class="muted">(staff only; families get the message below)</span><input type="text" data-cf="reason" maxlength="120" value="${escapeAttribute(f.reason)}"></label>
      <p class="section-label" style="margin:14px 0 6px;">Lessons that will be cancelled</p>
      <div class="cancel-list">${matches.length ? matches.map((x) => {
        const k = x.cls.id + "|" + x.date;
        const note = x.already ? "already cancelled" : x.closed ? "school closed that day" : !x.full ? `⚠ starts before these times (${x.time}–${x.end}): tick it if it can't go ahead` : x.runsOver ? `ends after these times (${x.time}–${x.end}): untick it if it can start late instead` : "";
        return `<label class="cancel-item${x.full ? "" : " partly"}">
          <input type="checkbox" data-ck="${escapeAttribute(k)}"${isTicked(x) ? " checked" : ""}${x.already || x.closed ? " disabled" : ""}>
          <span><strong>${escapeHtml(llsDayLabel_(x.date))} ${escapeHtml(x.time)}</strong> ${escapeHtml(x.cls.name)} <span class="muted">· ${escapeHtml(x.teacher || "?")}</span>${note ? `<br><span class="muted" style="font-size:13px;">${escapeHtml(note)}</span>` : ""}</span>
        </label>`;
      }).join("") : `<p class="muted" style="margin:0;">${f.rows.some((r) => r.date) ? "No lessons in the timetable at these times." : "Choose a date."}</p>`}</div>
      <div class="modal-actions" style="margin-top:14px;">
        <button type="button" class="button button-secondary" data-cancel-close>Close</button>
        <button type="button" class="button button-primary" data-cancel-go${chosen.length ? "" : " disabled"}>Cancel ${chosen.length} lesson${chosen.length === 1 ? "" : "s"}</button>
      </div>
    </div>`;
  modal.querySelectorAll("[data-cf]").forEach((el) => el.addEventListener("change", () => { f[el.dataset.cf] = el.value; if (el.dataset.cf !== "reason") llsDrawCancelModal(); }));
  modal.querySelector('[data-cf="reason"]').addEventListener("input", (e) => { f.reason = e.target.value; });
  modal.querySelectorAll("[data-cr]").forEach((el) => el.addEventListener("change", () => { f.rows[Number(el.dataset.cr)][el.dataset.k] = el.value; llsDrawCancelModal(); }));
  modal.querySelectorAll("[data-cr-del]").forEach((b) => b.addEventListener("click", () => { f.rows.splice(Number(b.dataset.crDel), 1); llsDrawCancelModal(); }));
  modal.querySelector("[data-cr-add]").addEventListener("click", () => { const last = f.rows[f.rows.length - 1] || {}; f.rows.push({ date: "", from: last.from || "", to: last.to || "" }); llsDrawCancelModal(); });
  modal.querySelectorAll("[data-ck]").forEach((el) => el.addEventListener("change", () => {
    const k = el.dataset.ck;
    if (el.checked) { delete f.unticked[k]; f.ticked[k] = true; } else { f.unticked[k] = true; delete f.ticked[k]; }
    llsDrawCancelModal();
  }));
  modal.querySelector("[data-cancel-close]").addEventListener("click", () => closeModal("cancelLessonsModal"));
  modal.querySelector("[data-cancel-go]").addEventListener("click", () => {
    if (!chosen.length) return;
    llsCancelLessons_(chosen, f.reason);
    f.done = chosen;
    llsDrawCancelModal();
    showToast(`✓ ${chosen.length} lesson${chosen.length === 1 ? "" : "s"} cancelled. Sending to Google in the background.`, "success");
  });
}

// ---------- Office Dashboard: cancelled lessons and lessons owed ----------
let llsOwedInfo = null; // { dates: {classId: [iso]}, at }
let llsOwedLoading = false;
async function llsLoadOwed_(force) {
  if (llsOwedLoading || (llsOwedInfo && !force && Date.now() - llsOwedInfo.at < 5 * 60 * 1000)) return;
  for (let i = 0; i < 20 && window.llsServerVersion === undefined; i++) await new Promise((r) => setTimeout(r, 500));
  if ((window.llsServerVersion || 0) < 29) return;
  llsOwedLoading = true;
  try {
    const ids = llsLessonClasses().filter((c) => !/^demo/i.test(c.name || "")).map((c) => c.id);
    const res = await llsApiGet("getLessonDates", { classIds: ids.join(","), since: LLS_SCHOOL_START }, { background: true });
    llsOwedInfo = { dates: res.dates || {}, at: Date.now(), v30: Boolean(res.cancelled) };
    llsNoteCancelMap_(res.cancelled, ids, LLS_SCHOOL_START);
  } catch (_) { /* try again next time */ }
  llsOwedLoading = false;
  llsRenderCancelPanel();
  try { llsRenderLessonIssues(); } catch (_) {}
}
function llsOwedByClass_() {
  const today = isoDate(new Date());
  const out = {};
  Object.keys(llsCancelled).forEach((k) => {
    const [classId, date] = k.split("|");
    const cls = llsLessonClasses().find((c) => c.id === classId);
    if (!cls) return;
    const o = out[classId] || (out[classId] = { cls, cancelled: [], makeups: [] });
    o.cancelled.push({ date, note: llsCancelled[k].note || "", upcoming: date >= today });
  });
  Object.entries((llsOwedInfo && llsOwedInfo.dates) || {}).forEach(([classId, dates]) => {
    const o = out[classId];
    if (!o) return;
    [...new Set(dates)].forEach((d) => {
      if (llsIsCancelled(classId, d)) return;
      // 3 Nov: only the class's normal days count as "scheduled" – a lesson on a booked make-up date IS a make-up.
      const scheduled = !llsSchoolClosed_(d) && llsRegularDay_(o.cls, d);
      if (!scheduled) o.makeups.push(d);
    });
  });
  // 3 Nov (owner): make-up dates the office has booked (class Notes "Make-up: 2027-06-03 16:00") count as allocated.
  Object.values(out).forEach((o) => {
    const logged = new Set(((llsOwedInfo && llsOwedInfo.dates) || {})[o.cls.id] || []);
    o.booked = llsMakeups_(o.cls).filter((m) => m.date >= today && !logged.has(m.date)).map((m) => m.date).sort();
  });
  Object.values(out).forEach((o) => { o.cancelled.sort((a, b) => a.date.localeCompare(b.date)); o.makeups.sort(); o.owed = Math.max(0, o.cancelled.length - o.makeups.length - o.booked.length); });
  return Object.values(out).sort((a, b) => b.owed - a.owed || a.cls.name.localeCompare(b.cls.name));
}
function llsRegularDay_(cls, iso) {
  const day = new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long" }).toLowerCase();
  return [cls.day, cls.day2].some((d) => String(d || "").toLowerCase() === day);
}
// 3 Nov (owner): cancelled lessons are added at the END of the course. Suggest the class's next free lesson
// days after the last day of the course (skipping closures and make-ups already booked).
const LLS_COURSE_LAST_DAY = "2027-05-30";
function llsSuggestMakeup_(cls, skip) {
  const taken = new Set(llsMakeups_(cls).map((m) => m.date));
  const d = new Date(LLS_COURSE_LAST_DAY + "T12:00:00");
  let n = 0;
  for (let i = 0; i < 60; i++) {
    d.setDate(d.getDate() + 1);
    const iso = isoDate(d);
    if (d.getDay() === 0 || llsSchoolClosed_(iso) || taken.has(iso) || !llsRegularDay_(cls, iso)) continue;
    if (n++ < (skip || 0)) continue;
    const day = d.toLocaleDateString("en-GB", { weekday: "long" }).toLowerCase();
    return { date: iso, time: String(day === String(cls.day2 || "").toLowerCase() && cls.time2 ? cls.time2 : cls.time || "").slice(0, 5) };
  }
  return { date: "", time: String(cls.time || "").slice(0, 5) };
}
function llsBookMakeup_(cls, date, time) {
  cls.notes = [String(cls.notes || "").trim(), `Make-up: ${date}${time ? " " + time : ""}`].filter(Boolean).join(". ");
  llsQueueSave(`${cls.name} make-up`, { action: "updateClass", classId: cls.id, fields: { "Notes": cls.notes } });
  saveState();
  try { llsRenderLessonIssues(); } catch (_) {}
  try { llsRenderCancelPanel(); } catch (_) {}
  try { llsScheduleWeekPanels_(); } catch (_) {}
}
function llsRenderCancelPanel() {
  const box = byId("cancelPanel");
  if (!box) return;
  if (llsRole() !== "admin") { box.hidden = true; return; }
  box.hidden = false;
  const list = llsOwedByClass_();
  const today = isoDate(new Date());
  const upcoming = [];
  list.forEach((o) => o.cancelled.filter((c) => c.upcoming).forEach((c) => upcoming.push({ ...c, cls: o.cls })));
  upcoming.sort((a, b) => a.date.localeCompare(b.date));
  const owedTotal = list.reduce((s, o) => s + o.owed, 0);
  box.innerHTML = `
    <div class="week-head">
      <p class="section-label" style="margin:0;">🚫 Cancelled lessons and make-ups</p>
      <button type="button" class="button button-secondary" data-cancel-open style="min-height:38px;padding:6px 14px;">🚫 Cancel lessons</button>
    </div>
    ${list.length ? `
      ${upcoming.length ? `<p class="muted" style="margin:10px 0 4px;font-weight:700;">Coming up, cancelled</p>
      <div class="week-list">${upcoming.map((c) => `<div class="week-row cancelled">
        <span class="week-when">${escapeHtml(llsDayLabel_(c.date))}</span>
        <span class="week-class">${escapeHtml(c.cls.name)}${c.note ? ` <span class="muted">· ${escapeHtml(c.note)}</span>` : ""}</span>
        <span class="week-status">🚫 Cancelled</span>
        <button type="button" class="row-action" data-cancel-undo="${escapeAttribute(c.cls.id + "|" + c.date)}">Undo</button>
      </div>`).join("")}</div>` : ""}
      <p class="muted" style="margin:12px 0 4px;font-weight:700;">Lessons owed (to add at the end of the course): ${owedTotal}</p>
      <div class="week-teachers">${list.map((o) => `<span class="week-teacher${o.owed ? " has-todo" : ""}" title="${escapeAttribute("Cancelled: " + o.cancelled.map((c) => c.date).join(", ") + (o.makeups.length ? " · Made up: " + o.makeups.join(", ") : "") + (o.booked.length ? " · Booked: " + o.booked.join(", ") : ""))}"><strong>${escapeHtml(o.cls.name)}</strong> ${o.owed} owed${o.booked.length ? ` · 📅 ${o.booked.length} booked` : ""}${o.makeups.length ? ` · ${o.makeups.length} made up` : ""}</span>`).join("")}</div>
      <p class="muted" style="margin:8px 0 0;font-size:13px;">A make-up is any lesson a teacher fills in on a day the class isn't in the timetable.${(window.llsServerVersion || 0) >= 29 ? "" : "<br>Make-ups are counted once Apps Script V29 or later is installed."}</p>`
    : `<p class="muted" style="margin:8px 0 0;">No cancelled lessons. If a teacher can't come, press "🚫 Cancel lessons": their lessons come off the list and each class is owed a make-up.</p>`}`;
  box.querySelector("[data-cancel-open]").addEventListener("click", () => llsOpenCancelModal());
  box.querySelectorAll("[data-cancel-undo]").forEach((b) => b.addEventListener("click", () => {
    const [classId, date] = b.dataset.cancelUndo.split("|");
    llsUndoCancel_(classId, date);
    showToast("Cancellation undone: the lesson goes ahead.", "success");
  }));
  if (!llsOwedInfo) llsLoadOwed_();
}

/* =========================================================
   3 Oct — WORKBOOK PAGES AS HOMEWORK
   The Workbook's page numbers don't match the Student's Book, so the
   teacher ticks "Set Workbook pages as homework", picks the lesson (6B…)
   and ticks the pages; each page has a short description of what's on it.
   Title and instructions are filled in for them (workbook.js).
========================================================= */
const LLS_WB_KIND_ICON = { Grammar: "📘", Vocabulary: "🔤", Pronunciation: "🗣️", Reading: "📖", Listening: "🎧", Writing: "✍️" };
const llsWbState = {}; // hostId -> { on, lesson, pages:Set, auto:{title,text}, touchedLesson }
function llsWbBook_(cls) { return cls && cls.book && window.LLS_WORKBOOK && LLS_WORKBOOK[cls.book]; }
function llsWbDefaultLesson_(wb, cls, hint) {
  const codes = Object.keys(wb.lessons);
  const exact = String(hint || "").trim().split(/[\s·]+/)[0]; // 3 Nov: lesson ids like "U1-L2" (Power Up)
  if (exact && wb.lessons[exact]) return exact;
  const m = String(hint || "").trim().match(/^(\d{1,2})([A-C])/i);
  if (m && wb.lessons[m[1] + m[2].toUpperCase()]) return m[1] + m[2].toUpperCase();
  const unit = m ? m[1] : String(Number(cls.currentUnit) || "");
  return codes.find((c) => c.startsWith(unit) && /^\d+[A-C]$/.test(c) && parseInt(c, 10) === Number(unit)) || codes[0];
}
function llsRenderWbPicker(hostId, cls, titleId, textId, hint) {
  const host = byId(hostId);
  if (!host) return;
  const wb = llsWbBook_(cls);
  if (!wb) { host.innerHTML = ""; host.hidden = true; return; }
  host.hidden = false;
  const key = hostId + "|" + cls.id;
  let st = llsWbState[hostId];
  if (!st || st.key !== key) st = llsWbState[hostId] = { key, on: false, lesson: "", pages: new Set(), auto: { title: "", text: "" }, touchedLesson: false };
  if (!st.touchedLesson || !wb.lessons[st.lesson]) st.lesson = llsWbDefaultLesson_(wb, cls, hint);
  const lesson = wb.lessons[st.lesson];
  const word = wb.word || "Workbook", real = Boolean(wb.realPages); // 3 Nov: Power Up Activity Book has its own page numbers
  host.innerHTML = `
    <label class="wb-toggle"><input type="checkbox" data-wb-on${st.on ? " checked" : ""}> 📗 Set ${escapeHtml(word)} pages as homework?</label>
    ${st.on ? `<div class="wb-panel">
      <label class="wb-lesson">Lesson in the Student's Book
        <select data-wb-lesson>${Object.entries(wb.lessons).map(([c, l]) => `<option value="${escapeAttribute(c)}"${c === st.lesson ? " selected" : ""}>${escapeHtml(c)} · ${escapeHtml(l.title)}</option>`).join("")}</select>
      </label>
      ${real ? "" : `<p class="muted wb-note">Students' books have the Workbook at the back with different page numbers, so homework names the lesson and exercises, not pages.</p>`}
      <div class="wb-pages">${lesson.pages.map((pg) => `
        <label class="wb-page${st.pages.has(pg.p) ? " on" : ""}">
          <input type="checkbox" data-wb-page="${pg.p}"${st.pages.has(pg.p) ? " checked" : ""}>
          <span class="wb-p">${real ? `${escapeHtml(word)} p.${pg.p}` : `Workbook ${escapeHtml(st.lesson)} · part ${lesson.pages.indexOf(pg) + 1}`}</span>
          <span class="wb-items">${pg.items.map(([k, what, audio]) => `<span class="wb-item"><b>${LLS_WB_KIND_ICON[k] || "•"} ${escapeHtml(k)}:</b> ${escapeHtml(what)}${audio ? ' <span class="wb-audio" title="Needs the Workbook audio">🎧 audio</span>' : ""}</span>`).join("")}</span>
        </label>`).join("")}</div>
    </div>` : ""}`;
  const fill = () => {
    const chosen = lesson.pages.filter((pg) => st.pages.has(pg.p));
    const curTitle = value(titleId).trim();
    const curText = value(textId).trim();
    if (!chosen.length) {
      if (curTitle === st.auto.title) setValue(titleId, "");
      if (curText === st.auto.text) setValue(textId, "");
      st.auto = { title: "", text: "" };
      return;
    }
    // 4 Oct: no page numbers — the students' combined book numbers the Workbook differently.
    const exOf = (what) => (String(what).match(/\(([^)]+)\)\s*$/) || [])[1] || "";
    const exs = chosen.flatMap((pg) => pg.items.map(([, what]) => exOf(what))).filter(Boolean);
    const title = real ? `${word} p.${chosen.map((pg) => pg.p).join(" and ")}${exs.length ? ": ex. " + exs.join(", ") : ""}` : `Workbook ${st.lesson} ${lesson.title}${exs.length ? ": ex. " + exs.join(", ") : ""}`;
    const text = (real ? `${word} p.${chosen.map((pg) => pg.p).join(" and ")} (${lesson.title}):\n` : `Workbook section, lesson ${st.lesson} (${lesson.title}):\n`) + chosen.map((pg) => pg.items.map(([k, what]) => `• ${k} – ${what}`).join("\n")).join("\n") +
      (chosen.some((pg) => pg.items.some((i) => i[2])) ? "\n🎧 Some exercises use the audio." : "");
    if (!curTitle || curTitle === st.auto.title) setValue(titleId, title);
    if (!curText || curText === st.auto.text) setValue(textId, text);
    st.auto = { title, text };
  };
  host.querySelector("[data-wb-on]").addEventListener("change", (e) => { st.on = e.target.checked; if (!st.on) { st.pages.clear(); fill(); } llsRenderWbPicker(hostId, cls, titleId, textId, hint); });
  host.querySelector("[data-wb-lesson]")?.addEventListener("change", (e) => { st.lesson = e.target.value; st.touchedLesson = true; st.pages.clear(); fill(); llsRenderWbPicker(hostId, cls, titleId, textId, hint); });
  host.querySelectorAll("[data-wb-page]").forEach((c) => c.addEventListener("change", () => {
    const p = Number(c.dataset.wbPage);
    if (c.checked) st.pages.add(p); else st.pages.delete(p);
    fill();
    c.closest(".wb-page").classList.toggle("on", c.checked);
  }));
}
function llsLessonWb_() {
  const cls = llsLessonClasses().find((c) => c.id === llsLesson.classId);
  if (cls) llsRenderWbPicker("lessonWbBox", cls, "lessonHwTitle", "lessonHwText", value("lessonUnitPage"));
}
function llsHomeworkPageWb_() {
  const classId = value("homeworkClassSelect");
  const cls = (state.classes || []).find((c) => String(c.id) === String(classId));
  if (cls) llsRenderWbPicker("homeworkWbBox", cls, "homeworkTitle", "homeworkDescription", "");
  else if (byId("homeworkWbBox")) byId("homeworkWbBox").innerHTML = "";
}
document.addEventListener("DOMContentLoaded", () => {
  byId("lessonUnitPage")?.addEventListener("input", () => { const st = llsWbState.lessonWbBox; if (st && !st.touchedLesson) llsLessonWb_(); });
  byId("homeworkClassSelect")?.addEventListener("change", llsHomeworkPageWb_);
});

/* =========================================================
   5 Oct — "Tell Rosanna" (Lesson page, teachers) and the office to-do.
   A teacher can say: I didn't teach this lesson (someone covered /
   cancelled / not my class), a new student is in the class, or a student
   has left. It goes to the office as a Lesson Issue (V29; student
   requests need V33). Rosanna sees everything on the Dashboard.
========================================================= */
function llsRenderTellOffice() {
  const box = byId("lessonTellOffice");
  if (!box) return;
  const v = window.llsServerVersion || 0;
  box.hidden = !(llsRole() === "teacher" && v >= 29 && llsLesson.classId);
  box.querySelectorAll('[data-tell="add"],[data-tell="remove"]').forEach((b) => { b.hidden = v < 33; });
  const form = byId("lessonTellForm");
  if (form) { form.hidden = true; form.innerHTML = ""; }
}
function llsTellForm_(kind) {
  const form = byId("lessonTellForm");
  const cls = llsLessonClasses().find((c) => c.id === llsLesson.classId);
  const date = byId("lessonDate")?.value || "";
  if (!form || !cls || !date) return;
  const session = llsGetTeacherSession();
  const when = new Date(date + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  let body = "";
  if (kind === "lesson") body = `
    <p style="margin:0 0 8px;"><strong>${escapeHtml(cls.name)} · ${escapeHtml(when)}</strong>: what happened?</p>
    <label><input type="radio" name="tellKind" value="Covered" checked> 👥 Another teacher taught it:</label>
    <select data-tell-cover>${llsTutTeacherOptions_(session)}</select>
    <label><input type="radio" name="tellKind" value="Cancelled"> 🚫 The lesson was cancelled</label>
    <label><input type="radio" name="tellKind" value="Not my class"> ❓ This isn't my class</label>`;
  else if (kind === "add") body = `
    <p style="margin:0 0 8px;"><strong>New student in ${escapeHtml(cls.name)}</strong>: Rosanna adds them to the class (and the fees).</p>
    <input type="text" data-tell-student maxlength="80" placeholder="Student's name and surname" required>`;
  else {
    const kids = llsStudentsForClass(cls.id).map((st) => ({ id: String(st["Student ID"] || ""), name: [st["First Name"], st["Last Name"] || st["Surname"]].filter(Boolean).join(" ") || String(st["Student ID"] || "") })).sort((a, b) => a.name.localeCompare(b.name));
    body = `
    <p style="margin:0 0 8px;"><strong>A student has left ${escapeHtml(cls.name)}</strong>: Rosanna takes them off the class.</p>
    <select data-tell-pick><option value="">Choose the student…</option>${kids.map((k) => `<option value="${escapeAttribute(k.id)}">${escapeHtml(k.name)}</option>`).join("")}</select>`;
  }
  form.innerHTML = body + `
    <input type="text" data-tell-note maxlength="300" placeholder="${kind === "lesson" ? "Anything Rosanna should know? (optional)" : kind === "add" ? "Level, start date, parent's phone… (optional)" : "Since when? Why? (optional)"}">
    <div style="display:flex;gap:8px;flex-wrap:wrap;"><button type="button" class="button button-primary" data-tell-send>Send to Rosanna</button><button type="button" class="button button-secondary" data-tell-cancel>Cancel</button></div>`;
  form.hidden = false;
  form.querySelector("[data-tell-cancel]").addEventListener("click", () => { form.hidden = true; form.innerHTML = ""; });
  form.querySelector("[data-tell-send]").addEventListener("click", () => {
    const note = form.querySelector("[data-tell-note]").value.trim();
    const base = { action: "reportLessonIssue", classId: cls.id, lessonDate: date, lessonTime: String(cls.time || "").slice(0, 10), note };
    let msg = "";
    if (kind === "lesson") {
      const k = form.querySelector('input[name="tellKind"]:checked')?.value || "Covered";
      const sel = form.querySelector("[data-tell-cover]");
      if (k === "Covered" && !sel.value) { showToast("Choose who taught the lesson.", "error"); sel.focus(); return; }
      const coveredBy = k === "Covered" ? (sel.value === "other" ? "Someone else" : sel.options[sel.selectedIndex].textContent.trim()) : "";
      llsQueueSave("lesson report", { ...base, kind: k, coveredBy, coveredById: k === "Covered" && sel.value !== "other" ? sel.value : "" });
      msg = k === "Covered" ? `Rosanna will change the teacher to ${coveredBy}${sel.value !== "other" ? `, and ${coveredBy} gets the reminder to fill in the notes` : ""}.` : k === "Cancelled" ? "Rosanna will record it as cancelled (a make-up is owed)." : "Rosanna will check the timetable.";
    } else if (kind === "add") {
      const name = form.querySelector("[data-tell-student]").value.trim();
      if (!name) { showToast("Write the student's name.", "error"); form.querySelector("[data-tell-student]").focus(); return; }
      llsQueueSave("student request", { ...base, kind: "Add student", studentName: name });
      msg = `Rosanna will add ${name} to ${cls.name}.`;
    } else {
      const sel = form.querySelector("[data-tell-pick]");
      if (!sel.value) { showToast("Choose the student.", "error"); sel.focus(); return; }
      const name = sel.options[sel.selectedIndex].textContent.trim();
      llsQueueSave("student request", { ...base, kind: "Remove student", studentName: name, studentId: sel.value });
      msg = `Rosanna will take ${name} off ${cls.name}.`;
    }
    form.innerHTML = `<p class="tell-sent">✓ Sent to Rosanna. ${escapeHtml(msg)}</p>`;
    setTimeout(() => { if (form.querySelector(".tell-sent")) { form.hidden = true; form.innerHTML = ""; } }, 8000);
  });
}
document.addEventListener("click", (e) => {
  const b = e.target && e.target.closest ? e.target.closest("#lessonTellOffice [data-tell]") : null;
  if (b) llsTellForm_(b.dataset.tell);
});

// Dashboard: payments that are late (from the fee plans), with one-tap actions.
let llsOverdueShowAll = false;
function llsRenderOverduePanel() {
  const box = byId("overduePanel");
  if (!box) return;
  const list = llsRole() === "admin" && window.llsFinanceReady
    ? (state.payments || []).filter((p) => p.overdue && paymentStatus(p) !== "Paid").sort((a, b) => String(a.nextDue).localeCompare(String(b.nextDue)))
    : [];
  box.hidden = !list.length;
  if (!list.length) { box.innerHTML = ""; return; }
  const shown = llsOverdueShowAll ? list : list.slice(0, 8);
  box.innerHTML = `
    <p class="section-label" style="margin-top:0;">⏰ Payments overdue (${list.length})</p>
    <p class="muted" style="margin:4px 0 10px;">An instalment date has passed and the money isn't recorded. If they have paid, press <strong>Record payment</strong>. If not, send a reminder.</p>
    <div class="nofee-list">${shown.map((p) => {
      const st = getStudent(p.studentId);
      return `<div class="nofee-row">
        <span><strong>${escapeHtml(getStudentName(st) || p.studentId)}</strong> <span class="muted">· ${escapeHtml(formatMoney(p.nextAmount))} due since ${escapeHtml(formatDate(p.nextDue))}${p.description ? " · " + escapeHtml(p.description) : ""}</span></span>
        <span style="display:flex;gap:6px;flex-wrap:wrap;"><button type="button" class="row-action" data-overdue-pay="${escapeAttribute(p.id)}">Record payment</button>${llsReminderLink(p, st)}</span>
      </div>`;
    }).join("")}</div>
    ${list.length > 8 ? `<button type="button" class="row-action" data-overdue-all style="margin-top:8px;">${llsOverdueShowAll ? "Show fewer" : `Show all ${list.length}`}</button>` : ""}`;
  box.querySelector("[data-overdue-all]")?.addEventListener("click", () => { llsOverdueShowAll = !llsOverdueShowAll; llsRenderOverduePanel(); });
  box.querySelectorAll("[data-overdue-pay]").forEach((b) => b.addEventListener("click", () => openAddPayment(b.dataset.overduePay)));
}


/* =========================================================
   7 Oct (owner) — Teacher lesson flow, step by step.
   Step 1 Did the lesson happen? (tiles) → 2 Last lesson (summary, expand)
   → 3 Today's lesson (llsRenderPlanPanel) → 4 Register → 5 What did you do?
   → 6 Homework → Save. Steps 3–6 stay hidden until "Yes, I taught it".
   "Another teacher taught it" / "Cancelled" go to Rosanna (Lesson Issues, V29);
   "Nobody came" marks everyone absent and saves at once.
========================================================= */
// Teachers a lesson can be handed to: the Teachers list, or (if it hasn't loaded) the names in the timetable.
function llsOtherTeachers_(includeMe) {
  const session = llsGetTeacherSession();
  const me = String(session?.teacherId || "");
  let list = (state.teachers || []).filter((t) => t.id && (includeMe || t.id !== me) && String(t.status || "Active") === "Active")
    .map((t) => ({ id: t.id, name: String(t.name || t.id).split(/\s+/)[0] }));
  if (!list.length) {
    const mine = llsMyNames() || new Set();
    const names = new Set();
    llsLessonClasses().forEach((c) => String(c.teacherName || "").split("/").forEach((p) => { const n = p.replace(/\(.*?\)/g, "").trim(); if (n && !/^demo$/i.test(n)) names.add(n); }));
    list = [...names].filter((n) => includeMe || !mine.has(n.toLowerCase())).sort().map((n) => ({ id: "", name: n }));
  }
  return list;
}
function llsLessonDay_() {
  const date = byId("lessonDate")?.value || isoDate(new Date());
  return new Date(date + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long" });
}
// Decide step 1 automatically when the answer is already known (lesson saved, cancelled, office user).
function llsAutoHappen_(cls, date, entry) {
  if (llsRole() !== "teacher") return "yes";
  if (llsIsCancelled(cls.id, date)) return "yes";
  const what = entry ? String(entry.whatWeDid || "") : "";
  if (entry) return what.trim() === LLS_NOBODY_CAME ? "nobody-saved" : "yes";
  return "yes"; // 15 Oct (owner): the teacher is teaching it unless they tap "Not me / cancelled"
}
function llsRenderHappen_() {
  const box = byId("lessonHappen"), work = byId("lessonWork");
  const cls = llsLessonClasses().find((c) => c.id === llsLesson.classId);
  if (!box || !work || !cls) return;
  const h = llsLesson.happen || "";
  const open = h === "yes" || h === "nobody-saved";
  work.classList.toggle("lw-wait", !open || h === "nobody-saved");
  if (llsRole() !== "teacher") { box.hidden = true; const nm = byId("lessonNotMe"); if (nm) nm.hidden = true; return; }
  box.hidden = false;
  const usual = llsTeacherOnDay(cls, llsLessonDay_());
  const names = llsMyNames();
  const covering = names && !llsIsMine(usual, names);
  const coverNote = covering ? `<p class="cover-note">🔄 You're covering this class (usual teacher: <b>${escapeHtml(usual || "?")}</b>). Your report is saved under your name.</p>` : "";
  // 15 Oct (owner): normally just "I'm teaching it" – no big tiles. They open from "Not me / cancelled".
  const notMe = byId("lessonNotMe");
  if (notMe) notMe.hidden = h !== "yes" || !!llsLesson.happenOpen;
  if (h === "yes" && !llsLesson.happenOpen) { box.innerHTML = coverNote; box.hidden = !coverNote; return; }
  const tile = (v, icon, text, sub, cls2) => `<button type="button" class="happen-tile ${cls2}${h === v || (v === "nobody" && h === "nobody-saved") ? " sel" : ""}" data-happen="${v}"><b>${icon}</b><span>${text}</span>${sub ? `<small>${sub}</small>` : ""}</button>`;
  let follow = "";
  if (h === "other") follow = `
    <div class="happen-follow">
      <label>👥 Who is teaching it? <select id="happenWho"><option value="">Choose…</option>${llsOtherTeachers_(false).map((t) => `<option value="${escapeAttribute(t.id)}">${escapeHtml(t.name)}</option>`).join("")}<option value="other">Someone else</option></select></label>
      <input type="text" id="happenNote" maxlength="200" placeholder="Anything Rosanna should know? (optional)">
      <button type="button" class="button button-primary" data-happen-send="other">Send: they fill in the report</button>
    </div>`;
  else if (h === "cancel") follow = `
    <div class="happen-follow">
      <label>🚫 Why? <select id="happenWhy"><option value="">Choose…</option><option>Teacher not available</option><option>School closed / holiday</option><option>Families asked to move it</option><option>Other</option></select></label>
      <input type="text" id="happenNote" maxlength="200" placeholder="More details (optional)">
      <button type="button" class="button button-primary" data-happen-send="cancel">Send to Rosanna</button>
      <small class="muted">Rosanna records it as cancelled and a make-up lesson is added at the end of the course.</small>
    </div>`;
  else if (h === "nobody") follow = `
    <div class="happen-follow">
      <p style="margin:0;">Everyone is marked <b>absent</b> and the report is saved. Today's lesson stays for next time.</p>
      <button type="button" class="button button-primary" data-happen-send="nobody">💾 Save: nobody came</button>
    </div>`;
  else if (h === "nobody-saved") follow = `<div class="happen-follow done">✅ Saved: nobody came. Today's lesson stays for next time. <button type="button" class="row-action" data-happen="yes">Students came after all? Fill in the lesson</button></div>`;
  else if (h === "sent") follow = `<div class="happen-follow done">✅ ${escapeHtml(llsLesson.happenMsg || "Sent to Rosanna.")}</div>`;
  box.innerHTML = `
    <p class="section-label step-label" style="margin:0 0 10px;">Not you, or no lesson?</p>
    ${coverNote}
    <div class="happen-tiles${open && h === "yes" ? " compact" : ""}${llsLesson.happenOpen ? " three" : ""}" role="group" aria-label="Did the lesson happen?">
      ${llsLesson.happenOpen ? "" : tile("yes", "✅", "I'm teaching it", "or I taught it", "t-green")}
      ${tile("other", "👥", "Another teacher is teaching it", "choose their name", "t-blue")}
      ${tile("nobody", "😴", "Nobody came", "all students absent", "t-yellow")}
      ${tile("cancel", "🚫", "It was cancelled", "", "t-pink")}
    </div>
    ${follow}
    ${llsLesson.happenOpen && h !== "nobody-saved" && h !== "sent" ? `<p class="happen-next"><button type="button" class="row-action" data-happen="yes">← Back: I'm teaching it</button></p>` : ""}`;
}
async function llsHappenSend_(kind) {
  const cls = llsLessonClasses().find((c) => c.id === llsLesson.classId);
  const date = byId("lessonDate")?.value || "";
  if (!cls || !date) return;
  const note = value("happenNote").trim();
  const base = { action: "reportLessonIssue", classId: cls.id, lessonDate: date, lessonTime: String(cls.time || "").slice(0, 10), note };
  if (kind === "other") {
    const sel = byId("happenWho");
    if (!sel || !sel.value) { showToast("Choose who taught the lesson.", "error"); sel?.focus(); return; }
    const who = sel.value === "other" ? "Someone else" : sel.options[sel.selectedIndex].textContent.trim();
    const byId_ = sel.value !== "other" ? sel.value : "";
    llsQueueSave("lesson report", { ...base, kind: "Covered", coveredBy: who, coveredById: byId_ });
    llsLesson.happen = "sent";
    llsLesson.happenMsg = `Sent. Rosanna knows ${who} taught it${byId_ ? `, and ${who} gets the reminder to fill in the report` : ""}.`;
  } else if (kind === "cancel") {
    const why = value("happenWhy");
    if (!why) { showToast("Choose why it was cancelled.", "error"); byId("happenWhy")?.focus(); return; }
    llsQueueSave("lesson report", { ...base, kind: "Cancelled", note: [why, note].filter(Boolean).join(" · ") });
    llsLesson.happen = "sent";
    llsLesson.happenMsg = "Sent. Rosanna records it as cancelled (a make-up lesson is owed).";
  } else if (kind === "nobody") {
    document.querySelectorAll("#lessonRegister .reg-row").forEach((row) => { llsSetRegisterRow(row, "Absent", ""); row.dataset.touched = "1"; });
    llsLessonCount();
    if (!document.querySelector("#lessonRegister .reg-row")) { showToast("There are no students in this class register yet: tell Rosanna (➕ New student).", "error"); return; }
    llsLesson.skipNobodyConfirm = true;
    try { await llsSaveLesson(); } finally { llsLesson.skipNobodyConfirm = false; }
    llsLesson.happen = "nobody-saved";
  }
  llsRenderHappen_();
}
document.addEventListener("click", (e) => {
  const t = e.target && e.target.closest ? e.target.closest("#lessonHappen [data-happen], #lessonHappen [data-happen-send]") : null;
  if (!t) return;
  if (t.dataset.happenSend) { llsHappenSend_(t.dataset.happenSend); return; }
  llsLesson.happen = t.dataset.happen;
  if (llsLesson.happen === "yes") llsLesson.happenOpen = false;
  llsRenderHappen_();
  if (llsLesson.happen === "yes") byId("lessonStartPanel")?.scrollIntoView({ behavior: "smooth", block: "start" });
});

// Step 2 — what happened last time: a short summary, everything else one tap away.
function llsEntrySummary_(e) {
  const special = llsSpecialTitle(e.unit), choice = llsIsChoiceUnit(e.unit);
  const parsed = typeof llsParseSkills === "function" ? llsParseSkills(e.whatWeDid) : { skills: {}, rest: e.whatWeDid };
  const ct = choice ? llsSplitChoiceTitle(parsed.rest) : { title: "", rest: parsed.rest };
  const lines = [];
  if (typeof LLS_SKILLS !== "undefined") LLS_SKILLS.forEach((s) => { const v = parsed.skills[s.k]; if (v) lines.push(`${s.icon} ${s.k}: ${[v.topic, v.focus].filter(Boolean).join(" · ")}`); });
  String(ct.rest || "").split("\n").map((x) => x.trim()).filter(Boolean).forEach((x) => lines.push(x));
  return {
    date: e.lessonDate ? new Date(e.lessonDate + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) : "",
    teacher: String(e.teacherName || "—").split(/\s+/)[0],
    unit: special ? "⭐ " + special : choice ? "🧑‍🏫 " + (ct.title || "Teacher's choice") : String(e.unit || ""),
    lines, notes: llsSplitMaterials(e.notes).notes, hw: String(e.homeworkSet || "").trim()
  };
}
function llsRenderLastLesson_(date) {
  // 15 Oct (owner): part of the "Start here" card – one short line about last time, everything else one tap away.
  const box = byId("lessonLast");
  if (!box) return;
  const all = (llsLesson.entries || []).filter((e) => String(e.lessonDate || "") < date);
  const list = all.filter((e) => !llsIsCancelUnit(e.unit));
  box.hidden = false;
  if (!list.length) { box.innerHTML = `<p class="muted" style="margin:0;">No earlier lesson saved for this class yet.</p>`; return; }
  const s = llsEntrySummary_(list[0]);
  const lcls = llsLessonClasses().find((c) => c.id === llsLesson.classId);
  const lcode = llsPlanCode_(list[0].unit);
  const lplan = lcls && lcode ? llsPlansFor_(lcls).find((x) => x.id === lcode) : null;
  const lbase = lplan ? llsDeckBase_(lplan) : "";
  const lstop = llsStopSlide_(list[0]), lkind = llsStopKind_(list[0]);
  // 16 Oct (owner: "B1 Teens isn't letting me see the slides"): a lesson saved as just "6a" (no part) → offer the slides of each part.
  const um = !lplan && lcls ? String(list[0].unit || "").match(/^\s*(\d{1,2})\s*([a-c])\b/i) : null;
  const alts = um ? llsPlansFor_(lcls).filter((x) => x.id.toUpperCase().startsWith(um[1] + um[2].toUpperCase() + "-") && llsDeckBase_(x)) : [];
  const viewBtn = (pl, stop) => `<button type="button" class="row-action" data-view-deck="${escapeAttribute(llsDeckBase_(pl))}" data-view-title="${escapeAttribute(pl.id + " " + pl.title)}" data-view-stop="${stop || ""}" data-view-plan="${escapeAttribute(pl.id)}">👀 ${escapeHtml(pl.id)} slides${stop ? " (from " + stop + ")" : ""}</button>`;
  const forYou = s.notes.replace(LLS_STOP_STRIP, "").trim();
  const what = s.lines.slice(0, 3).map((l) => l.replace(/^\S+\s/, "")).join(" · ");
  const earlier = all.filter((e) => e !== list[0]).slice(0, 5);
  box.innerHTML = `
    <p class="start-last-line"><b>Last lesson</b> (${escapeHtml(s.date)}, ${escapeHtml(s.teacher)}): ${s.unit ? `<b>${escapeHtml(s.unit)}</b>` : ""}${what ? " · " + escapeHtml(what) : ""}${lstop ? ` · <b>stopped at ${lkind} ${lstop}</b>` : s.unit && lcode ? " · finished" : ""}.</p>
    ${forYou ? `<p class="start-last-note">📌 <b>For you:</b> ${escapeHtml(forYou)}</p>` : ""}
    <div class="start-last-acts">
      ${lbase ? viewBtn(lplan, lkind === "page" ? 0 : lstop) : ""}${alts.map((x) => viewBtn(x, 0)).join("")}
      <details class="last-more"><summary>Everything from last lesson</summary>${llsLessonLogEntryHtml(list[0])}${earlier.length ? `<div class="last-older"><b>Earlier:</b>${earlier.map((e) => {
        if (llsIsCancelUnit(e.unit)) return `<div>🚫 <b>${escapeHtml(llsEntrySummary_(e).date)}</b> · cancelled</div>`;
        const x = llsEntrySummary_(e);
        return `<div><b>${escapeHtml(x.date)}</b> · ${escapeHtml(x.teacher)}${x.unit ? " · " + escapeHtml(x.unit) : ""}${x.lines[0] ? ` — ${escapeHtml(x.lines[0])}` : ""}</div>`;
      }).join("")}</div>` : ""}</details>
    </div>`;
}


/* =========================================================
   12 Oct (owner) — 📚 Lesson library: open ANY lesson of ANY course (trial lessons,
   revision, covering a class), without choosing a class first. Uses the same lesson
   plans and material links as the class panel.
========================================================= */
let llsLibCourse = "";
function llsRenderLibrary_() {
  const P = window.LLS_PLANS || {}, courses = P.courses || {}, names = P.names || {};
  const sel = byId("libCourse"), list = byId("libList");
  if (!sel || !list) return;
  const keys = Object.keys(courses);
  if (!sel.options.length) sel.innerHTML = keys.map((k) => `<option value="${escapeAttribute(k)}">${escapeHtml(names[k] || k)}</option>`).join("");
  if (!llsLibCourse || !courses[llsLibCourse]) llsLibCourse = keys.includes("EF-B1") ? "EF-B1" : keys[0];
  sel.value = llsLibCourse;
  const q = value("libSearch").trim().toLowerCase();
  const plans = (courses[llsLibCourse] || []).filter((p) => !q || [p.id, p.title, p.focus, p.pages].join(" ").toLowerCase().includes(q));
  if (!plans.length) { list.innerHTML = `<p class="muted">No lesson matches "${escapeHtml(q)}".</p>`; return; }
  let lastUnit = null;
  list.innerHTML = plans.map((p) => {
    const head = p.unit !== undefined && p.unit !== lastUnit ? `<div class="lib-unit">${/^\d+$/.test(String(p.unit)) ? "Unit " + escapeHtml(String(p.unit)) : escapeHtml(String(p.unit))}</div>` : "";
    lastUnit = p.unit;
    const links = llsPlanMaterialLinks_(p) || '<span class="muted">Slides coming soon</span>';
    return `${head}<div class="plan-row"><span class="plan-code">${escapeHtml(p.id)}</span><span class="plan-text"><strong>${escapeHtml(p.title)}</strong><small>${escapeHtml(p.focus || "")}${p.pages ? " · " + escapeHtml(p.pages) : ""}</small></span><span class="plan-actions">${links}</span></div>`;
  }).join("");
}
function llsOpenLibrary() {
  // start from the course of the class that is open, if any
  try { const cls = llsLessonClasses().find((c) => c.id === llsLesson.classId); if (cls && cls.book && LLS_PLANS.courses[cls.book]) llsLibCourse = cls.book; } catch (_) {}
  llsRenderLibrary_();
  openModal("libraryModal");
  setTimeout(() => byId("libSearch")?.focus(), 50);
}
document.addEventListener("click", (e) => {
  const b = e.target && e.target.closest ? e.target.closest("[data-open-library]") : null;
  if (!b) return;
  e.preventDefault();
  llsOpenLibrary();
});
document.addEventListener("DOMContentLoaded", () => {
  byId("libCourse")?.addEventListener("change", (e) => { llsLibCourse = e.target.value; llsRenderLibrary_(); });
  byId("libSearch")?.addEventListener("input", () => llsRenderLibrary_());
});


/* =========================================================
   15 Oct (owner) — 👀 SLIDE VIEWER. Teachers look at a lesson's slides on the page (pictures made by
   tools/make-previews.sh into materials/view/<deck>/NN.jpg), jump to where the class stopped, tap the slide
   where they stopped (step 2), or continue last lesson today. No downloading, no Google Slides.
========================================================= */
/* 31 Oct 2026 (owner): "No slides on the website at all." The pictures and the PowerPoints are in the school's
   private Google Drive (Apps Script V40). Teachers get them through the API with their login: 👀 View slides
   loads the pictures of one deck, and every "Slides (PowerPoint)" / "Download" link of a deck downloads the
   file through the portal (in 6 MB parts, big decks with audio are 30 MB+). */
let llsViewIndex_ = null, llsViewIndexAsked_ = false;
const llsDeckPics_ = new Map();
async function llsSlidesGet_(action, params) {
  const url = new URL(LLS_API_URL);
  url.searchParams.set("action", action);
  Object.entries(params || {}).forEach(([k, v]) => url.searchParams.set(k, String(v)));
  url.searchParams.set("token", sessionStorage.getItem(LLS_ADMIN_TOKEN_KEY) || "");
  let problem = "";
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, attempt * 1500));
    url.searchParams.set("t", Date.now());
    try {
      const response = await llsFetch_(url.toString(), { method: "GET", cache: "no-store", redirect: "follow" }, { timeoutMs: 90000 });
      if (!response.ok) { problem = "HTTP " + response.status; continue; }
      const data = JSON.parse(await response.text());
      if (data.success !== true) {
        if (data.error === "UNAUTHORIZED" && typeof llsHandleSessionExpired === "function") llsHandleSessionExpired();
        throw Object.assign(new Error(data.error || "Something went wrong."), { fromServer: true });
      }
      return data;
    } catch (error) {
      if (error.fromServer) throw error;
      problem = error && error.timeout ? "no reply" : "no connection";
    }
  }
  throw new Error(`Google didn't answer (${problem}). Try again.`);
}
function llsLoadViewIndex_() {
  if (llsViewIndexAsked_ || !sessionStorage.getItem(LLS_ADMIN_TOKEN_KEY)) return;
  llsViewIndexAsked_ = true;
  llsSlidesGet_("getSlideIndex", {}).then((d) => llsLegacyIndex_().then((j) => { llsViewIndex_ = Object.assign({}, j || {}, d.index || {}); })) // 24 Nov: decks with pictures on the website count too
    .catch(() => llsLegacyIndex_().then((j) => { llsViewIndex_ = j; }).catch(() => { llsViewIndexAsked_ = false; }));
}
// 3 Nov: until Apps Script V40 has copied the slides to Drive, the pictures still come from the website copy.
let llsLegacyIndexP_ = null;
function llsLegacyIndex_() {
  if (!llsLegacyIndexP_) llsLegacyIndexP_ = fetch("materials/view/index.json?v=" + Date.now().toString().slice(0, 7)).then((r) => r.ok ? r.json() : {}).catch(() => ({}));
  return llsLegacyIndexP_;
}
async function llsLegacyPics_(deck) {
  const n = Number((await llsLegacyIndex_())[deck]) || 0;
  return Array.from({ length: n }, (_, i) => `materials/view/${encodeURIComponent(deck)}/${String(i + 1).padStart(2, "0")}.jpg`);
}
// The deck name of a plan: from a "deck:" link, an old website link, or the file name (decks kept in Drive).
function llsDeckName_(url) {
  const m = String(url || "").match(/^deck:(?:[^/]+\/)?([^/?#]+?)(?:\.pptx)?$/i) || String(url || "").match(/\/materials\/[^/]+\/([^/?#]+)\.pptx/i);
  return m ? m[1] : "";
}
function llsDeckBase_(p) {
  llsLoadViewIndex_();
  const url = p ? llsPlanUrl_(p, "file") : "";
  const name = llsDeckName_(url) || ((String((p && p.file) || "").match(/([^/]+)\.pptx$/i) || [])[1] || "");
  if (!name) return "";
  return llsViewIndex_ && Object.keys(llsViewIndex_).length && !llsViewIndex_[name] ? "" : name;
}
async function llsOpenSlides_(o) {
  let box = byId("slideViewer");
  if (!box) { box = document.createElement("div"); box.id = "slideViewer"; box.className = "sv"; document.body.appendChild(box); }
  let pics = llsDeckPics_.get(o.deck);
  if (!pics) {
    box.innerHTML = `<div class="sv-box" role="dialog" aria-modal="true" aria-label="Slides"><div class="sv-head"><strong>${escapeHtml(o.title || "")}</strong><button type="button" class="sv-x" aria-label="Close">✕</button></div><p style="padding:20px;">Loading the slides… <span class="muted">(a few seconds)</span></p></div>`;
    box.classList.add("open");
    let gone = false;
    box.querySelector(".sv-x").addEventListener("click", () => { gone = true; box.classList.remove("open"); box.innerHTML = ""; });
    try {
      const d = await llsSlidesGet_("getSlideDeck", { deck: o.deck });
      pics = (d.pics || []).map((b) => b ? "data:image/jpeg;base64," + b : "");
      if (llsDeckPics_.size > 6) llsDeckPics_.delete(llsDeckPics_.keys().next().value);
      llsDeckPics_.set(o.deck, pics);
    } catch (error) {
      pics = await llsLegacyPics_(o.deck);
      if (!pics.length && !/aren't ready|Unknown action/i.test(error.message || "")) showToast(error.message || "Couldn't load the slides.", "error");
    }
    if (gone) return;
  }
  const n = pics.length;
  let cur = Math.min(Math.max(1, Number(o.stop) || 1), n || 1);
  const src = (i) => pics[i - 1] || "";
  const close = () => { box.classList.remove("open"); box.innerHTML = ""; document.removeEventListener("keydown", key); document.body.style.overflow = ""; };
  const key = (e) => { if (e.key === "Escape") close(); else if (e.key === "ArrowRight") go(cur + 1); else if (e.key === "ArrowLeft") go(cur - 1); };
  const go = (i) => { if (!n) return; cur = Math.min(Math.max(1, i), n); draw(); };
  // 15 Oct (owner): teachers report a wrong slide straight from the lesson; it opens an email to the school.
  const report = () => {
    let who = ""; try { who = (window.llsReportWho && window.llsReportWho()) || ""; } catch (_) {}
    const subject = `Slide problem: ${o.title || o.deck} – slide ${cur}`;
    const body = `Lesson: ${o.title || o.deck}\nSlide: ${cur}\nFile: ${o.deck}\nReported by: ${who}\n\nWhat's wrong? (e.g. wrong answer, missing picture, typo, audio doesn't play)\n\n`;
    window.location.href = "mailto:londonlanguageschoolbagheria@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  };
  const draw = () => {
    if (!n) {
      box.innerHTML = `<div class="sv-box" role="dialog" aria-modal="true" aria-label="Slides"><div class="sv-head"><strong>${escapeHtml(o.title || "")}</strong><button type="button" class="sv-x" aria-label="Close">✕</button></div><p style="padding:20px;">The pictures of these slides aren't ready yet. Use 🖥 Slides (PowerPoint).</p></div>`;
    } else {
      box.innerHTML = `<div class="sv-box" role="dialog" aria-modal="true" aria-label="Slides of ${escapeAttribute(o.title || "")}">
        <div class="sv-head"><strong>${escapeHtml(o.title || "")}</strong><span class="sv-n">Slide ${cur} of ${n}${Number(o.stop) === cur ? " · ⏸ they stopped here" : ""}</span><button type="button" class="sv-report" data-sv-report title="Tell the school what's wrong with this slide">⚠ Problem with this slide</button><button type="button" class="sv-x" aria-label="Close">✕</button></div>
        <div class="sv-main"><button type="button" class="sv-arrow" data-sv="-1" aria-label="Previous slide"${cur <= 1 ? " disabled" : ""}>‹</button><img src="${src(cur)}" alt="Slide ${cur}"><button type="button" class="sv-arrow" data-sv="1" aria-label="Next slide"${cur >= n ? " disabled" : ""}>›</button></div>
        <div class="sv-acts">
          ${o.pick ? `<button type="button" class="button button-primary" data-sv-pick>⏸ We stopped here (slide ${cur})</button>` : ""}
          ${o.plan ? `<button type="button" class="button button-primary" data-sv-continue>▶ Continue this lesson today from slide ${cur}</button>` : ""}
          <span class="muted">Answers show on these pictures; in PowerPoint they appear on click.</span>
        </div>
        <div class="sv-strip">${Array.from({ length: n }, (_, k) => k + 1).map((i) => `<button type="button" class="sv-t${i === cur ? " on" : ""}${Number(o.stop) === i ? " stop" : ""}" data-sv-go="${i}" aria-label="Slide ${i}"><img src="${src(i)}" alt="" loading="lazy"><span>${Number(o.stop) === i ? "⏸ " : ""}${i}</span></button>`).join("")}</div>
      </div>`;
      box.querySelector(".sv-t.on")?.scrollIntoView({ block: "nearest", inline: "center" });
    }
    box.querySelector(".sv-x")?.addEventListener("click", close);
    box.querySelectorAll("[data-sv]").forEach((b) => b.addEventListener("click", () => go(cur + Number(b.dataset.sv))));
    box.querySelectorAll("[data-sv-go]").forEach((b) => b.addEventListener("click", () => go(Number(b.dataset.svGo))));
    box.querySelector("[data-sv-report]")?.addEventListener("click", report);
    box.querySelector("[data-sv-pick]")?.addEventListener("click", () => {
      setValue("lessonProgress", "stop"); setValue("lessonStopSlide", String(cur));
      llsLesson.noteTouched = true; close(); llsRenderPlanPanel();
      showToast(`Saved in the form: stopped at slide ${cur}. Press Save lesson.`, "success");
    });
    box.querySelector("[data-sv-continue]")?.addEventListener("click", () => {
      const cls = llsLessonClasses().find((c) => c.id === llsLesson.classId);
      const p = cls && llsPlansFor_(cls).find((x) => x.id === o.plan);
      close();
      if (!p) return;
      llsPlanPick = "other"; llsPlanAutoKey_ = "manual"; llsApplyPlan_(p); llsRenderPlanPanel();
      byId("lessonPlanPanel")?.scrollIntoView({ behavior: "smooth", block: "start" });
      showToast(`Today: ${p.id} again, from slide ${cur}. Open the slides and go to slide ${cur}.`, "info");
    });
  };
  box.onclick = (e) => { if (e.target === box) close(); };
  box.classList.add("open"); document.body.style.overflow = "hidden";
  document.removeEventListener("keydown", key); document.addEventListener("keydown", key);
  draw();
}
document.addEventListener("click", (e) => {
  const b = e.target && e.target.closest ? e.target.closest("[data-view-deck]") : null;
  if (!b) return;
  e.preventDefault();
  llsOpenSlides_({ deck: b.dataset.viewDeck, title: b.dataset.viewTitle, stop: b.dataset.viewStop, pick: b.dataset.viewPick === "1", plan: b.dataset.viewPlan || "" });
});
// 31 Oct 2026: a link to a deck ("deck:…" or an old website link) downloads the PowerPoint from the private Drive.
let llsDeckBusy_ = false;
async function llsDownloadDeck_(deck, fallback) {
  if (llsDeckBusy_) { showToast("A download is already on its way…", "info"); return; }
  llsDeckBusy_ = true;
  try {
    const parts = [];
    let d = await llsSlidesGet_("getDeckFile", { deck, part: 0 });
    const total = d.parts || 1, name = d.name || deck + ".pptx", type = d.type || "application/octet-stream";
    showToast(total > 1 ? `Downloading ${name} (part 1 of ${total})…` : `Downloading ${name}…`, "info");
    for (let p = 0; ; p++) {
      if (p) { showToast(`Downloading ${name} (part ${p + 1} of ${total})…`, "info"); d = await llsSlidesGet_("getDeckFile", { deck, part: p }); }
      parts.push(Uint8Array.from(atob(d.data), (c) => c.charCodeAt(0)));
      if (p + 1 >= total) break;
    }
    const blobUrl = URL.createObjectURL(new Blob(parts, { type }));
    const a = document.createElement("a");
    a.href = blobUrl; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 120000);
    showToast(`${name} downloaded – open it in PowerPoint (audio and click-reveals work there).`, "success");
  } catch (error) {
    if (/NO_DECK_FILE|Unknown action/.test(error.message || "") && /^https?:/i.test(fallback || "")) window.open(fallback, "_blank", "noopener");
    else showToast(/NO_DECK_FILE/.test(error.message || "") ? "This PowerPoint isn't in the school Drive yet. Tell the office." : (error.message || "The download didn't work. Try again."), "error");
  } finally {
    llsDeckBusy_ = false;
  }
}
document.addEventListener("click", (e) => {
  const a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
  if (!a) return;
  const href = a.getAttribute("href") || "";
  const deck = llsDeckName_(href);
  if (!deck) return;
  e.preventDefault();
  llsDownloadDeck_(deck, /^https?:/i.test(href) ? href : "");
}, true);

// 15 Oct (owner): "Not me / cancelled" in the class header opens the four choices (another teacher, nobody came, cancelled).
document.addEventListener("click", (e) => {
  if (!(e.target && e.target.closest && e.target.closest("#lessonNotMe"))) return;
  llsLesson.happenOpen = true;
  llsLesson.happen = "";
  llsRenderHappen_();
  byId("lessonHappen")?.scrollIntoView({ behavior: "smooth", block: "center" });
});
// 15 Oct (owner): step 4 "Set homework / No homework today".
function llsHwSetApply_() {
  const none = value("lessonHwSet") === "none";
  const f = byId("lessonHwFields"); if (f) f.hidden = none;
  document.querySelectorAll("[data-hw-yn]").forEach((b) => { const on = b.dataset.hwYn === (none ? "none" : "set"); b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
}
document.addEventListener("click", (e) => {
  const b = e.target && e.target.closest && e.target.closest("[data-hw-yn]");
  if (!b) return;
  const sel = byId("lessonHwSet"); if (!sel) return;
  sel.value = b.dataset.hwYn; sel.dispatchEvent(new Event("change", { bubbles: true }));
});
// 27 Oct 2026 (owner): tick boxes of what to set – this lesson's homework from the slides (several can be ticked)
// + "Something else". The ticked items become the homework title and the list students (and the marking screen) see.
// 16 Nov (owner): "the buttons and the page don't match" – show the page's real exercises (workbook-ex.js, from the scans).
function llsWbExChips_(page) {
  const cls = (state.classes || []).find((c) => c.id === llsLesson.classId || c.classId === llsLesson.classId) || null;
  const list = page && cls && window.LLS_WB_EX && LLS_WB_EX[cls.book] && LLS_WB_EX[cls.book][page];
  if (!list) return [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<button type="button" class="hw-wb-x" data-wb-ex="${n}">${n}</button>`).join("");
  return list.map(([code, what]) => `<button type="button" class="hw-wb-x hw-wb-xl" data-wb-ex="${escapeHtml(code)}" title="${escapeHtml(what)}"><b>${escapeHtml(code)}</b><small>${escapeHtml(what)}</small></button>`).join("");
}
let llsHwPickBuild_ = null;
function llsHwPickRender_(code, title, opts, preTick, locked) {
  const box = byId("lessonHwPick"), wrap = byId("lessonHwTitleWrap");
  if (!box) return;
  // 11 Nov (owner): "two Workbook pages is way too much – one page, and the teacher sets exactly which exercises".
  // The lesson's Workbook pages become one-tap page buttons + exercise chips; other Workbook lines are dropped.
  const plan = code ? llsPickedPlan_() : null;
  const wbPages = [];
  { const src = `${(plan && plan.pages) || ""} ${opts.map((o) => o.t + " " + (o.x || "")).join(" ")}`;
    const m = src.match(/\bWB\s*pp?\.\s?(\d{1,3})(?:\s?[–-]\s?(\d{1,3}))?/i) || src.match(/Workbook[^.\n·]*?\bpp?\.\s?(\d{1,3})(?:\s?[–-]\s?(\d{1,3}))?/i);
    if (m) { const a = +m[1], b = m[2] ? +m[2] : a; for (let n = a; n <= b && n - a < 4; n++) wbPages.push(n); }
    // 3 Dec (owner: "can't see the WB pages" on blue 4B): the Workbook match must not run past a "·" into another
    // book section (it picked "Vocabulary Bank p.163" as a Workbook page).
    // 12 Nov (owner): a lesson that names one page often goes on to the next – show that page too, the teacher decides.
    if (wbPages.length === 1) wbPages.push(wbPages[0] + 1); }
  if (wbPages.length) { const keep = []; opts.forEach((o, i) => { if (!/workbook|\bWB\b/i.test(o.t)) keep.push(o); }); opts = keep; preTick = []; }
  if (!opts.length && !wbPages.length) { box.hidden = true; box.innerHTML = ""; if (wrap) wrap.hidden = false; return; }
  box.hidden = false;
  const wbState = { page: wbPages.length ? wbPages[0] : 0, ex: [] };
  const wbHtml = wbPages.length ? `<div class="hw-wb">
      <p class="hw-pick-h">📖 Workbook – ONE page <span class="muted">tap the exercises (none = the whole page)</span></p>
      <div class="hw-wb-row">${wbPages.map((n) => `<button type="button" class="hw-wb-p" data-wb-page="${n}">p.${n}</button>`).join("")}<button type="button" class="hw-wb-p" data-wb-page="0">No Workbook</button></div>
      <div class="hw-wb-row" id="lessonHwWbEx"><span id="lessonHwWbChips" class="hw-wb-chips">${llsWbExChips_(wbState.page)}</span><input type="text" id="lessonHwWbMore" class="hw-wb-more" placeholder="or type: 1a, 2b"></div>
      <div id="lessonHwWbView" class="hw-wb-view"></div>
    </div>` : "";
  box.innerHTML = wbHtml + (opts.length ? `<p class="hw-pick-h">${wbPages.length ? "Anything else? <span class=\"muted\">optional</span>" : "What should they do? <span class=\"muted\">tick one or more</span>"}</p>` : "") +
    opts.map((o, i) => `<label class="hw-pick-o"><input type="checkbox" data-hw-pick="${i}"${preTick.includes(i) ? " checked" : ""}> <span>${escapeHtml(o.t)}</span></label>`).join("") +
    `<label class="hw-pick-o other"><input type="checkbox" data-hw-pick="other"> <span>✏️ Something else</span></label>
     <div id="lessonHwOtherBox" class="hw-pick-otherbox" hidden>
       <input type="text" id="lessonHwOther" class="hw-pick-other" placeholder="Write it, e.g. Do the exercise in the photo">
       <input type="url" id="lessonHwLink" class="hw-pick-other" placeholder="🔗 Link (optional): YouTube, Wordwall, Google Doc…">
       <div class="hw-pick-att"><button type="button" class="button button-secondary" id="lessonHwAttachBtn">📎 Add a photo or file</button> <small id="lessonHwPickFiles" class="muted">e.g. the screenshot you sent on WhatsApp – students see it in their app</small></div>
     </div>`;
  if (wrap) wrap.hidden = true;
  const build = () => {
    const ticked = [...box.querySelectorAll("[data-hw-pick]:checked")].map((c) => c.dataset.hwPick);
    const other = ticked.includes("other"), otherIn = byId("lessonHwOther"), linkIn = byId("lessonHwLink");
    const ob = byId("lessonHwOtherBox"); if (ob) ob.hidden = !other;
    const picked = ticked.filter((x) => x !== "other").map((x) => opts[Number(x)]);
    if (wbState.page) {
      const more = (byId("lessonHwWbMore")?.value || "").split(/[,;\s]+/).map((x) => x.trim()).filter(Boolean);
      const ex = [...wbState.ex.map(String), ...more];
      const t = `Workbook p.${wbState.page}${ex.length ? `: ex. ${ex.join(", ")}` : ""}`;
      picked.unshift({ t, x: ex.length ? `Workbook p.${wbState.page}: exercises ${ex.join(", ")}` : `Workbook p.${wbState.page}: all the exercises` });
    }
    box.querySelectorAll("[data-wb-page]").forEach((b) => b.classList.toggle("on", Number(b.dataset.wbPage) === wbState.page));
    box.querySelectorAll("[data-wb-ex]").forEach((b) => b.classList.toggle("on", wbState.ex.includes(b.dataset.wbEx)));
    { const exRow = byId("lessonHwWbEx"); if (exRow) exRow.hidden = !wbState.page; }
    if (wbState.page !== wbState.shown) { wbState.shown = wbState.page; llsWbShowPage_(wbState.page, false, wbPages); }
    const link = other && linkIn ? linkIn.value.trim().replace(/^(?!https?:\/\/)(www\.)/i, "https://$1") : "";
    const files = other ? [...(byId("lessonHwFiles")?.files || [])].length : 0;
    if (other && otherIn && (otherIn.value.trim() || link || files)) {
      const t0 = otherIn.value.trim() || (files ? "See the attached file" : "Open the link");
      picked.push({ t: t0, x: t0 + (link ? " – " + link : "") + (files ? ` (📎 ${files} file${files > 1 ? "s" : ""} attached)` : "") });
    }
    if (!picked.length) { setValue("lessonHwTitle", ""); setValue("lessonHwText", ""); llsHwAuto_ = ""; return; }
    const t = `${code} homework: ${picked[0].t}${picked.length > 1 ? ` + ${picked.length - 1} more` : ""}`;
    setValue("lessonHwTitle", t);
    setValue("lessonHwText", `Homework for ${code} ${title}:\n` + picked.map((o) => "• " + (o.x || o.t)).join("\n"));
    llsHwAuto_ = t;
    byId("lessonHwTitle")?.classList.remove("needs");
  };
  box.querySelectorAll("[data-wb-page]").forEach((b) => b.addEventListener("click", () => { wbState.page = Number(b.dataset.wbPage); wbState.ex = []; const ch = byId("lessonHwWbChips"); if (ch) ch.innerHTML = llsWbExChips_(wbState.page); build(); llsLesson.noteTouched = true; }));
  // 16 Nov (owner): the buttons show the page's REAL exercises (workbook-ex.js); chips are re-drawn per page, so listen on the box.
  box.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-wb-ex]"); if (!b || !box.contains(b)) return; const n = b.dataset.wbEx; wbState.ex = wbState.ex.includes(n) ? wbState.ex.filter((x) => x !== n) : [...wbState.ex, n].sort((a, c) => a.localeCompare(c, undefined, { numeric: true })); build(); llsLesson.noteTouched = true; });
  byId("lessonHwWbMore")?.addEventListener("input", () => { build(); llsLesson.noteTouched = true; });
  box.querySelectorAll("[data-hw-pick]").forEach((c) => c.addEventListener("change", () => { build(); llsLesson.noteTouched = true; if (c.dataset.hwPick === "other" && c.checked) byId("lessonHwOther")?.focus(); }));
  byId("lessonHwOther")?.addEventListener("input", () => { build(); llsLesson.noteTouched = true; });
  byId("lessonHwLink")?.addEventListener("input", () => { build(); llsLesson.noteTouched = true; });
  byId("lessonHwAttachBtn")?.addEventListener("click", () => byId("lessonHwFiles")?.click());
  llsHwPickBuild_ = build;
  const fi = byId("lessonHwFiles");
  if (fi && !fi.dataset.pickHook) {
    fi.dataset.pickHook = "1";
    fi.addEventListener("change", () => {
      const f = [...(fi.files || [])], el = byId("lessonHwPickFiles");
      if (el) el.textContent = f.length ? "📎 " + f.map((x) => x.name).join(", ") : "e.g. the screenshot you sent on WhatsApp – students see it in their app";
      if (llsHwPickBuild_) { llsHwPickBuild_(); llsLesson.noteTouched = true; }
    });
  }
  if (!locked) build();
  else if (wbState.page) { wbState.shown = wbState.page; llsWbShowPage_(wbState.page, false, wbPages); }
}
document.addEventListener("change", (e) => { if (e.target && e.target.id === "lessonHwSet") { llsHwSetApply_(); llsLesson.noteTouched = true; } });

// 16 Oct (owner): a student came for a trial (or to join) – tell Rosanna from the register, with how they did.
function llsTrialForm_() {
  const form = byId("lessonTrialForm");
  const cls = llsLessonClasses().find((c) => c.id === llsLesson.classId);
  const date = byId("lessonDate")?.value || "";
  if (!form || !cls || !date) return;
  if (!form.hidden) { form.hidden = true; form.innerHTML = ""; return; }
  form.innerHTML = `
    <div class="trial-grid">
      <label><span>Name and surname</span><input type="text" data-trial-name maxlength="80" placeholder="e.g. Sofia Rossi"></label>
      <label><span>This lesson was</span><select data-trial-kind><option value="trial">A trial lesson</option><option value="join">Their first lesson: they are joining</option></select></label>
      <label><span>How did they do?</span><select data-trial-how><option value="">Choose…</option><option>Excellent</option><option>Good</option><option>OK</option><option>Needs support</option></select></label>
      <label><span>Right level for this class?</span><select data-trial-level><option value="">Not sure</option><option>Yes, right level</option><option>Too easy for them</option><option>Too hard for them</option></select></label>
      <label class="trial-wide"><span>Note for Rosanna <span class="muted">(optional)</span></span><input type="text" data-trial-note maxlength="300" placeholder="e.g. shy but understood everything; parent's phone…"></label>
    </div>
    <div class="trial-btns"><button type="button" class="button button-primary" data-trial-send>Send to Rosanna</button><button type="button" class="button button-secondary" data-trial-cancel>Cancel</button></div>`;
  form.hidden = false;
  form.querySelector("[data-trial-name]").focus();
  form.querySelector("[data-trial-cancel]").addEventListener("click", () => { form.hidden = true; form.innerHTML = ""; });
  form.querySelector("[data-trial-send]").addEventListener("click", () => {
    const name = form.querySelector("[data-trial-name]").value.trim();
    if (!name) { showToast("Write the student's name.", "error"); form.querySelector("[data-trial-name]").focus(); return; }
    const join = form.querySelector("[data-trial-kind]").value === "join";
    const how = form.querySelector("[data-trial-how]").value, level = form.querySelector("[data-trial-level]").value;
    const extra = form.querySelector("[data-trial-note]").value.trim();
    const note = [join ? "JOINING the class (first lesson)" : "TRIAL lesson", how ? "How they did: " + how : "", level ? "Level: " + level : "", extra].filter(Boolean).join(" · ");
    llsQueueSave("student request", { action: "reportLessonIssue", classId: cls.id, lessonDate: date, lessonTime: String(cls.time || "").slice(0, 10), kind: "Add student", studentName: name, note });
    form.innerHTML = `<p class="tell-sent">✓ Sent to Rosanna: ${escapeHtml(name)} (${join ? "joining" : "trial"}${how ? ", " + escapeHtml(how) : ""}). ${join ? "She adds them to the class and the fees." : "She follows up with the family."}</p>`;
    setTimeout(() => { if (form.querySelector(".tell-sent")) { form.hidden = true; form.innerHTML = ""; } }, 9000);
  });
}
document.addEventListener("click", (e) => { if (e.target && e.target.closest && e.target.closest("#lessonTrialBtn")) llsTrialForm_(); });

// 16 Oct evening (owner): quiz / test results belong in "At the end" – move the quiz block there once.
document.addEventListener("DOMContentLoaded", () => {
  const slot = byId("lessonTestsSlot"), q = document.querySelector("#lessonWork .quiz-wrap"), sec = byId("lessonEndTests");
  if (slot && q && sec) { slot.appendChild(q); sec.hidden = false; const old = slot.closest("#lessonWork")?.querySelector(".lesson-extras .extras-sec:empty"); if (old) old.remove(); }
});


/* 9 Nov 2026 (owner): Workbook pages for students who don't have the book yet.
   The owner's scans are in tools/book-pages, ENCRYPTED (the repo is public). This tool asks for the passphrase,
   decrypts each page in the browser and attaches it to the matching homework with the normal private upload
   (Apps Script Files: only students of that class can open it, inside their app). Pages already attached are skipped.
   Which pages: tools/book-pages/pages.json "explicit" (homework ID → pages) or the Workbook page numbers written in
   the homework (e.g. "Workbook 7A pp.46–47"), for the classes listed in "classes". */
function llsWbPagesIn_(text) {
  const out = new Set();
  String(text || "").split(/\n|•|\+ /).forEach((seg) => {
    if (!/workbook|\bWB\b/i.test(seg)) return;
    for (const m of seg.matchAll(/(?:\bpp?\.|\bpages?)\s?(\d{1,3})(?:\s?(?:[–-]|and|&)\s?(\d{1,3}))?/gi)) {
      const a = +m[1], b = m[2] ? +m[2] : a;
      for (let p = a; p <= Math.min(b, a + 4); p++) out.add(p);
    }
  });
  return [...out];
}
// 10 Nov (owner): automatic. After the passphrase has worked once on this computer it is remembered here,
// and new homework that names Workbook pages gets them attached by itself (after Set homework, and quietly
// each time the portal opens). Already-attached pages are skipped, so running again is harmless.
const LLS_BOOK_PASS_KEY = "llsBookPagesPass";
let llsBookPagesBusy = false;
// 16 Nov: the key in the school sheet (Classes → Book Key) always wins over an old one remembered by this browser.
function llsBookPass_() { const s = typeof llsBookPassFromClasses_ === "function" ? llsBookPassFromClasses_() : ""; if (s) return s; let p = ""; try { p = localStorage.getItem(LLS_BOOK_PASS_KEY) || ""; } catch (_) {} return p; }
function llsAutoBookPages_(classId, delayMs) {
  if (!llsBookPass_() && !llsBookPassFromClasses_()) return;
  setTimeout(() => llsAttachBookPages({ quiet: true, classId }), delayMs || 0);
}
async function llsAttachBookPages(opts) {
  opts = opts || {};
  if (llsBookPagesBusy) { if (opts.quiet) setTimeout(() => llsAttachBookPages(opts), 30000); return; }
  const pass = opts.quiet ? llsBookPass_() : prompt("Passphrase for the Workbook pages (Claude gave it to you):", llsBookPass_());
  if (!pass) return;
  llsBookPagesBusy = true;
  const keepCache = llsHomeworkCache;
  try {
    if (!opts.quiet) showToast("Loading the Workbook pages…", "info");
    const base = "tools/book-pages/";
    const man = await (await fetch(base + "pages.json?v=" + Date.now())).json();
    const salt = Uint8Array.from(atob(man.salt), (c) => c.charCodeAt(0));
    const km = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass.trim()), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: man.iter, hash: "SHA-256" }, km, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    const page = async (book, n) => {
      const name = man.pages[`${book}-p${n}`];
      if (!name) return null;
      const buf = new Uint8Array(await (await fetch(base + "p/" + name)).arrayBuffer());
      const raw = await crypto.subtle.decrypt({ name: "AES-GCM", iv: buf.slice(0, 12) }, key, buf.slice(12));
      return new File([raw], `Workbook p.${n}.jpg`, { type: "image/jpeg" });
    };
    let added = 0, skipped = 0, missing = [];
    for (const [classId, book] of Object.entries(man.classes)) {
      if (opts.classId && opts.classId !== classId) continue;
      const data = await llsApiGet("getHomeworkForClass", { classId });
      const files = data.files || [];
      for (const hw of data.homework || []) {
        const id = String(hw["Homework ID"] || "");
        const txt = `${hw["Title"] || ""}\n${hw["Description"] || ""}`;
        let pages = man.explicit[id] || llsWbPagesIn_(txt);
        // 10 Nov: homework that names only the lesson ("Workbook 8A: 1a–b") → that lesson's Workbook pages.
        if (!pages.length && man.units && man.units[book]) {
          const u = txt.match(/(?:workbook|\bWB\b)\s*(?:unit\s*|lesson\s*)?(\d{1,2}[A-C])\b/i);
          if (u) pages = man.units[book][u[1].toUpperCase()] || [];
        }
        for (const n of pages) {
          if (files.some((f) => f.homeworkId === id && f.name === `Workbook p.${n}.jpg`)) { skipped++; continue; }
          const file = await page(book, n);
          if (!file) { missing.push(`${id} p.${n}`); continue; }
          llsHomeworkCache = { classId, homework: data.homework || [], status: data.status || [], files };
          added += await llsUploadHwFiles_(id, [file]);
        }
      }
    }
    try { localStorage.setItem(LLS_BOOK_PASS_KEY, pass.trim()); } catch (_) {}
    if (!opts.quiet || added || missing.length) showToast(`📖 Workbook pages attached: ${added} new, ${skipped} already there${missing.length ? ` · not in the scans: ${missing.join(", ")}` : ""}${opts.quiet ? "" : " · From now on new homework gets its pages automatically on this computer."}`, missing.length ? "error" : "success");
  } catch (e) {
    const wrong = /decrypt|OperationError/i.test(String(e && e.name || e));
    if (wrong) { try { localStorage.removeItem(LLS_BOOK_PASS_KEY); } catch (_) {} }
    if (!opts.quiet || wrong) showToast(wrong ? "Wrong passphrase for the Workbook pages." : "Couldn't attach the pages: " + (e.message || e), "error");
  } finally {
    llsHomeworkCache = keepCache;
    llsBookPagesBusy = false;
  }
}
/* 12 Nov 2026 (owner): "attach the WB pages here for the teacher to see so they know what exercises to set".
   Step 4 shows the chosen Workbook page under the page / exercise buttons (decrypted in the browser with the same
   passphrase as above; asked once per computer, then remembered). Tap the picture to see it full size. */
let llsWbKey_ = null, llsWbMan_ = null;
const llsWbPics_ = new Map();
async function llsWbPageUrl_(book, n, pass) {
  const base = "tools/book-pages/";
  if (!llsWbMan_) llsWbMan_ = await (await fetch(base + "pages.json?v=" + Date.now().toString().slice(0, 7))).json();
  const name = llsWbMan_.pages[`${book}-p${n}`];
  if (!name) return "";
  if (llsWbPics_.has(name)) return llsWbPics_.get(name);
  if (!llsWbKey_ || llsWbKey_.pass !== pass) {
    const salt = Uint8Array.from(atob(llsWbMan_.salt), (c) => c.charCodeAt(0));
    const km = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveKey"]);
    llsWbKey_ = { pass, key: await crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: llsWbMan_.iter, hash: "SHA-256" }, km, { name: "AES-GCM", length: 256 }, false, ["decrypt"]) };
  }
  const buf = new Uint8Array(await (await fetch(base + "p/" + name)).arrayBuffer());
  const raw = await crypto.subtle.decrypt({ name: "AES-GCM", iv: buf.slice(0, 12) }, llsWbKey_.key, buf.slice(12));
  const url = URL.createObjectURL(new Blob([raw], { type: "image/jpeg" }));
  llsWbPics_.set(name, url);
  return url;
}
// Shows ALL the lesson's Workbook pages side by side (owner 12 Nov: "the teacher should see both pages"),
// the chosen one framed in blue. "Use p.N" under a page chooses it; tapping a picture enlarges it.
let llsWbShowAll_ = [], llsWbSel_ = 0;
// 12 Nov (owner): "teachers shouldn't type anything". The passphrase sits in the school sheet (Classes, column
// "Book Key", any row), which reaches the portal only for logged-in staff (getPortalData). Students never get it.
function llsBookPassFromClasses_() {
  try {
    const pass = (state.classes || []).map((c) => c.bookKey).find(Boolean) || "";
    if (pass) { try { localStorage.setItem(LLS_BOOK_PASS_KEY, pass); } catch (_) {} }
    return pass;
  } catch (_) { return ""; }
}
async function llsWbShowPage_(sel, ask, pages) {
  const box = byId("lessonHwWbView");
  if (!box) return;
  if (pages) llsWbShowAll_ = pages;
  llsWbSel_ = sel;
  const list = llsWbShowAll_.length ? llsWbShowAll_ : (sel ? [sel] : []);
  if (!list.length) { box.innerHTML = ""; return; }
  try {
    if (!llsWbMan_) llsWbMan_ = await (await fetch("tools/book-pages/pages.json?v=" + Date.now().toString().slice(0, 7))).json();
  } catch (_) { box.innerHTML = ""; return; }
  const book = (llsWbMan_.classes || {})[llsLesson.classId];
  const have = list.filter((n) => book && llsWbMan_.pages[`${book}-p${n}`]);
  if (!have.length) { box.innerHTML = `<p class="muted hw-wb-note">No scan of Workbook ${list.map((n) => "p." + n).join(" / ")} for this class yet – check the book.</p>`; return; }
  const frame = () => box.querySelectorAll("[data-wb-card]").forEach((c) => c.classList.toggle("on", Number(c.dataset.wbCard) === llsWbSel_));
  if (box.dataset.shown === have.join(",") && box.querySelector("img")) { frame(); return; }
  let pass = llsBookPass_();
  // 12 Nov (owner): "teachers shouldn't type anything" – the school server gives the key to logged-in staff (Apps Script V41).
  if (!pass) pass = llsBookPassFromClasses_();
  // 12 Nov (owner): no passphrase boxes. Without the key (Classes → Book Key) the preview simply stays off.
  if (!pass) { box.innerHTML = ""; return; }
  box.innerHTML = `<p class="muted hw-wb-note">Loading the Workbook pages…</p>`;
  try {
    const urls = [];
    for (const n of have) urls.push(await llsWbPageUrl_(book, n, pass));
    try { localStorage.setItem(LLS_BOOK_PASS_KEY, pass); } catch (_) {}
    if (byId("lessonHwWbView") !== box) return;
    box.dataset.shown = have.join(",");
    box.innerHTML = `<div class="hw-wb-pages">${have.map((n, i) => `<div class="hw-wb-card" data-wb-card="${n}">
        <button type="button" class="hw-wb-img" data-wb-zoom aria-label="Workbook page ${n}, tap to enlarge"><img src="${urls[i]}" alt="Workbook p.${n}"></button>
        <div class="hw-wb-cap"><strong>p.${n}</strong> <button type="button" class="hw-wb-use" data-wb-use="${n}">Use p.${n}</button></div>
      </div>`).join("")}</div><p class="muted hw-wb-note">Tap a page to enlarge it · the blue one is the page you set</p>`;
    frame();
  } catch (e) {
    const wrong = /decrypt|OperationError/i.test(String((e && e.name) || e));
    if (wrong) { try { localStorage.removeItem(LLS_BOOK_PASS_KEY); } catch (_) {} llsWbKey_ = null; }
    box.dataset.shown = "";
    box.innerHTML = `<p class="muted hw-wb-note">${wrong ? "Wrong passphrase." : "Couldn't load the pages."}</p><button type="button" class="hw-wb-p" data-wb-see="1">👀 Try again</button>`;
  }
}
document.addEventListener("click", (e) => {
  const see = e.target && e.target.closest && e.target.closest("[data-wb-see]");
  if (see) { llsWbShowPage_(llsWbSel_, true); return; }
  const use = e.target && e.target.closest && e.target.closest("[data-wb-use]");
  if (use) { document.querySelector(`#lessonHwPick [data-wb-page="${use.dataset.wbUse}"]`)?.click(); return; }
  const z = e.target && e.target.closest && e.target.closest("[data-wb-zoom]");
  if (!z) return;
  const img = z.querySelector("img"); if (!img) return;
  const ov = document.createElement("div");
  ov.className = "hw-wb-zoom";
  ov.innerHTML = `<img src="${img.src}" alt="${escapeAttribute(img.alt)}"><button type="button" aria-label="Close">✕</button>`;
  const close = () => { ov.remove(); document.removeEventListener("keydown", key); };
  const key = (ev) => { if (ev.key === "Escape") close(); };
  ov.addEventListener("click", close);
  document.addEventListener("keydown", key);
  document.body.appendChild(ov);
});

// Quietly on opening (after the data has loaded), so homework set from any page or by a teacher is covered.
document.addEventListener("DOMContentLoaded", () => setTimeout(() => llsAutoBookPages_(), 15000));
// After a homework is saved (it is queued, so wait for Google to give it its number).
function llsQueueHomeworkHook_(body) {
  if (body && body.action === "createHomework" && /workbook|\bWB\b/i.test(`${body.title || ""} ${body.description || ""}`)) llsAutoBookPages_(body.classId, 25000);
}
document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest("#settingsBookPages")) llsAttachBookPages(); });
// 12 Nov (owner lost the passphrase): copy the one this browser remembers, to paste into Classes → Book Key.
document.addEventListener("click", async (e) => {
  if (!(e.target.closest && e.target.closest("#settingsCopyBookKey"))) return;
  let p = ""; try { p = localStorage.getItem(LLS_BOOK_PASS_KEY) || ""; } catch (_) {}
  if (!p) { showToast("This browser doesn't remember the Workbook key. Try the computer or browser where Workbook pages were attached on 10 Nov.", "error"); return; }
  try { await navigator.clipboard.writeText(p); showToast("✓ Key copied. Paste it into the Google Sheet: Classes tab, cell T2 (Book Key).", "success"); }
  catch (_) { prompt("Copy this key (Ctrl+C), then paste it into the Classes tab, cell T2:", p); }
});


/* 1 Dec (owner): "The system doesn't recognise the register was not complete from the lesson before and just put
   the next lesson up." When the class's previous lesson has no register, say so at the top of the lesson page,
   before the suggested lesson, with a button to fill it in (or the name of the colleague to ask). */
function llsPrevLessonDate_(cls, dateIso) {
  if (!cls || !dateIso) return "";
  const d = new Date(dateIso + "T12:00:00");
  for (let i = 1; i <= 21; i++) {
    d.setDate(d.getDate() - 1);
    const iso = isoDate(d);
    if (llsSchoolClosed_(iso)) continue;
    const dayName = d.toLocaleDateString("en-GB", { weekday: "long" }).toLowerCase();
    const onDay = [cls.day, cls.day2].some((x) => String(x || "").toLowerCase() === dayName);
    const makeup = llsMakeups_(cls).some((m) => m.date === iso);
    if (onDay || makeup) return iso;
  }
  return "";
}
function llsRenderPrevMissing_() {
  let box = byId("lessonPrevMissing");
  const start = byId("lessonStart");
  if (!box && start && start.parentNode) { box = document.createElement("div"); box.id = "lessonPrevMissing"; box.hidden = true; start.parentNode.insertBefore(box, start); }
  if (!box) return;
  const hide = () => { box.hidden = true; box.innerHTML = ""; };
  const cls = llsLessonClasses().find((c) => c.id === llsLesson.classId);
  const date = byId("lessonDate")?.value || "";
  if (!cls || !date || !llsLesson.logFresh) return hide();
  const prev = llsPrevLessonDate_(cls, date);
  if (!prev || prev < LLS_SCHOOL_START) return hide();
  const has = (llsLesson.entries || []).some((e) => String(e.lessonDate || "").slice(0, 10) === prev) || llsLessonSaveState(cls.id, prev);
  if (has) return hide();
  const d = new Date(prev + "T12:00:00");
  const label = d.toLocaleDateString("en-GB", { weekday: "long" }) + " " + d.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit" });
  const who = llsTeacherOnDay(cls, d.toLocaleDateString("en-GB", { weekday: "long" }));
  const mine = llsIsMine(who, llsMyNames());
  box.hidden = false;
  box.innerHTML = `<div style="border:2px solid #E63946;background:#FDECEC;border-radius:14px;padding:12px 16px;margin:0 0 12px;">
    <strong style="color:#B3261E;">⚠ The register for ${escapeHtml(label)} is missing.</strong>
    <span> Today's lesson below may be wrong until it is filled in.</span>
    <div style="margin-top:8px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
      <button type="button" class="button button-primary" id="lessonPrevFill" style="min-height:38px;padding:6px 14px;">Fill in ${escapeHtml(label)}</button>
      ${mine ? "" : `<span class="muted">or ask <strong>${escapeHtml(who || "the teacher")}</strong> what they did</span>`}
    </div></div>`;
  byId("lessonPrevFill")?.addEventListener("click", () => llsGoToLesson(cls.id, prev));
}


/* =========================================================
   12 Dec 2026 (owner): BIOLOGY (IGCSE) – Colin's own page. Links to the web chapter lessons
   (lessons/biology.js) and, per class, where he stopped (book page), saved by the
   "⏸ I stopped here" button in the lesson page (localStorage "lls_bio_stops", this browser only).
   No registers, grades or school data.
========================================================= */
function llsIsColin_() {
  const s = typeof llsGetTeacherSession === "function" ? llsGetTeacherSession() : null;
  return !!(s && llsIsTeacher() && String(s.name || "").trim().split(/\s+/)[0].toLowerCase() === "colin");
}
function llsRenderBiology_() {
  const box = byId("bioList"); if (!box) return;
  const B = window.LLS_BIOLOGY || { classes: [], chapters: [] };
  let stops = {};
  try { stops = JSON.parse(localStorage.getItem("lls_bio_stops") || "{}") || {}; } catch (_) { stops = {}; }
  const chap = (n) => B.chapters.find((c) => Number(c.ch) === Number(n));
  const when = (t) => t ? new Date(t).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) : "";
  const classCards = (B.classes || []).map((k) => {
    const st = stops[k]; const c = st && chap(st.ch);
    return `<div class="bio-class"><strong>${escapeHtml(k)}</strong>${st
      ? `<span>Stopped at <b>Ch${escapeHtml(String(st.ch))} · p.${escapeHtml(String(st.page || "?"))}</b> (${escapeHtml(when(st.at))})</span>${c ? `<a class="button button-primary" href="${escapeAttribute(c.url)}#${Number(st.slide) || 1}">▶ Continue</a>` : ""}`
      : `<span class="muted">No stop saved yet on this device.</span>`}</div>`;
  }).join("");
  const list = (B.chapters || []).length ? B.chapters.map((c) => `<a class="bio-ch" href="${escapeAttribute(c.url)}"><b>Ch${escapeHtml(String(c.ch))}</b> ${escapeHtml(c.title)}<span class="muted">${escapeHtml(c.pages || "")}</span></a>`).join("")
    : `<p class="muted">No chapters built as lesson pages yet.</p>`;
  box.innerHTML = `<p style="display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px;">${B.sheet ? `<a class="button button-primary" href="${escapeAttribute(B.sheet)}" target="_blank" rel="noopener">📒 Lessons & progress sheet</a>` : ""}${B.folder ? `<a class="button button-secondary" href="${escapeAttribute(B.folder)}" target="_blank" rel="noopener">📁 Biology folder</a>` : ""}</p><div class="bio-classes">${classCards}</div><h3 style="margin:18px 0 8px;">Chapters</h3><div class="bio-chs">${list}</div>
    <p class="muted" style="margin-top:14px;">“⏸ I stopped here” in a chapter saves the class and the book page. It's kept in this browser only – use the same laptop in class.</p>`;
}

/* 14 Dec (owner): CONVERSATION LESSONS – B2 1-to-1 course (lessons/conversation.js).
   "⏸ I stopped here" in a conversation lesson saves lesson + slide (localStorage "lls_conv_stops", this browser only). */
function llsRenderConversation_() {
  const box = byId("convList"); if (!box) return;
  const C = window.LLS_CONVERSATION || { lessons: [] };
  let stops = {};
  try { stops = JSON.parse(localStorage.getItem("lls_conv_stops") || "{}") || {}; } catch (_) { stops = {}; }
  const st = stops[C.student || "student"];
  const when = (t) => t ? new Date(t).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) : "";
  const stopHtml = st
    ? `<div class="bio-class"><strong>${escapeHtml(C.student || "")}</strong><span>Stopped at <b>Lesson ${escapeHtml(String(st.n))} · slide ${escapeHtml(String(st.slide))}</b> (${escapeHtml(when(st.at))})</span><a class="button button-primary" href="lessons/${escapeAttribute(st.url)}#${Number(st.slide) || 1}">▶ Continue</a></div>`
    : `<div class="bio-class"><strong>${escapeHtml(C.student || "")}</strong><span class="muted">No stop saved yet on this device.</span></div>`;
  const list = (C.lessons || []).map((l) => l.url
    ? `<a class="bio-ch" href="${escapeAttribute(l.url)}"><b>${escapeHtml(String(l.n))}</b> ${escapeHtml(l.title)}<span class="muted">${escapeHtml(l.theme || "")}</span></a>`
    : `<div class="bio-ch" style="opacity:.55"><b>${escapeHtml(String(l.n))}</b> ${escapeHtml(l.title)}<span class="muted">${escapeHtml(l.theme || "")} · coming soon</span></div>`).join("");
  box.innerHTML = `<p class="muted" style="margin:0 0 10px;">${escapeHtml(C.level || "")}</p><div class="bio-classes">${stopHtml}</div><h3 style="margin:18px 0 8px;">Lessons</h3><div class="bio-chs">${list}</div>
    <p class="muted" style="margin-top:14px;">“⏸ I stopped here” in a lesson saves where you stopped. It's kept in this browser only – use the same laptop in class.</p>`;
}
