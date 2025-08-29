### Shared Landing Page (AccrediVault)

This is the main entry point that handles authentication and routes users to the appropriate portal.

#### Quick start

1. Install deps
```bash
npm i
```

2. Start the app
```bash
npm run dev
```

3. Visit `http://localhost:5174`

#### How it works

- **Landing Page**: Login form with email/password
- **Email Parsing**: 
  - Username = text before @
  - Domain determines role:
    - `.edu`, `.college`, `.university` → ADMIN portal
    - `.com`, `.org`, `.corp`, `.company` → USER portal
- **Routing**: After login, redirects to appropriate portal
  - Admin: `http://localhost:3000` (frontend/)
  - User: `http://localhost:5173` (user-portal/)

#### Ports
- Shared Landing: `5174` (this app)
- Admin Portal: `3000` (frontend/)
- User Portal: `5173` (user-portal/)

#### Demo Login Examples
- Admin: `admin@college.edu` / any password
- User: `verifier@company.com` / any password
