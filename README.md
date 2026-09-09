# Zone01 GraphQL profile

A learning project that will display an authenticated student's school data using the Zone01 GraphQL API.

## Current state

The app uses plain HTML, CSS, and JavaScript modules with no package dependencies or build step. Login accepts a username or email and password, requests a JWT using Basic authentication, then fetches the student's ID and username using a Bearer-authenticated GraphQL query. XP, audits, and charts remain placeholders.

The JWT is kept in browser session storage so refreshes preserve login in that tab. If storage is unavailable, the app uses memory until refresh. Passwords are never stored. Logout clears the session and profile. Expired or rejected tokens return the user to login; other profile request failures offer a retry. JWT decoding only reads expiry; the school API validates authorization.

## Run locally

From the project directory, with Python 3 installed:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open <http://localhost:8000>. Stop the server with Ctrl+C. Use a local HTTP server rather than opening `index.html` directly because the application uses JavaScript modules.

## Files

- `index.html`: login and profile screen structure.
- `src/styles.css`: shared styles and responsive layout.
- `src/main.js`: application entry point.
- `src/config.js`: public signin and GraphQL endpoint addresses.
- `src/api.js`: signin and GraphQL requests with error handling.
- `src/session.js`: session storage and JWT expiry reading.

## Verify authentication

Run the mocked API and session checks with Node.js 22 or later:

```sh
node --test tests/auth.test.mjs
```

In the browser, verify username login, email login, incorrect credentials, refresh, logout, and an offline profile request. These automated checks do not verify the live school service or browser CORS behavior. Use your own credentials in the local app, not in source code or chat.

## Implementation order

1. Explore the platform schema and confirm the fields and filters needed.
2. Implement username/email login, JWT session handling, and logout — implemented; live login verification remains.
3. Add a GraphQL request helper with network and GraphQL error handling — implemented.
4. Query user information, XP, and audits using normal queries, arguments, and nesting.
5. Validate statistics against the school platform.
6. Render the profile and two SVG charts: cumulative XP over time and XP by project.
7. Add loading, empty, and error states; check accessibility and mobile layouts.
8. Test the full flow and deploy the static site.

Never commit passwords or JWTs. The addresses in `src/config.js` are public and do not grant access to user data.
