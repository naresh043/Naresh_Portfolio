import { useEffect } from "react";

export default function PageMeta({ title, description }) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} | Naresh Sanjeev`
      : "Naresh Sanjeev | MERN Stack Developer | Full Stack Portfolio";
    document.title = fullTitle;

    if (description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) {
        meta.setAttribute("content", description);
      }
    }
  }, [title, description]);

  return null;
}
