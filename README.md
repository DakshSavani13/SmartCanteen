# 🍛 SmartCanteen — College Food Ordering System

A full-stack food ordering web application built for college canteens. Students can browse the menu, add items to cart, pay online, get a token number, and track their order in real-time. Staff can manage menu items, process orders, and view analytics.

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Database:** MongoDB
- **Icons:** Lucide React
- **Styling:** Vanilla CSS with Glassmorphism dark theme
- **Auth:** Cookie-based sessions with bcrypt password hashing

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [MongoDB](https://www.mongodb.com/docs/manual/installation/) running on `localhost:27017`

### Installation

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd Canteen

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env

# 4. Seed the database with sample data
npm run seed

# 5. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Demo Accounts

| Role    | Email               | Password      |
|---------|---------------------|---------------|
| Student | aarav@college.edu   | password123   |
| Student | priya@college.edu   | password123   |
| Student | rohit@college.edu   | password123   |
| Staff   | rajesh@canteen.edu  | admin123      |

## Project Structure

```
├── app/
│   ├── api/              # API routes (auth, menu, orders, payment, feedback, reports)
│   ├── cart/              # Cart page
│   ├── feedback/          # Feedback page
│   ├── login/             # Login page
│   ├── menu/              # Menu browsing page
│   ├── orders/            # Student order tracking
│   ├── payment/           # Payment page
│   ├── profile/           # Student profile page
│   ├── staff/             # Staff dashboard, order & menu management, reports
│   ├── globals.css        # Design system & all styles
│   ├── layout.js          # Root layout with providers
│   └── page.js            # Home page
├── components/
│   ├── cart/              # CartDrawer component
│   └── layout/            # Navbar, Footer components
├── contexts/              # React contexts (Auth, Cart, Toast)
├── lib/                   # Database, auth, and utility functions
├── scripts/               # Database seed script
└── public/                # Static assets & PWA manifest
```

## Features

### Student Side
- 🍽️ Browse menu with search, category, veg/non-veg, and price filters
- 🛒 Cart with quantity management
- 💳 Payment simulation (UPI, Card, Cash)
- 🎫 Token number system
- 📦 Real-time order tracking with timeline
- 🔔 Browser notifications when order is ready
- 🔄 Reorder from past orders
- ⭐ Feedback & rating system
- 👤 Profile page with order stats
- ❌ Cancel orders before preparation

### Staff Side
- 📊 Dashboard with revenue & order stats (auto-refreshing)
- 📋 Order queue management with bulk status updates
- 📖 Menu CRUD (add, edit, delete, toggle availability)
- 📈 Reports & analytics with date range filtering and CSV export

### General
- 📱 PWA — installable on mobile devices
- 🖨️ Print token receipt
- 🔒 Secure password hashing with bcrypt
- 🌙 Dark glassmorphism UI

## Scripts

| Command         | Description                        |
|-----------------|------------------------------------|
| `npm run dev`   | Start development server           |
| `npm run build` | Build for production               |
| `npm run start` | Start production server            |
| `npm run seed`  | Seed MongoDB with sample data      |
| `npm run lint`  | Run ESLint                         |
