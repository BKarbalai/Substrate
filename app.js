import { substrateCourses } from "./courses.js";
import { isSupabaseConfigured, supabase, supabaseConfigurationError } from "./supabase.js";

(() => {
  const courses = Array.isArray(substrateCourses)
    ? substrateCourses.filter((course) => course && typeof course === "object")
    : [];
  const root = document.querySelector("#app");
  const storageNotice = document.querySelector("#storage-notice");
  const authActions = document.querySelector("#auth-actions");
  const profileKey = "substrate-local-profile";
  const legacyStorageKey = "substrate-prototype-progress";
  let storageKey = "substrate-progress-unavailable";
  const xpPerLesson = 25;
  const defaultProgress = {
    xp: 0,
    streak: 0,
    lastStudyDate: "",
    studyDays: [],
    completedLessons: [],
  };
  let progress = loadProgress();
  let selectedFilter = "all";
  let activeLessonId = "";
  let editorText = "";
  let authUser = null;
  let authProfile = { name: "", xp: 0, streak: 0, lastStudyDate: "" };
  let authReady = false;
  let authRequestId = 0;
  let postAuthRoute = "";

  function getStorageKey() {
    try {
      let profileId = localStorage.getItem(profileKey);
      if (!profileId) {
        profileId = globalThis.crypto?.randomUUID?.()
          || `local-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        localStorage.setItem(profileKey, profileId);
      }
      return `substrate-progress:${profileId}`;
    } catch {
      storageNotice.hidden = false;
      storageNotice.textContent = "Progress storage is unavailable in this browser. Your work will continue for this visit.";
      return "substrate-progress-unavailable";
    }
  }

  function loadProgress() {
    try {
      storageKey = getStorageKey();
      const saved = localStorage.getItem(storageKey);
      if (!saved) {
        const legacySaved = localStorage.getItem(legacyStorageKey);
        if (!legacySaved) return { ...defaultProgress };
        localStorage.setItem(storageKey, legacySaved);
        localStorage.removeItem(legacyStorageKey);
        return parseProgress(legacySaved);
      }
      return parseProgress(saved);
    } catch {
      storageNotice.hidden = false;
      storageNotice.textContent = "Saved progress could not be read. Your work will continue for this visit.";
      return { ...defaultProgress };
    }
  }

  function parseProgress(saved) {
    try {
      const parsed = JSON.parse(saved);
      return {
        xp: Number.isFinite(parsed.xp) && parsed.xp >= 0 ? parsed.xp : 0,
        streak: Number.isFinite(parsed.streak) && parsed.streak >= 0 ? parsed.streak : 0,
        lastStudyDate: typeof parsed.lastStudyDate === "string" ? parsed.lastStudyDate : "",
        studyDays: Array.isArray(parsed.studyDays)
          ? parsed.studyDays.filter((day) => typeof day === "string")
          : [],
        completedLessons: Array.isArray(parsed.completedLessons)
          ? parsed.completedLessons.filter((id) => typeof id === "string")
          : [],
      };
    } catch {
      return { ...defaultProgress };
    }
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[character]);
  }

  function showNotice(message, isError = false) {
    storageNotice.hidden = !message;
    storageNotice.textContent = message;
    storageNotice.classList.toggle("notice-error", isError);
  }

  function authErrorMessage(error) {
    const code = error?.code || "";
    const message = (error?.message || "").toLowerCase();
    if (code === "weak_password" || message.includes("password") && message.includes("weak")) {
      return "That password is too weak. Use at least 8 characters.";
    }
    if (code === "user_already_exists" || code === "email_exists" || message.includes("already registered")) {
      return "An account with this email already exists. Log in instead.";
    }
    if (code === "invalid_credentials" || message.includes("invalid login credentials")) {
      return "Email or password is incorrect. Check your details and try again.";
    }
    if (code === "email_not_confirmed") return "Please confirm your email before logging in.";
    if (code === "over_email_send_rate_limit") return "Too many emails were requested. Please wait a moment and try again.";
    if (message.includes("fetch") || message.includes("network")) return "Could not reach Supabase. Check your connection and project settings.";
    return error?.message || "Something went wrong. Please try again.";
  }

  function authRedirectUrl() {
    return `${window.location.origin}${window.location.pathname}`;
  }

  async function loadAccountData(user) {
    const requestId = ++authRequestId;
    authUser = user;
    if (!user) {
      authProfile = { name: "", xp: 0, streak: 0, lastStudyDate: "" };
      progress = loadProgress();
      authReady = true;
      render();
      return;
    }

    authReady = false;
    render();
    let profileResult;
    let progressResult;
    try {
      [profileResult, progressResult] = await Promise.all([
        supabase.from("profiles")
          .select("name, xp, streak, last_study_date")
          .eq("id", user.id)
          .single(),
        supabase.from("progress")
          .select("course_id, lesson_id, completed_at")
          .eq("user_id", user.id)
          .order("completed_at", { ascending: true }),
      ]);
    } catch (error) {
      if (requestId !== authRequestId) return;
      authProfile = { name: "", xp: 0, streak: 0, lastStudyDate: "" };
      progress = { ...defaultProgress };
      authReady = true;
      showNotice(`Your profile or progress could not be loaded: ${authErrorMessage(error)}`, true);
      render();
      return;
    }
    if (requestId !== authRequestId) return;
    if (profileResult.error || progressResult.error || !profileResult.data) {
      authProfile = { name: "", xp: 0, streak: 0, lastStudyDate: "" };
      progress = { ...defaultProgress };
      authReady = true;
      showNotice("You are signed in, but your profile or progress could not be loaded. Check the Supabase SQL setup and try refreshing.", true);
      render();
      return;
    }

    authProfile = {
      name: profileResult.data.name || "",
      xp: Number.isFinite(profileResult.data.xp) ? profileResult.data.xp : 0,
      streak: Number.isFinite(profileResult.data.streak) ? profileResult.data.streak : 0,
      lastStudyDate: profileResult.data.last_study_date || "",
    };
    const rows = progressResult.data || [];
    progress = {
      xp: authProfile.xp,
      streak: authProfile.streak,
      lastStudyDate: authProfile.lastStudyDate,
      studyDays: [...new Set(rows.map((row) => localDateString(new Date(row.completed_at))))],
      completedLessons: rows.map((row) => `${row.course_id}:${row.lesson_id}`),
    };
    authReady = true;
    showNotice("");
    render();
  }

  function updateAuthNav() {
    const profileAvatar = document.querySelector("#profile-avatar");
    if (!authActions || !profileAvatar) return;
    if (authUser) {
      const name = authProfile.name || authUser.email || "Learner";
      const initials = name.trim().slice(0, 1).toUpperCase() || "L";
      profileAvatar.href = "#/dashboard";
      profileAvatar.setAttribute("aria-label", `Dashboard for ${name}`);
      profileAvatar.textContent = initials;
      profileAvatar.classList.add("has-initial");
      authActions.innerHTML = '<button class="nav-logout" type="button" data-auth-action="logout">Log out</button>';
    } else if (!supabase) {
      profileAvatar.href = "#/dashboard";
      profileAvatar.setAttribute("aria-label", "Open your local demo dashboard");
      profileAvatar.textContent = "D";
      profileAvatar.classList.add("has-initial");
      authActions.innerHTML = '<span class="demo-mode-label">Local demo</span><a class="login-link" href="#/login">Log in</a><a class="nav-cta" href="#/signup">Sign up</a>';
    } else {
      profileAvatar.href = "#/login";
      profileAvatar.setAttribute("aria-label", "Log in or create an account");
      profileAvatar.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.4"></circle><path d="M5.5 20c.4-3.5 2.8-5.3 6.5-5.3s6.1 1.8 6.5 5.3"></path></svg>';
      profileAvatar.classList.remove("has-initial");
      authActions.innerHTML = '<a class="login-link" href="#/login">Log in</a><a class="nav-cta" href="#/signup">Sign up</a>';
    }
  }

  function renderAuthPage(page) {
    const isSignup = page === "signup";
    const isForgot = page === "forgot-password";
    const isReset = page === "reset-password";
    const title = isSignup ? "Create your account" : isForgot ? "Reset your password" : isReset ? "Choose a new password" : "Welcome back";
    const intro = isSignup
      ? "Save your course progress and keep learning across sessions."
      : isForgot
        ? "We’ll email you a secure link to reset your password."
        : isReset
          ? "Choose a strong password for your account."
          : "Log in to continue your learning path.";
    if (!isSupabaseConfigured || !supabase) {
      const message = supabaseConfigurationError
        ? `Supabase configuration is invalid: ${supabaseConfigurationError}`
        : "Authentication is not configured yet. Add your Supabase project URL and publishable anon key to the local .env file, then restart the app.";
      return `<section class="page-width page-section auth-page"><div class="auth-card"><p class="eyebrow">Account</p><h1>${title}</h1><p>${intro}</p><p class="auth-setup-notice" role="status">${escapeHtml(message)}</p></div></section>`;
    }
    return `
      <section class="page-width page-section auth-page">
        <div class="auth-card">
          <p class="eyebrow">Substrate account</p>
          <h1>${title}</h1>
          <p class="auth-intro">${intro}</p>
          <form class="auth-form" data-auth-form="${page}" novalidate>
            ${isSignup ? '<label for="auth-name">Name</label><input id="auth-name" name="name" type="text" autocomplete="name" maxlength="80" required>' : ""}
            ${!isReset ? '<label for="auth-email">Email</label><input id="auth-email" name="email" type="email" autocomplete="email" required>' : ""}
            ${!isForgot ? `<label for="auth-password">${isReset ? "New password" : "Password"}</label><input id="auth-password" name="password" type="password" autocomplete="${isSignup ? "new-password" : "current-password"}" minlength="8" required><small>Use at least 8 characters.</small>` : ""}
            ${isSignup || isReset ? '<label for="auth-password-confirm">Confirm password</label><input id="auth-password-confirm" name="passwordConfirm" type="password" autocomplete="new-password" minlength="8" required>' : ""}
            <p class="auth-feedback" id="auth-feedback" role="status" aria-live="polite"></p>
            <button class="button button-primary auth-submit" type="submit">${isSignup ? "Create account" : isForgot ? "Send reset link" : isReset ? "Save new password" : "Log in"}</button>
          </form>
          ${!isForgot && !isReset ? `<button class="button button-secondary auth-google" type="button" data-auth-action="google">Continue with Google</button>` : ""}
          <nav class="auth-links" aria-label="Account options">
            ${page === "login" ? '<a href="#/forgot-password">Forgot password?</a><span>New here? <a href="#/signup">Create an account</a></span>' : ""}
            ${page === "signup" ? '<span>Already have an account? <a href="#/login">Log in</a></span>' : ""}
            ${isForgot || isReset ? '<a href="#/login">Back to log in</a>' : ""}
          </nav>
          <p class="auth-privacy">Your account and progress are private to you.</p>
        </div>
      </section>`;
  }

  function setAuthFeedback(message, isError = false) {
    const feedback = document.querySelector("#auth-feedback");
    if (!feedback) return;
    feedback.textContent = message;
    feedback.classList.toggle("is-error", isError);
    feedback.classList.toggle("is-success", !isError && Boolean(message));
  }

  async function submitAuthForm(form) {
    const formData = new FormData(form);
    const page = form.dataset.authForm;
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");
    const passwordConfirm = String(formData.get("passwordConfirm") || "");
    if ((page === "signup" || page === "reset-password") && password.length > 0 && password.length < 8) {
      setAuthFeedback("That password is too weak. Use at least 8 characters.", true);
      return;
    }
    if ((page === "signup" || page === "reset-password") && password !== passwordConfirm) {
      setAuthFeedback("The passwords don’t match.", true);
      return;
    }
    if (!form.reportValidity()) return;

    const submitButton = form.querySelector('[type="submit"]');
    submitButton.disabled = true;
    setAuthFeedback("Please wait…");
    let result;
    try {
      if (page === "signup") {
        result = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name: String(formData.get("name") || "").trim() },
            emailRedirectTo: authRedirectUrl(),
          },
        });
        if (!result.error && result.data.user?.identities?.length === 0) {
          setAuthFeedback("An account with this email already exists. Log in instead.", true);
        } else if (!result.error && !result.data.session) {
          setAuthFeedback("Check your inbox to confirm your email, then log in.");
        }
      } else if (page === "login") {
        result = await supabase.auth.signInWithPassword({ email, password });
      } else if (page === "forgot-password") {
        result = await supabase.auth.resetPasswordForEmail(email, { redirectTo: authRedirectUrl() });
        if (!result.error) setAuthFeedback("If an account exists for that email, a reset link is on its way.");
      } else if (page === "reset-password") {
        result = await supabase.auth.updateUser({ password });
        if (!result.error) {
          setAuthFeedback("Password updated. You can now continue learning.");
          window.location.hash = "#/dashboard";
        }
      }
      if (result?.error) setAuthFeedback(authErrorMessage(result.error), true);
      else if (page === "login" && result?.data?.session) {
        window.location.hash = postAuthRoute || "#/dashboard";
        postAuthRoute = "";
      }
    } catch (error) {
      setAuthFeedback(authErrorMessage(error), true);
    } finally {
      submitButton.disabled = false;
    }
  }

  async function handleGoogleSignIn() {
    if (!supabase) return;
    const button = authActions?.querySelector('[data-auth-action="google"]') || root.querySelector('[data-auth-action="google"]');
    if (button) button.disabled = true;
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: authRedirectUrl() },
      });
      if (error) setAuthFeedback(authErrorMessage(error), true);
    } catch (error) {
      setAuthFeedback(authErrorMessage(error), true);
    } finally {
      if (button) button.disabled = false;
    }
  }

  async function initializeAuth() {
    if (!supabase) {
      authReady = true;
      showNotice("Local demo mode: lessons and progress are saved on this device. Configure Supabase to enable accounts and synced progress.");
      updateAuthNav();
      render();
      return;
    }
    supabase.auth.onAuthStateChange((event, session) => {
      queueMicrotask(() => {
        if (event === "PASSWORD_RECOVERY") {
          window.location.hash = "#/reset-password";
        }
        void loadAccountData(session?.user || null);
      });
    });
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;
      await loadAccountData(data.session?.user || null);
    } catch (error) {
      authReady = true;
      showNotice(`Could not restore your Supabase session: ${authErrorMessage(error)}`, true);
      updateAuthNav();
      render();
    }
  }

  function getLevel(xp = progress.xp) {
    if (xp >= 600) return { name: "Architect", next: 900 };
    if (xp >= 300) return { name: "Engineer", next: 600 };
    if (xp >= 100) return { name: "Builder", next: 300 };
    return { name: "Starter", next: 100 };
  }

  function levelProgress() {
    const level = getLevel();
    const floor = level.name === "Starter" ? 0 : level.name === "Builder" ? 100 : level.name === "Engineer" ? 300 : 600;
    return Math.min(100, Math.round(((progress.xp - floor) / (level.next - floor)) * 100));
  }

  function completionPercent(path) {
    const lessons = Array.isArray(path.lessons) ? path.lessons.filter((lesson) => lesson && typeof lesson.id === "string") : [];
    const completed = lessons.filter((lesson) => progress.completedLessons.includes(`${path.id}:${lesson.id}`)).length;
    return lessons.length ? Math.round((completed / lessons.length) * 100) : 0;
  }

  function currentNode(path) {
    const lessons = Array.isArray(path.lessons) ? path.lessons : [];
    return lessons.find((lesson) => lesson
      && typeof lesson.id === "string"
      && lesson.status === "available"
      && !progress.completedLessons.includes(`${path.id}:${lesson.id}`)) || null;
  }

  function nodeState(path, node) {
    if (progress.completedLessons.includes(`${path.id}:${node.id}`)) return "completed";
    if (node.status !== "available") return "locked";
    return currentNode(path)?.id === node.id ? "current" : "locked";
  }

  function routeInfo() {
    const parts = window.location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
    if (!parts.length) return { page: "home" };
    if (parts[0] === "catalog") return { page: "catalog" };
    if (parts[0] === "dashboard") return { page: "dashboard" };
    if (parts[0] === "pricing") return { page: "pricing" };
    if (parts[0] === "signup") return { page: "signup" };
    if (parts[0] === "login") return { page: "login" };
    if (parts[0] === "forgot-password") return { page: "forgot-password" };
    if (parts[0] === "reset-password") return { page: "reset-password" };
    if (parts[0] === "paths") return { page: "path", pathId: parts[1] || "digital-logic" };
    if (parts[0] === "lesson") return { page: "lesson", pathId: parts[1], nodeId: parts[2] };
    return { page: "not-found" };
  }

  function courseProgress(course) {
    const hasStarted = Array.isArray(course.lessons)
      && course.lessons.some((lesson) => lesson && progress.completedLessons.includes(lessonKey(course, lesson)));
    return course.status === "available" && hasStarted ? completionPercent(course) : null;
  }

  function courseDetail(value, suffix) {
    if (typeof value === "number" && Number.isFinite(value)) return `${value} ${suffix}`;
    if (typeof value === "string" && value.trim()) return value;
    return "To be announced";
  }

  function courseValue(value) {
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
    if (typeof value === "string" && value.trim()) return value;
    return "To be announced";
  }

  function courseCardDetails(course) {
    if (typeof course.lessonCount === "number"
      && typeof course.totalHours === "number"
      && typeof course.days === "number") {
      return `${course.lessonCount} lessons - about ${course.totalHours} hours - ${course.days} days`;
    }
    return `${courseDetail(course.lessonCount, "lessons")} - ${courseDetail(course.totalHours, "hours")} - ${courseDetail(course.days, "days")}`;
  }

  function courseTrackLabel(track) {
    return track === "CS" ? "Computer Science" : track === "ECE" ? "Electronics & ECE" : "Course track to be announced";
  }

  function courseById(courseId) {
    return courses.find((course) => course?.id === courseId);
  }

  function lessonKey(course, lesson) {
    return `${course.id}:${lesson.id}`;
  }

  function courseArtwork(courseId) {
    const artwork = {
      python: `
        <svg viewBox="0 0 320 108" aria-hidden="true">
          <path d="M123 18h42a12 12 0 0 1 12 12v13h-45a12 12 0 0 0-12 12v5h-10a12 12 0 0 1-12-12V38a20 20 0 0 1 20-20Z" fill="#b9d8f6"/>
          <circle cx="158" cy="29" r="3" fill="#fff"/>
          <path d="M197 90h-42a12 12 0 0 1-12-12V65h45a12 12 0 0 0 12-12v-5h10a12 12 0 0 1 12 12v10a20 20 0 0 1-20 20Z" fill="#315f91"/>
          <circle cx="162" cy="79" r="3" fill="#fff"/>
          <text x="45" y="65" fill="#315f91" font-family="monospace" font-size="17">&gt;&gt;&gt;</text>
          <text x="250" y="64" fill="#315f91" font-family="monospace" font-size="15">print()</text>
        </svg>`,
      cpp: `
        <svg viewBox="0 0 320 108" aria-hidden="true">
          <rect x="106" y="15" width="108" height="78" rx="14" fill="#eaf3fc"/>
          <text x="160" y="68" fill="#315f91" font-family="monospace" font-size="31" font-weight="600" text-anchor="middle">C++</text>
          <path d="M38 40h29m-29 28h29M253 40h29m-29 28h29" stroke="#a9cff2" stroke-width="3" stroke-linecap="round"/>
          <circle cx="38" cy="40" r="4" fill="#315f91"/><circle cx="282" cy="68" r="4" fill="#315f91"/>
        </svg>`,
      "data-structures": `
        <svg viewBox="0 0 320 108" aria-hidden="true">
          <path d="M84 55h68m16 0h68M118 33v44m84-44v44m-42-22V30" stroke="#a9cff2" stroke-width="3" stroke-linecap="round"/>
          <path d="m156 34 8-8 8 8" fill="none" stroke="#315f91" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="84" cy="55" r="12" fill="#eaf3fc" stroke="#315f91" stroke-width="2"/>
          <circle cx="160" cy="55" r="12" fill="#b9d8f6" stroke="#315f91" stroke-width="2"/>
          <circle cx="236" cy="55" r="12" fill="#eaf3fc" stroke="#315f91" stroke-width="2"/>
          <circle cx="118" cy="33" r="8" fill="#fff" stroke="#7eaad3" stroke-width="2"/>
          <circle cx="118" cy="77" r="8" fill="#fff" stroke="#7eaad3" stroke-width="2"/>
          <circle cx="202" cy="33" r="8" fill="#fff" stroke="#7eaad3" stroke-width="2"/>
          <circle cx="202" cy="77" r="8" fill="#fff" stroke="#7eaad3" stroke-width="2"/>
        </svg>`,
      "digital-logic": `
        <svg viewBox="0 0 320 108" aria-hidden="true">
          <path d="M42 36h48m-48 36h48m76-36h49m-49 36h49m48-36h36m-36 36h36" stroke="#8ab6df" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M90 23h21a25 25 0 0 1 0 50H90Z" fill="#eaf3fc" stroke="#315f91" stroke-width="2"/>
          <path d="M166 23h21a25 25 0 0 1 0 50h-21Z" fill="#b9d8f6" stroke="#315f91" stroke-width="2"/>
          <circle cx="266" cy="54" r="13" fill="#fff" stroke="#315f91" stroke-width="2"/>
          <circle cx="42" cy="36" r="4" fill="#315f91"/><circle cx="42" cy="72" r="4" fill="#315f91"/>
        </svg>`,
      "computer-architecture": `
        <svg viewBox="0 0 320 108" aria-hidden="true">
          <rect x="77" y="23" width="68" height="26" rx="6" fill="#eaf3fc" stroke="#8ab6df" stroke-width="2"/>
          <rect x="175" y="23" width="68" height="26" rx="6" fill="#b9d8f6" stroke="#315f91" stroke-width="2"/>
          <rect x="126" y="61" width="68" height="26" rx="6" fill="#fff" stroke="#315f91" stroke-width="2"/>
          <path d="M145 36h30m-64 13v12m98-12v12m-49-12v12" fill="none" stroke="#315f91" stroke-width="2"/>
          <circle cx="88" cy="36" r="3" fill="#315f91"/><circle cx="186" cy="36" r="3" fill="#315f91"/>
        </svg>`,
      "embedded-systems": `
        <svg viewBox="0 0 320 108" aria-hidden="true">
          <rect x="128" y="24" width="64" height="60" rx="9" fill="#eaf3fc" stroke="#315f91" stroke-width="2"/>
          <rect x="143" y="38" width="34" height="32" rx="4" fill="#b9d8f6"/>
          <path d="M140 14v10m20-10v10m20-10v10m-40 60v10m20-10v10m20-10v10m-62-53h10m-10 20h10m64-20h10m-10 20h10" stroke="#315f91" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M151 54h18m-9-9v18" stroke="#315f91" stroke-width="2" stroke-linecap="round"/>
        </svg>`,
    };
    const safeId = typeof courseId === "string" ? courseId : "course";
    return `<div class="course-art course-art-${escapeHtml(safeId)}">${artwork[safeId] || ""}</div>`;
  }

  function courseCard(course) {
    if (!course || typeof course !== "object") return "";
    const percent = courseProgress(course);
    const available = course.status === "available";
    const href = available ? `#/paths/${course.id}` : "#/catalog";
    const startText = available ? (percent ? "Continue" : "View path") : "Coming soon";
    const title = typeof course.title === "string" && course.title ? course.title : "Course details coming soon";
    const courseNumber = Math.max(1, courses.indexOf(course) + 1);
    const hours = typeof course.totalHours === "number" ? `${course.totalHours} hours` : "Hours to be announced";
    return `
      <article class="course-card journey-card ${available ? "course-available" : ""}">
        ${courseArtwork(course.id)}
        <div class="journey-card-copy">
          <div class="course-card-kicker"><span>Course ${courseNumber}</span><span class="badge ${available ? "badge-live" : "badge-soon"}">${available ? "Available" : "Coming soon"}</span></div>
          <h3>${escapeHtml(title)}</h3>
          <p>${escapeHtml(course.description || "Course details will be added soon.")}</p>
          <div class="course-badges">
            <span class="badge badge-level">${escapeHtml(course.level || "Level to be announced")}</span>
            ${course.certificate ? '<span class="badge badge-certificate">Certificate</span>' : ""}
            <span class="badge badge-hours">${escapeHtml(hours)}</span>
          </div>
          ${percent === null ? "" : `<div class="course-progress"><div class="progress-label"><span>Progress</span><span>${percent}%</span></div><div class="progress-track" role="progressbar" aria-label="${escapeHtml(title)} progress" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100"><span style="width:${percent}%"></span></div></div>`}
          ${available
            ? `<a class="button button-primary button-card" href="${href}">${startText}<span aria-hidden="true">→</span></a>`
            : `<button class="button button-secondary button-card" type="button" disabled>${startText}</button>`}
        </div>
      </article>`;
  }

  function heroArtwork() {
    return `
      <svg viewBox="0 0 760 440" role="img" aria-labelledby="hero-art-title">
        <title id="hero-art-title">A glowing processor connected to a network of circuit traces</title>
        <g fill="none" stroke="#57c6c2" stroke-width="3">
          <path d="M84 91h116v55h79m-195 0h62v83h125M43 280h94v-51h143m-90 132h95v-69h67m266-210h-89v69h-87m178 16h-71v84h-97m146 24h-117v57h-58m222 6h-120"/>
          <path d="M72 354h78v-56m396-185h-67V59m137 135h-47m-320 152h54"/>
        </g>
        <g fill="#79dad2">
          <circle cx="84" cy="91" r="6"/><circle cx="43" cy="280" r="6"/><circle cx="164" cy="146" r="6"/>
          <circle cx="72" cy="354" r="6"/><circle cx="604" cy="95" r="6"/><circle cx="656" cy="269" r="6"/>
          <circle cx="688" cy="368" r="6"/><circle cx="663" cy="194" r="6"/>
        </g>
        <g fill="#143d51" stroke="#9ce6dc" stroke-width="3">
          <rect x="276" y="126" width="220" height="186" rx="18"/>
          <rect x="300" y="150" width="172" height="138" rx="10" fill="#0c2f43"/>
          <path d="M258 159h18m-18 28h18m-18 28h18m-18 28h18m-18 28h18m220-112h18m-18 28h18m-18 28h18m-18 28h18m-18 28h18" stroke-linecap="square"/>
          <path d="M327 194h28v-18h37v18h27m-92 32h33v26h43v-26h21" fill="none"/>
        </g>
        <g fill="#a5eee1">
          <rect x="357" y="176" width="18" height="18"/><rect x="375" y="194" width="18" height="18"/>
          <rect x="411" y="194" width="18" height="18"/><rect x="339" y="226" width="18" height="18"/>
          <rect x="393" y="226" width="18" height="18"/><rect x="411" y="244" width="18" height="18"/>
          <rect x="303" y="94" width="12" height="12" opacity=".65"/><rect x="507" y="330" width="12" height="12" opacity=".65"/>
          <rect x="205" y="330" width="8" height="8" opacity=".7"/><rect x="548" y="90" width="8" height="8" opacity=".7"/>
        </g>
        <g fill="#d8efe8" opacity=".7">
          <rect x="110" y="180" width="8" height="8"/><rect x="621" y="335" width="8" height="8"/>
          <rect x="544" y="265" width="8" height="8"/><rect x="229" y="79" width="8" height="8"/>
        </g>
      </svg>`;
  }

  function renderHome() {
    const tracks = [
      { id: "CS", title: "Computer Science", note: "From first programs to how computers think." },
      { id: "ECE", title: "Electronics & ECE", note: "Explore logic, circuits, and embedded systems." },
    ];
    return `
      <section class="hero-banner page-width">
        <div class="hero-copy">
          <p class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span>Learn by making</p>
          <h1>Learn computer science and electronics by building real things</h1>
          <p class="hero-description">Hands-on learning journeys that connect code, circuits, and the ideas behind them.</p>
          <a class="button button-primary hero-cta" href="#/paths/digital-logic">Start for free <span aria-hidden="true">→</span></a>
        </div>
        <div class="hero-illustration" aria-hidden="true">${heroArtwork()}</div>
      </section>
      <section class="journey-section page-width" aria-labelledby="journey-heading">
        <div class="journey-section-heading">
          <div><p class="eyebrow">Pick a path, make it yours</p><h2 id="journey-heading">Learning Journeys</h2></div>
          <a class="text-link" href="#/catalog">Browse all courses <span aria-hidden="true">→</span></a>
        </div>
        ${tracks.map((track) => {
          const trackCourses = courses.filter((course) => course.track === track.id);
          if (!trackCourses.length) return "";
          return `<section class="journey-row" aria-labelledby="journey-${track.id}">
            <div class="journey-row-heading"><div><h3 id="journey-${track.id}">${track.title}</h3><p>${track.note}</p></div><a class="text-link" href="#/catalog">${trackCourses.length} courses <span aria-hidden="true">→</span></a></div>
            <div class="journey-carousel" role="region" aria-label="${track.title} courses">${trackCourses.map(courseCard).join("")}</div>
          </section>`;
        }).join("")}
      </section>`;
  }

  function renderCatalog() {
    const filters = [
      { id: "all", label: "All" },
      { id: "cs", label: "CS" },
      { id: "ece", label: "Electronics & ECE" },
    ];
    const visible = selectedFilter === "all"
      ? courses
      : courses.filter((course) => typeof course.track === "string" && course.track.toLowerCase() === selectedFilter);
    return `
      <section class="page-width page-section">
        <div class="page-heading"><div><p class="eyebrow">Courses</p><h1>Find your next thing to build.</h1><p>Browse practical courses across computer science and electronics.</p></div><a class="button button-secondary" href="#/dashboard">Your dashboard</a></div>
        <div class="filter-row" role="group" aria-label="Filter courses">
          ${filters.map((filter) => `<button class="filter-chip ${selectedFilter === filter.id ? "active" : ""}" type="button" data-action="filter" data-filter="${filter.id}" aria-pressed="${selectedFilter === filter.id}">${filter.label}</button>`).join("")}
        </div>
        <p class="results-count">${visible.length} courses</p>
        <div class="course-grid">${visible.map(courseCard).join("")}</div>
      </section>`;
  }

  function renderPath(pathId) {
    const path = courseById(pathId);
    if (!path) return renderNotFound();
    const percent = completionPercent(path);
    const next = currentNode(path);
    const lessons = Array.isArray(path.lessons) ? path.lessons.filter((lesson) => lesson && typeof lesson.id === "string") : [];
    const completedCount = lessons.filter((lesson) => progress.completedLessons.includes(lessonKey(path, lesson))).length;
    const lessonCount = typeof path.lessonCount === "number"
      ? path.lessonCount
      : lessons.length || courseValue(path.lessonCount);
    return `
      <section class="page-width page-section">
        <a class="back-link" href="#/">← Home</a>
        <div class="path-heading">
          <div><p class="eyebrow">${escapeHtml(courseTrackLabel(path.track))} / Learning path</p><h1>${escapeHtml(path.title || "Course details coming soon")}</h1><p>${escapeHtml(path.description || "Course details will be added soon.")}</p></div>
          <div class="path-progress-card"><div class="progress-label"><strong>Course progress</strong><span>${completedCount} of ${escapeHtml(courseValue(path.lessonCount))} lessons</span></div><div class="progress-track large" role="progressbar" aria-label="Course completion" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100"><span style="width:${percent}%"></span></div><p>${escapeHtml(courseCardDetails(path))}</p></div>
        </div>
        <div class="map-layout">
          <div class="path-map">
            ${lessons.length ? lessons.map((lesson, index) => {
              const state = nodeState(path, lesson);
              const href = `#/lesson/${path.id}/${lesson.id}`;
              const isComingSoon = lesson.status === "coming soon";
              const type = typeof lesson.type === "string" && lesson.type ? lesson.type : "lesson";
              return `<article class="map-node ${state}">
                <div class="node-rail"><span class="node-circle">${state === "completed" ? "✓" : isComingSoon ? '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="7" width="9" height="7" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>' : String(index + 1).padStart(2, "0")}</span>${index < lessons.length - 1 ? '<span class="node-connector"></span>' : ""}</div>
                <div class="node-card">
                  <div class="node-meta"><span class="badge ${state === "completed" ? "badge-complete" : state === "current" ? "badge-live" : "badge-locked"}">${state === "locked" && isComingSoon ? "Coming soon" : state}</span><span>Day ${Number.isFinite(lesson.day) ? lesson.day : "TBD"} · ${escapeHtml(type)} · ${Number.isFinite(lesson.minutes) ? lesson.minutes : "Time to be announced"} min · ${Number.isFinite(lesson.xp) ? lesson.xp : xpPerLesson} XP</span></div>
                  <h2>${escapeHtml(lesson.title || `Lesson ${index + 1}`)}</h2>
                  <p>${escapeHtml(lesson.description || "Lesson details will be added soon.")}</p>
                  ${isComingSoon
                    ? '<div class="notify-row"><span class="node-action">This lesson is not available yet.</span><button class="button button-secondary button-card" type="button" disabled>Notify me</button></div>'
                    : state === "locked"
                      ? '<span class="node-action">Complete the previous lesson to unlock</span>'
                      : `<a class="text-link" href="${href}">${state === "completed" ? "Review lesson" : "Continue lesson"} <span aria-hidden="true">→</span></a>`}
                </div>
              </article>`;
            }).join("") : `<div class="empty-state course-outline-notice"><p class="eyebrow">Learning path</p><h2>Lesson outline coming soon</h2><p>The Digital Logic path is listed as ${lessonCount} lessons. The lesson titles and descriptions will appear here once the course outline is added.</p></div>`}
            ${lessons.some((lesson) => lesson.status === "coming soon") ? '<p class="notify-disclaimer">Notify me sign-ups are not active yet; no email addresses are collected.</p>' : ""}
            ${Array.isArray(path.bonusLessons) && path.bonusLessons.length ? `<section class="bonus-lessons"><p class="eyebrow">Bonus lessons · separate from the ${escapeHtml(courseValue(path.lessonCount))}</p>${path.bonusLessons.map((lesson) => `<article class="bonus-lesson"><span class="badge badge-soon">Coming soon</span><h2>${escapeHtml(lesson.title || "Bonus lesson")}</h2><p>${escapeHtml(lesson.description || "Bonus lesson details will be added soon.")}</p></article>`).join("")}</section>` : ""}
          </div>
          <aside class="path-sidebar">
            <p class="eyebrow">Your progress</p>
            <strong class="sidebar-xp">${progress.xp} XP</strong>
            <p>Each lesson is worth ${Number.isFinite(lessons[0]?.xp) ? lessons[0].xp : xpPerLesson} XP.</p>
            <div class="level-pill">${getLevel().name} level</div>
            ${next ? `<a class="button button-primary button-full" href="#/lesson/${path.id}/${next.id}">Continue path</a>` : '<p class="completion-note">All currently available lessons are complete.</p>'}
          </aside>
        </div>
      </section>`;
  }

  function renderLesson(pathId, nodeId) {
    const path = courseById(pathId);
    const node = path && Array.isArray(path.lessons)
      ? path.lessons.find((item) => item?.id === nodeId)
      : null;
    if (!path || !node) return renderNotFound();
    const state = nodeState(path, node);
    if (state === "locked") return `<section class="page-width page-section"><div class="empty-state"><p class="eyebrow">Lesson locked</p><h1>One step at a time.</h1><p>Complete the previous lesson to unlock this activity.</p><a class="button button-primary" href="#/paths/${path.id}">Back to path</a></div></section>`;
    if (activeLessonId !== node.id) {
      activeLessonId = node.id;
      editorText = node.starterCode || "";
    }
    const index = path.lessons.findIndex((item) => item.id === node.id);
    const completed = progress.completedLessons.includes(lessonKey(path, node));
    const nextNode = path.lessons[index + 1];
    const exercise = node.exercise && typeof node.exercise.prompt === "string"
      ? node.exercise
      : null;
    return `
      <section class="lesson-page">
        <div class="lesson-topbar">
          <a class="back-link" href="#/paths/${path.id}">← ${escapeHtml(path.title)}</a>
          <div class="lesson-progress"><span>Lesson ${index + 1} of ${path.lessons.length}</span><div class="progress-track" role="progressbar" aria-label="Lesson progress" aria-valuenow="${Math.round(((index + 1) / path.lessons.length) * 100)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${Math.round(((index + 1) / path.lessons.length) * 100)}%"></span></div></div>
          ${completed ? `<a class="button button-primary" href="${nextNode ? `#/lesson/${path.id}/${nextNode.id}` : `#/paths/${path.id}`}">Next <span aria-hidden="true">→</span></a>` : '<button class="button button-secondary" type="button" disabled>Next</button>'}
        </div>
        <div class="lesson-panes">
          <section class="lesson-workspace" aria-labelledby="workspace-title">
            <div class="pane-heading"><h2 id="workspace-title">Practice workspace</h2><span class="workspace-label">ANSWER</span></div>
            ${exercise ? `<p class="exercise-prompt">${escapeHtml(exercise.prompt)}</p>
              <label class="sr-only" for="lesson-editor">Your answer</label>
              <textarea id="lesson-editor" class="code-editor answer-editor" spellcheck="false" placeholder="Type your answer here.">${escapeHtml(editorText)}</textarea>
              <div class="workspace-output" id="workspace-output" role="status" aria-live="polite">Run your answer to check it, then submit a correct answer to complete the lesson.</div>
              <div class="workspace-actions"><button class="button button-secondary" type="button" data-action="run-answer">Run</button><button class="button button-primary" type="button" data-action="check-answer">Check answer</button></div>
              <div class="lesson-hint"><strong>Need a hint?</strong><button class="lesson-hint-button" type="button" data-action="show-hint" aria-expanded="false">Show hint</button><span class="lesson-hint-text" id="lesson-hint-text" hidden>${escapeHtml(exercise.hint || "Review the reading and try again.")}</span></div>`
              : '<p class="workspace-note">The practice activity for this lesson is being prepared.</p>'}
          </section>
          <section class="lesson-instructions" aria-labelledby="lesson-title">
            <p class="eyebrow">Day ${Number.isFinite(node.day) ? node.day : "TBD"} · ${escapeHtml(node.type || "Lesson")} · ${Number.isFinite(node.minutes) ? node.minutes : "Time to be announced"} min · ${Number.isFinite(node.xp) ? node.xp : xpPerLesson} XP</p>
            <h1 id="lesson-title">${escapeHtml(node.title || `Lesson ${index + 1}`)}</h1>
            <p class="lesson-prompt">${escapeHtml(node.description || "Lesson details will be added soon.")}</p>
            <h2>Reading</h2>
            <p>${escapeHtml(node.reading || "The reading will be added with the course material.")}</p>
            <p class="lesson-material-note">Course explanations and examples will be written from the materials you provide.</p>
            <a class="lesson-hint-link" href="#/paths/${path.id}">View the full path</a>
          </section>
        </div>
      </section>`;
  }

  function localDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  async function completeNode(course, node) {
    const key = lessonKey(course, node);
    if (progress.completedLessons.includes(key)) return false;
    if (!supabase) {
      const today = localDateString(new Date());
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const lastStudyDate = progress.lastStudyDate;
      progress = {
        ...progress,
        xp: progress.xp + (Number.isFinite(node.xp) ? node.xp : xpPerLesson),
        streak: lastStudyDate === today
          ? progress.streak
          : lastStudyDate === localDateString(yesterday) ? progress.streak + 1 : 1,
        lastStudyDate: today,
        studyDays: [...new Set([...progress.studyDays, today])],
        completedLessons: [...progress.completedLessons, key],
      };
      saveProgress();
      return true;
    }
    if (!authUser) return false;
    const { error } = await supabase.rpc("complete_lesson", {
      p_course_id: course.id,
      p_lesson_id: node.id,
    });
    if (error) {
      showNotice(`Lesson progress could not be saved: ${authErrorMessage(error)}`, true);
      return false;
    }
    await loadAccountData(authUser);
    return true;
  }

  function answerMatches(exercise, answer) {
    if (!exercise || !Array.isArray(exercise.acceptedAnswers)) return false;
    const normalized = answer.trim().toLowerCase().replace(/\s+/g, "");
    return exercise.acceptedAnswers.some((accepted) => (
      typeof accepted === "string" && accepted.toLowerCase().replace(/\s+/g, "") === normalized
    ));
  }

  async function checkLessonAnswer() {
    const route = routeInfo();
    const course = courseById(route.pathId);
    const node = course?.lessons?.find((lesson) => lesson?.id === route.nodeId);
    const answerField = root.querySelector("#lesson-editor");
    const output = root.querySelector("#workspace-output");
    if (!course || !node?.exercise || !answerField || !output) return;
    if (!answerMatches(node.exercise, answerField.value)) {
      output.textContent = answerField.value.trim()
        ? "Not quite yet. Check the reading or use the hint, then try again."
        : "Enter an answer before checking it.";
      output.classList.add("is-incorrect");
      output.classList.remove("is-correct");
      return;
    }

    output.textContent = "Correct. Saving your lesson progress…";
    output.classList.add("is-correct");
    output.classList.remove("is-incorrect");
    const saved = await completeNode(course, node);
    if (saved || progress.completedLessons.includes(lessonKey(course, node))) {
      render();
      return;
    }
    output.textContent = "Your answer is correct, but lesson progress could not be saved. Please try again.";
    output.classList.remove("is-correct");
    output.classList.add("is-incorrect");
  }

  function saveProgress() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress));
      return true;
    } catch (error) {
      showNotice(`Your progress changed for this visit but could not be saved in this browser: ${error instanceof Error ? error.message : "storage is unavailable"}.`, true);
      return false;
    }
  }

  function renderDashboard() {
    const activeCourses = courses.filter((course) => course.status === "available");
    const path = courseById("digital-logic");
    if (!path) return renderNotFound("Course details are unavailable right now. Please try again later.");
    const next = currentNode(path);
    const percent = completionPercent(path);
    const level = getLevel();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const today = localDateString(new Date());
    const streakLabel = progress.lastStudyDate === today || progress.lastStudyDate === localDateString(yesterday)
      ? `${progress.streak} ${progress.streak === 1 ? "day" : "days"}`
      : "0 days";
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 6);
    const studyDays = progress.studyDays.filter((day) => day >= localDateString(weekStart) && day <= today).length;
    const weeklyGoal = 3;
    return `
      <section class="page-width page-section dashboard-page">
        <div class="page-heading"><div><p class="eyebrow">Your learning space</p><h1>${authProfile.name ? `Good to have you here, ${escapeHtml(authProfile.name)}.` : "Good to have you here."}</h1><p>Pick up where you left off, or find something new to explore.</p></div><span class="level-badge">${level.name} level</span></div>
        <div class="stats-grid">
          <article class="stat-card"><span>Current streak</span><strong>${streakLabel}</strong><small>Complete a lesson today to keep it going.</small></article>
          <article class="stat-card"><span>Total XP</span><strong>${progress.xp}</strong><small>${Math.max(0, level.next - progress.xp)} XP to the next level.</small></article>
          <article class="stat-card"><span>Level</span><strong>${level.name}</strong><div class="progress-track" role="progressbar" aria-label="Progress to next level" aria-valuenow="${levelProgress()}" aria-valuemin="0" aria-valuemax="100"><span style="width:${levelProgress()}%"></span></div></article>
        </div>
        <section class="weekly-goal" aria-label="Weekly learning goal">
          <div><p class="eyebrow">A steady rhythm</p><h2>Weekly learning goal</h2><p>Study on ${weeklyGoal} days this week. Small sessions add up.</p></div>
          <div class="goal-progress"><div class="progress-label"><span>${Math.min(studyDays, weeklyGoal)} of ${weeklyGoal} days</span><span>${studyDays >= weeklyGoal ? "Goal reached" : `${weeklyGoal - studyDays} to go`}</span></div><div class="progress-track large" role="progressbar" aria-label="Weekly learning goal" aria-valuenow="${Math.min(100, Math.round((studyDays / weeklyGoal) * 100))}" aria-valuemin="0" aria-valuemax="100"><span style="width:${Math.min(100, Math.round((studyDays / weeklyGoal) * 100))}%"></span></div></div>
        </section>
        <section class="continue-section">
          <div class="section-heading"><div><p class="eyebrow">Continue where you left off</p><h2>${next ? escapeHtml(next.title) : "Available lessons complete"}</h2></div></div>
          <article class="continue-card">
            <div><span class="course-topic">${escapeHtml(courseTrackLabel(path.track))}</span><h3>${escapeHtml(path.title || "Digital Logic")}</h3><p>${next ? escapeHtml(next.description || "Lesson details will be added soon.") : "The lesson outline will appear here when the course material is ready."}</p><div class="progress-label"><span>${(Array.isArray(path.lessons) ? path.lessons : []).filter((lesson) => progress.completedLessons.includes(lessonKey(path, lesson))).length} of ${escapeHtml(courseValue(path.lessonCount))} lessons</span><span>${percent}%</span></div><div class="progress-track large" role="progressbar" aria-label="Digital Logic course completion" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100"><span style="width:${percent}%"></span></div></div>
            <a class="button button-primary" href="${next ? `#/lesson/${path.id}/${next.id}` : `#/paths/${path.id}`}">${next ? "Continue lesson" : "View path"} <span aria-hidden="true">→</span></a>
          </article>
        </section>
        <section class="active-courses"><div class="section-heading"><div><p class="eyebrow">In progress</p><h2>Courses you’re working on</h2></div></div><div class="course-grid">${activeCourses.map(courseCard).join("")}</div></section>
      </section>`;
  }

  function renderPricing() {
    return `
      <section class="page-width page-section pricing-page">
        <div class="page-heading"><div><p class="eyebrow">Course access</p><h1>Pricing details later.</h1><p>We’re focusing on the courses first. No plan or payment is needed to explore this prototype.</p></div></div>
        <div class="pricing-cards">
          <article class="pricing-card"><span class="course-topic">Start learning</span><h2>Free</h2><p>Explore the courses as they become available. No payment required.</p><a class="button button-secondary" href="#/catalog">Browse courses</a></article>
          <article class="pricing-card pro-card"><span class="course-topic">More information later</span><h2>Pricing is being planned</h2><p>We’re focusing on course content first. Plans and prices will be shared when they’re ready.</p></article>
        </div>
        <p class="pricing-footnote">No payment is collected in this prototype.</p>
      </section>`;
  }

  function renderNotFound(message = "That page isn’t here.") {
    return `<section class="page-width page-section empty-state"><p class="eyebrow">Course information</p><h1>${escapeHtml(message)}</h1><a class="button button-primary" href="#/">Back to Substrate</a></section>`;
  }

  function render() {
    root.dataset.appReady = "true";
    const route = routeInfo();
    const protectedRoute = Boolean(supabase) && (route.page === "dashboard" || route.page === "lesson");
    updateAuthNav();
    if (protectedRoute && !authReady) {
      root.innerHTML = '<section class="page-width page-section auth-loading" role="status">Restoring your account…</section>';
      return;
    }
    if (protectedRoute && !authUser) {
      postAuthRoute = window.location.hash;
      window.location.hash = "#/login";
      return;
    }
    if (authUser && (route.page === "login" || route.page === "signup")) {
      window.location.hash = "#/dashboard";
      return;
    }
    activeLessonId = route.page === "lesson" && route.nodeId === activeLessonId ? activeLessonId : "";
    document.querySelectorAll("[data-nav]").forEach((link) => {
      const active = ((route.page === "home" || route.page === "catalog") && link.dataset.nav === "home")
        || (route.page === "path" || route.page === "lesson") && link.dataset.nav === "paths"
        || (route.page === "pricing" && link.dataset.nav === "pricing");
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    if (route.page === "home") root.innerHTML = renderHome();
    else if (route.page === "catalog") root.innerHTML = renderCatalog();
    else if (route.page === "path") root.innerHTML = renderPath(route.pathId);
    else if (route.page === "lesson") root.innerHTML = renderLesson(route.pathId, route.nodeId);
    else if (route.page === "dashboard") root.innerHTML = renderDashboard();
    else if (route.page === "pricing") root.innerHTML = renderPricing();
    else if (route.page === "login" || route.page === "signup" || route.page === "forgot-password" || route.page === "reset-password") root.innerHTML = renderAuthPage(route.page);
    else root.innerHTML = renderNotFound();
  }

  async function handleAuthAction(action) {
    if (action === "google") {
      await handleGoogleSignIn();
      return;
    }
    if (action !== "logout" || !supabase) return;
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      postAuthRoute = "";
      window.location.hash = "#/";
      await loadAccountData(null);
    } catch (error) {
      showNotice(`Could not log out: ${authErrorMessage(error)}`, true);
    }
  }

  root.addEventListener("submit", (event) => {
    const form = event.target.closest("[data-auth-form]");
    if (!form) return;
    event.preventDefault();
    void submitAuthForm(form);
  });

  root.addEventListener("click", (event) => {
    const authButton = event.target.closest("[data-auth-action]");
    if (authButton) {
      void handleAuthAction(authButton.dataset.authAction);
      return;
    }
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const action = button.dataset.action;

    if (action === "filter") {
      selectedFilter = button.dataset.filter;
      root.innerHTML = renderCatalog();
      return;
    }

    if (action === "run-answer") {
      const field = root.querySelector("#lesson-editor");
      const output = root.querySelector("#workspace-output");
      if (field && output) {
        const route = routeInfo();
        const exercise = courseById(route.pathId)?.lessons?.find((lesson) => lesson?.id === route.nodeId)?.exercise;
        const hasAnswer = Boolean(field.value.trim());
        const isCorrect = hasAnswer && answerMatches(exercise, field.value);
        output.textContent = hasAnswer
          ? isCorrect
            ? "Output: correct. Select Check answer to complete the lesson."
            : "Output: not quite. Review the reading or use the hint, then try again."
          : "Output: enter an answer first.";
        output.classList.toggle("is-correct", isCorrect);
        output.classList.toggle("is-incorrect", !isCorrect);
      }
      return;
    }

    if (action === "check-answer") {
      button.disabled = true;
      void checkLessonAnswer().catch((error) => {
        showNotice(`Lesson progress could not be saved: ${authErrorMessage(error)}`, true);
      }).finally(() => {
        const checkButton = root.querySelector('[data-action="check-answer"]');
        if (checkButton) checkButton.disabled = false;
      });
      return;
    }

    if (action === "show-hint") {
      const hint = root.querySelector("#lesson-hint-text");
      if (hint) {
        hint.hidden = !hint.hidden;
        button.textContent = hint.hidden ? "Show hint" : "Hide hint";
        button.setAttribute("aria-expanded", String(!hint.hidden));
      }
      return;
    }
  });

  authActions.addEventListener("click", (event) => {
    const button = event.target.closest("[data-auth-action]");
    if (button) void handleAuthAction(button.dataset.authAction);
  });

  document.querySelector(".main-nav")?.addEventListener("click", (event) => {
    if (!event.target.closest("a")) return;
    document.querySelectorAll(".nav-dropdown[open]").forEach((dropdown) => {
      dropdown.removeAttribute("open");
    });
  });

  root.addEventListener("input", (event) => {
    if (event.target.id === "lesson-editor") editorText = event.target.value;
  });

  window.addEventListener("hashchange", render);
  render();
  void initializeAuth();
})();
