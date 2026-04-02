# FinTrack 🚀 by Harsh Singh

A modern personal finance tracking application built with React, TypeScript, TailwindCSS, and Recharts. Track transactions, view summaries, charts, and gain insights into your finances using mock data (extendable to real API).

[![React](https://img.shields.io/badge/React-19-brightgreen)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.2-orange)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.1-blue)](https://tailwindcss.com/)

## Table of Contents
- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Setup & Run Locally](#setup--run-locally)
- [Project Structure](#project-structure)
- [Usage](#usage)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [7. Documentation](#7-documentation)

## Overview
FinTrack is a responsive single-page application (SPA) for managing personal finances. It uses mock data for demo purposes but is structured for easy integration with real APIs (via `src/services/api.ts`). The approach emphasizes:
- Component-based React architecture.
- Type-safe code with TypeScript.
- Beautiful UI with TailwindCSS and animations.
- Data visualization with Recharts.
- Fast development/build with Vite.

## Features
- **Transaction Management**: Add, view, and manage transactions via `TransactionForm` and `TransactionTable`.
- **Summary Cards**: Quick overview of income, expenses, balance (`SummaryCards`).
- **Interactive Charts**: Visualize spending/income trends (`Charts`).
- **Insights**: AI-powered or calculated financial insights (`Insights`).
- **Responsive Design**: Works on desktop/mobile.
- **Mock Data**: Pre-loaded sample transactions (`mockData.ts`).

## Tech Stack
| Category | Technologies |
|----------|--------------|
| Framework | React 19, TypeScript |
| Build Tool | Vite 6.2 |
| Styling | TailwindCSS 4.1, clsx, tailwind-merge |
| Charts | Recharts 3.8 |
| Icons | Lucide React |
| Utils | date-fns, motion (animations) |
| Services | Custom API mock/services |

## Prerequisites
- Node.js (v18+)
- npm or yarn

## Setup & Run Locally
1. Clone/Fork the repo and navigate to `FinTrack/`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. (Optional) Create `.env.local` for custom config if needed.
4. Run the development server:
   ```bash
   npm run dev
   ```
   - Opens at `http://localhost:3000`
5. Build for production:
   ```bash
   npm run build
   ```
   Preview: `npm run preview`

## Project Structure
```
FinTrack/
├── src/
│   ├── components/     # UI components (Charts, Insights, etc.)
│   ├── lib/           # Utilities (utils.ts)
│   ├── services/      # API mocks/services
│   ├── App.tsx        # Main app
│   └── main.tsx       # Entry point
├── public/            # Static assets (inferred)
├── package.json       # Dependencies & scripts
├── vite.config.ts     # Vite + Tailwind config
└── tsconfig.json      # TypeScript config
```

## Usage
- Add transactions using the form.
- View table, summaries, charts.
- Check insights for analysis.
- Edit `mockData.ts` or `api.ts` for custom data.

## Roadmap
- Integrate real backend API.
- Authentication.
- Export reports (CSV/PDF).
- Mobile app (React Native?).

## Contributing
1. Fork the repo.
2. Create branch: `git checkout -b feature/YourFeature`
3. Commit: `git commit -m 'Add YourFeature'`
4. Push: `git push origin feature/YourFeature`
5. Open PR.

## 7. Documentation
This README serves as the primary documentation. It includes:
- **Setup Instructions**: Detailed steps above for local run, env config.
- **Overview of Approach**: Component-driven React SPA with Vite for speed, mock data for demo, extensible services layer.
- **Explanation of Features**: Listed above with component mappings. Extend via `mockData.ts` or real APIs in `api.ts`. UI leverages Recharts for data viz, Tailwind for styling.

For code-level docs, see inline TypeScript types (`types.ts`) and component props.

---



