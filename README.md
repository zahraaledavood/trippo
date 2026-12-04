Trippo — Travel Budget Planner


Calculate your total trip cost before you leave.

Trippo is a modern travel budget planner built with Next.js that helps travelers estimate and compare end-to-end trip expenses—combining transportation, accommodation, and daily extras in one place.

<img width="1642" height="940" alt="Screenshot 2026-12-04 at 8 09 57 PM" src="https://github.com/user-attachments/assets/74f16ca7-e5b2-4e09-9c45-1f2255462ce6" />

Overview

Planning a trip often means juggling multiple websites just to figure out how much the whole journey will cost. Trippo simplifies pre-trip budgeting by letting users enter their origin, destination, travel dates, and group size to compare transportation and stay options and see a clear total cost estimate up front.

Features

- End-to-End Trip Cost Estimation: Select origin and destination cities (with one-click swap), departure and return dates with automatic night calculation, and number of travelers.
- Customizable Expense Categories: Filter and combine costs across:
    - Transportation: Bus, train, and other transit options
    - Accommodation: Hotels and lodging choices
    - Other Expenses: Optional dining and miscellaneous trip costs
- Interactive Sample Budget Preview: Explore realistic sample trip breakdowns (such as Tehran → Shiraz or Mashhad) showing route details, schedules, per-seat pricing, and estimated totals before running a custom search.
- Localized & RTL-First Experience: Built with right-to-left (RTL) layout support, Persian (fa) locale routing, Jalali calendar dates, and Iranian Toman currency formatting.
- Clean, Accessible Interface: Minimal, high-contrast UI focused on fast input and clear cost summaries.

Tech Stack

Adjust the items below if your repository uses different styling, state management, or data-fetching libraries.

- Framework: Next.js (App Router)
- UI Library: React
- Language: TypeScript
- Styling: Tailwind CSS
- Internationalization: Locale-based routing (/fa) with RTL & Jalali calendar support

Getting Started

Prerequisites

- Node.js 18.x or higher
- npm, pnpm, or yarn

Installation

1. Clone the repository:

1. git clone https://github.com/zahraaledavood/trippo.git
2. cd trippo

2. Install dependencies:

2. npm install
3. # or
4. pnpm install
5. # or
6. yarn install

3. Configure environment variables (if applicable):

3. cp .env.example .env.local

3. Update .env.local with any required API keys or service URLs.

4. Start the development server:

4. npm run dev

5. Open http://localhost:3000/fa in your browser.

Available Scripts
Command	Description
npm run dev	Starts the local development server
npm run build	Creates an optimized production build
npm run start	Runs the compiled production server
npm run lint	Lints the codebase for errors and style issues

Project Structure

trippo/
├── public/              # Static assets (icons, images, fonts)
├── src/
│   ├── app/
│   │   └── [locale]/    # Localized routes (e.g., /fa)
│   ├── components/      # Reusable UI components (search bar, budget card, pickers)
│   ├── lib/             # Utilities, currency/date formatters, API helpers
│   └── types/           # TypeScript interfaces and data models
├── next.config.*        # Next.js configuration
└── package.json

Roadmap

- [ ] Live pricing integration for transit (bus, train, flight) and hotel providers
- [ ] Multi-language support (English /en alongside Persian /fa)
- [ ] Detailed daily itinerary and food/activity cost breakdown
- [ ] Shareable and exportable trip budget summaries

Contributing

Contributions are welcome. To contribute:

1. Fork the repository.
2. Create a feature branch (git checkout -b feature/your-feature).
3. Commit your changes (git commit -m "Add your feature").
4. Push to the branch (git push origin feature/your-feature).
5. Open a Pull Request.

License

This project is licensed under the MIT License. See the LICENSE file for details.
