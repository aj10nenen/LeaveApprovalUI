# LeaveApprovalUI

A React web app for filing and approving employee leave requests.
It is the frontend of [LeaveApprovalApi](https://github.com/aj10nenen/LeaveApprovalApi) (ASP.NET Core 8).

![Leave Requests page](docs/leave-requests.png)

## Features

- **JWT login**: the token is saved in the browser and sent with every request
- **Pages and buttons by role**
  - Staff: file leave requests, see and cancel their own
  - Supervisor: file leave requests, approve or reject other people's requests
  - Admin: manage users (add, edit, set password, delete) and view leave requests
- **Summary cards**: number of Pending, Approved, Rejected and Cancelled requests; click a card to filter the table
- **Leave form**: leave type, date range and reason, with the same rules as the API
- **Clear error messages** from the API (validation, wrong login, too many tries, server down)
- **Local time**: dates from the API (UTC) are shown in the user's time zone
- **Collapsible sidebar** and a user menu with Logout

## Tech stack

- React 19 + Vite
- Ant Design 6 (components, icons, theme)
- React Router 7
- axios, jwt-decode, dayjs

## Getting started

### Requirements
- Node.js 20.19+ or 22.12+
- [LeaveApprovalApi](https://github.com/aj10nenen/LeaveApprovalApi) running

### 1. Install
```powershell
npm install
```

### 2. Set the API address
Copy the example settings file:
```powershell
Copy-Item .env.example .env.development
```
It has the address of the API:
```
VITE_API_URL=https://localhost:7211/api
```
Change it if your API runs on another address.

### 3. Run
```powershell
npm run dev
```
Open `http://localhost:5173` and sign in with the Admin account that the API creates on first start.

### Build
```powershell
npm run build
```
The files go to `dist/`. Any static web server (for example IIS) can host them.
Set `VITE_API_URL` for that server (for example in `.env.production`) before you build.

## Project structure

```
src/
  main.jsx                  App start: theme and router
  App.jsx                   Routes: /login, / (leave requests), /users
  auth.js                   Reads the user's id, name and role from the token
  api/axios.js              API address; adds the token to every request
  api/errors.js             Turns any API error into one message
  components/AppLayout.jsx  Sidebar, header, and redirect to /login when not signed in
  pages/Login.jsx           Sign-in page
  pages/Dashboard.jsx       Leave requests: summary cards, table, new request form
  pages/Users.jsx           Users (Admin only)
```

## Screenshots

### Sign in
![Sign in page](docs/login.png)

### New leave request (Staff)
![New leave request form](docs/new-leave-request.png)

### Users (Admin)
![Users page](docs/users.png)

## Roadmap

- [x] Login, leave requests, users
- [x] Pages and buttons by role
- [x] Admin layout, summary cards, theme
- [ ] Deploy (IIS)
- [ ] Tests