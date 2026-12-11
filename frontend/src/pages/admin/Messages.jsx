import { useEffect, useState } from "react";
import { Eye, Trash2, Mail, MailOpen, RotateCcw } from "lucide-react";
import DataTable from "../../components/admin/DataTable";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import Modal from "../../components/public/Modal";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import { adminApi } from "../../services/api";
import { useToast } from "../../context/ToastContext";

export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const { showToast } = useToast();

  const load = () => {
    setLoading(true);
    setError(null);
    adminApi
      .getMessages()
      .then((res) => setMessages(res.data.data))
      .catch(() => setError("Failed to load messages."))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openMessage = async (msg) => {
    setViewing(msg);
    if (msg.status !== "read") {
      try {
        await adminApi.markMessageRead(msg.id, true);
        setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, status: "read" } : m)));
        setViewing((v) => (v && v.id === msg.id ? { ...v, status: "read" } : v));
      } catch {
        /* non-critical */
      }
    }
  };

  const toggleRead = async (msg) => {
    try {
      const nextRead = msg.status !== "read";
      const nextStatus = nextRead ? "read" : "unread";
      await adminApi.markMessageRead(msg.id, nextRead);
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, status: nextStatus } : m)));
      setViewing((v) => (v && v.id === msg.id ? { ...v, status: nextStatus } : v));
      showToast(nextRead ? "Marked as read" : "Marked as unread", "success");
    } catch {
      showToast("Failed to update message.", "error");
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await adminApi.deleteMessage(deleting.id);
      setMessages((prev) => prev.filter((m) => m.id !== deleting.id));
      showToast("Message deleted", "success");
      setDeleting(null);
    } catch {
      showToast("Failed to delete message", "error");
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    {
      key: "status",
      label: "",
      render: (row) =>
        row.status === "read" ? <MailOpen className="h-4 w-4 text-navy-300" /> : <Mail className="h-4 w-4 text-royal-400" />,
    },
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "subject", label: "Subject" },
    { key: "created_at", label: "Date", render: (row) => new Date(row.created_at).toLocaleDateString() },
  ];

  if (loading) return <Loader label="Loading messages..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-4">
      <DataTable
        columns={columns}
        data={messages}
        emptyMessage="No messages yet."
        renderActions={(row) => (
          <div className="flex items-center justify-end gap-2">
            <button onClick={() => openMessage(row)} className="rounded-lg p-2 text-navy-500 hover:bg-navy-50 hover:text-royal-400" aria-label="View">
              <Eye className="h-4 w-4" />
            </button>
            <button onClick={() => setDeleting(row)} className="rounded-lg p-2 text-navy-500 hover:bg-red-400/15 hover:text-red-300" aria-label="Delete">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      />

      <Modal open={!!viewing} onClose={() => setViewing(null)} className="max-w-lg">
        {viewing && (
          <div className="p-6">
            <div className="mb-1 flex items-start justify-between gap-3">
              <h3 className="text-lg font-semibold text-navy-900">{viewing.subject}</h3>
              <button
                onClick={() => toggleRead(viewing)}
                className="flex shrink-0 items-center gap-1.5 rounded-lg bg-navy-50 px-2.5 py-1.5 text-xs font-medium text-navy-700 hover:bg-navy-100"
              >
                {viewing.status === "read" ? <RotateCcw className="h-3.5 w-3.5" /> : <MailOpen className="h-3.5 w-3.5" />}
                {viewing.status === "read" ? "Mark unread" : "Mark read"}
              </button>
            </div>
            <p className="mb-4 text-xs text-navy-400">
              From {viewing.name} ({viewing.email}) {viewing.phone && `· ${viewing.phone}`} ·{" "}
              {new Date(viewing.created_at).toLocaleString()}
            </p>
            <p className="whitespace-pre-line text-sm text-navy-700 leading-relaxed">{viewing.message}</p>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={busy}
        title="Delete this message?"
        message="This action cannot be undone."
      />
    </div>
  );
}

