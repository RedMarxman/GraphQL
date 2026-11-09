import { AuthenticationError, fetchUser, signIn, fetchTotalXP, fetchXPTransactions } from "./api.js";
import { clearSession, readSession, saveSession, tokenExpiry } from "./session.js";

const loginForm = document.querySelector("#login-form");
const identifier = document.querySelector("#identifier");
const password = document.querySelector("#password");
const loginButton = loginForm.querySelector("button");
const loginStatus = document.querySelector("#login-status");
const loginView = document.querySelector("#login-view");
const profileView = document.querySelector("#profile-view");
const profileStatus = document.querySelector("#profile-status");
const userSummary = document.querySelector("#user-summary");
const xpSummary = document.querySelector("#xp-summary");
const auditSummary = document.querySelector("#audit-summary");
const retryButton = document.querySelector("#retry-profile");
let expiryTimer;
let revision = 0;

function setBusy(busy) {
  loginForm.setAttribute("aria-busy", String(busy));
  loginButton.disabled = busy;
  identifier.disabled = busy;
  password.disabled = busy;
  loginButton.textContent = busy ? "Signing in…" : "Sign in";
}

function endSession(message = "You have been logged out.") {
  revision += 1;
  clearTimeout(expiryTimer);
  clearSession();
  loginForm.reset();
  setBusy(false);
  profileView.hidden = true;
  loginView.hidden = false;
  userSummary.textContent = "Not loaded";
  profileStatus.textContent = "";
  retryButton.hidden = true;
  loginStatus.textContent = message;
  identifier.focus();
}

function watchExpiry(token) {
  clearTimeout(expiryTimer);
  const remaining = tokenExpiry(token) - Date.now();
  if (remaining <= 0) {
    endSession("Your session has expired. Please sign in again.");
    return false;
  }
  expiryTimer = setTimeout(() => watchExpiry(token), Math.min(remaining, 2147483647));
  return true;
}

function groupXPByDate(transactions) {
  const totals = new Map();

  for (const transaction of transactions) {
    const date = new Date(transaction.createdAt).toISOString().slice(0, 10);
    totals.set(date, (totals.get(date) ?? 0) + transaction.amount);
  }

  return [...totals].map(([date, amount]) => ({ date, amount }));
}

function groupProjectXP(transactions) {
  const totals = new Map();

  for (const transaction of transactions) {
    if (transaction.object?.type !== "project") continue;

    const name = transaction.object.name ?? "Unknown project";
    totals.set(name, (totals.get(name) ?? 0) + transaction.amount);
  }

  return [...totals].map(([name, amount]) => ({ name, amount }));
}

async function showProfile(token) {
  if (!watchExpiry(token)) return;
  const currentRevision = ++revision;
  loginView.hidden = true;
  profileView.hidden = false;
  profileStatus.textContent = "Loading your profile…";
  retryButton.hidden = true;
  document.querySelector("#profile-title").focus();
  try {
    const user = await fetchUser(token);
    const totalXP = await fetchTotalXP(token, user.id);
    const transactions = await fetchXPTransactions(token, user.id);
    const dailyXP = groupXPByDate(transactions);
    const projectXP = groupProjectXP(transactions);
    if (currentRevision !== revision) return;
    console.log("Daily XP:", dailyXP);
    console.log("Project XP:", projectXP);
    userSummary.textContent = `${user.login} · ID: ${user.id}`;
    xpSummary.textContent = totalXP.toLocaleString();
    auditSummary.textContent =
  `Ratio: ${user.auditRatio.toFixed(2)} · Given: ${user.totalUp.toLocaleString()} · Received: ${user.totalDown.toLocaleString()}`;
    profileStatus.textContent = "";
  } catch (error) {
    if (currentRevision !== revision) return;
    if (error instanceof AuthenticationError) endSession(error.message);
    else {
      profileStatus.textContent = error.message;
      retryButton.hidden = false;
    }
  }
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (loginButton.disabled) return;
  const login = identifier.value.trim();
  if (!login || login.includes(":")) {
    loginStatus.textContent = "Enter a valid username or email without a colon.";
    identifier.focus();
    return;
  }
  setBusy(true);
  loginStatus.textContent = "Signing in…";
  try {
    const token = await signIn(login, password.value);
    password.value = "";
    if (!watchExpiry(token)) return;
    saveSession(token);
    await showProfile(token);
  } catch (error) {
    password.value = "";
    loginStatus.textContent = error.message;
  } finally {
    setBusy(false);
  }
});

document.querySelector("#logout-button").addEventListener("click", () => endSession());
retryButton.addEventListener("click", () => {
  const token = readSession();
  if (token) showProfile(token);
  else endSession("Please sign in again.");
});

setBusy(false);
const token = readSession();
if (token) showProfile(token);
