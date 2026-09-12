import { Inbox } from "lucide-react";

export default function EmptyState({ title = "Nothing here yet", message = "Check back soon.", icon: Icon = Inbox }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-50 text-navy-400">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="text-lg font-semibold text-navy-800">{title}</h3>
      <p className="max-w-sm text-sm text-navy-500">{message}</p>
    </div>
  );
}
