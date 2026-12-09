import { Link } from "react-router-dom";
import { ArrowLeft, FolderGit2 } from "lucide-react";
import PageMeta from "../components/layout/PageMeta";

export default function NotFound() {
  return (
    <>
      <PageMeta title="404 Not Found" noindex />
      <div className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 text-center">
        <span className="font-mono-code border border-[#E8470A]/40 bg-[#E8470A]/10 px-3 py-1 text-xs font-semibold tracking-widest text-[#E8470A] uppercase">
          404 // ROUTE NOT FOUND
        </span>
        <h1 className="font-display mt-4 text-5xl font-black text-[#EAE4D5] sm:text-7xl">
          PAGE NOT FOUND
        </h1>
        <p className="mt-3 text-sm text-[#EAE4D5]/65 sm:text-base">
          The route you requested does not exist or may have moved.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="font-mono-code inline-flex items-center gap-2 bg-[#E8470A] px-5 py-2.5 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-[#ff5719]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <Link
            to="/projects"
            className="font-mono-code inline-flex items-center gap-2 border border-white/15 bg-white/[0.03] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#EAE4D5] uppercase transition hover:border-[#E8470A]"
          >
            <FolderGit2 className="h-4 w-4 text-[#E8470A]" />
            View Projects
          </Link>
        </div>
      </div>
    </>
  );
}
