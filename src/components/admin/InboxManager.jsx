import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Archive, CheckCheck, Mail, MailOpen, Trash2 } from "lucide-react";
import { adminApi, formatApiError } from "../../services/api";

const STATUS_FILTERS = ["all", "new", "read", "archived"];

export default function InboxManager() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("all");
  const [busyId, setBusyId] = useState(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin-inbox"],
    queryFn: adminApi.getContactMessages,
  });

  const messages = useMemo(() => data?.messages || [], [data]);
  const unreadCount = data?.unreadCount || 0;

  const filtered = useMemo(() => {
    if (filter === "all") return messages;
    return messages.filter((m) => m.status === filter);
  }, [messages, filter]);

  const refreshInbox = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-inbox"] }),
      queryClient.invalidateQueries({ queryKey: ["admin-analytics"] }),
    ]);
  };

  const handleStatus = async (id, status) => {
    setBusyId(id);
    try {
      await adminApi.updateContactStatus(id, status);
      toast.success(`Marked as ${status}`);
      await refreshInbox();
    } catch (err) {
      toast.error(formatApiError(err, "Failed to update status"));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete inquiry from "${name}"?`)) return;
    setBusyId(id);
    try {
      await adminApi.deleteContactMessage(id);
      toast.success("Inquiry deleted");
      await refreshInbox();
    } catch (err) {
      toast.error(formatApiError(err, "Failed to delete inquiry"));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl font-black text-[#EAE4D5]">
            CONTACT INBOX
          </h2>
          <p className="text-xs text-[#EAE4D5]/60">
            Inquiries submitted via the portfolio Contact form (persisted in
            MongoDB). {unreadCount} unread.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={filter === s}
              onClick={() => setFilter(s)}
              className={`font-mono-code border px-3 py-1.5 text-[11px] font-semibold uppercase transition ${
                filter === s
                  ? "border-[#E8470A] bg-[#c83a06] text-white"
                  : "border-white/15 bg-white/[0.02] text-[#EAE4D5]/75 hover:border-white/35"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="py-10 text-center text-sm text-[#EAE4D5]/65">
          Loading inquiries...
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="studio-panel space-y-3 border-rose-500/40 bg-rose-500/10 p-6 text-center"
        >
          <p className="text-sm text-rose-200">
            Could not load contact inquiries from the API.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="font-mono-code bg-[#c83a06] px-4 py-2 text-xs font-semibold text-white uppercase hover:bg-[#a83004]"
          >
            Retry
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="studio-panel p-10 text-center text-sm text-[#EAE4D5]/60">
          No {filter === "all" ? "" : `${filter} `}inquiries yet.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <div
              key={item._id}
              className={`studio-panel space-y-3 p-5 ${
                item.status === "new" ? "border-[#E8470A]/50" : ""
              }`}
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono-code text-[11px]">
                    <span
                      className={`border px-2 py-0.5 uppercase ${
                        item.status === "new"
                          ? "border-[#E8470A]/50 bg-[#E8470A]/15 text-[#E8470A]"
                          : item.status === "read"
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                            : "border-white/15 bg-white/[0.03] text-[#EAE4D5]/60"
                      }`}
                    >
                      {item.status}
                    </span>
                    <span className="text-[#EAE4D5]/55">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                    {item.emailSent && (
                      <span className="text-emerald-400">• EmailJS sent</span>
                    )}
                  </div>
                  <h3 className="font-display mt-2 text-2xl font-bold text-[#EAE4D5]">
                    {item.subject}
                  </h3>
                  <p className="font-mono-code text-xs text-[#E8470A]">
                    From: {item.name} ({item.contact})
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(item.contact) && (
                    <a
                      href={`mailto:${item.contact}?subject=${encodeURIComponent(
                        `Re: ${item.subject}`
                      )}`}
                      className="font-mono-code inline-flex items-center gap-1 border border-white/15 px-2.5 py-1 text-[11px] text-[#EAE4D5] uppercase hover:border-[#E8470A]"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#E8470A]" /> Reply
                    </a>
                  )}
                  {item.status !== "read" && (
                    <button
                      type="button"
                      disabled={busyId === item._id}
                      onClick={() => handleStatus(item._id, "read")}
                      className="font-mono-code inline-flex items-center gap-1 border border-emerald-500/35 px-2.5 py-1 text-[11px] text-emerald-300 uppercase hover:bg-emerald-500/10 disabled:opacity-50"
                    >
                      <CheckCheck className="h-3.5 w-3.5" /> Read
                    </button>
                  )}
                  {item.status !== "archived" ? (
                    <button
                      type="button"
                      disabled={busyId === item._id}
                      onClick={() => handleStatus(item._id, "archived")}
                      className="font-mono-code inline-flex items-center gap-1 border border-white/15 px-2.5 py-1 text-[11px] text-[#EAE4D5]/75 uppercase hover:border-white/40 disabled:opacity-50"
                    >
                      <Archive className="h-3.5 w-3.5" /> Archive
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === item._id}
                      onClick={() => handleStatus(item._id, "new")}
                      className="font-mono-code inline-flex items-center gap-1 border border-white/15 px-2.5 py-1 text-[11px] text-[#EAE4D5]/75 uppercase hover:border-[#E8470A] disabled:opacity-50"
                    >
                      <MailOpen className="h-3.5 w-3.5" /> Reopen
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyId === item._id}
                    onClick={() => handleDelete(item._id, item.name)}
                    className="font-mono-code inline-flex items-center gap-1 border border-rose-500/30 px-2.5 py-1 text-[11px] text-rose-400 uppercase hover:bg-rose-500/10 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>

              <p className="border-t border-white/10 pt-3 text-sm leading-relaxed whitespace-pre-wrap text-[#EAE4D5]/80">
                {item.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
