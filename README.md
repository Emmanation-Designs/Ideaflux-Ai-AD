# Ideaflux AI Admin Dashboard

A secure, minimalist admin portal for managing Ideaflux AI activation keys and users.

## Features

- **Supabase Authentication**: Secure login with email and password.
- **Admin Authorization**: Automatic check for `is_admin` status in the `profiles` table.
- **Activation Key Management**:
  - Generate new keys via Supabase Edge Functions.
  - Real-time list of all keys with status tracking (Active, Expired, Used).
  - One-click copy to clipboard.
  - Automatic expiration tracking (3 days).
- **User Management**: Simple overview of registered users and their roles.
- **Modern UI**: Dark mode by default, responsive design, and smooth animations using Tailwind CSS and Motion.

## Tech Stack

- **Frontend**: React (Vite), Tailwind CSS, Lucide React, Motion.
- **Backend**: Supabase (Auth, Database, Edge Functions).
- **Notifications**: Sonner.

## Deployment Instructions (Vercel)

1. **Push to GitHub**: Push your code to a GitHub repository.
2. **Import to Vercel**: Connect your GitHub account to Vercel and import the repository.
3. **Configure Environment Variables**:
   Add the following environment variables in the Vercel dashboard:
   - `VITE_SUPABASE_URL`: `https://wxezfzhhzlauggufecmm.supabase.co`
   - `VITE_SUPABASE_ANON_KEY`: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (your anon key)
4. **Build Settings**:
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. **Deploy**: Click deploy and your admin dashboard will be live!

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

## Security Note

This dashboard is strictly for administrative use. Access is restricted to users with the `is_admin` flag set to `true` in the `profiles` table. The primary admin email is `ingeniumcontentflow@gmail.com`.
