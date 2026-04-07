import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Shell from "../components/Shell";
import Card from "../components/Card";
import Button from "../components/Button";
import { signup } from "../api/client";

export default function SignupPage() {
  const nav = useNavigate();

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);

    if (!email.trim()) return setErr("Email is required.");
    if (!name.trim()) return setErr("Name is required.");
    if (!password.trim()) return setErr("Password is required.");

    setBusy(true);
    try {
      await signup(email.trim(), password, name.trim());
      alert("Signup success! Please sign in.");
      nav("/login");
    } catch (e: any) {
      setErr(e?.message || "Signup failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell title="Digital Banking • Sign up">
      <div className="max-w-md mx-auto">
        <Card>
          <div className="text-2xl font-semibold text-primary mb-1">Create account</div>
          <div className="text-sm text-gray-500 mb-6">Sign up to start using the app</div>

          {err && <div className="mb-4 text-sm text-red-600">{err}</div>}

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <div className="text-sm text-gray-600 mb-1">Name</div>
              <input
                className="w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-200"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </div>

            <div>
              <div className="text-sm text-gray-600 mb-1">Email</div>
              <input
                className="w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-200"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
              />
            </div>

            <div>
              <div className="text-sm text-gray-600 mb-1">Password</div>
              <input
                className="w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-200"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="4글자 이상 비밀번호"
              />
            </div>

            <Button type="submit" disabled={busy} className="w-full">
              {busy ? "Creating..." : "Sign up"}
            </Button>
          </form>

          <div className="mt-4 text-sm text-gray-600">
            Already have an account?{" "}
            <Link className="text-blue-700 hover:underline" to="/login">
              Sign in
            </Link>
          </div>
        </Card>
      </div>
    </Shell>
  );
}
