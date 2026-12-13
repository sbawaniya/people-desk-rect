# PeopleDesk Employee Dashboard

A React and Redux Toolkit employee dashboard backed by the DummyJSON users API.

## Run locally

Use Node.js 20 or newer, then run:

```sh
npm install
npm run dev
```

Run the unit tests with `npm test`. Run the code-quality checks with
`npm run lint`, check formatting with `npm run format:check`, and create a
production build with `npm run build`.
Apply formatting with `npm run format`.

## Hosted app

The public site is deployed to [PeopleDesk](https://sbawaniya.github.io/people-desk-rect/) from the `main` branch using GitHub Pages. The source repository remains private.

## Features

- The employee directory loads from `https://dummyjson.com/users?limit=0`.
- Search, per-column filters, sorting, page size, and pagination are implemented as local `DataTable` state. They are view preferences rather than server data, so they do not belong in the Redux store.
- The directory-wide search is debounced by 300 ms, and the debounce behavior is isolated in a reusable hook.
- Redux Toolkit async thunks and the employee slice manage API requests, records, loading/error states, and the last successful refresh time.
- A shared Axios client centralizes the API base URL, JSON request headers, response unwrapping, and normalized HTTP/network errors through interceptors.
- Polling starts only while `/employees` is mounted, runs once per minute, prevents overlapping requests, and aborts an in-flight GET when the route unmounts.
- The add form validates required fields, confirms before clearing entered data, prevents concurrent submissions, and aborts an in-flight POST when the route unmounts. Newly added employees are held in Redux and appear in the directory during the current app session; DummyJSON does not persist simulated POST results on its server.
- Fetch reducers ignore stale responses, and the responsive layout adapts the navigation, summary cards, table tools, and form for smaller screens.
