# Zone01 GraphQL profile

A learning project that will display an authenticated student's school data using the Zone01 GraphQL API.

## Current state

The foundation uses plain HTML, CSS, and JavaScript modules with no package dependencies or build step. It includes a responsive login layout and a hidden profile layout. Sign in is deliberately disabled until authentication is implemented. No credentials are sent and no school data is fetched yet.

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

## Implementation order

1. Explore the platform schema and confirm the fields and filters needed.
2. Implement username/email login, JWT session handling, and logout.
3. Add a GraphQL request helper with network and GraphQL error handling.
4. Query user information, XP, and audits using normal queries, arguments, and nesting.
5. Validate statistics against the school platform.
6. Render the profile and two SVG charts: cumulative XP over time and XP by project.
7. Add loading, empty, and error states; check accessibility and mobile layouts.
8. Test the full flow and deploy the static site.

Never commit passwords or JWTs. The addresses in `src/config.js` are public and do not grant access to user data.
