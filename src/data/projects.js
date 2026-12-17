import inventoryOrderImg from "../../photos/project-img/inventory-order.png";
import eLearningImg from "../../photos/project-img/e-learning.png";
import connectMeetImg from "../../photos/project-img/ConnectMeet.png";
import homeBuildImg from "../../photos/project-img/HomeBuildTracker.png";
import makeMyMarriageImg from "../../photos/project-img/makemymarriage.png";

export const PROJECT_CATEGORIES = [
  "All",
  "MERN Full-Stack",
  "RBAC & Enterprise",
  "Real-Time & Productivity",
  "EdTech",
];

/**
 * Projects archive.
 * Note: For projects where `liveUrl` / `repoUrl` are not yet saved in `docs/moreProjects.md`,
 * leave them as "" and the UI will display a clean "URL Pending" indicator without broken links.
 */
export const PROJECTS = [
  {
    id: "inventory-order-system",
    slug: "inventory-order-system",
    order: "01",
    title: "Inventory & Order Management System",
    shortTitle: "Inventory & Order System",
    badge: "Flagship MERN App",
    category: "MERN Full-Stack",
    tags: ["MERN Full-Stack", "RBAC & Enterprise"],
    role: "Full-Stack Developer",
    period: "2025",
    specs: {
      role: "Full-Stack Developer",
      stack:
        "React, Redux Toolkit, RTK Query, PrimeReact, Node.js, Express, MongoDB",
      architecture: "Layered REST API + 4-Role JWT RBAC",
      year: "2025",
    },
    summary:
      "Role-based full-stack web application featuring real-time inventory tracking, order lifecycle workflows, stock audit logs, and analytics dashboards.",
    problem:
      "Small and mid-sized warehouses struggle to coordinate product stock, order fulfillment, and role permissions across sales and warehouse teams without risking unauthorized edits.",
    solution:
      "Engineered a layered MERN application enforcing 4-tier Role-Based Access Control (Admin, Sales, Warehouse, Viewer) via JWT middleware, paired with RTK Query caching and PrimeReact data tables.",
    highlights: [
      "4-Role RBAC (Admin, Sales, Warehouse, Viewer) enforced across UI routes and Express API middleware.",
      "Server-backed pagination, live search, and multi-column filtering for large product and order datasets.",
      "Stock movement audit logs and order status lifecycle tracking (Created → Processing → Dispatched).",
      "Modular UI built with PrimeReact and Tailwind CSS backed by Redux Toolkit & RTK Query.",
    ],
    features: [
      {
        num: "01",
        title: "4-Tier Role-Based Access Control",
        detail:
          "Distinct permission matrices for Admin, Sales, Warehouse, and Viewer roles validated both on protected React routes and Express JWT middleware.",
      },
      {
        num: "02",
        title: "RTK Query Table Caching & Invalidation",
        detail:
          "Server-side pagination, search, and status filters wired with declarative cache tags so dashboards and tables stay synchronized after every mutation.",
      },
      {
        num: "03",
        title: "Order Lifecycle & Stock Audit Logs",
        detail:
          "Tracks inventory deductions, restocks, and order fulfillment state transitions with clear audit history.",
      },
      {
        num: "04",
        title: "Modular PrimeReact + Tailwind Interface",
        detail:
          "Reusable data tables, dialogs, and KPI cards engineered for clean visual hierarchy across desktop and tablet workflows.",
      },
    ],
    learnings: [
      {
        num: "01",
        title: "Enforce Permissions at the API Boundary",
        detail:
          "Hiding buttons in React improves UX, but middleware-level role checks in Express guarantee security even against direct API calls.",
      },
      {
        num: "02",
        title: "Cache Tags Beat Manual Refetches",
        detail:
          "Switching from manual useEffect fetches to RTK Query tag invalidation eliminated stale stock counts across views.",
      },
      {
        num: "03",
        title: "Design Tables for Large Datasets Early",
        detail:
          "Moving pagination, search debouncing, and filtering to MongoDB queries kept UI responsiveness consistent.",
      },
      {
        num: "04",
        title: "Layered Backend Separation Pays Off",
        detail:
          "Splitting routes, controllers, and auth middleware made adding audit logs straightforward without touching core route wiring.",
      },
    ],
    tech: [
      "React",
      "Redux Toolkit",
      "RTK Query",
      "PrimeReact",
      "Tailwind CSS",
      "Node.js",
      "Express.js",
      "MongoDB",
      "JWT",
    ],
    image: inventoryOrderImg,
    liveUrl: "https://inventory-orders-management-system.netlify.app/login",
    repoUrl: "https://github.com/naresh043/Inventory-OrderManagementSystem-",
    featured: true,
  },
  {
    id: "e-tech-platform",
    slug: "e-tech-platform",
    order: "02",
    title: "E-Tech – Full-Stack E-Learning Platform",
    shortTitle: "E-Tech E-Learning",
    badge: "Full-Stack EdTech",
    category: "MERN Full-Stack",
    tags: ["MERN Full-Stack", "EdTech"],
    role: "Full-Stack Developer",
    period: "2024 – 2025",
    specs: {
      role: "Full-Stack Developer",
      stack:
        "React, Redux Toolkit, React Router, Node.js, Express, MongoDB, JWT, bcrypt",
      architecture: "MVC REST API + Protected Client Routing",
      year: "2024 – 2025",
    },
    summary:
      "Full-stack e-learning platform enabling learners to browse courses, authenticate securely, and manage enrollments through a responsive React + Redux UI.",
    problem:
      "Learners and instructors need a clean, fast portal for discovering courses and managing authenticated enrollments without clunky page reloads.",
    solution:
      "Built a full-stack MERN platform with protected React Router routes, bcrypt password hashing, JWT session handling, and structured MVC REST endpoints.",
    highlights: [
      "Secure registration and login flow using JWT tokens, bcrypt hashing, and client/server form validation.",
      "Protected routes and role-based access control distinguishing authenticated learners from guests.",
      "RESTful API integration for user profiles, course catalog browsing, and enrollment persistence.",
      "Responsive layout tuned for desktop, tablet, and mobile viewports using React & Redux Toolkit.",
    ],
    features: [
      {
        num: "01",
        title: "JWT + bcrypt Authentication Flow",
        detail:
          "End-to-end signup and login validation with salted password hashing and persistent token-backed sessions.",
      },
      {
        num: "02",
        title: "Dynamic Course Catalog & Enrollment",
        detail:
          "Browse structured course listings, inspect module previews, and persist learner enrollments via REST endpoints.",
      },
      {
        num: "03",
        title: "Protected React Router Navigation",
        detail:
          "Guards authenticated dashboard and enrollment views cleanly while redirecting unauthenticated visitors.",
      },
      {
        num: "04",
        title: "Cross-Device Responsive Experience",
        detail:
          "Built with Redux Toolkit state management and fluid breakpoints across mobile, tablet, and desktop screens.",
      },
    ],
    learnings: [
      {
        num: "01",
        title: "Validate Twice: Client & Server",
        detail:
          "Instant UI validation improves usability, while server-side validation protects MongoDB collections from malformed payloads.",
      },
      {
        num: "02",
        title: "Predictable Auth State Shapes",
        detail:
          "Centralizing auth status and user context in Redux avoided fragmented loading spinners across nested routes.",
      },
      {
        num: "03",
        title: "Consistent REST Error Contracts",
        detail:
          "Standardizing JSON error messages from Express made displaying actionable user toast/form feedback trivial.",
      },
      {
        num: "04",
        title: "Mobile-First Navigation Matters",
        detail:
          "Testing course cards early on small viewports prevented cramped typography and horizontal overflow.",
      },
    ],
    tech: [
      "React",
      "Redux Toolkit",
      "React Router",
      "Node.js",
      "Express.js",
      "MongoDB",
      "JWT",
      "bcrypt",
      "REST APIs",
    ],
    image: eLearningImg,
    liveUrl: "https://e-learnify-nine.vercel.app/",
    repoUrl: "https://github.com/naresh043/react-project",
    featured: true,
  },
  {
    id: "connect-meet",
    slug: "connect-meet",
    order: "03",
    title: "ConnectMeet – Video Meetings Web App",
    shortTitle: "ConnectMeet",
    badge: "Real-Time Communication",
    category: "Real-Time & Productivity",
    tags: ["Real-Time & Productivity"],
    role: "Full-Stack Developer",
    period: "2026",
    specs: {
      role: "Full-Stack Developer",
      stack: "React, Tailwind CSS, Real-Time Meeting ID & Auth Flows",
      architecture: "Authenticated Room & Session Management",
      year: "2026",
    },
    summary:
      "Real-time video meeting platform focused on friction-free room creation, instant meeting ID sharing, and clean onboarding for teams and clients.",
    problem:
      "Joining quick team or client video sessions often requires cluttered downloads and multi-step setup before participants can start talking.",
    solution:
      "Designed a streamlined web meeting portal featuring fast account creation/sign-in, one-click room creation, and shareable meeting IDs in a crisp modern interface.",
    highlights: [
      "Clean hero onboarding with direct Login, Sign In, and Create Free Account flows.",
      "Instant meeting ID generation and sharing workflow for team and client calls.",
      "Minimalist, high-contrast interface built for distraction-free session entry.",
    ],
    features: [
      {
        num: "01",
        title: "Frictionless Onboarding & Auth",
        detail:
          "Dedicated sign-in and account registration entry points designed to move users into a live call in seconds.",
      },
      {
        num: "02",
        title: "Shareable Meeting ID Rooms",
        detail:
          "Create a dedicated meeting room, share the unique ID, and connect participants directly in the browser.",
      },
      {
        num: "03",
        title: "Responsive Modern Visual System",
        detail:
          "Soft gradient surface paired with crisp typography and clear call-to-action hierarchy.",
      },
    ],
    learnings: [
      {
        num: "01",
        title: "Clarity Above Fold Drives Conversion",
        detail:
          "Keeping the landing experience focused on a single value proposition and clear CTAs reduces onboarding friction.",
      },
      {
        num: "02",
        title: "Deterministic Room IDs",
        detail:
          "Structuring shareable meeting identifiers cleanly simplifies joining workflows across devices.",
      },
    ],
    tech: ["React", "JavaScript", "Tailwind CSS", "Real-Time Video"],
    image: connectMeetImg,
    liveUrl: "https://connect-meet-iota.vercel.app/",
    repoUrl: "https://github.com/naresh043/connect_meet",
    featured: true,
  },
  {
    id: "homebuild-tracker",
    slug: "homebuild-tracker",
    order: "04",
    title: "HomeBuild Tracker – Construction Workspace",
    shortTitle: "HomeBuild Tracker",
    badge: "Operations Dashboard",
    category: "RBAC & Enterprise",
    tags: ["RBAC & Enterprise", "Real-Time & Productivity"],
    role: "Full-Stack Developer",
    period: "2026",
    specs: {
      role: "Full-Stack Developer",
      stack: "React, Tailwind CSS, Netlify Deployment",
      architecture: "Multi-Module Construction Resource Tracker",
      year: "2026",
    },
    summary:
      "End-to-end home construction management dashboard tracking house configuration, construction stages, budget ranges, materials, receipts, vendors, contracts, and supplier agreements.",
    problem:
      "Homeowners and site supervisors juggle scattered spreadsheets and paper bills for material receipts, vendor contracts, budget limits, and stage progress.",
    solution:
      "Built a structured multi-module sidebar workspace uniting House configuration, Materials, Material Receipts, Vendors, Contracts, and Supplier Agreements under one roof.",
    highlights: [
      "Unified sidebar workspace covering House, Materials, Material Receipts, Vendors, Contracts, and Supplier Agreements.",
      "Live construction stage selector (e.g., Ground Floor Structure), start date tracking, and budget range cards.",
      "User account context, house configuration editor, and Netlify production deployment.",
    ],
    features: [
      {
        num: "01",
        title: "House Configuration & Stage Tracking",
        detail:
          "Monitors active build status, construction start dates, budget ranges in INR, and current structural milestones.",
      },
      {
        num: "02",
        title: "Materials & Receipt Ledger",
        detail:
          "Dedicated modules for logging construction materials and reconciling incoming supplier receipts.",
      },
      {
        num: "03",
        title: "Vendors, Contracts & Agreements",
        detail:
          "Centralizes contractor records, active contracts, and supplier agreements in an organized navigation structure.",
      },
    ],
    learnings: [
      {
        num: "01",
        title: "Domain-Specific Sidebar Navigation",
        detail:
          "Grouping construction workflows into clear operational modules keeps dense financial and inventory data scannable.",
      },
      {
        num: "02",
        title: "Real-World State Modeling",
        detail:
          "Modeling real construction stages and budget ranges reinforced clean form and state separation.",
      },
    ],
    tech: ["React", "JavaScript", "Tailwind CSS", "Netlify"],
    image: homeBuildImg,
    liveUrl: "https://sanjeevshome.netlify.app/login",
    repoUrl: "https://github.com/naresh043/HomeBuildTracker",
    featured: false,
  },
  {
    id: "make-my-marriage",
    slug: "make-my-marriage",
    order: "05",
    title: "Make My Marriage – Private Wedding Workspace",
    shortTitle: "Make My Marriage",
    badge: "Collaborative Workspace",
    category: "Real-Time & Productivity",
    tags: ["Real-Time & Productivity"],
    role: "Frontend / Full-Stack Developer",
    period: "2026",
    specs: {
      role: "Frontend / Full-Stack Developer",
      stack: "React, Tailwind CSS, Collaborative Planning UI",
      architecture: "Private Family Event & Budget Workspace",
      year: "2026",
    },
    summary:
      "Private family wedding planning workspace unifying event countdowns, ceremony schedules, collaborative task checklists, guest RSVPs, and total expense tracking.",
    problem:
      "Indian wedding planning spans multiple multi-day ceremonies, dozens of family tasks, guest RSVP counts, and shared budgets that quickly spiral out of sync in chat groups.",
    solution:
      "Crafted a warm editorial wedding workspace bringing together an interactive KPI summary bar, upcoming ceremony calendar (Mehendi, Sangeet, etc.), assignee-tagged checklists, and theme support.",
    highlights: [
      "At-a-glance KPI dashboard tracking Events, Tasks Completed progress bar, Guests Invited & RSVPs, and Total Expenses.",
      "Upcoming ceremony calendar with dates, timings, and per-event guest counts.",
      "Family task checklist with collaborator avatars and private workspace access.",
    ],
    features: [
      {
        num: "01",
        title: "Unified Celebration KPI Strip",
        detail:
          "Displays live event counts, visual task completion bars, RSVP ratios, and consolidated INR budget totals.",
      },
      {
        num: "02",
        title: "Ceremony Calendar & Timeline",
        detail:
          "Organizes multi-day events like Mehendi and Sangeet with clear dates, schedules, and expected guest capacity.",
      },
      {
        num: "03",
        title: "Shared Family Task Checklists",
        detail:
          "Tracks action items with assigned family members and due indicators inside a private workspace.",
      },
    ],
    learnings: [
      {
        num: "01",
        title: "Design Tone Shapes User Trust",
        detail:
          "Adapting typography and warm burgundy/cream palette choices to fit a celebratory family domain made the dashboard feel personal rather than corporate.",
      },
      {
        num: "02",
        title: "Information Density Without Clutter",
        detail:
          "Balancing 4 KPI cards alongside a dual-column calendar and checklist taught disciplined spacing and visual hierarchy.",
      },
    ],
    tech: ["React", "JavaScript", "Tailwind CSS", "Responsive UI"],
    image: makeMyMarriageImg,
    liveUrl: "https://mmm-three-sand.vercel.app/",
    repoUrl: "https://github.com/naresh043/make-my-marriage",
    featured: false,
  },
];
