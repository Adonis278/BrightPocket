## ClearPath Finance – MVP

ClearPath helps community members understand where their money goes, set supportive goals, and receive human-feeling nudges powered by AI insights. This MVP follows the product spec in `designDoc.txt`.

### Tech stack

- **Next.js 14** (App Router, TypeScript)
- **Tailwind CSS** (utility-first styling)
- **Firebase** (Auth + Firestore + Storage ready)
- **Lucide Icons**, lightweight custom UI components

### Features implemented

- Marketing landing page with hero, value props, community story, and how-it-works steps.
- Auth flows (email/password + Google) with supportive copy and Firebase hooks.
- Multi-step onboarding questionnaire that stores preferences in Firestore.
- Secure “Connect accounts” experience with trust messaging and sample Plaid-linked accounts.
- Authenticated AppShell with sidebar/top nav, responsive cards, and persistent Auth context.
- Dashboard, Transactions, Goals, Coach, and Settings pages populated with sample data + interactive UI states.

### Getting started

1. **Install dependencies**

```powershell
npm install
```

2. **Create environment variables** – copy `.env.example` to `.env.local` and fill in your Firebase project values.

```powershell
copy .env.example .env.local
```

3. **Run the development server**

```powershell
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to explore the app.

### Firebase configuration

The Firebase client is initialized in `src/lib/firebase/client.ts`. Provide the following variables:

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`

Email/password auth and Google provider are wired to Firebase Auth. Onboarding writes the user profile document in Firestore. Replace the placeholder Plaid/connect logic with your Cloud Functions as you progress beyond the MVP.

### Scripts

- `npm run dev` – start Next.js locally.
- `npm run build` – production build.
- `npm run start` – start the built app.
- `npm run lint` – lint the project.

### Next steps

- Swap sample data in `src/lib/sample-data.ts` for Firestore-backed collections (transactions, goals, insights).
- Add Plaid Link + Cloud Functions for secure token exchange.
- Layer in AI-generated insights via Cloud Functions / Vertex / OpenAI depending on compliance requirements.

Happy shipping! 🚀
