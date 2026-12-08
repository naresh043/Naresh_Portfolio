export const DEV_LOG_POSTS = [
  {
    id: "rbac-jwt-mern",
    title: "Designing 4-Role RBAC with JWT & Express Middleware",
    date: "2025",
    readTime: "4 min read",
    tags: ["Node.js", "Express", "JWT", "RBAC"],
    excerpt:
      "How I structured role-based permissions for Admin, Sales, Warehouse, and Viewer accounts across both React routes and Express APIs.",
    sections: [
      "In the Inventory & Order Management System, different team members needed strict boundaries: Warehouse users update stock and dispatch status, Sales creates orders, Viewers inspect read-only dashboards, and Admins manage everything.",
      "On the backend, I separated authentication (verifying the signed JWT and attaching `req.user`) from authorization (`authorizeRoles('Admin', 'Warehouse')` middleware). That keeps route definitions readable and ensures unauthorized API calls fail fast with `403 Forbidden`.",
      "On the frontend, protected route wrappers check the authenticated Redux state before rendering sensitive views, while UI action buttons conditionally adapt—preventing dead clicks while still relying on backend enforcement as the source of truth.",
    ],
  },
  {
    id: "rtk-query-data-tables",
    title: "Why RTK Query Simplified Pagination & Filtering in React",
    date: "2025",
    readTime: "3 min read",
    tags: ["React", "Redux Toolkit", "RTK Query"],
    excerpt:
      "Moving away from repetitive `useEffect` + loading-state boilerplate toward declarative cache tags and invalidation.",
    sections: [
      "Managing product lists, order statuses, and stock logs manually with `useEffect` quickly leads to stale views after a mutation or race conditions when users type fast in search bars.",
      "Using RTK Query allowed me to parameterize query hooks by page, search term, and filter status while tagging endpoints with `providesTags` and `invalidatesTags`.",
      "Whenever an order is created or inventory stock is adjusted, the affected table and dashboard metrics refetch automatically—keeping UI state predictable with significantly less code.",
    ],
  },
  {
    id: "altersquare-internship-lessons",
    title: "Lessons from My 5-Month Internship at AlterSquare",
    date: "2025",
    readTime: "3 min read",
    tags: ["Internship", "React", "Vue.js", "Git"],
    excerpt:
      "Transitioning from solo tutorials to real-world frontend workflows, multi-framework UI tasks, and disciplined Git collaboration.",
    sections: [
      "Working remotely as a Full Stack Developer Intern at AlterSquare pushed me beyond building toy components in isolation. Adapting across JavaScript, React, and Vue.js taught me that strong fundamentals—state flow, component boundaries, and clean event handling—transfer directly between frameworks.",
      "Equally valuable was adopting professional Git habits: small focused commits, testing edge cases before opening PRs, and writing components that teammates can reuse without digging into internals.",
    ],
  },
  {
    id: "clean-react-architecture",
    title: "Structuring Scalable MERN Frontends Without Over-Engineering",
    date: "2026",
    readTime: "3 min read",
    tags: ["Architecture", "React", "Clean Code"],
    excerpt:
      "Practical patterns I follow for separating data, reusable UI primitives, and page containers in React applications.",
    sections: [
      "Clean frontend code isn't about adding heavy abstractions—it's about keeping presentation, data definitions, and side effects decoupled.",
      "Separating static/structured data modules from JSX views, centralizing design tokens, and keeping components focused on a single responsibility makes debugging, responsive tuning, and onboarding dramatically faster.",
    ],
  },
];
