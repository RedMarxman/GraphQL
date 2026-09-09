// Authentication will be connected in the next implementation step.
const loginForm = document.querySelector("#login-form");

loginForm.addEventListener("submit", (event) => {
  // Prevent a native form submission from putting credentials into the URL.
  event.preventDefault();
});
