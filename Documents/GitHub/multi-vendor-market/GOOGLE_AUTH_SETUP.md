# Multi-Vendor Marketplace - Google OAuth Setup Guide

## Prerequisites
- Node.js 18+ installed
- npm or yarn
- A Google Cloud Console account

## Project Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Google OAuth Configuration

#### Step 1: Create a Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Click "Select a Project" → "New Project"
3. Enter project name (e.g., "Multi-Vendor Market")
4. Click "Create"

#### Step 2: Enable Google+ API
1. In the Cloud Console, search for "Google+ API"
2. Click on it and select "Enable"
3. Wait for it to enable (may take a few seconds)

#### Step 3: Create OAuth 2.0 Credentials
1. Go to "Credentials" in the left sidebar
2. Click "Create Credentials" → "OAuth client ID"
3. If prompted, configure the OAuth consent screen:
   - Choose "External" as User type
   - Fill in required fields (App name, User support email, etc.)
   - Add yourself as a test user
4. Back in Credentials, click "Create Credentials" → "OAuth client ID"
5. Select "Web application"
6. Under "Authorized redirect URIs", add:
   ```
   http://localhost:3000/api/auth/callback/google
   ```
7. Click "Create"
8. Copy the Client ID and Client Secret

#### Step 4: Add Environment Variables
Create a `.env.local` file in the project root:
```bash
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-super-secret-random-string
GOOGLE_CLIENT_ID=your-copied-client-id
GOOGLE_CLIENT_SECRET=your-copied-client-secret
```

**To generate NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

### 3. Run the Development Server
```bash
npm run dev
```

The application will start at `http://localhost:3000`

## Features Implemented

✅ **Authentication**
- Google OAuth Sign-in
- Email/Password Sign-in (mock)
- Session management
- User profile display

✅ **Protected Routes**
- `/dashboard/*` - Requires authentication
- `/checkout` - Requires authentication

✅ **Navigation**
- User dropdown menu with avatar
- Links to dashboard, seller panel, and admin panel
- Sign out functionality

✅ **User Management**
- Session persistence
- Automatic redirect to sign-in for protected routes
- User profile information stored

## Usage

### Sign In
1. Click "Sign In" or "Sign Up" button
2. Click "Sign in with Google"
3. Complete Google authentication
4. Redirected to home page with authenticated session

### Access Protected Pages
- User Dashboard: `/dashboard/user`
- Seller Dashboard: `/dashboard/seller`
- Admin Panel: `/dashboard/admin`
- Checkout: `/checkout`

### Sign Out
1. Click user avatar in navbar
2. Select "Sign Out"
3. Redirected to home page

## API Routes

- `POST /api/auth/signin` - Sign in endpoint
- `POST /api/auth/signout` - Sign out endpoint
- `GET /api/auth/session` - Get current session

## Troubleshooting

### "Invalid request" error in Google OAuth
- Check GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET
- Verify redirect URI matches exactly
- Check NEXTAUTH_URL is correct

### Session not persisting
- Ensure NEXTAUTH_SECRET is set
- Clear browser cookies and try again

### Redirect loop
- Check middleware configuration
- Verify NEXTAUTH_URL environment variable

## Production Deployment

Before deploying to production:

1. **Update NEXTAUTH_URL:**
   ```
   NEXTAUTH_URL=https://your-domain.com
   ```

2. **Generate strong NEXTAUTH_SECRET:**
   ```bash
   openssl rand -base64 32
   ```

3. **Add Production Redirect URI:**
   - In Google Cloud Console
   - Add `https://your-domain.com/api/auth/callback/google` to Authorized redirect URIs

4. **Set environment variables** on your hosting platform (Vercel, Netlify, etc.)

5. **Deploy:**
   ```bash
   npm run build
   npm start
   ```

## Next Steps

- Connect to database for persistent user storage
- Implement email verification
- Add password reset functionality
- Add 2FA/MFA
- Implement user roles and permissions
- Add Stripe/payment integration
