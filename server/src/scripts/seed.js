import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { ENV } from "../config/env.js";
import { connectDB } from "../config/db.js";
import { AdminUser } from "../models/AdminUser.js";
import { Profile } from "../models/Profile.js";
import { Project } from "../models/Project.js";
import { Certificate } from "../models/Certificate.js";
import { Skill, ArchitectureLayer } from "../models/Skill.js";
import { Experience, Education } from "../models/Career.js";
import { Post } from "../models/Post.js";

import { PROFILE } from "../../../src/data/profile.js";
import { EXPERIENCE, EDUCATION } from "../../../src/data/experience.js";
import { CERTIFICATES } from "../../../src/data/certificates.js";
import { SKILL_ORBS, ARCHITECTURE_FLOW } from "../../../src/data/skills.js";
import { DEV_LOG_POSTS } from "../../../src/data/posts.js";

const SEED_PROJECTS = [
  {
    order: "01",
    slug: "inventory-order-system",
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
    image: null,
    liveUrl: "https://inventory-orders-management-system.netlify.app/login",
    repoUrl: "https://github.com/naresh043/Inventory-OrderManagementSystem-",
    featured: true,
    published: true,
    sortOrder: 1,
  },
  {
    order: "02",
    slug: "e-tech-platform",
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
    ],
    learnings: [
      {
        num: "01",
        title: "Validate Twice: Client & Server",
        detail:
          "Instant UI validation improves usability, while server-side validation protects MongoDB collections from malformed payloads.",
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
    image: null,
    liveUrl: "https://e-learnify-nine.vercel.app/",
    repoUrl: "https://github.com/naresh043/react-project",
    featured: true,
    published: true,
    sortOrder: 2,
  },
  {
    order: "03",
    slug: "connect-meet",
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
    ],
    features: [
      {
        num: "01",
        title: "Frictionless Onboarding & Auth",
        detail:
          "Dedicated sign-in and account registration entry points designed to move users into a live call in seconds.",
      },
    ],
    learnings: [
      {
        num: "01",
        title: "Clarity Above Fold Drives Conversion",
        detail:
          "Keeping the landing experience focused on a single value proposition and clear CTAs reduces onboarding friction.",
      },
    ],
    tech: ["React", "JavaScript", "Tailwind CSS", "Real-Time Video"],
    image: null,
    liveUrl: "https://connect-meet-iota.vercel.app/",
    repoUrl: "https://github.com/naresh043/connect_meet",
    featured: true,
    published: true,
    sortOrder: 3,
  },
  {
    order: "04",
    slug: "homebuild-tracker",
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
      "Live construction stage selector, start date tracking, and budget range cards.",
    ],
    features: [
      {
        num: "01",
        title: "House Configuration & Stage Tracking",
        detail:
          "Monitors active build status, construction start dates, budget ranges in INR, and current structural milestones.",
      },
    ],
    learnings: [
      {
        num: "01",
        title: "Domain-Specific Sidebar Navigation",
        detail:
          "Grouping construction workflows into clear operational modules keeps dense financial and inventory data scannable.",
      },
    ],
    tech: ["React", "JavaScript", "Tailwind CSS", "Netlify"],
    image: null,
    liveUrl: "https://sanjeevshome.netlify.app/login",
    repoUrl: "https://github.com/naresh043/HomeBuildTracker",
    featured: false,
    published: true,
    sortOrder: 4,
  },
  {
    order: "05",
    slug: "make-my-marriage",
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
      "Crafted a warm editorial wedding workspace bringing together an interactive KPI summary bar, upcoming ceremony calendar, assignee-tagged checklists, and theme support.",
    highlights: [
      "At-a-glance KPI dashboard tracking Events, Tasks Completed progress bar, Guests Invited & RSVPs, and Total Expenses.",
      "Upcoming ceremony calendar with dates, timings, and per-event guest counts.",
    ],
    features: [
      {
        num: "01",
        title: "Unified Celebration KPI Strip",
        detail:
          "Displays live event counts, visual task completion bars, RSVP ratios, and consolidated INR budget totals.",
      },
    ],
    learnings: [
      {
        num: "01",
        title: "Design Tone Shapes User Trust",
        detail:
          "Adapting typography and palette choices to fit a celebratory family domain made the dashboard feel personal rather than corporate.",
      },
    ],
    tech: ["React", "JavaScript", "Tailwind CSS", "Responsive UI"],
    image: null,
    liveUrl: "https://mmm-three-sand.vercel.app/",
    repoUrl: "https://github.com/naresh043/make-my-marriage",
    featured: false,
    published: true,
    sortOrder: 5,
  },
];

async function seed() {
  if (!ENV.ADMIN_PASSWORD || ENV.ADMIN_PASSWORD.length < 12) {
    throw new Error(
      "ADMIN_PASSWORD must be explicitly set in server/.env (>= 12 chars) before seeding."
    );
  }
  await connectDB();

  // 1. Seed Admin User
  const passwordHash = await bcrypt.hash(ENV.ADMIN_PASSWORD, 12);
  await AdminUser.findOneAndUpdate(
    { email: ENV.ADMIN_EMAIL.toLowerCase() },
    { email: ENV.ADMIN_EMAIL.toLowerCase(), passwordHash, role: "admin" },
    { upsert: true, new: true }
  );

  // 2. Seed Profile
  await Profile.findOneAndUpdate(
    { singletonKey: "primary" },
    { ...PROFILE, singletonKey: "primary" },
    { upsert: true, new: true }
  );

  // 3. Seed Projects
  for (const proj of SEED_PROJECTS) {
    await Project.findOneAndUpdate({ slug: proj.slug }, proj, {
      upsert: true,
      new: true,
    });
  }

  // 4. Seed Certificates (only if empty to avoid duplicating)
  const certCount = await Certificate.countDocuments();
  if (certCount === 0) {
    await Certificate.insertMany(
      CERTIFICATES.map((c, idx) => ({
        title: c.title,
        org: c.org,
        date: c.date,
        category: c.category,
        tag: c.tag,
        description: c.description,
        img: c.img,
        published: true,
        sortOrder: idx + 1,
      }))
    );
  }

  // 5. Seed Skills & Architecture Layers
  const skillCount = await Skill.countDocuments();
  if (skillCount === 0) {
    await Skill.insertMany(
      SKILL_ORBS.map((s, idx) => ({ ...s, sortOrder: idx + 1 }))
    );
  }

  const archCount = await ArchitectureLayer.countDocuments();
  if (archCount === 0) {
    await ArchitectureLayer.insertMany(
      ARCHITECTURE_FLOW.map((a, idx) => ({ ...a, sortOrder: idx + 1 }))
    );
  }

  // 6. Seed Experience & Education
  const expCount = await Experience.countDocuments();
  if (expCount === 0) {
    await Experience.insertMany(
      EXPERIENCE.map((e, idx) => ({
        role: e.role,
        company: e.company,
        type: e.type,
        period: e.period,
        stack: e.stack,
        bullets: e.bullets,
        sortOrder: idx + 1,
      }))
    );
  }

  const eduCount = await Education.countDocuments();
  if (eduCount === 0) {
    await Education.insertMany(
      EDUCATION.map((e, idx) => ({
        degree: e.degree,
        institution: e.institution,
        location: e.location,
        board: e.board,
        scoreValue: e.scoreValue,
        year: e.year,
        iconType: e.iconType,
        sortOrder: idx + 1,
      }))
    );
  }

  // 7. Seed Dev Log Posts
  for (let i = 0; i < DEV_LOG_POSTS.length; i++) {
    const p = DEV_LOG_POSTS[i];
    await Post.findOneAndUpdate(
      { slug: p.id },
      {
        slug: p.id,
        title: p.title,
        date: p.date,
        readTime: p.readTime,
        tags: p.tags,
        excerpt: p.excerpt,
        sections: p.sections,
        published: true,
        sortOrder: i + 1,
      },
      { upsert: true, new: true }
    );
  }

  console.log("Seed completed successfully.");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
