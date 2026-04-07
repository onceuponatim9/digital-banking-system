import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { logout } from "../api/client";

export default function Shell({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const nav = useNavigate();

  return (
    <div className="min-h-screen bg-surface">
      <header className="bg-primary text-white">
        <div className="mx-auto max-w-5xl px-5 py-4 flex items-center justify-between">
          <div className="font-semibold tracking-wide">{title}</div>

          <button
            className="text-sm opacity-90 hover:opacity-100"
            onClick={() => {
              logout();
              nav("/login");
            }}
          >
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-6">{children}</main>
    </div>
  );
}
