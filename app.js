import { substrateCourses } from "./courses.js";
import { isSupabaseConfigured, supabase, supabaseConfigurationError } from "./supabase.js";
import { pythonExerciseTests } from "./python-checker.js";
import { EditorView, keymap, lineNumbers, highlightActiveLine, drawSelection } from "@codemirror/view";
import { bracketMatching, indentOnInput } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { python } from "@codemirror/lang-python";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";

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
    lastVisited: "",
    editorCode: {},
    splitRatio: 0.45,
    badges: [],
  };
  let progress = loadProgress();
  let selectedFilter = "all";
  let catalogQuery = "";
  let catalogSort = "title";
  let selectedLevel = "all";
  let cmView = null;
  let cmHost = null;
  let activeLessonId = "";
  let taskState = null;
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
        lastVisited: typeof parsed.lastVisited === "string" ? parsed.lastVisited : "",
        editorCode: parsed.editorCode && typeof parsed.editorCode === "object" ? parsed.editorCode : {},
        splitRatio: Number.isFinite(parsed.splitRatio) && parsed.splitRatio >= 0.25 && parsed.splitRatio <= 0.75 ? parsed.splitRatio : 0.45,
        badges: Array.isArray(parsed.badges) ? parsed.badges.filter((b) => typeof b === "string") : [],
        completedLessons: Array.isArray(parsed.completedLessons)
          ? [...new Set(parsed.completedLessons
            .filter((id) => typeof id === "string")
            .map((id) => ({
              "digital-logic:bits-and-basic-gates": "digital-logic:bits-and-binary-numbers",
              "digital-logic:other-logic-gates": "digital-logic:nand-nor-xor-xnor",
              "digital-logic:truth-tables-and-circuits": "digital-logic:truth-tables-and-reading-circuits",
            }[id] || id)))]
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
    storageNotice.dataset.kind = isError ? "error" : "warn";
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
      profileAvatar.classList.remove("is-hidden");
      profileAvatar.classList.add("has-initial");
      authActions.innerHTML = '<button class="nav-logout" type="button" data-auth-action="logout">Log out</button>';
    } else if (!supabase) {
      profileAvatar.classList.add("is-hidden");
      profileAvatar.removeAttribute("aria-label");
      authActions.innerHTML = '<a class="login-link" href="#/login">Log in</a><a class="nav-cta" href="#/signup">Sign up</a>';
    } else {
      profileAvatar.href = "#/login";
      profileAvatar.setAttribute("aria-label", "Log in or create an account");
      profileAvatar.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.4"></circle><path d="M5.5 20c.4-3.5 2.8-5.3 6.5-5.3s6.1 1.8 6.5 5.3"></path></svg>';
      profileAvatar.classList.add("is-hidden");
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
      return `<section class="page-width page-section auth-page"><div class="auth-card"><h1>${title}</h1><p>${intro}</p><p class="auth-setup-notice" role="status">${escapeHtml(message)}</p></div></section>`;
    }
    return `
      <section class="page-width page-section auth-page">
        <div class="auth-card">
          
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
      console.info("[Substrate] Local demo mode: lessons and progress are saved on this device. Configure Supabase to enable accounts and synced progress.");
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
    const all = Array.isArray(path.lessons) ? path.lessons.filter((lesson) => lesson && typeof lesson.id === "string") : [];
    const available = all.filter((lesson) => lesson.status === "available");
    const lessons = available.length ? available : all;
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
    if (path.id === "python") return "current";
    return currentNode(path)?.id === node.id ? "current" : "locked";
  }

  function routeInfo() {
    const parts = window.location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
    if (!parts.length) return { page: "home" };
    if (parts[0] === "catalog") return { page: "catalog" };
    if (parts[0] === "dashboard") return { page: "dashboard" };
    if (parts[0] === "pricing") return { page: "pricing" };
    if (parts[0] === "paths" && !parts[1]) return { page: "paths" };
    if (parts[0] === "projects") return { page: "projects" };
    if (parts[0] === "profile") return { page: "profile" };
    if (parts[0] === "complete") return { page: "complete", pathId: parts[1] };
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
      python: `<svg class="course-brand-icon" viewBox="0.21 -0.077 110 110" aria-hidden="true"><linearGradient id="SVGID_1_" gradientUnits="userSpaceOnUse" x1="63.8159" y1="56.6829" x2="118.4934" y2="1.8225" gradientTransform="matrix(1 0 0 -1 -53.2974 66.4321)"> <stop offset="0" style="stop-color:#387EB8"/> <stop offset="1" style="stop-color:#366994"/></linearGradient><path fill="url(#SVGID_1_)" d="M55.023-0.077c-25.971,0-26.25,10.081-26.25,12.156c0,3.148,0,12.594,0,12.594h26.75v3.781 c0,0-27.852,0-37.375,0c-7.949,0-17.938,4.833-17.938,26.25c0,19.673,7.792,27.281,15.656,27.281c2.335,0,9.344,0,9.344,0 s0-9.765,0-13.125c0-5.491,2.721-15.656,15.406-15.656c15.91,0,19.971,0,26.531,0c3.902,0,14.906-1.696,14.906-14.406 c0-13.452,0-17.89,0-24.219C82.054,11.426,81.515-0.077,55.023-0.077z M40.273,8.392c2.662,0,4.813,2.15,4.813,4.813 c0,2.661-2.151,4.813-4.813,4.813s-4.813-2.151-4.813-4.813C35.46,10.542,37.611,8.392,40.273,8.392z"/><linearGradient id="SVGID_2_" gradientUnits="userSpaceOnUse" x1="97.0444" y1="21.6321" x2="155.6665" y2="-34.5308" gradientTransform="matrix(1 0 0 -1 -53.2974 66.4321)"> <stop offset="0" style="stop-color:#FFE052"/> <stop offset="1" style="stop-color:#FFC331"/></linearGradient><path fill="url(#SVGID_2_)" d="M55.397,109.923c25.959,0,26.282-10.271,26.282-12.156c0-3.148,0-12.594,0-12.594H54.897v-3.781 c0,0,28.032,0,37.375,0c8.009,0,17.938-4.954,17.938-26.25c0-23.322-10.538-27.281-15.656-27.281c-2.336,0-9.344,0-9.344,0 s0,10.216,0,13.125c0,5.491-2.631,15.656-15.406,15.656c-15.91,0-19.476,0-26.532,0c-3.892,0-14.906,1.896-14.906,14.406 c0,14.475,0,18.265,0,24.219C28.366,100.497,31.562,109.923,55.397,109.923z M70.148,101.454c-2.662,0-4.813-2.151-4.813-4.813 s2.15-4.813,4.813-4.813c2.661,0,4.813,2.151,4.813,4.813S72.809,101.454,70.148,101.454z"/></svg>`,
      cpp: `<svg class="course-brand-icon" viewBox="0 0 24 24" aria-hidden="true" fill="#00599C"><title>C++</title><path d="M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91.167.29.398.543.652.69l8.816 5.09c.508.293 1.34.293 1.848 0l8.816-5.09c.254-.147.485-.4.652-.69.167-.29.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91zM12 19.11c-3.92 0-7.109-3.19-7.109-7.11 0-3.92 3.19-7.11 7.11-7.11a7.133 7.133 0 016.156 3.553l-3.076 1.78a3.567 3.567 0 00-3.08-1.78A3.56 3.56 0 008.444 12 3.56 3.56 0 0012 15.555a3.57 3.57 0 003.08-1.778l3.078 1.78A7.135 7.135 0 0112 19.11zm7.11-6.715h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79zm2.962 0h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79z"/></svg>`,
      github: `<span class="course-icon-tile"><svg class="course-brand-icon" viewBox="0 0 24 24" aria-hidden="true" fill="var(--surface)"><title>GitHub</title><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg></span>`,
      "data-structures": `
        <svg viewBox="0 0 320 108" aria-hidden="true">
          <path d="M84 55h68m16 0h68M118 33v44m84-44v44m-42-22V30" stroke="var(--line-strong)" stroke-width="3" stroke-linecap="round"/>
          <path d="m156 34 8-8 8 8" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="84" cy="55" r="12" fill="var(--tint)" stroke="var(--accent)" stroke-width="2"/>
          <circle cx="160" cy="55" r="12" fill="var(--surface)" stroke="var(--accent)" stroke-width="2"/>
          <circle cx="236" cy="55" r="12" fill="var(--tint)" stroke="var(--accent)" stroke-width="2"/>
          <circle cx="118" cy="33" r="8" fill="var(--surface)" stroke="var(--line-strong)" stroke-width="2"/>
          <circle cx="118" cy="77" r="8" fill="var(--surface)" stroke="var(--line-strong)" stroke-width="2"/>
          <circle cx="202" cy="33" r="8" fill="var(--surface)" stroke="var(--line-strong)" stroke-width="2"/>
          <circle cx="202" cy="77" r="8" fill="var(--surface)" stroke="var(--line-strong)" stroke-width="2"/>
        </svg>`,
      "digital-logic": `
        <svg viewBox="0 0 320 108" aria-hidden="true">
          <path d="M42 36h48m-48 36h48m76-36h49m-49 36h49m48-36h36m-36 36h36" stroke="var(--line-strong)" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M90 23h21a25 25 0 0 1 0 50H90Z" fill="var(--tint)" stroke="var(--accent)" stroke-width="2"/>
          <path d="M166 23h21a25 25 0 0 1 0 50h-21Z" fill="var(--surface)" stroke="var(--accent)" stroke-width="2"/>
          <circle cx="266" cy="54" r="13" fill="var(--surface)" stroke="var(--accent)" stroke-width="2"/>
          <circle cx="42" cy="36" r="4" fill="var(--accent)"/><circle cx="42" cy="72" r="4" fill="var(--accent)"/>
        </svg>`,
    };
    const safeId = typeof courseId === "string" ? courseId : "course";
    const content = artwork[safeId] || "";
    return `<div class="course-art course-art-${escapeHtml(safeId)}">${content}</div>`;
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
            ? `<a class="button button-primary button-card" href="${href}">${startText}</a>`
            : `<button class="button button-secondary button-card" type="button" disabled>${startText}</button>`}
        </div>
      </article>`;
  }

  function heroArtwork() {
    return `
      <svg viewBox="0 0 640 440" role="img" aria-labelledby="hero-art-title">
        <title id="hero-art-title">A friendly code editor with a working circuit preview</title>
        <circle cx="520" cy="80" r="130" fill="#dbeafe"/>
        <circle cx="120" cy="360" r="110" fill="#e0e7ff"/>
        <rect x="90" y="70" width="460" height="300" rx="24" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/>
        <rect x="90" y="70" width="460" height="52" rx="24" fill="var(--bg)"/>
        <rect x="90" y="98" width="460" height="24" fill="var(--bg)"/>
        <circle cx="122" cy="96" r="7" fill="var(--muted)"/><circle cx="146" cy="96" r="7" fill="var(--line-strong)"/><circle cx="170" cy="96" r="7" fill="var(--accent)"/>
        <rect x="196" y="88" width="120" height="16" rx="8" fill="var(--line)"/>
        <g font-family="ui-monospace, Menlo, monospace" font-size="17">
          <text x="120" y="166" fill="var(--accent)">def</text><text x="168" y="166" fill="var(--ink)">hello</text><text x="240" y="166" fill="var(--ink)">():</text>
          <text x="150" y="202" fill="var(--accent)">print</text><text x="212" y="202" fill="var(--ink)">(</text><text x="224" y="202" fill="var(--muted)">"you built this!"</text><text x="382" y="202" fill="var(--ink)">)</text>
          <text x="120" y="248" fill="var(--accent)">result</text><text x="196" y="248" fill="var(--ink)">=</text><text x="224" y="248" fill="var(--muted)">True</text>
        </g>
        <rect x="120" y="282" width="150" height="34" rx="17" fill="var(--accent)"/>
        <path d="M139 299l10-10 10 10-10 10z" fill="var(--surface)" transform="translate(0,-10)"/>
        <text x="172" y="304" fill="var(--surface)" font-family="Inter, sans-serif" font-size="15" font-weight="600">Run it</text>
        <rect x="330" y="150" width="180" height="150" rx="18" fill="var(--bg)" stroke="var(--line)" stroke-width="2"/>
        <path d="M360 190h36m-36 36h36m30-36h28m-28 36h28m28-18h24" stroke="var(--line-strong)" stroke-width="3" stroke-linecap="round"/>
        <path d="M396 178h12a14 14 0 0 1 0 28h-12z" fill="var(--tint)" stroke="var(--accent)" stroke-width="2"/>
        <path d="M466 178h12a14 14 0 0 1 0 28h-12z" fill="var(--surface)" stroke="var(--accent)" stroke-width="2"/>
        <circle cx="522" cy="192" r="8" fill="var(--surface)" stroke="var(--accent)" stroke-width="2"/>
        <rect x="356" y="252" width="128" height="24" rx="12" fill="var(--accent)"/>
        <text x="420" y="268" fill="var(--surface)" font-family="Inter, sans-serif" font-size="12" font-weight="600" text-anchor="middle">Circuit works</text>
        <circle cx="566" cy="236" r="30" fill="var(--accent)"/><path d="M560 224l20 12-20 12z" fill="var(--surface)"/>
        <rect x="56" y="300" width="92" height="92" rx="24" fill="#111"/><text x="102" y="356" fill="var(--surface)" font-family="ui-monospace, monospace" font-size="30" font-weight="700" text-anchor="middle">C++</text>
      </svg>`;
  }

  function homeCourseIcon(id) {
    const stroke = "currentColor";
    const icons = {
      python: `<svg viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="1.5" aria-hidden="true"><path d="M12 21c-4 0-7-3-7-7 0-5 4-9 7-9 3 0 7 4 7 9 0 4-3 7-7 7Z"/><path d="M8.5 13.5c1.2-1.2 2.3-1.2 3.5 0s2.3 1.2 3.5 0"/></svg>`,
      cpp: `<svg viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="1.5" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 8v8M8.5 10.5h7M8.5 13.5h7"/></svg>`,
      "data-structures": `<svg viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="1.5" aria-hidden="true"><circle cx="6" cy="6" r="2.4"/><circle cx="18" cy="6" r="2.4"/><circle cx="12" cy="18" r="2.4"/><path d="M8.2 7.2 10.8 16M15.8 7.2 13.2 16M8.4 6h7.2"/></svg>`,
      "digital-logic": `<svg viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="1.5" aria-hidden="true"><path d="M4 9h8M4 15h8M12 9h4a3 3 0 0 1 3 3v0a3 3 0 0 1-3 3h-4"/><circle cx="4" cy="9" r="1" fill="${stroke}"/><circle cx="4" cy="15" r="1" fill="${stroke}"/></svg>`,
      github: `<svg viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="1.5" aria-hidden="true"><path d="M8 5 4 12l4 7M16 5l4 7-4 7"/></svg>`,
    };
    return icons[id] || icons.python;
  }

  function homeCourseRow(course, index) {
    const available = course.status === "available";
    const percent = courseProgress(course);
    const meta = `${courseValue(course.lessonCount)} lessons · ${courseValue(course.totalHours)} hrs · ${escapeHtml(course.level || "Beginner")}`;
    const status = available ? (percent !== null && percent > 0 ? `${percent}% complete` : "Available") : "Coming soon";
    const titleHtml = available
      ? `<a class="home-course-title" href="#/paths/${course.id}">${escapeHtml(course.title || "Course")}</a>`
      : `<span class="home-course-title is-soon">${escapeHtml(course.title || "Course")}</span>`;
    return `<li class="home-course ${available ? "" : "is-soon"}">
      <span class="home-course-num">${String(index + 1).padStart(2, "0")}</span>
      <span class="home-course-icon" aria-hidden="true">${homeCourseIcon(course.id)}</span>
      <span class="home-course-main">
        ${titleHtml}
        <span class="home-course-desc">${escapeHtml(course.description || "")}</span>
        <span class="home-course-meta">${meta}${percent !== null && percent > 0 ? `<span class="home-course-bar" role="progressbar" aria-label="${escapeHtml(course.title || "Course")} progress" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100"><span style="width:${percent}%"></span></span>` : ""}</span>
      </span>
      <span class="home-course-status">${status}</span>
    </li>`;
  }

  function renderHome() {
    const tracks = [
      { id: "CS", title: "Computer Science", note: "From first programs to how computers think." },
      { id: "ECE", title: "Electronics & ECE", note: "Logic gates, circuits, and the ideas underneath." },
    ];
    const digitalLogic = courseById("digital-logic");
    const pythonCourse = courseById("python");
    const nextPy = pythonCourse ? currentNode(pythonCourse) : null;
    const nextDl = digitalLogic ? currentNode(digitalLogic) : null;
    const doneCount = progress.completedLessons.length;
    return `
      <section class="home-hero page-width">
        <div class="home-hero-copy">
          <h1>Start your coding adventure</h1>
          <p class="home-hero-sub">Learn to code, one small lesson at a time. Read a little, write a little, and see it run.</p>
          <p class="home-hero-cta">
            ${nextPy ? `<a class="button button-primary" href="#/lesson/python/${nextPy.id}">Start Python</a>` : `<a class="button button-primary" href="#/paths/python">Start Python</a>`}
            ${nextDl ? `<a class="hand-link" href="#/lesson/digital-logic/${nextDl.id}">Try Digital Logic</a>` : ""}
          </p>
          ${doneCount ? `<p class="home-hero-note">You have finished ${doneCount} lesson${doneCount === 1 ? "" : "s"}. Welcome back.</p>` : ""}
        </div>
        <div class="home-code" aria-hidden="true">
          <p class="home-code-file">hello.py</p>
          <pre><code><span class="syn-kw">print</span>(<span class="syn-str">"Hello, world!"</span>)

name = <span class="syn-str">"explorer"</span>
<span class="syn-kw">for</span> i <span class="syn-kw">in</span> <span class="syn-fn">range</span>(<span class="syn-num">3</span>):
    <span class="syn-kw">print</span>(<span class="syn-str">f"Chapter {i + 1}: coding"</span>)</code></pre>
        </div>
      </section>
      <section class="page-width home-world" aria-labelledby="tracks-heading">
        <h2 id="tracks-heading" class="home-section-title">Choose your world</h2>
        ${tracks.map((track) => {
          const trackCourses = courses.filter((course) => course.track === track.id);
          if (!trackCourses.length) return "";
          const offset = courses.indexOf(trackCourses[0]);
          return `<section class="home-track" aria-labelledby="track-${track.id}">
            <h3 id="track-${track.id}" class="home-track-label">${track.title}</h3>
            <p class="home-track-note">${track.note}</p>
            <ol class="home-course-list">${trackCourses.map((course) => homeCourseRow(course, courses.indexOf(course))).join("")}</ol>
          </section>`;
        }).join("")}
      </section>
      <section class="home-how page-width" aria-labelledby="how-heading">
        <h2 id="how-heading">How it works</h2>
        <ol class="home-steps">
          <li><strong>Read</strong><p>One idea per short lesson, with an example you can run.</p></li>
          <li><strong>Code</strong><p>Type in the editor on this page. Nothing to install.</p></li>
          <li><strong>Check</strong><p>Your work is tested against what it does, not how it looks.</p></li>
          <li><strong>Continue</strong><p>Finish the lesson and move on at your own pace.</p></li>
        </ol>
      </section>`;
  }


  function courseMeta(course) {
    const units = courseUnits(course);
    const projectCount = units.filter((u) => u.lessons.some((l) => l.isProject)).length
      || (course.id === "python" ? 2 : 0);
    const lessonTotal = (Array.isArray(course.lessons) ? course.lessons : []).length;
    const done = (Array.isArray(course.lessons) ? course.lessons : []).filter((l) => progress.completedLessons.includes(lessonKey(course, l))).length;
    return {
      units: units.length,
      lessons: lessonTotal,
      projects: projectCount,
      done,
      percent: lessonTotal && course.status === "available" ? Math.round((done / Math.max(1, (Array.isArray(course.lessons) ? course.lessons : []).filter((l) => l.status === "available").length)) * 100) : 0,
      started: done > 0,
      finished: course.status === "available" && done > 0 && done >= (Array.isArray(course.lessons) ? course.lessons : []).filter((l) => l.status === "available").length,
    };
  }

  function projectLessons(course) {
    return (Array.isArray(course.lessons) ? course.lessons : []).filter((l) => l.isProject);
  }

  function renderPaths() {
    const paths = courses.filter((c) => c.status === "available");
    return `
      <section class="page-width page-section">
        <div class="page-heading"><div><h1>Learning paths</h1><p>Guided sequences through a subject, from first lesson to final project.</p></div></div>
        <div class="course-grid">${paths.map(courseCard).join("") || '<p class="empty-state">No paths available yet.</p>'}</div>
      </section>`;
  }

  function renderProjects() {
    const items = courses.flatMap((course) => projectLessons(course).map((lesson) => ({ course, lesson })));
    return `
      <section class="page-width page-section">
        <div class="page-heading"><div><h1>Projects</h1><p>Build something real with what you have learned so far.</p></div></div>
        ${items.length ? `<ol class="chapter-lessons">${items.map(({ course, lesson }) => {
          const done = progress.completedLessons.includes(lessonKey(course, lesson));
          return `<li><a class="lesson-row" href="#/lesson/${course.id}/${lesson.id}"><span class="lesson-state ${done ? "is-done" : ""}" aria-hidden="true">${done ? "✓" : ""}</span><span class="lesson-main"><span class="lesson-title">${escapeHtml(lesson.title)}</span><span class="lesson-meta">${escapeHtml(course.title)} · ${done ? "Completed" : "Project"}</span></span><span class="manual-open">Open</span></a></li>`;
        }).join("")}</ol>` : '<p>No projects yet.</p>'}
      </section>`;
  }

  function renderCompletion(courseId) {
    const course = courseById(courseId);
    if (!course) return renderNotFound();
    const meta = courseMeta(course);
    const units = courseUnits(course);
    const xpEarned = (Array.isArray(course.lessons) ? course.lessons : []).filter((l) => progress.completedLessons.includes(lessonKey(course, l))).length * xpPerLesson;
    const dateText = localDateString(new Date());
    return `
      <section class="page-width page-section completion-page">
        <p class="eyebrow">Course complete</p>
        <h1>You finished ${escapeHtml(course.title || "this course")}</h1>
        <p class="completion-lede">Every required lesson is done. Certificates arrive once server-side verification is enabled; your progress is saved either way.</p>
        <div class="completion-stats">
          <div><strong>${units.length}</strong><span>units</span></div>
          <div><strong>${meta.done}</strong><span>lessons</span></div>
          <div><strong>${meta.projects}</strong><span>projects</span></div>
          <div><strong>${xpEarned} XP</strong><span>earned in this course</span></div>
          <div><strong>${escapeHtml(dateText)}</strong><span>completed</span></div>
        </div>
        <div class="completion-actions">
          <a class="button button-primary" href="#/paths/${course.id}">Review course</a>
          <a class="button button-secondary" href="#/dashboard">Return to dashboard</a>
          <a class="text-link" href="#/catalog">Explore another course</a>
        </div>
        <p class="eyebrow-note">Progress is stored ${supabase ? "in your account" : "on this device"} and survives reloads.</p>
      </section>`;
  }

  function renderProfile() {
    const started = courses.filter((c) => courseMeta(c).started);
    const finished = courses.filter((c) => courseMeta(c).finished);
    const level = getLevel();
    const badges = earnedBadges();
    return `
      <section class="page-width page-section">
        <div class="page-heading"><div><h1>Your profile</h1><p>Real activity, derived from your completed lessons.</p></div><span class="level-badge">${level.name} level</span></div>
        <div class="stats-grid">
          <article class="stat-card"><span>Total XP</span><strong>${progress.xp}</strong><small>${Math.max(0, level.next - progress.xp)} XP to the next level.</small></article>
          <article class="stat-card"><span>Lessons completed</span><strong>${progress.completedLessons.length}</strong><small>Across ${started.length} course${started.length === 1 ? "" : "s"} started.</small></article>
          <article class="stat-card"><span>Current streak</span><strong>${progress.streak} day${progress.streak === 1 ? "" : "s"}</strong><small>Complete a lesson today to keep it going.</small></article>
        </div>
        <h2 class="section-title">Achievements</h2>
        ${badges.length ? `<ul class="badge-list">${badges.map((b) => `<li><span class="badge-mark" aria-hidden="true">✓</span><span><strong>${escapeHtml(b.name)}</strong><small>${escapeHtml(b.detail)}</small></span></li>`).join("")}</ul>` : '<p>No achievements yet. Finish your first lesson to earn one.</p>'}
        <h2 class="section-title">Courses</h2>
        ${started.length ? `<div class="course-grid">${started.map(courseCard).join("")}</div>` : '<p>You have not started a course yet. <a class="text-link" href="#/catalog">Explore courses</a></p>'}
        ${finished.length ? `<p class="completion-note">Completed: ${finished.map((c) => escapeHtml(c.title)).join(", ")}</p>` : ""}
      </section>`;
  }

  function earnedBadges() {
    const badges = [];
    const pyDone = progress.completedLessons.filter((k) => k.startsWith("python:")).length;
    const dlDone = progress.completedLessons.filter((k) => k.startsWith("digital-logic:")).length;
    if (progress.completedLessons.length >= 1) badges.push({ name: "First lesson", detail: "Completed your first lesson." });
    if (pyDone + dlDone >= 1) badges.push({ name: "First exercise passed", detail: "Passed an interactive exercise." });
    const py = courseById("python");
    if (py) {
      const units = courseUnits(py);
      if (units.some((u) => u.lessons.length && u.lessons.every((l) => progress.completedLessons.includes(lessonKey(py, l))))) {
        badges.push({ name: "First unit complete", detail: "Finished every lesson in a unit." });
      }
      if (projectLessons(py).some((l) => progress.completedLessons.includes(lessonKey(py, l)))) {
        badges.push({ name: "First project", detail: "Completed a project." });
      }
      if (courseMeta(py).finished) badges.push({ name: "Python from the Ground Up", detail: "Finished the full Python course." });
    }
    const dl = courseById("digital-logic");
    if (dl && courseMeta(dl).finished) badges.push({ name: "Digital Logic", detail: "Finished the Digital Logic path." });
    return badges;
  }


  function renderCatalog() {
    const filters = [
      { id: "all", label: "All" },
      { id: "cs", label: "CS" },
      { id: "ece", label: "Electronics & ECE" },
    ];
    const levels = ["all", "Beginner", "Intermediate", "Advanced"];
    let visible = courses.filter((course) => {
      const trackOk = selectedFilter === "all" || (typeof course.track === "string" && course.track.toLowerCase() === selectedFilter);
      const levelOk = selectedLevel === "all" || (course.level || "").toLowerCase() === selectedLevel.toLowerCase();
      const q = catalogQuery.trim().toLowerCase();
      const haystack = `${course.id} ${course.title || ""} ${course.description || ""} ${course.level || ""} ${course.track || ""}`.toLowerCase();
      const queryOk = !q || haystack.includes(q);
      return trackOk && levelOk && queryOk;
    });
    if (catalogSort === "lessons") visible = [...visible].sort((a, b) => (b.lessons?.length || 0) - (a.lessons?.length || 0));
    else if (catalogSort === "progress") visible = [...visible].sort((a, b) => (courseProgress(b) ?? -1) - (courseProgress(a) ?? -1));
    else visible = [...visible].sort((a, b) => String(a.title || "").localeCompare(String(b.title || "")));
    return `
      <section class="page-width page-section">
        <div class="page-heading"><div><h1>The catalogue</h1><p>Browse practical courses across computer science and electronics.</p></div><a class="button button-secondary" href="#/dashboard">Your dashboard</a></div>
        <div class="catalog-tools">
          <label class="sr-only" for="catalog-search">Search courses</label>
          <input id="catalog-search" class="catalog-search" type="search" placeholder="Search courses" value="${escapeHtml(catalogQuery)}" data-catalog-search>
          <div class="filter-row" role="group" aria-label="Filter courses by subject" style="margin:0">
            ${filters.map((filter) => `<button class="filter-chip ${selectedFilter === filter.id ? "active" : ""}" type="button" data-action="filter" data-filter="${filter.id}" aria-pressed="${selectedFilter === filter.id}">${filter.label}</button>`).join("")}
          </div>
          <label class="sr-only" for="catalog-level">Difficulty</label>
          <select id="catalog-level" class="catalog-search" style="flex:0 1 170px" data-catalog-level>
            ${levels.map((l) => `<option value="${l}" ${selectedLevel === l ? "selected" : ""}>${l === "all" ? "Any level" : l}</option>`).join("")}
          </select>
          <label class="sr-only" for="catalog-sort">Sort</label>
          <select id="catalog-sort" class="catalog-search" style="flex:0 1 170px" data-catalog-sort>
            <option value="title" ${catalogSort === "title" ? "selected" : ""}>Title A-Z</option>
            <option value="lessons" ${catalogSort === "lessons" ? "selected" : ""}>Most lessons</option>
            <option value="progress" ${catalogSort === "progress" ? "selected" : ""}>My progress</option>
          </select>
        </div>
        <p class="results-count">${visible.length} course${visible.length === 1 ? "" : "s"}</p>
        ${visible.length ? `<div class="course-grid">${visible.map(courseCard).join("")}</div>` : `<p class="catalog-empty">No courses match your search. Try a different word or filter.</p>`}
      </section>`;
  }

  function courseUnits(path) {
    const lessons = Array.isArray(path.lessons) ? path.lessons : [];
    if (Array.isArray(path.units) && path.units.length) {
      return path.units.map((u) => ({
        id: u.id,
        title: u.title,
        lessons: u.lessonIds.map((id) => lessons.find((l) => l.id === id)).filter(Boolean),
      }));
    }
    if (path.id === "digital-logic") {
      const byDay = new Map();
      lessons.forEach((lesson) => {
        const day = Number.isFinite(lesson.day) ? lesson.day : 1;
        if (!byDay.has(day)) byDay.set(day, []);
        byDay.get(day).push(lesson);
      });
      return [...byDay.entries()].sort((a, b) => a[0] - b[0]).map(([day, ls]) => ({
        id: `day-${day}`,
        title: `Day ${day}`,
        lessons: ls,
      }));
    }
    return lessons.length ? [{ id: "all", title: null, lessons }] : [];
  }

  function renderCourseOverview(pathId) {
    const path = courseById(pathId);
    if (!path) return renderNotFound();
    const percent = completionPercent(path);
    const next = currentNode(path);
    const units = courseUnits(path);
    const allLessons = units.flatMap((u) => u.lessons);
    const availableCount = allLessons.filter((l) => l.status === "available").length;
    const doneCount = allLessons.filter((l) => progress.completedLessons.includes(lessonKey(path, l))).length;
    const isPython = path.id === "python";
    return `
      <section class="course-overview page-width">
        <header class="course-hero">
          <p class="course-hero-kicker">${escapeHtml(courseTrackLabel(path.track))}</p>
          <h1>${escapeHtml(path.title || "Course")}</h1>
          <p class="course-hero-desc">${escapeHtml(path.description || "Course details will be added soon.")}</p>
          <div class="course-hero-meta">
            <span>${units.length} chapters</span>
            <span>${allLessons.length} lessons</span>
            <span>${escapeHtml(courseValue(path.totalHours))} hours</span>
            <span>${escapeHtml(path.level || "Beginner")}</span>
          </div>
          <div class="course-hero-action">
            <div class="course-hero-progress">
              <div class="progress-label"><span>Your progress</span><span>${doneCount} of ${availableCount || allLessons.length} · ${percent}%</span></div>
              <div class="progress-track large" role="progressbar" aria-label="Course completion" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100"><span style="width:${percent}%"></span></div>
            </div>
            ${next ? `<a class="button ${isPython ? "button-primary" : "button-primary"} cdx-resume" href="#/lesson/${path.id}/${next.id}">${doneCount ? "Resume learning" : "Start learning"}</a>` : '<p class="completion-note">All available lessons complete.</p>'}
          </div>
        </header>
        <div class="chapter-list">
          ${units.map((unit, ui) => {
            const unitDone = unit.lessons.filter((l) => progress.completedLessons.includes(lessonKey(path, l))).length;
            const unitPct = unit.lessons.length ? Math.round((unitDone / unit.lessons.length) * 100) : 0;
            return `<section class="chapter" aria-labelledby="chapter-${unit.id}">
              <div class="chapter-head">
                <div>
                  ${unit.title ? `<h2 id="chapter-${unit.id}">${escapeHtml(unit.title)}</h2>` : `<h2 id="chapter-${unit.id}">Lessons</h2>`}
                  <p>${unitDone} of ${unit.lessons.length} complete</p>
                </div>
                <span class="chapter-pct">${unitPct}%</span>
              </div>
              <div class="chapter-progress"><div class="progress-track" role="progressbar" aria-label="${escapeHtml(unit.title || "Chapter")} progress" aria-valuenow="${unitPct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${unitPct}%"></span></div></div>
              <ol class="chapter-lessons">
                ${unit.lessons.map((lesson) => {
                  const done = progress.completedLessons.includes(lessonKey(path, lesson));
                  const isCurrent = next && next.id === lesson.id;
                  const isSoon = lesson.status === "coming soon";
                  const mins = Number.isFinite(lesson.minutes) ? `${lesson.minutes} min` : "";
                  const num = lesson.num || "";
                  const inner = `<span class="lesson-state ${done ? "is-done" : isCurrent ? "is-current" : isSoon ? "is-locked" : ""}" aria-hidden="true">${done ? "✓" : isSoon ? "" : ""}</span><span class="lesson-main"><span class="lesson-title">${escapeHtml(num ? `${num} ` : "")}${escapeHtml(lesson.title || "Lesson")}</span><span class="lesson-meta">${mins}${isSoon ? "Coming soon" : done ? "Completed" : isCurrent ? "Up next" : "Not started"}</span></span>`;
                  return `<li>${isSoon ? `<span class="lesson-row is-soon">${inner}</span>` : `<a class="lesson-row" href="#/lesson/${path.id}/${lesson.id}">${inner}</a>`}</li>`;
                }).join("")}
              </ol>
            </section>`;
          }).join("")}
          ${Array.isArray(path.bonusLessons) && path.bonusLessons.length ? `<section class="chapter" aria-labelledby="bonus-heading">
            <div class="chapter-head"><div><h2 id="bonus-heading">Bonus lessons</h2><p>Optional extras — not required for the certificate.</p></div></div>
            <ol class="chapter-lessons">
              ${path.bonusLessons.map((lesson) => `<li><span class="lesson-row is-soon"><span class="lesson-state" aria-hidden="true"></span><span class="lesson-main"><span class="lesson-title">${escapeHtml(lesson.title || "Bonus lesson")}</span><span class="lesson-meta">${Number.isFinite(lesson.minutes) ? `${lesson.minutes} min,` : ""} Coming soon</span></span></span></li>`).join("")}
            </ol>
          </section>` : ""}
        </div>
      </section>`;
  }


  function renderPath(pathId) {
    const path = courseById(pathId);
    if (!path) return renderNotFound();
    const percent = completionPercent(path);
    const next = currentNode(path);
    const lessons = Array.isArray(path.lessons) ? path.lessons.filter((lesson) => lesson && typeof lesson.id === "string") : [];
    const availableLessons = lessons.filter((lesson) => lesson.status === "available");
    const completedCount = availableLessons.filter((lesson) => progress.completedLessons.includes(lessonKey(path, lesson))).length;
    const lessonCount = typeof path.lessonCount === "number"
      ? path.lessonCount
      : lessons.length || courseValue(path.lessonCount);
    return `
      <section class="page-width page-section">
        <a class="back-link" href="#/">← Home</a>
        <div class="path-heading">
          <div><h1>${escapeHtml(path.title || "Course details coming soon")}</h1><p>${escapeHtml(path.description || "Course details will be added soon.")}</p></div>
          <div class="path-progress-card"><div class="progress-label"><strong>Course progress</strong><span>${completedCount} of ${availableLessons.length || escapeHtml(courseValue(path.lessonCount))} available lessons</span></div><div class="progress-track large" role="progressbar" aria-label="Course completion" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100"><span style="width:${percent}%"></span></div><p>${escapeHtml(courseCardDetails(path))}</p></div>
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
                  <div class="node-meta"><span class="badge ${state === "completed" ? "badge-complete" : state === "current" ? "badge-live" : "badge-locked"}">${state === "locked" && isComingSoon ? "Coming soon" : state}</span><span>Day ${Number.isFinite(lesson.day) ? lesson.day : "TBD"}, ${escapeHtml(type)}, ${Number.isFinite(lesson.minutes) ? lesson.minutes : "Time to be announced"} min, ${Number.isFinite(lesson.xp) ? lesson.xp : xpPerLesson} XP</span></div>
                  <h2>${escapeHtml(lesson.title || `Lesson ${index + 1}`)}</h2>
                  <p>${escapeHtml(lesson.description || "Lesson details will be added soon.")}</p>
                  ${isComingSoon
                    ? '<div class="notify-row"><span class="node-action">This lesson is not available yet.</span><button class="button button-secondary button-card" type="button" disabled>Notify me</button></div>'
                    : state === "locked"
                      ? '<span class="node-action">Complete the previous lesson to unlock</span>'
                      : `<a class="text-link" href="${href}">${state === "completed" ? "Review lesson" : "Continue lesson"} </a>`}
                </div>
              </article>`;
            }).join("") : `<div class="empty-state course-outline-notice"><h2>Lesson outline coming soon</h2><p>The Digital Logic path is listed as ${lessonCount} lessons. The lesson titles and descriptions will appear here once the course outline is added.</p></div>`}
            ${lessons.some((lesson) => lesson.status === "coming soon") ? '<p class="notify-disclaimer">Notify me sign-ups are not active yet; no email addresses are collected.</p>' : ""}
            ${Array.isArray(path.bonusLessons) && path.bonusLessons.length ? `<section class="bonus-lessons">${path.bonusLessons.map((lesson) => `<article class="bonus-lesson"><span class="badge badge-soon">Coming soon</span><h2>${escapeHtml(lesson.title || "Bonus lesson")}</h2><p>${escapeHtml(lesson.description || "Bonus lesson details will be added soon.")}</p>${Number.isFinite(lesson.minutes) ? `<p class="bonus-meta">${lesson.minutes} min</p>` : ""}</article>`).join("")}</section>` : ""}
          </div>
          <aside class="path-sidebar">
            
            <strong class="sidebar-xp">${progress.xp} XP</strong>
            <p>Each lesson is worth ${Number.isFinite(lessons[0]?.xp) ? lessons[0].xp : xpPerLesson} XP.</p>
            <div class="level-pill">${getLevel().name} level</div>
            ${next ? `<a class="button button-primary button-full" href="#/lesson/${path.id}/${next.id}">Continue path</a>` : '<p class="completion-note">All currently available lessons are complete.</p>'}
          </aside>
        </div>
      </section>`;
  }

  function shuffleIndexes(count) {
    const indexes = Array.from({ length: count }, (_, i) => i);
    for (let i = indexes.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [indexes[i], indexes[j]] = [indexes[j], indexes[i]];
    }
    return indexes;
  }

  function initTaskState(node) {
    const tasks = Array.isArray(node.tasks) ? node.tasks : [];
    taskState = { correct: {}, feedback: {}, answers: {}, orders: {}, truth: {}, gates: {}, kmap: {}, wrongRows: {} };
    tasks.forEach((task, idx) => {
      if (task.type === "mcq" && Array.isArray(task.options)) taskState.orders[idx] = shuffleIndexes(task.options.length);
      if (task.type === "truth_table") taskState.truth[idx] = Array(2 ** (task.inputs?.length || 1)).fill(null);
      if (task.type === "build") {
        const allowed = Array.isArray(task.allowedGates) && task.allowedGates.length ? task.allowedGates : ["AND", "OR", "NOT"];
        taskState.gates[idx] = [{ type: allowed[0], in1: task.inputs?.[0] || "A", in2: task.inputs?.[1] || task.inputs?.[0] || "A" }];
      }
      if (task.type === "kmap") taskState.kmap[idx] = { groups: [[]] };
    });
    const exercise = node.exercise && typeof node.exercise === "object" ? node.exercise : null;
    taskState.python = {
      code: exercise && typeof exercise.starter === "string" && exercise.starter.trim() ? exercise.starter : "# Write your solution here\n",
      output: undefined,
      error: "",
      feedback: null,
      busy: false,
    };
  }

  function readingBlocksHtml(blocks) {
    const list = Array.isArray(blocks) ? blocks : typeof blocks === "string" && blocks ? [blocks] : [];
    return list.map((block) => {
      if (typeof block === "string") return `<p>${escapeHtml(block)}</p>`;
      if (block && Array.isArray(block.list)) {
        return `<ul class="reading-list">${block.list.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
      }
      if (block && Array.isArray(block.table) && block.table.length) {
        const [head, ...rows] = block.table;
        return `<div class="reading-table-wrap"><table class="reading-table"><thead><tr>${head.map((cell) => `<th>${escapeHtml(cell)}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
      }
      return "";
    }).join("");
  }

  const TASK_TYPE_LABELS = { mcq: "Multiple choice", number: "Type the answer", truth_table: "Truth table", expression: "Type an expression", build: "Build the circuit", kmap: "K-map" };

  function truthTableHtml(task, idx, correct) {
    const vars = Array.isArray(task.inputs) ? task.inputs : ["A", "B"];
    const cells = taskState.truth[idx] || [];
    const wrongRows = taskState.wrongRows[idx] || [];
    const rows = 2 ** vars.length;
    let body = "";
    for (let row = 0; row < rows; row += 1) {
      const env = rowEnv(vars, row);
      const value = cells[row];
      body += `<tr class="${wrongRows.includes(row) ? "is-wrong-row" : ""}">${vars.map((v) => `<td>${env[v]}</td>`).join("")}<td><button type="button" class="truth-cell ${value !== null && value !== undefined ? "filled" : ""}" data-action="truth-cell" data-task="${idx}" data-row="${row}" ${correct ? "disabled" : ""} aria-label="Output for row ${vars.map((v) => `${v}=${env[v]}`).join(", ")}">${value === null || value === undefined ? "?" : value}</button></td></tr>`;
    }
    return `<div class="reading-table-wrap"><table class="reading-table truth-table"><thead><tr>${vars.map((v) => `<th>${escapeHtml(v)}</th>`).join("")}<th>F</th></tr></thead><tbody>${body}</tbody></table></div><p class="task-note">Tap a ? cell to toggle it between 0 and 1.</p>`;
  }

  function gateSources(task, gateIndex) {
    const vars = Array.isArray(task.inputs) ? task.inputs : ["A", "B"];
    const earlier = [];
    for (let k = 0; k < gateIndex; k += 1) earlier.push(`G${k + 1}`);
    return [...vars, ...earlier];
  }

  function buildTaskHtml(task, idx, correct) {
    const gates = taskState.gates[idx] || [];
    const allowed = Array.isArray(task.allowedGates) && task.allowedGates.length ? task.allowedGates : ["AND", "OR", "NOT"];
    const maxGates = Number.isFinite(task.maxGates) ? task.maxGates : 99;
    const rows = gates.map((gate, gi) => {
      const sources = gateSources(task, gi);
      const options = (selected) => sources.map((src) => `<option value="${src}" ${src === selected ? "selected" : ""}>${src}</option>`).join("");
      const in1 = sources.includes(gate.in1) ? gate.in1 : sources[0];
      const in2 = sources.includes(gate.in2) ? gate.in2 : sources[0];
      return `<div class="gate-row"><span class="gate-name">G${gi + 1}</span><label>Gate<select data-gate-select="${idx}:${gi}:type" ${correct ? "disabled" : ""}>${allowed.map((t) => `<option value="${t}" ${t === gate.type ? "selected" : ""}>${t}</option>`).join("")}</select></label><label>Input 1<select data-gate-select="${idx}:${gi}:in1" ${correct ? "disabled" : ""}>${options(in1)}</select></label>${gate.type === "NOT" ? '<span class="gate-none">1 input</span>' : `<label>Input 2<select data-gate-select="${idx}:${gi}:in2" ${correct ? "disabled" : ""}>${options(in2)}</select></label>`}<button class="button button-secondary button-small" type="button" data-action="remove-gate" data-task="${idx}" data-gate="${gi}" ${correct || gates.length <= 1 ? "disabled" : ""}>Remove</button></div>`;
    }).join("");
    return `<div class="gate-list">${rows}</div><div class="workspace-actions"><button class="button button-secondary button-small" type="button" data-action="add-gate" data-task="${idx}" ${correct || gates.length >= maxGates ? "disabled" : ""}>Add gate (${gates.length}/${maxGates})</button></div><p class="task-note">Wire gates left to right: later gates can use G1, G2… as inputs. The output F is the last gate.</p>`;
  }

  function kmapLayout(task) {
    const gray = [0, 1, 3, 2];
    if (task.vars.length === 4) {
      return { rowVals: gray, colVals: gray, rowLabel: (v) => `AB=${String(v).padStart(2, "0")}`, colLabel: (v) => `CD=${String(v).padStart(2, "0")}` };
    }
    return { rowVals: [0, 1], colVals: gray, rowLabel: (v) => `A=${v}`, colLabel: (v) => `BC=${String(v).padStart(2, "0")}` };
  }

  function kmapCellMinterm(task, rowVal, colVal) {
    return task.vars.length === 4 ? rowVal * 4 + colVal : rowVal * 4 + colVal;
  }

  function kmapGridHtml(task, idx, correct) {
    const layout = kmapLayout(task);
    const groups = taskState.kmap[idx]?.groups || [[]];
    const groupOf = {};
    groups.forEach((group, gi) => group.forEach((cell) => { if (groupOf[cell] === undefined) groupOf[cell] = gi + 1; }));
    const cellText = (cell) => {
      if ((task.dontCares || []).includes(cell)) return "X";
      if ((task.ones || []).includes(cell)) return task.pos ? "0" : "1";
      return task.pos ? "1" : "0";
    };
    const head = `<tr><th></th>${layout.colVals.map((v) => `<th>${layout.colLabel(v)}</th>`).join("")}</tr>`;
    const body = layout.rowVals.map((rowVal) => {
      const cells = layout.colVals.map((colVal) => {
        const cell = kmapCellMinterm(task, rowVal, colVal);
        const inGroup = groupOf[cell] !== undefined;
        return `<td><button type="button" class="kmap-cell ${inGroup ? "is-grouped" : ""}" data-action="kmap-cell" data-task="${idx}" data-cell="${cell}" ${correct ? "disabled" : ""} aria-label="Cell m${cell}">${cellText(cell)}${inGroup ? `<sup>${groupOf[cell]}</sup>` : ""}</button></td>`;
      }).join("");
      return `<tr><th>${layout.rowLabel(rowVal)}</th>${cells}</tr>`;
    }).join("");
    const filled = groups.filter((g) => g.length).length;
    return `<div class="reading-table-wrap"><table class="reading-table kmap-table"><thead>${head}</thead><tbody>${body}</tbody></table></div><p class="task-note">Tap cells to add them to the current group (wrap-around edges count). Groups used: ${filled}. Then type the expression below.</p><div class="workspace-actions"><button class="button button-secondary button-small" type="button" data-action="kmap-new-group" data-task="${idx}" ${correct ? "disabled" : ""}>New group</button><button class="button button-secondary button-small" type="button" data-action="kmap-undo-group" data-task="${idx}" ${correct ? "disabled" : ""}>Undo group</button><button class="button button-secondary button-small" type="button" data-action="kmap-clear" data-task="${idx}" ${correct ? "disabled" : ""}>Clear all</button></div>`;
  }

  function renderTask(task, idx) {
    const correct = Boolean(taskState.correct[idx]);
    const feedback = taskState.feedback[idx];
    const placeholder = task.type === "expression" ? "Type an expression, e.g. A.B' + C" : task.type === "kmap" ? "Type the simplified expression, e.g. AB + C" : "Type your answer";
    let control = "";
    if (task.type === "mcq" && Array.isArray(task.options)) {
      const order = taskState.orders[idx] || task.options.map((_, i) => i);
      control = `<fieldset class="mcq-options">${order.map((origIdx) => `<label class="mcq-option"><input type="radio" name="task-${idx}" value="${origIdx}" data-task-radio="${idx}" ${correct ? "disabled" : ""} ${Number(taskState.answers[idx]) === origIdx ? "checked" : ""}><span>${escapeHtml(task.options[origIdx])}</span></label>`).join("")}</fieldset>`;
    } else if (task.type === "truth_table") {
      control = truthTableHtml(task, idx, correct);
    } else if (task.type === "build") {
      control = buildTaskHtml(task, idx, correct);
    } else if (task.type === "kmap") {
      control = `${kmapGridHtml(task, idx, correct)}<label class="sr-only" for="task-answer-${idx}">Simplified expression</label><input id="task-answer-${idx}" class="task-text-input" data-task-input="${idx}" type="text" value="${escapeHtml(taskState.answers[idx] || "")}" placeholder="${placeholder}" spellcheck="false" ${correct ? "disabled" : ""}>`;
    } else {
      control = `<label class="sr-only" for="task-answer-${idx}">Your answer</label><input id="task-answer-${idx}" class="task-text-input" data-task-input="${idx}" type="text" value="${escapeHtml(taskState.answers[idx] || "")}" placeholder="${placeholder}" spellcheck="false" ${correct ? "disabled" : ""}>`;
    }
    return `
      <article class="task-card ${correct ? "is-correct-card" : ""}" aria-labelledby="task-title-${idx}">
        <div class="task-head"><span class="task-type" id="task-type-${idx}">${TASK_TYPE_LABELS[task.type] || "Task"} ${idx + 1}</span>${correct ? '<span class="task-done">Correct ✓</span>' : ""}</div>
        <p class="task-prompt" id="task-title-${idx}">${escapeHtml(task.prompt || "Answer this task.")}</p>
        ${task.hint ? `<p class="task-hint">Hint: ${escapeHtml(task.hint)}</p>` : ""}
        ${control}
        ${feedback ? `<div class="task-feedback ${feedback.ok ? "is-correct" : "is-incorrect"}" role="status">${escapeHtml(feedback.msg)}${correct && task.explanation ? `<span class="task-explanation">${escapeHtml(task.explanation)}</span>` : ""}</div>` : ""}
        ${correct ? "" : `<div class="workspace-actions"><button class="button button-primary button-small" type="button" data-action="check-task" data-task="${idx}">Check answer</button></div>`}
      </article>`;
  }

  function pythonBlocksHtml(blocks) {
    return (Array.isArray(blocks) ? blocks : []).map((block) => {
      if (typeof block === "string") return `<p>${inlineRich(block)}</p>`;
      if (block && typeof block.p === "string") return `<p>${inlineRich(block.p)}</p>`;
      if (block && Array.isArray(block.list)) {
        return `<ul class="reading-list">${block.list.map((item) => `<li>${inlineRich(item)}</li>`).join("")}</ul>`;
      }
      if (block && typeof block.code === "string") {
        return `<div class="code-block"><pre><code class="language-python">${highlightPython(block.code)}</code></pre><button class="button button-secondary button-small code-copy" type="button" data-action="copy-code">Copy</button></div>`;
      }
      if (block && typeof block.output === "string") {
        return `<p class="output-label">Output</p><pre class="output-block">${escapeHtml(block.output)}</pre>`;
      }
      if (block && Array.isArray(block.table)) {
        return readingBlocksHtml([block]);
      }
      return "";
    }).join("");
  }

  function inlineRich(text) {
    let html = escapeHtml(String(text ?? ""));
    html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    return html;
  }

  function highlightPython(code) {
    let html = escapeHtml(code);
    // strings
    html = html.replace(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g, '<span class="tok-string">$1</span>');
    // comments (whole-line and trailing)
    html = html.replace(/(^|\n)([ \t]*#.*)$/gm, '$1<span class="tok-comment">$2</span>');
    // keywords
    html = html.replace(/\b(def|return|if|elif|else|for|while|in|import|from|as|class|try|except|with|pass|break|continue|lambda|yield|raise|assert|and|or|not|is|None|True|False)\b/g, '<span class="tok-keyword">$1</span>');
    // numbers
    html = html.replace(/\b(\d+\.\d+|\d+)\b/g, '<span class="tok-number">$1</span>');
    // builtins
    html = html.replace(/\b(print|len|range|int|float|str|bool|list|dict|set|tuple|sum|min|max|abs|round|sorted|enumerate|zip|type|input|open|super|isinstance|callable)\b/g, '<span class="tok-builtin">$1</span>');
    return html;
  }

  function pythonSidebarHtml(course, currentId) {
    const lessons = Array.isArray(course.lessons) ? course.lessons : [];
    const units = Array.isArray(course.units) && course.units.length ? course.units : null;
    const completed = (id) => progress.completedLessons.includes(`${course.id}:${id}`);
    const doneCount = lessons.filter((l) => completed(l.id)).length;
    let body = "";
    if (units) {
      body = units.map((u) => {
        const unitLessons = u.lessonIds.map((id) => lessons.find((l) => l.id === id)).filter(Boolean);
        const isOpen = unitLessons.some((l) => l.id === currentId);
        return `<details class="unit-group" ${isOpen ? "open" : ""}>
          <summary>${escapeHtml(u.title)}</summary>
          <ul class="unit-lessons">
            ${unitLessons.map((l) => `<li><a href="#/lesson/${course.id}/${l.id}" class="${l.id === currentId ? "is-current" : ""} ${completed(l.id) ? "is-done" : ""}"><span class="lesson-check" aria-hidden="true">${completed(l.id) ? "✓" : ""}</span><span>${escapeHtml(l.num ? `${l.num} ` : "")}${escapeHtml(l.title)}</span></a></li>`).join("")}
          </ul>
        </details>`;
      }).join("");
    } else {
      body = `<ul class="unit-lessons">${lessons.map((l) => `<li><a href="#/lesson/${course.id}/${l.id}" class="${l.id === currentId ? "is-current" : ""} ${completed(l.id) ? "is-done" : ""}"><span>${escapeHtml(l.title)}</span></a></li>`).join("")}</ul>`;
    }
    return `<aside class="course-sidebar" aria-label="Course lessons">
      <p class="sidebar-course-title">${escapeHtml(course.title || "Course")}</p>
      <p class="sidebar-progress-text">${doneCount} of ${lessons.length} complete</p>
      <div class="progress-track" role="progressbar" aria-label="Course completion" aria-valuenow="${lessons.length ? Math.round((doneCount / lessons.length) * 100) : 0}" aria-valuemin="0" aria-valuemax="100"><span style="width:${lessons.length ? Math.round((doneCount / lessons.length) * 100) : 0}%"></span></div>
      ${body}
    </aside>`;
  }

  function pythonExerciseHtml(node, courseId) {
    const exercise = node.exercise || {};
    const state = taskState?.python || {};
    const starter = typeof exercise.starter === "string" && exercise.starter.trim() ? exercise.starter : "# Write your solution here\n";
    const codeValue = typeof state.code === "string" ? state.code : starter;
    const promptHtml = inlineRich(exercise.prompt || "Write the Python code for this exercise.");
    const lines = codeValue.split("\n").length;
    const gutter = Array.from({ length: lines }, (_, i) => i + 1).join("\n");
    return `<section class="exercise-panel" aria-labelledby="exercise-title">
      <h2 id="exercise-title">Try it yourself</h2>
      <div class="exercise-prompt">${promptHtml}</div>
      <div class="editor-shell">
        <div class="editor-toolbar">
          <span class="editor-label">main.py</span>
          <span class="editor-actions">
            <button class="button button-secondary button-small" type="button" data-action="reset-code">Reset</button>
            <button class="button button-secondary button-small" type="button" data-action="run-python" ${state.busy ? "disabled" : ""}>Run</button>
            <button class="button button-primary button-small" type="button" data-action="submit-python" ${state.busy ? "disabled" : ""}>Submit answer</button>
          </span>
        </div>
        <div class="editor-body"><div class="cm-shell" data-python-editor-host></div></div>
      <div class="output-terminal" id="python-output" role="status" aria-live="polite">
        ${state.busy ? "Running…" : state.output !== undefined ? `<pre>${escapeHtml(state.output || "")}</pre>` : '<p class="output-placeholder">Press Run to see the output here.</p>'}
        ${state.error ? `<pre class="output-error">${escapeHtml(state.error)}</pre>` : ""}
      </div>
      ${state.feedback ? `<div class="task-feedback ${state.feedback.ok ? "is-correct" : "is-incorrect"}" role="status"><pre>${escapeHtml(state.feedback.msg)}</pre></div>` : ""}
      ${state.correct ? '<p class="task-complete-note">Exercise complete. Lesson finished.</p>' : ""}
      ${exercise.hint ? `<div class="exercise-hint"><strong>Hint:</strong> <span>${inlineRich(exercise.hint)}</span></div>` : ""}
      ${exercise.expected ? `<details class="exercise-expected"><summary>Expected output</summary><pre>${escapeHtml(exercise.expected)}</pre></details>` : ""}
    </section>`;
  }

  function renderPythonLesson(path, node) {
    const index = path.lessons.findIndex((item) => item.id === node.id);
    const completed = progress.completedLessons.includes(lessonKey(path, node));
    const sections = Array.isArray(node.sections) && node.sections.length
      ? node.sections
      : [{ heading: null, blocks: node.reading || [] }];
    const drawerOpen = Boolean(taskState && taskState.syllabusOpen);
    return `
      <section class="lesson-page python-lesson">
        <div class="lesson-topbar">
          <nav class="lesson-breadcrumb" aria-label="Breadcrumb">
            <a href="#/paths/${path.id}">${escapeHtml(path.title)}</a>
            <span aria-hidden="true">/</span>
            <span>${escapeHtml(node.num || "")} ${escapeHtml(node.title || "")}</span>
          </nav>
          <div class="lesson-progress"><span>Lesson ${index + 1} of ${path.lessons.length}</span><div class="progress-track" role="progressbar" aria-label="Lesson progress" aria-valuenow="${Math.round(((index + 1) / path.lessons.length) * 100)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${Math.round(((index + 1) / path.lessons.length) * 100)}%"></span></div></div>
          <span class="topbar-actions">
            <button class="button button-secondary button-small" type="button" data-action="toggle-syllabus" aria-expanded="${drawerOpen}">Lessons</button>
            ${completed && path.lessons[index + 1] ? `<a class="button button-primary button-small" href="#/lesson/${path.id}/${path.lessons[index + 1].id}">Next lesson</a>` : completed ? `<a class="button button-primary button-small" href="#/paths/${path.id}">Back to path</a>` : '<button class="button button-secondary button-small" type="button" disabled>Next</button>'}
          </span>
        </div>
        ${drawerOpen ? `<div class="syllabus-backdrop" data-action="close-syllabus"></div><div class="syllabus-drawer" role="dialog" aria-label="Course syllabus">
          <div class="syllabus-drawer-head"><strong>${escapeHtml(path.title || "Course")}</strong><button class="syllabus-close" type="button" data-action="close-syllabus" aria-label="Close syllabus">×</button></div>
          ${pythonSidebarHtml(path, node.id)}
        </div>` : ""}
        <div class="lesson-panes python-panes">
          <section class="lesson-instructions reading-pane" aria-labelledby="lesson-title">
            <div class="reading-scroll">
              <h1 id="lesson-title">${escapeHtml(node.title || `Lesson ${index + 1}`)}</h1>
              <p class="lesson-prompt">${inlineRich(node.description || "")}</p>
              ${sections.map((sec) => `${sec.heading ? `<h2>${escapeHtml(sec.heading)}</h2>` : ""}${pythonBlocksHtml(sec.blocks)}`).join("")}
            </div>
          </section>
          <section class="lesson-workspace" aria-labelledby="workspace-title">
            ${pythonExerciseHtml(node, path.id)}
            <nav class="lesson-nav-footer" aria-label="Lesson navigation">
              ${path.lessons[index - 1] ? `<a class="button button-secondary nav-prev" href="#/lesson/${path.id}/${path.lessons[index - 1].id}">Previous lesson</a>` : "<span></span>"}
              <span class="lesson-breadcrumb">Lesson ${index + 1} of ${path.lessons.length}</span>
              ${path.lessons[index + 1] ? `<a class="button button-primary nav-next" href="#/lesson/${path.id}/${path.lessons[index + 1].id}">Next lesson</a>` : `<a class="button button-primary nav-next" href="#/paths/${path.id}">Course complete</a>`}
            </nav>
          </section>
        </div>
      </section>`;
  }


  let pythonWorker = null;
  let pythonRunSeq = 0;
  let pythonPending = null;

  function ensurePythonWorker() {
    if (pythonWorker) return pythonWorker;
    pythonWorker = new Worker(new URL("./python-runner.js", import.meta.url), { type: "module" });
    pythonWorker.onmessage = (event) => {
      const pending = pythonPending;
      if (!pending || pending.id !== event.data.id) return;
      pythonPending = null;
      clearTimeout(pending.timer);
      pending.resolve(event.data);
    };
    pythonWorker.onerror = (event) => {
      const pending = pythonPending;
      if (!pending) return;
      pythonPending = null;
      clearTimeout(pending.timer);
      pending.resolve({ ok: false, stdout: "", error: `Editor error: ${event.message || "worker failed"}`, message: "" });
    };
    return pythonWorker;
  }

  function terminatePythonWorker() {
    if (!pythonWorker) return;
    try { pythonWorker.terminate(); } catch { /* already gone */ }
    pythonWorker = null;
  }

  function runPython(code, test, mode) {
    return new Promise((resolve) => {
      const worker = ensurePythonWorker();
      const id = ++pythonRunSeq;
      if (pythonPending) {
        clearTimeout(pythonPending.timer);
        pythonPending.resolve({ ok: false, stdout: "", error: "Previous run replaced.", message: "" });
      }
      const timer = setTimeout(() => {
        if (pythonPending && pythonPending.id === id) {
          pythonPending = null;
          terminatePythonWorker();
          resolve({ ok: false, stdout: "", error: "Your code took too long and was stopped. Check for an infinite loop.", message: "" });
        }
      }, 10000);
      pythonPending = { id, resolve, timer };
      worker.postMessage({ id, code, stdin: "", mode: mode || "run", test: test || null });
    });
  }


  function mountPythonEditor() {
    const host = root.querySelector("[data-python-editor-host]");
    if (!host) return;
    const getCode = () => {
      if (cmView) return cmView.state.doc.toString();
      if (taskState && taskState.python && typeof taskState.python.code === "string") return taskState.python.code;
      return "# Write your solution here\n";
    };
    if (cmView && cmHost === host) {
      const current = cmView.state.doc.toString();
      const wanted = getCode();
      if (current !== wanted) cmView.dispatch({ changes: { from: 0, to: current.length, insert: wanted } });
      return;
    }
    if (cmView) { try { cmView.destroy(); } catch { /* gone */ } cmView = null; cmHost = null; }
    const state = EditorState.create({
      doc: getCode(),
      extensions: [
        lineNumbers(),
        highlightActiveLine(),
        drawSelection(),
        bracketMatching(),
        indentOnInput(),
        history(),
        python(),
        keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged && taskState && taskState.python) taskState.python.code = update.state.doc.toString();
        }),
      ],
    });
    cmView = new EditorView({ state, parent: host });
    cmHost = host;
  }

  function getPythonCode() {
    if (cmView) return cmView.state.doc.toString();
    const ta = root.querySelector("[data-python-editor]");
    return ta ? ta.value : (taskState?.python?.code || "");
  }

  function applySplitRatio() {
    const panes = root.querySelector(".python-panes");
    if (!panes) return;
    const ratio = progress.splitRatio || 0.45;
    panes.style.gridTemplateColumns = "minmax(0, " + (ratio * 100) + "%) minmax(0, " + ((1 - ratio) * 100) + "%)";
  }

  function initSplitDivider() {
    const panes = root.querySelector(".python-panes");
    const divider = root.querySelector("[data-split-divider]");
    if (!panes || !divider) return;
    applySplitRatio();
    const move = (clientX) => {
      const rect = panes.getBoundingClientRect();
      if (!rect.width) return;
      let ratio = (clientX - rect.left) / rect.width;
      ratio = Math.max(0.25, Math.min(0.75, ratio));
      progress.splitRatio = ratio;
      panes.style.gridTemplateColumns = "minmax(0, " + (ratio * 100) + "%) minmax(0, " + ((1 - ratio) * 100) + "%)";
      divider.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
    };
    divider.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      try { divider.setPointerCapture(event.pointerId); } catch { /* noop */ }
      document.body.classList.add("split-dragging");
      const onMove = (e) => move(e.clientX);
      const onUp = () => {
        document.body.classList.remove("split-dragging");
        divider.removeEventListener("pointermove", onMove);
        divider.removeEventListener("pointerup", onUp);
        try { saveProgress(); } catch { /* storage unavailable */ }
      };
      divider.addEventListener("pointermove", onMove);
      divider.addEventListener("pointerup", onUp);
    });
    divider.addEventListener("keydown", (event) => {
      const step = event.shiftKey ? 0.05 : 0.02;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        const nextR = Math.max(0.25, Math.min(0.75, (progress.splitRatio || 0.45) + (event.key === "ArrowRight" ? step : -step)));
        progress.splitRatio = nextR;
        applySplitRatio();
        divider.setAttribute("aria-valuenow", String(Math.round(nextR * 100)));
        try { saveProgress(); } catch { /* ignore */ }
      }
    });
  }

  async function handlePythonAction(action) {
    const route = routeInfo();
    const course = courseById(route.pathId);
    const node = course?.lessons?.find((l) => l?.id === route.nodeId);
    if (!course || !node || !node.exercise) return;
    if (!taskState) initTaskState(node);
    const code = getPythonCode();
    taskState.python.code = code;

    if (action === "reset-code") {
      const starter = node.exercise.starter && node.exercise.starter.trim() ? node.exercise.starter : "# Write your solution here\n";
      taskState.python = { code: starter, output: undefined, error: "", feedback: null, busy: false };
      render();
      return;
    }
    if (action === "run-python") {
      taskState.python.busy = true;
      taskState.python.feedback = null;
      render();
      const result = await runPython(code, null, "run");
      taskState.python.busy = false;
      taskState.python.output = result.stdout || "";
      taskState.python.error = result.error || "";
      render();
      return;
    }
    if (action === "submit-python") {
      const test = typeof pythonExerciseTests !== "undefined" ? pythonExerciseTests[node.id] : null;
      taskState.python.busy = true;
      taskState.python.feedback = null;
      taskState.python.code = code;
      render();
      const freshCode = getPythonCode();
      const result = await runPython(freshCode, test, test ? "check" : "run");
      taskState.python.busy = false;
      taskState.python.output = result.stdout || "";
      taskState.python.error = result.error || "";
      if (result.ok) {
        const msg = test && test.check === "output"
          ? "Correct. Your output matches the expected output."
          : test
            ? (result.message || "Correct.")
            : "It runs. This exercise has no automatic check yet — compare your output with the expected output above.";
        taskState.python.feedback = { ok: true, msg };
        taskState.python.correct = true;
        taskState.correct[0] = true;
        if (!progress.completedLessons.includes(lessonKey(course, node))) {
          await completeNode(course, node);
        }
      } else {
        const msg = result.error
          ? result.error
          : (result.message || "Not quite yet. Check the output and try again.");
        taskState.python.feedback = { ok: false, msg };
        taskState.python.correct = false;
      }
      render();
    }
  }


  function renderLesson(pathId, nodeId) {
    const path = courseById(pathId);
    const node = path && Array.isArray(path.lessons)
      ? path.lessons.find((item) => item?.id === nodeId)
      : null;
    if (!path || !node) return renderNotFound();
    if (path.id === "python") {
      if (activeLessonId !== node.id || !taskState) {
        activeLessonId = node.id;
        initTaskState(node);
      }
      return renderPythonLesson(path, node);
    }
    if (node.status !== "available") {
      return `<section class="page-width page-section"><div class="empty-state"><h1>${escapeHtml(node.title || "Lesson")}</h1><p>This lesson is written and will be released soon. Lessons 1–3 are available now.</p><a class="button button-primary" href="#/paths/${path.id}">Back to path</a></div></section>`;
    }
    const state = nodeState(path, node);
    if (state === "locked") return `<section class="page-width page-section"><div class="empty-state"><h1>One step at a time.</h1><p>Complete the previous lesson to unlock this activity.</p><a class="button button-primary" href="#/paths/${path.id}">Back to path</a></div></section>`;
    if (activeLessonId !== node.id || !taskState) {
      activeLessonId = node.id;
      initTaskState(node);
    }
    const index = path.lessons.findIndex((item) => item.id === node.id);
    const completed = progress.completedLessons.includes(lessonKey(path, node));
    const nextNode = path.lessons
      .slice(index + 1)
      .find((item) => item.status === "available" && !progress.completedLessons.includes(lessonKey(path, item)));
    const tasks = Array.isArray(node.tasks) ? node.tasks : [];
    const correctCount = tasks.filter((_, i) => taskState.correct[i]).length;
    const needed = Math.ceil(tasks.length * 0.7);
    const lessonDone = completed || (tasks.length > 0 && correctCount >= needed);
    const reading = readingBlocksHtml(node.reading || "The reading for this lesson is being prepared.");
    const worked = Array.isArray(node.workedExample) && node.workedExample.length
      ? `<h2>Worked example</h2>${readingBlocksHtml(node.workedExample)}`
      : "";
    return `
      <section class="lesson-page">
        <div class="lesson-topbar">
          <a class="back-link" href="#/paths/${path.id}">← ${escapeHtml(path.title)}</a>
          <div class="lesson-progress"><span>Lesson ${index + 1} of ${path.lessons.length}</span><div class="progress-track" role="progressbar" aria-label="Lesson progress" aria-valuenow="${Math.round(((index + 1) / path.lessons.length) * 100)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${Math.round(((index + 1) / path.lessons.length) * 100)}%"></span></div></div>
          ${lessonDone && nextNode ? `<a class="button button-primary" href="#/lesson/${path.id}/${nextNode.id}">Next lesson </a>` : lessonDone ? `<a class="button button-primary" href="#/paths/${path.id}">Back to path</a>` : '<button class="button button-secondary" type="button" disabled>Next</button>'}
        </div>
        <div class="lesson-panes">
          <section class="lesson-workspace" aria-labelledby="workspace-title">
            <div class="pane-heading"><h2 id="workspace-title">Your turn</h2><span class="workspace-label">${correctCount}/${tasks.length} correct</span></div>
            ${tasks.length ? tasks.map(renderTask).join("") : '<p class="workspace-note">The activity for this lesson is being prepared.</p>'}
            ${lessonDone ? `<p class="task-complete-note">Lesson complete — nice work. +${Number.isFinite(node.xp) ? node.xp : xpPerLesson} XP earned.</p>` : tasks.length ? `<p class="task-note">Answer at least ${needed} of ${tasks.length} tasks correctly (70%) to finish this lesson. Retries are free.</p>` : ""}
          </section>
          <section class="lesson-instructions reading-pane" aria-labelledby="lesson-title">
            <div class="reading-scroll">
              
              <h1 id="lesson-title">${escapeHtml(node.title || `Lesson ${index + 1}`)}</h1>
              <p class="lesson-prompt">${escapeHtml(node.description || "Lesson details will be added soon.")}</p>
              <h2>Reading</h2>
              ${reading}
              ${worked}
            </div>
            <div class="reading-footer">
              <p><strong>Recap:</strong> ${escapeHtml(node.recap || "Keep going — you are doing great.")}</p>
              <a class="lesson-hint-link" href="#/paths/${path.id}">View the full path</a>
            </div>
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
      syncBadges();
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

  function rowEnv(vars, row) {
    const env = {};
    vars.forEach((v, i) => { env[v] = (row >> (vars.length - 1 - i)) & 1; });
    return env;
  }

  function rowLabel(vars, row) {
    const env = rowEnv(vars, row);
    return vars.map((v) => `${v}=${env[v]}`).join(", ");
  }

  function tokenizeExpression(input) {
    const tokens = [];
    const s = String(input || "");
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i += 1; continue; }
      const rest = s.slice(i).toUpperCase();
      if (rest.startsWith("XNOR")) { tokens.push({ t: "op", v: "XNOR" }); i += 4; continue; }
      if (rest.startsWith("XOR")) { tokens.push({ t: "op", v: "XOR" }); i += 3; continue; }
      if (/[A-Za-z]/.test(c)) { tokens.push({ t: "var", v: c.toUpperCase() }); i += 1; continue; }
      if (c === "0" || c === "1") { tokens.push({ t: "const", v: Number(c) }); i += 1; continue; }
      if (c === "'" || c === "!" || c === "~" || c === "." || c === "*" || c === "+" || c === "(" || c === ")") {
        tokens.push({ t: c });
        i += 1;
        continue;
      }
      throw new Error(`Unexpected character “${c}”.`);
    }
    return tokens;
  }

  function parseExpression(input) {
    const tokens = tokenizeExpression(input);
    let pos = 0;
    const peek = () => tokens[pos];
    const canStartUnary = (tok) => tok && (tok.t === "var" || tok.t === "const" || tok.t === "(" || tok.t === "!" || tok.t === "~");
    function parseOr() {
      let left = parseAnd();
      while (peek() && ((peek().t === "+") || (peek().t === "op" && (peek().v === "XOR" || peek().v === "XNOR")))) {
        const op = peek().t === "+" ? "+" : peek().v;
        pos += 1;
        const right = parseAnd();
        left = { kind: "bin", op, left, right };
      }
      return left;
    }
    function parseAnd() {
      let left = parseUnary();
      for (;;) {
        const tok = peek();
        if (tok && (tok.t === "." || tok.t === "*")) {
          pos += 1;
          left = { kind: "bin", op: ".", left, right: parseUnary() };
        } else if (canStartUnary(tok)) {
          left = { kind: "bin", op: ".", left, right: parseUnary() };
        } else break;
      }
      return left;
    }
    function parseUnary() {
      const tok = peek();
      if (tok && (tok.t === "!" || tok.t === "~")) {
        pos += 1;
        return { kind: "not", expr: parseUnary() };
      }
      return parsePostfix();
    }
    function parsePostfix() {
      let expr = parsePrimary();
      while (peek() && peek().t === "'") {
        pos += 1;
        expr = { kind: "not", expr };
      }
      return expr;
    }
    function parsePrimary() {
      const tok = peek();
      if (!tok) throw new Error("That expression ended too soon.");
      if (tok.t === "var") { pos += 1; return { kind: "var", v: tok.v }; }
      if (tok.t === "const") { pos += 1; return { kind: "const", v: tok.v }; }
      if (tok.t === "(") {
        pos += 1;
        const inner = parseOr();
        if (!peek() || peek().t !== ")") throw new Error("A bracket is not closed.");
        pos += 1;
        return inner;
      }
      throw new Error("Expected a variable, 0, 1 or “(”.");
    }
    if (!tokens.length) throw new Error("Type an expression first.");
    const ast = parseOr();
    if (pos !== tokens.length) throw new Error("Something extra is left at the end.");
    return ast;
  }

  function evalAst(ast, env) {
    if (ast.kind === "var") return env[ast.v] ? 1 : 0;
    if (ast.kind === "const") return ast.v;
    if (ast.kind === "not") return evalAst(ast.expr, env) ? 0 : 1;
    const l = evalAst(ast.left, env);
    const r = evalAst(ast.right, env);
    if (ast.op === "+") return l || r ? 1 : 0;
    if (ast.op === ".") return l && r ? 1 : 0;
    if (ast.op === "XOR") return l !== r ? 1 : 0;
    if (ast.op === "XNOR") return l === r ? 1 : 0;
    return 0;
  }

  function collectVars(ast, out = new Set()) {
    if (ast.kind === "var") out.add(ast.v);
    else if (ast.kind === "not") collectVars(ast.expr, out);
    else if (ast.kind === "bin") { collectVars(ast.left, out); collectVars(ast.right, out); }
    return out;
  }

  function countLiterals(ast) {
    if (ast.kind === "var") return 1;
    if (ast.kind === "const") return 0;
    if (ast.kind === "not") return countLiterals(ast.expr);
    return countLiterals(ast.left) + countLiterals(ast.right);
  }

  function parseNotation(input) {
    const s = String(input || "").trim().replace(/^F\s*=\s*/i, "");
    const match = s.match(/^(?:Σ|sum\s*)?m\(([\d,\s]*)\)$/i) || s.match(/^(?:Π|prod\s*)?M\(([\d,\s]*)\)$/i);
    if (!match) return null;
    const isProd = /Π|prod/i.test(s.slice(0, 6)) || /^M\(/i.test(s);
    const rows = match[1].split(",").map((x) => Number(x.trim())).filter((x) => Number.isInteger(x));
    return { kind: isProd ? "prod" : "sum", rows };
  }

  function truthFromNotation(notation, vars) {
    const total = 2 ** vars.length;
    const set = new Set(notation.rows);
    return Array.from({ length: total }, (_, row) => (notation.kind === "sum" ? (set.has(row) ? 1 : 0) : (set.has(row) ? 0 : 1)));
  }

  function evaluateExpressionString(input, vars) {
    const notation = parseNotation(input);
    if (notation) return { values: truthFromNotation(notation, vars), literals: null };
    let ast;
    try {
      ast = parseExpression(input);
    } catch (error) {
      return { error: error instanceof Error ? error.message : "That expression could not be read." };
    }
    const used = collectVars(ast);
    const unknown = [...used].filter((v) => !vars.includes(v));
    if (unknown.length) return { error: `“${unknown[0]}” is not one of ${vars.join(", ")}.` };
    const total = 2 ** vars.length;
    const values = Array.from({ length: total }, (_, row) => evalAst(ast, rowEnv(vars, row)));
    return { values, literals: countLiterals(ast) };
  }

  function firstFailingRow(vars, got, want) {
    for (let row = 0; row < want.length; row += 1) {
      if (got[row] !== want[row]) return { row, got: got[row], want: want[row] };
    }
    return null;
  }

  function targetValues(task) {
    if (task.targetNotation) return truthFromNotation(task.targetNotation, task.vars);
    const evaluated = evaluateExpressionString(task.target, task.vars);
    return evaluated.values || [];
  }

  function checkExpressionCore(answer, vars, want, task) {
    if (!String(answer || "").trim()) return { ok: false, msg: "Type an expression first." };
    const got = evaluateExpressionString(answer, vars);
    if (got.error) return { ok: false, msg: `${got.error} Check your brackets and operators.` };
    const fail = firstFailingRow(vars, got.values, want);
    if (fail) return { ok: false, msg: `When ${rowLabel(vars, fail.row)} your output is ${fail.got} but should be ${fail.want}.` };
    if (task && task.mode === "minimal" && Number.isFinite(task.maxLiterals)) {
      if (got.literals === null) return { ok: false, msg: "Correct, but not fully simplified — write it as a short expression." };
      if (got.literals > task.maxLiterals) return { ok: false, msg: `Correct, but not fully simplified. You used ${got.literals} literal(s); aim for at most ${task.maxLiterals}.` };
    }
    return { ok: true, msg: "Correct." };
  }

  function normalizeNumber(value) {
    return String(value || "").replace(/\s+/g, "").replace(/^0+(?=\d)/, "");
  }

  function gateOutput(type, a, b) {
    if (type === "NOT") return a ? 0 : 1;
    if (type === "AND") return a && b ? 1 : 0;
    if (type === "OR") return a || b ? 1 : 0;
    if (type === "NAND") return a && b ? 0 : 1;
    if (type === "NOR") return a || b ? 0 : 1;
    if (type === "XOR") return a !== b ? 1 : 0;
    if (type === "XNOR") return a === b ? 1 : 0;
    return 0;
  }

  function kmapCellPosition(task, cell) {
    const vars = task.vars;
    const bits = vars.map((_, i) => (cell >> (vars.length - 1 - i)) & 1);
    const layout = kmapLayout(task);
    if (vars.length === 4) {
      const rowVal = bits[0] * 2 + bits[1];
      const colVal = bits[2] * 2 + bits[3];
      return { r: layout.rowVals.indexOf(rowVal), c: layout.colVals.indexOf(colVal) };
    }
    const rowVal = bits[0];
    const colVal = bits[1] * 2 + bits[2];
    return { r: layout.rowVals.indexOf(rowVal), c: layout.colVals.indexOf(colVal) };
  }

  function kmapValidRectangles(task) {
    const layout = kmapLayout(task);
    const rowCount = layout.rowVals.length;
    const colCount = layout.colVals.length;
    const valid = new Set();
    const segments = (count) => {
      const out = [];
      for (let start = 0; start < count; start += 1) {
        for (const size of [1, 2, 4, 8, 16]) {
          if (size > count) break;
          out.push(Array.from({ length: size }, (_, k) => (start + k) % count));
        }
      }
      return out;
    };
    for (const rows of segments(rowCount)) {
      for (const cols of segments(colCount)) {
        const cells = [];
        for (const r of rows) for (const c of cols) {
          cells.push(kmapCellMinterm(task, layout.rowVals[r], layout.colVals[c]));
        }
        valid.add(cells.slice().sort((a, b) => a - b).join(","));
      }
    }
    return valid;
  }

  function checkTaskResult(task, idx) {
    if (task.type === "mcq") {
      const selected = taskState.answers[idx];
      if (selected === undefined || selected === "") return { ok: false, msg: "Choose an option first." };
      return Number(selected) === task.answerIndex
        ? { ok: true, msg: "Correct." }
        : { ok: false, msg: "Not quite — look back at the reading and try again." };
    }
    if (task.type === "number") {
      const raw = String(taskState.answers[idx] || "");
      if (!raw.trim()) return { ok: false, msg: "Type a number first." };
      return normalizeNumber(raw) === normalizeNumber(task.answer)
        ? { ok: true, msg: "Correct." }
        : { ok: false, msg: task.hint ? `Not quite. Hint: ${task.hint}` : "Not quite — check the reading and try again." };
    }
    if (task.type === "truth_table") {
      const cells = taskState.truth[idx] || [];
      const wrong = [];
      task.outputs.forEach((want, row) => { if (cells[row] !== want) wrong.push(row); });
      taskState.wrongRows[idx] = wrong;
      return wrong.length
        ? { ok: false, msg: `Check row${wrong.length > 1 ? "s" : ""} ${wrong.map((r) => r + 1).join(", ")} — the highlighted rows still need work.` }
        : { ok: true, msg: "Correct." };
    }
    if (task.type === "expression") {
      return checkExpressionCore(taskState.answers[idx], task.vars, targetValues(task), task);
    }
    if (task.type === "build") {
      const gates = taskState.gates[idx] || [];
      const allowed = Array.isArray(task.allowedGates) ? task.allowedGates : ["AND", "OR", "NOT"];
      if (!gates.length) return { ok: false, msg: "Add at least one gate." };
      if (Number.isFinite(task.maxGates) && gates.length > task.maxGates) return { ok: false, msg: `Too many gates — the limit is ${task.maxGates}.` };
      for (const gate of gates) {
        if (!allowed.includes(gate.type)) return { ok: false, msg: `“${gate.type}” is not allowed here. Allowed: ${allowed.join(", ")}.` };
      }
      const vars = task.inputs;
      for (let row = 0; row < task.expected.length; row += 1) {
        const sources = { ...rowEnv(vars, row) };
        let output = 0;
        gates.forEach((gate, gi) => {
          const resolve = (src) => (src in sources ? sources[src] : 0);
          output = gateOutput(gate.type, resolve(gate.in1), resolve(gate.in2));
          sources[`G${gi + 1}`] = output;
        });
        if (output !== task.expected[row]) {
          return { ok: false, msg: `When ${rowLabel(vars, row)} your circuit gives ${output} but should give ${task.expected[row]}.` };
        }
      }
      return { ok: true, msg: "Correct — your circuit passes every row." };
    }
    if (task.type === "kmap") {
      const groups = (taskState.kmap[idx]?.groups || []).filter((g) => g.length);
      if (!groups.length) return { ok: false, msg: "Circle at least one group of cells first." };
      const allowedCells = new Set([...(task.ones || []), ...(task.dontCares || [])]);
      const valid = kmapValidRectangles(task);
      for (const group of groups) {
        if (!valid.has(group.slice().sort((a, b) => a - b).join(","))) {
          return { ok: false, msg: "Each group must be a rectangle of 1, 2, 4, 8 or 16 cells. Wrap-around edges are allowed." };
        }
        const bad = group.find((cell) => !allowedCells.has(cell));
        if (bad !== undefined) return { ok: false, msg: `Cell m${bad} is not a marked cell — groups can only contain 1 or X cells.` };
      }
      const covered = new Set(groups.flat());
      const missing = (task.ones || []).find((cell) => !covered.has(cell));
      if (missing !== undefined) return { ok: false, msg: `Cell m${missing} is not covered yet.` };
      if (Number.isFinite(task.minGroups) && groups.length !== task.minGroups) {
        return { ok: false, msg: groups.length > task.minGroups ? `You used ${groups.length} groups — the simplest answer needs ${task.minGroups}. Make the groups bigger.` : `Use exactly ${task.minGroups} group(s).` };
      }
      const want = evaluateExpressionString(task.answer, task.vars).values;
      return checkExpressionCore(taskState.answers[idx], task.vars, want, null);
    }
    return { ok: false, msg: "This task type is not supported yet." };
  }

  function rerenderPreservingScroll() {
    const y = window.scrollY;
    render();
    window.scrollTo(0, y);
  }

  async function checkTask(idx) {
    const route = routeInfo();
    const course = courseById(route.pathId);
    const node = course?.lessons?.find((lesson) => lesson?.id === route.nodeId);
    const tasks = Array.isArray(node?.tasks) ? node.tasks : [];
    const task = tasks[idx];
    if (!course || !node || !task || !taskState || taskState.correct[idx]) return;
    const result = checkTaskResult(task, idx);
    taskState.feedback[idx] = { msg: result.msg, ok: result.ok };
    if (result.ok) {
      taskState.correct[idx] = true;
      const correctCount = tasks.filter((_, i) => taskState.correct[i]).length;
      const needed = Math.ceil(tasks.length * 0.7);
      if (correctCount >= needed && !progress.completedLessons.includes(lessonKey(course, node))) {
        await completeNode(course, node);
      }
    }
    render();
  }


  function syncBadges() {
    const earned = earnedBadges().map((b) => b.name);
    const fresh = earned.filter((name) => !progress.badges.includes(name));
    if (fresh.length) progress.badges = [...new Set([...progress.badges, ...fresh])];
    return fresh;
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
        <div class="page-heading"><div><h1>${authProfile.name ? `Good to have you here, ${escapeHtml(authProfile.name)}.` : "Good to have you here."}</h1><p>Pick up where you left off, or find something new to explore.</p></div><span class="level-badge">${level.name} level</span></div>
        <div class="stats-grid">
          <article class="stat-card"><span>Current streak</span><strong>${streakLabel}</strong><small>Complete a lesson today to keep it going.</small></article>
          <article class="stat-card"><span>Total XP</span><strong>${progress.xp}</strong><small>${Math.max(0, level.next - progress.xp)} XP to the next level.</small></article>
          <article class="stat-card"><span>Level</span><strong>${level.name}</strong><div class="progress-track" role="progressbar" aria-label="Progress to next level" aria-valuenow="${levelProgress()}" aria-valuemin="0" aria-valuemax="100"><span style="width:${levelProgress()}%"></span></div></article>
        </div>
        <section class="weekly-goal" aria-label="Weekly learning goal">
          <div><h2>Weekly learning goal</h2><p>Study on ${weeklyGoal} days this week. Small sessions add up.</p></div>
          <div class="goal-progress"><div class="progress-label"><span>${Math.min(studyDays, weeklyGoal)} of ${weeklyGoal} days</span><span>${studyDays >= weeklyGoal ? "Goal reached" : `${weeklyGoal - studyDays} to go`}</span></div><div class="progress-track large" role="progressbar" aria-label="Weekly learning goal" aria-valuenow="${Math.min(100, Math.round((studyDays / weeklyGoal) * 100))}" aria-valuemin="0" aria-valuemax="100"><span style="width:${Math.min(100, Math.round((studyDays / weeklyGoal) * 100))}%"></span></div></div>
        </section>
        <section class="continue-section">
          <div class="section-heading"><div><h2>${next ? escapeHtml(next.title) : "Available lessons complete"}</h2></div></div>
          <article class="continue-card">
            <div><span class="course-topic">${escapeHtml(courseTrackLabel(path.track))}</span><h3>${escapeHtml(path.title || "Digital Logic")}</h3><p>${next ? escapeHtml(next.description || "Lesson details will be added soon.") : "The lesson outline will appear here when the course material is ready."}</p><div class="progress-label"><span>${(Array.isArray(path.lessons) ? path.lessons : []).filter((lesson) => progress.completedLessons.includes(lessonKey(path, lesson))).length} of ${(Array.isArray(path.lessons) ? path.lessons : []).filter((lesson) => lesson.status === "available").length} available lessons</span><span>${percent}%</span></div><div class="progress-track large" role="progressbar" aria-label="Digital Logic course completion" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100"><span style="width:${percent}%"></span></div></div>
            <a class="button button-primary" href="${next ? `#/lesson/${path.id}/${next.id}` : `#/paths/${path.id}`}">${next ? "Continue lesson" : "View path"} </a>
          </article>
        </section>
        <section class="active-courses"><div class="section-heading"><div><h2>Courses you’re working on</h2></div></div><div class="course-grid">${activeCourses.map(courseCard).join("")}</div></section>
      </section>`;
  }

  function renderPricing() {
    return `
      <section class="page-width page-section pricing-page">
        <div class="page-heading"><div><h1>Pricing details later.</h1><p>We’re focusing on the courses first. No plan or payment is needed to explore this prototype.</p></div></div>
        <div class="pricing-cards">
          <article class="pricing-card"><span class="course-topic">Start learning</span><h2>Free</h2><p>Explore the courses as they become available. No payment required.</p><a class="button button-secondary" href="#/catalog">Browse courses</a></article>
          <article class="pricing-card pro-card"><span class="course-topic">More information later</span><h2>Pricing is being planned</h2><p>We’re focusing on course content first. Plans and prices will be shared when they’re ready.</p></article>
        </div>
        <p class="pricing-footnote">No payment is collected in this prototype.</p>
      </section>`;
  }

  function renderNotFound(message = "That page isn’t here.") {
    return `<section class="page-width page-section empty-state"><h1>${escapeHtml(message)}</h1><a class="button button-primary" href="#/">Back to Substrate</a></section>`;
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
      const key = link.dataset.nav;
      const active = (key === "home" && route.page === "home")
        || (key === "catalog" && route.page === "catalog")
        || (key === "paths" && (route.page === "paths" || route.page === "path" || route.page === "lesson"))
        || (key === "projects" && route.page === "projects")
        || (key === "dashboard" && route.page === "dashboard")
        || (key === "profile" && route.page === "profile");
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    if (route.page === "home") root.innerHTML = renderHome();
    else if (route.page === "catalog") root.innerHTML = renderCatalog();
    else if (route.page === "path") root.innerHTML = renderCourseOverview(route.pathId);
    else if (route.page === "lesson") root.innerHTML = renderLesson(route.pathId, route.nodeId);
    else if (route.page === "paths") root.innerHTML = renderPaths();
    else if (route.page === "projects") root.innerHTML = renderProjects();
    else if (route.page === "profile") root.innerHTML = renderProfile();
    else if (route.page === "complete") root.innerHTML = renderCompletion(route.pathId);
    else if (route.page === "dashboard") root.innerHTML = renderDashboard();
    else if (route.page === "pricing") root.innerHTML = renderPricing();
    else if (route.page === "login" || route.page === "signup" || route.page === "forgot-password" || route.page === "reset-password") root.innerHTML = renderAuthPage(route.page);
    else root.innerHTML = renderNotFound();
    if (route.page === "lesson") {
      mountPythonEditor();
      initSplitDivider();
    }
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

    if (action === "run-python" || action === "submit-python" || action === "reset-code") {
      void handlePythonAction(action);
      return;
    }

    if (action === "copy-code") {
      const pre = button.closest(".code-block")?.querySelector("code");
      if (pre) {
        try { navigator.clipboard.writeText(pre.innerText); } catch { /* clipboard unavailable */ }
      }
      return;
    }

    if (action === "reset-split") {
      progress.splitRatio = 0.45;
      applySplitRatio();
      try { saveProgress(); } catch { /* ignore */ }
      return;
    }

    if (action === "toggle-syllabus") {
      if (!taskState) return;
      taskState.syllabusOpen = !taskState.syllabusOpen;
      render();
      return;
    }

    if (action === "close-syllabus") {
      if (!taskState) return;
      taskState.syllabusOpen = false;
      render();
      return;
    }

    if (action === "check-task") {
      void checkTask(Number(button.dataset.task));
      return;
    }

    if (action === "truth-cell") {
      const idx = Number(button.dataset.task);
      const row = Number(button.dataset.row);
      if (!taskState || taskState.correct[idx] || !taskState.truth[idx]) return;
      const next = taskState.truth[idx][row] === 1 ? 0 : 1;
      taskState.truth[idx][row] = next;
      taskState.wrongRows[idx] = (taskState.wrongRows[idx] || []).filter((r) => r !== row);
      button.textContent = String(next);
      button.classList.add("filled");
      button.closest("tr")?.classList.remove("is-wrong-row");
      return;
    }

    if (action === "add-gate") {
      const idx = Number(button.dataset.task);
      if (!taskState?.gates[idx]) return;
      const route = routeInfo();
      const task = courseById(route.pathId)?.lessons?.find((l) => l?.id === route.nodeId)?.tasks?.[idx];
      const maxGates = Number.isFinite(task?.maxGates) ? task.maxGates : 99;
      if (taskState.gates[idx].length >= maxGates) return;
      const allowed = Array.isArray(task?.allowedGates) && task.allowedGates.length ? task.allowedGates : ["AND", "OR", "NOT"];
      taskState.gates[idx].push({ type: allowed[0], in1: task?.inputs?.[0] || "A", in2: task?.inputs?.[1] || task?.inputs?.[0] || "A" });
      rerenderPreservingScroll();
      return;
    }

    if (action === "remove-gate") {
      const idx = Number(button.dataset.task);
      const gi = Number(button.dataset.gate);
      const gates = taskState?.gates[idx];
      if (!gates || gates.length <= 1) return;
      gates.splice(gi, 1);
      const route = routeInfo();
      const task = courseById(route.pathId)?.lessons?.find((l) => l?.id === route.nodeId)?.tasks?.[idx];
      const fallback = task?.inputs?.[0] || "A";
      gates.forEach((gate, j) => {
        ["in1", "in2"].forEach((field) => {
          const match = /^G(\d+)$/.exec(gate[field] || "");
          if (!match) return;
          const ref = Number(match[1]) - 1;
          if (ref === gi) gate[field] = fallback;
          else if (ref > gi) gate[field] = `G${ref}`;
          else if (ref >= j) gate[field] = fallback;
        });
      });
      rerenderPreservingScroll();
      return;
    }

    if (action === "kmap-cell") {
      const idx = Number(button.dataset.task);
      const cell = Number(button.dataset.cell);
      const state = taskState?.kmap[idx];
      if (!state || taskState.correct[idx]) return;
      if (!state.groups.length) state.groups.push([]);
      const current = state.groups[state.groups.length - 1];
      const at = current.indexOf(cell);
      if (at >= 0) current.splice(at, 1);
      else current.push(cell);
      rerenderPreservingScroll();
      return;
    }

    if (action === "kmap-new-group") {
      const idx = Number(button.dataset.task);
      const state = taskState?.kmap[idx];
      if (!state) return;
      if (state.groups.length && state.groups[state.groups.length - 1].length) state.groups.push([]);
      rerenderPreservingScroll();
      return;
    }

    if (action === "kmap-undo-group") {
      const idx = Number(button.dataset.task);
      const state = taskState?.kmap[idx];
      if (!state) return;
      if (state.groups.length > 1) state.groups.pop();
      else state.groups = [[]];
      rerenderPreservingScroll();
      return;
    }

    if (action === "kmap-clear") {
      const idx = Number(button.dataset.task);
      if (taskState?.kmap[idx]) taskState.kmap[idx].groups = [[]];
      rerenderPreservingScroll();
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
    const taskInput = event.target.closest("[data-task-input]");
    if (taskInput && taskState) taskState.answers[Number(taskInput.dataset.taskInput)] = taskInput.value;
    const pythonEditor = event.target.closest("[data-python-editor]");
    if (pythonEditor && taskState) {
      if (!taskState.python) taskState.python = {};
      taskState.python.code = pythonEditor.value;
      const gutter = root.querySelector(".editor-gutter");
      if (gutter) gutter.textContent = Array.from({ length: pythonEditor.value.split("\n").length }, (_, i) => i + 1).join("\n");
    }
    if (event.target.id === "python-editor" && event.target.scrollTop !== undefined) {
      const gutter = root.querySelector(".editor-gutter");
      if (gutter) gutter.scrollTop = event.target.scrollTop;
    }
  });

  root.addEventListener("input", (event) => {
    const search = event.target.closest("[data-catalog-search]");
    if (search) {
      catalogQuery = search.value;
      const cursor = search.selectionStart;
      root.innerHTML = renderCatalog();
      const next = root.querySelector("[data-catalog-search]");
      if (next) { next.focus(); try { next.setSelectionRange(cursor, cursor); } catch { /* ignore */ } }
    }
    const pyEd = event.target.closest("[data-python-editor]");
    if (pyEd && taskState) {
      if (!taskState.python) taskState.python = {};
      taskState.python.code = pyEd.value;
    }
  });

  root.addEventListener("change", (event) => {
    const levelSel = event.target.closest("[data-catalog-level]");
    if (levelSel) { selectedLevel = levelSel.value; root.innerHTML = renderCatalog(); return; }
    const sortSel = event.target.closest("[data-catalog-sort]");
    if (sortSel) { catalogSort = sortSel.value; root.innerHTML = renderCatalog(); return; }
    const radio = event.target.closest("[data-task-radio]");
    if (radio && taskState) {
      taskState.answers[Number(radio.dataset.taskRadio)] = Number(radio.value);
      return;
    }
    const gateSelect = event.target.closest("[data-gate-select]");
    if (gateSelect && taskState) {
      const [taskIdx, gateIdx, field] = gateSelect.dataset.gateSelect.split(":");
      const gate = taskState.gates[Number(taskIdx)]?.[Number(gateIdx)];
      if (gate) {
        gate[field] = gateSelect.value;
        if (field === "type") rerenderPreservingScroll();
      }
    }
  });

  const themeToggle = document.querySelector("#theme-toggle");
  function syncThemeToggle() {
    if (!themeToggle) return;
    const dark = document.documentElement.dataset.theme === "dark";
    themeToggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    themeToggle.setAttribute("aria-pressed", String(dark));
    themeToggle.title = dark ? "Switch to light mode" : "Switch to dark mode";
  }
  themeToggle?.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("substrate-theme", next); } catch { /* theme applies for this visit only */ }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", next === "dark" ? "#0B0C0E" : "#F5F6F7");
    syncThemeToggle();
  });
  syncThemeToggle();

  window.addEventListener("hashchange", render);
  render();
  void initializeAuth();
})();
