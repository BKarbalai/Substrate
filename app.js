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

  function bannerStars(offset) {
    const pts = [[18, 22], [52, 48], [86, 16], [120, 40], [152, 24], [184, 52], [220, 20], [252, 44], [286, 26], [318, 48], [44, 66], [232, 70], [296, 76], [104, 72], [164, 62]];
    return pts.map(([x, y], i) => `<rect x="${x + offset}" y="${y}" width="4" height="4" fill="#ffffff" opacity="${i % 3 === 0 ? "0.95" : "0.55"}"/>`).join("");
  }

  function bannerGround(y, color, color2, color3) {
    return `<g>
      <rect x="0" y="${y}" width="320" height="${104 - y + 8}" fill="${color}"/>
      <rect x="0" y="${y + 10}" width="320" height="8" fill="${color2}"/>
      <rect x="0" y="${y + 26}" width="320" height="6" fill="${color3}" opacity="0.8"/>
      <rect x="16" y="${y + 6}" width="28" height="6" fill="${color2}"/><rect x="120" y="${y + 14}" width="36" height="6" fill="${color2}"/><rect x="248" y="${y + 4}" width="30" height="6" fill="${color2}"/>
    </g>`;
  }

  function bannerMountains(seed, palette) {
    const p = palette;
    const base = 72;
    const jag = (off, h1, h2, h3) => [
      [0, base], [28, base - h2], [56, base], [84, base - h1], [112, base], [140, base - h3], [168, base],
      [196, base - h2], [224, base], [252, base - h1], [280, base], [308, base - h3], [320, base],
    ].map(([x, y]) => `${x + off},${y}`).join(" ");
    return `<polygon points="${jag(seed, 26, 14, 20)}" fill="${p.far}" opacity="0.75"/><polygon points="${jag(seed + 16, 38, 22, 30)}" fill="${p.near}"/>`;
  }

  function courseBanner(id) {
    const S = (inner) => `<svg class="course-banner-svg" viewBox="0 0 320 104" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inner}</svg>`;
    if (id === "python") {
      return S(`
        <rect width="320" height="104" fill="#79c7f2"/>
        <rect x="0" y="34" width="320" height="14" fill="#bfe9ff"/><rect x="0" y="52" width="320" height="10" fill="#9ad8f7"/>
        <circle cx="282" cy="18" r="11" fill="#fff3a6"/><rect x="20" y="10" width="44" height="10" fill="#ffffff"/><rect x="30" y="18" width="24" height="8" fill="#ffffff"/>
        <rect x="196" y="8" width="52" height="10" fill="#ffffff"/><rect x="206" y="16" width="32" height="8" fill="#ffffff"/>
        ${bannerGround(64, "#3fae5a", "#55c873", "#2f8f49")}
        <rect x="36" y="40" width="8" height="26" fill="#8a5a33"/><circle cx="40" cy="34" r="14" fill="#2f8f49"/><circle cx="28" cy="42" r="9" fill="#55c873"/><circle cx="52" cy="42" r="9" fill="#55c873"/>
        <rect x="120" y="46" width="7" height="20" fill="#8a5a33"/><circle cx="124" cy="41" r="11" fill="#2f8f49"/>
        <rect x="268" y="44" width="8" height="22" fill="#8a5a33"/><circle cx="272" cy="38" r="12" fill="#2f8f49"/>
        <rect x="176" y="74" width="10" height="16" fill="#e86a8a"/><rect x="172" y="70" width="18" height="8" fill="#f28ba8"/>
        <rect x="84" y="82" width="8" height="12" fill="#f2b84b"/><rect x="222" y="86" width="16" height="8" fill="#ffffff"/>
        <g transform="translate(150 58)"><path d="M4 26 C-14 18 -18 2 -6 -4 C2 -8 12 -6 16 -12 C22 -20 34 -16 34 -6 L34 2 C34 8 30 10 24 10 L12 10 C8 10 6 12 6 16 L22 16 C26 16 28 18 28 22 C28 30 22 34 14 34 L4 34 Z" fill="#3776ab"/><circle cx="10" cy="6" r="3" fill="#fff"/><path d="M34 44 C52 36 56 20 44 14 C36 10 26 12 22 18 C16 26 4 22 4 32 L4 40 C4 46 8 48 14 48 L26 48 C30 48 32 46 32 42 L16 42 C12 42 10 40 10 36 C10 28 16 24 24 24 L34 24 Z" fill="#ffd43b" transform="translate(0 -8)"/><circle cx="28" cy="32" r="3" fill="#fff"/></g>`);
    }
    if (id === "cpp") {
      return S(`
        <rect width="320" height="104" fill="#1b2a6b"/>
        ${bannerStars(0)}
        <rect x="0" y="30" width="320" height="10" fill="#2b4390"/><rect x="0" y="44" width="320" height="8" fill="#22376e"/>
        <circle cx="264" cy="20" r="12" fill="#eef3ff"/><circle cx="259" cy="17" r="3" fill="#b9c8ee"/><circle cx="268" cy="23" r="2" fill="#b9c8ee"/>
        ${bannerMountains(0, { far: "#3b5bb5", near: "#16235c" })}
        ${bannerGround(76, "#101b45", "#1c2f6e", "#0b1433")}
        <polygon points="40,78 74,44 108,78" fill="#2b4390"/><polygon points="196,80 238,36 280,80" fill="#33489c"/>
        <rect x="140" y="56" width="64" height="30" rx="4" fill="#0d1a4a" stroke="#5b7fe0" stroke-width="3"/>
        <text x="172" y="78" fill="#a9c6ff" font-family="ui-monospace, monospace" font-size="17" font-weight="700" text-anchor="middle">C++</text>
        <rect x="52" y="88" width="10" height="10" fill="#7ee0ff"/><rect x="262" y="92" width="10" height="10" fill="#7ee0ff"/>`);
    }
    if (id === "data-structures") {
      return S(`
        <rect width="320" height="104" fill="#5b4db8"/>
        <rect width="320" height="104" fill="#7c6ee0"/>
        <rect x="0" y="0" width="160" height="104" fill="#6558c9"/>
        <rect x="24" y="8" width="20" height="88" fill="#7c6ee0"/><rect x="276" y="8" width="20" height="88" fill="#7c6ee0"/>
        <rect x="24" y="8" width="272" height="12" fill="#8b7fe8"/><rect x="24" y="84" width="272" height="12" fill="#8b7fe8"/>
        ${bannerStars(8)}
        <g fill="none" stroke="#b9aef5" stroke-width="3"><path d="M70 52h54M196 52h54M124 52v-16M128 68v16"/></g>
        <circle cx="70" cy="52" r="13" fill="#cabffa" stroke="#3d2f8f" stroke-width="3"/><circle cx="128" cy="52" r="13" fill="#e6e1ff" stroke="#3d2f8f" stroke-width="3"/><circle cx="262" cy="52" r="13" fill="#cabffa" stroke="#3d2f8f" stroke-width="3"/>
        <circle cx="126" cy="36" r="9" fill="#ffffff" stroke="#8b7fe8" stroke-width="2"/><circle cx="126" cy="68" r="9" fill="#ffffff" stroke="#8b7fe8" stroke-width="2"/><circle cx="196" cy="36" r="9" fill="#ffffff" stroke="#8b7fe8" stroke-width="2"/><circle cx="196" cy="68" r="9" fill="#ffffff" stroke="#8b7fe8" stroke-width="2"/>
        <path d="M120 30l6-6 6 6" fill="none" stroke="#3d2f8f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`);
    }
    if (id === "digital-logic") {
      return S(`
        <rect width="320" height="104" fill="#0b3b36"/>
        <rect x="0" y="0" width="320" height="104" fill="#0e4a43"/>
        <rect x="0" y="62" width="320" height="42" fill="#08302b"/>
        <g stroke="#2dd4bf" stroke-width="3" fill="none"><path d="M36 78h52M36 92h38M124 78h52M124 92h38M212 78h52M212 92h38"/></g>
        <path d="M88 62h14a14 14 0 0 1 0 28H88z" fill="#99f6e4" stroke="#14b8a6" stroke-width="3"/>
        <path d="M176 62h14a14 14 0 0 1 0 28h-14z" fill="#5eead4" stroke="#14b8a6" stroke-width="3"/>
        <circle cx="268" cy="76" r="14" fill="#ccfbf1" stroke="#14b8a6" stroke-width="3"/>
        <circle cx="36" cy="78" r="5" fill="#2dd4bf"/><circle cx="36" cy="92" r="5" fill="#2dd4bf"/><circle cx="264" cy="76" r="5" fill="#0b3b36"/>
        <rect x="120" y="14" width="80" height="12" fill="#134e4a"/><rect x="132" y="22" width="56" height="8" fill="#134e4a"/>
        <rect x="40" y="20" width="8" height="8" fill="#5eead4"/><rect x="272" y="30" width="8" height="8" fill="#5eead4"/>
        <path d="M60 48h44M60 56h28M60 64h20" stroke="#115e59" stroke-width="5" stroke-linecap="round"/>`);
    }
    // github default
    return S(`
      <rect width="320" height="104" fill="#0d1117"/>
      <rect width="320" height="104" fill="#161b22"/>
      <circle cx="252" cy="20" r="3" fill="#58a6ff"/><circle cx="288" cy="44" r="2" fill="#58a6ff"/>
      <rect x="0" y="88" width="320" height="16" fill="#0d1117"/>
      <g fill="none" stroke="#58a6ff" stroke-width="3"><path d="M36 34h56M36 52h40M228 34h56M228 52h40"/></g>
      <circle cx="36" cy="34" r="8" fill="#0d1117" stroke="#58a6ff" stroke-width="3"/><circle cx="92" cy="34" r="8" fill="#0d1117" stroke="#58a6ff" stroke-width="3"/>
      <circle cx="36" cy="52" r="8" fill="#0d1117" stroke="#58a6ff" stroke-width="3"/><circle cx="76" cy="52" r="8" fill="#0d1117" stroke="#58a6ff" stroke-width="3"/>
      <circle cx="228" cy="34" r="8" fill="#0d1117" stroke="#58a6ff" stroke-width="3"/><circle cx="284" cy="34" r="8" fill="#0d1117" stroke="#58a6ff" stroke-width="3"/>
      <circle cx="228" cy="52" r="8" fill="#0d1117" stroke="#58a6ff" stroke-width="3"/><circle cx="268" cy="52" r="8" fill="#0d1117" stroke="#58a6ff" stroke-width="3"/>
      <rect x="126" y="18" width="68" height="68" rx="10" fill="#010409" stroke="#30363d" stroke-width="2"/>
      <g transform="translate(160 52) scale(1.7) translate(-12 -12)"><path fill="#ffffff" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></g>`);
  }

  function courseArtwork(courseId) {
    const safeId = typeof courseId === "string" ? courseId : "course";
    return `<div class="course-banner course-banner-${escapeHtml(safeId)}">${courseBanner(safeId)}</div>`;
  }

  function courseCard(course) {
    if (!course || typeof course !== "object") return "";
    const percent = courseProgress(course);
    const available = course.status === "available";
    const href = available ? `#/paths/${course.id}` : "#/catalog";
    const startText = available ? (percent ? "Continue" : "View path") : "Coming soon";
    const title = typeof course.title === "string" && course.title ? course.title : "Course details coming soon";
    const courseNumber = Math.max(1, courses.indexOf(course) + 1);
    const level = (course.level || "Beginner").toUpperCase();
    const levelBars = [3, 6, 9, 12].filter((h) => (level.includes("ADVANCED") ? h <= 12 : level.includes("INTERMEDIATE") ? h <= 9 : h <= 6)).map((h) => `<span style="height:${h}px"></span>`).join("");
    const footerLeft = `<span class="course-level-pill"><span class="level-bars" aria-hidden="true">${levelBars}</span>${escapeHtml(level)}</span>`;
    const footerRight = percent !== null
      ? (percent >= 100
        ? '<span class="course-done"><span class="done-check" aria-hidden="true">✓</span>' + percent + '%</span>'
        : (available ? '' : ''))
      : "";
    const footer = `<div class="course-card-footer">${footerLeft}${footerRight}</div>`;
    return `
      <article class="course-card journey-card codedex-card ${available ? "course-available" : ""}">
        ${courseArtwork(course.id)}
        <div class="codedex-card-copy journey-card-copy">
          <div class="course-card-kicker codedex-kicker"><span>Course ${courseNumber}</span>${available ? "" : '<span class="badge badge-soon">Coming soon</span>'}</div>
          <h3>${escapeHtml(title)}</h3>
          <p class="codedex-desc">${escapeHtml(course.description || "Course details will be added soon.")}</p>
          ${footer}
          ${available
            ? `<a class="text-link codedex-open" href="${href}">${startText} <span aria-hidden="true">→</span></a>`
            : ""}
        </div>
      </article>`;
  }
  function heroArtwork() {
    return `
      <svg viewBox="0 0 640 440" role="img" aria-labelledby="hero-art-title">
        <title id="hero-art-title">A friendly code editor with a working circuit preview</title>
        <circle cx="520" cy="80" r="130" fill="#dbeafe"/>
        <circle cx="120" cy="360" r="110" fill="#e0e7ff"/>
        <rect x="90" y="70" width="460" height="300" rx="24" fill="#ffffff" stroke="#e5e5ea" stroke-width="2"/>
        <rect x="90" y="70" width="460" height="52" rx="24" fill="#f5f5f7"/>
        <rect x="90" y="98" width="460" height="24" fill="#f5f5f7"/>
        <circle cx="122" cy="96" r="7" fill="#ff5f57"/><circle cx="146" cy="96" r="7" fill="#febc2e"/><circle cx="170" cy="96" r="7" fill="#28c840"/>
        <rect x="196" y="88" width="120" height="16" rx="8" fill="#e5e5ea"/>
        <g font-family="ui-monospace, Menlo, monospace" font-size="17">
          <text x="120" y="166" fill="#7c3aed">def</text><text x="168" y="166" fill="#1d1d1f">hello</text><text x="240" y="166" fill="#1d1d1f">():</text>
          <text x="150" y="202" fill="#0071e3">print</text><text x="212" y="202" fill="#1d1d1f">(</text><text x="224" y="202" fill="#e93d82">"you built this!"</text><text x="382" y="202" fill="#1d1d1f">)</text>
          <text x="120" y="248" fill="#0f766e">result</text><text x="196" y="248" fill="#1d1d1f">=</text><text x="224" y="248" fill="#f59e0b">True</text>
        </g>
        <rect x="120" y="282" width="150" height="34" rx="17" fill="#0071e3"/>
        <path d="M139 299l10-10 10 10-10 10z" fill="#fff" transform="translate(0,-10)"/>
        <text x="172" y="304" fill="#fff" font-family="Inter, sans-serif" font-size="15" font-weight="600">Run it</text>
        <rect x="330" y="150" width="180" height="150" rx="18" fill="#f0fdf9" stroke="#ccfbf1" stroke-width="2"/>
        <path d="M360 190h36m-36 36h36m30-36h28m-28 36h28m28-18h24" stroke="#5eead4" stroke-width="3" stroke-linecap="round"/>
        <path d="M396 178h12a14 14 0 0 1 0 28h-12z" fill="#ccfbf1" stroke="#0f766e" stroke-width="2"/>
        <path d="M466 178h12a14 14 0 0 1 0 28h-12z" fill="#99f6e4" stroke="#0f766e" stroke-width="2"/>
        <circle cx="522" cy="192" r="8" fill="#fff" stroke="#0f766e" stroke-width="2"/>
        <rect x="356" y="252" width="128" height="24" rx="12" fill="#0f766e"/>
        <text x="420" y="268" fill="#fff" font-family="Inter, sans-serif" font-size="12" font-weight="600" text-anchor="middle">Circuit works</text>
        <circle cx="566" cy="236" r="30" fill="#0071e3"/><path d="M560 224l20 12-20 12z" fill="#fff"/>
        <rect x="56" y="300" width="92" height="92" rx="24" fill="#111"/><text x="102" y="356" fill="#fff" font-family="ui-monospace, monospace" font-size="30" font-weight="700" text-anchor="middle">C++</text>
      </svg>`;
  }

  function renderHome() {
    const tracks = [
      { id: "CS", title: "Computer Science", note: "From first programs to how computers think." },
      { id: "ECE", title: "Electronics & ECE", note: "Explore logic gates, circuits, and how computers think." },
    ];
    return `
      <section class="hero-banner page-width">
        <div class="hero-copy">
          <p class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span>Learn by making</p>
          <h1>Learn to code and build <span class="gradient-text">real things</span></h1>
          <p class="hero-description">Friendly, hands-on lessons that take you from your first line of code to circuits that actually work. No experience needed.</p>
          <a class="button button-primary hero-cta" href="#/paths/digital-logic">Start learning free <span aria-hidden="true">→</span></a>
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
    const availableLessons = lessons.filter((lesson) => lesson.status === "available");
    const completedCount = availableLessons.filter((lesson) => progress.completedLessons.includes(lessonKey(path, lesson))).length;
    const lessonCount = typeof path.lessonCount === "number"
      ? path.lessonCount
      : lessons.length || courseValue(path.lessonCount);
    return `
      <section class="page-width page-section">
        <a class="back-link" href="#/">← Home</a>
        <div class="path-heading">
          <div><p class="eyebrow">${escapeHtml(courseTrackLabel(path.track))} / Learning path</p><h1>${escapeHtml(path.title || "Course details coming soon")}</h1><p>${escapeHtml(path.description || "Course details will be added soon.")}</p></div>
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
            ${Array.isArray(path.bonusLessons) && path.bonusLessons.length ? `<section class="bonus-lessons"><p class="eyebrow">Bonus lessons · separate from the ${escapeHtml(courseValue(path.lessonCount))}</p>${path.bonusLessons.map((lesson) => `<article class="bonus-lesson"><span class="badge badge-soon">Coming soon</span><h2>${escapeHtml(lesson.title || "Bonus lesson")}</h2><p>${escapeHtml(lesson.description || "Bonus lesson details will be added soon.")}</p>${Number.isFinite(lesson.minutes) ? `<p class="bonus-meta">${lesson.minutes} min</p>` : ""}</article>`).join("")}</section>` : ""}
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

  function renderLesson(pathId, nodeId) {
    const path = courseById(pathId);
    const node = path && Array.isArray(path.lessons)
      ? path.lessons.find((item) => item?.id === nodeId)
      : null;
    if (!path || !node) return renderNotFound();
    if (node.status !== "available") {
      return `<section class="page-width page-section"><div class="empty-state"><p class="eyebrow">Coming soon</p><h1>${escapeHtml(node.title || "Lesson")}</h1><p>This lesson is written and will be released soon. Lessons 1–3 are available now.</p><a class="button button-primary" href="#/paths/${path.id}">Back to path</a></div></section>`;
    }
    const state = nodeState(path, node);
    if (state === "locked") return `<section class="page-width page-section"><div class="empty-state"><p class="eyebrow">Lesson locked</p><h1>One step at a time.</h1><p>Complete the previous lesson to unlock this activity.</p><a class="button button-primary" href="#/paths/${path.id}">Back to path</a></div></section>`;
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
          ${lessonDone && nextNode ? `<a class="button button-primary" href="#/lesson/${path.id}/${nextNode.id}">Next lesson <span aria-hidden="true">→</span></a>` : lessonDone ? `<a class="button button-primary" href="#/paths/${path.id}">Back to path</a>` : '<button class="button button-secondary" type="button" disabled>Next</button>'}
        </div>
        <div class="lesson-panes">
          <section class="lesson-workspace" aria-labelledby="workspace-title">
            <div class="pane-heading"><h2 id="workspace-title">Your turn</h2><span class="workspace-label">${correctCount}/${tasks.length} correct</span></div>
            ${tasks.length ? tasks.map(renderTask).join("") : '<p class="workspace-note">The activity for this lesson is being prepared.</p>'}
            ${lessonDone ? `<p class="task-complete-note">Lesson complete — nice work. +${Number.isFinite(node.xp) ? node.xp : xpPerLesson} XP earned.</p>` : tasks.length ? `<p class="task-note">Answer at least ${needed} of ${tasks.length} tasks correctly (70%) to finish this lesson. Retries are free.</p>` : ""}
          </section>
          <section class="lesson-instructions reading-pane" aria-labelledby="lesson-title">
            <div class="reading-scroll">
              <p class="eyebrow">Day ${Number.isFinite(node.day) ? node.day : "TBD"} · ${escapeHtml(node.type || "Lesson")} · ${Number.isFinite(node.minutes) ? node.minutes : "Time to be announced"} min · ${Number.isFinite(node.xp) ? node.xp : xpPerLesson} XP</p>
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
            <div><span class="course-topic">${escapeHtml(courseTrackLabel(path.track))}</span><h3>${escapeHtml(path.title || "Digital Logic")}</h3><p>${next ? escapeHtml(next.description || "Lesson details will be added soon.") : "The lesson outline will appear here when the course material is ready."}</p><div class="progress-label"><span>${(Array.isArray(path.lessons) ? path.lessons : []).filter((lesson) => progress.completedLessons.includes(lessonKey(path, lesson))).length} of ${(Array.isArray(path.lessons) ? path.lessons : []).filter((lesson) => lesson.status === "available").length} available lessons</span><span>${percent}%</span></div><div class="progress-track large" role="progressbar" aria-label="Digital Logic course completion" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100"><span style="width:${percent}%"></span></div></div>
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
  });

  root.addEventListener("change", (event) => {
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
    if (meta) meta.setAttribute("content", next === "dark" ? "#161617" : "#f5f5f7");
    syncThemeToggle();
  });
  syncThemeToggle();

  window.addEventListener("hashchange", render);
  render();
  void initializeAuth();
})();
