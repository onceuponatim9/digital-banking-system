import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Card from "../components/Card";
import Button from "../components/Button";
import Input from "../components/Input";
import { login } from "../api/client";

export default function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-5">
      <div className="w-full max-w-md">
        <div className="mb-4 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-primary text-white font-bold">
            DB
          </div>
          <h1 className="mt-3 text-xl font-semibold text-primary">
            Digital Banking
          </h1>
          <p className="mt-1 text-sm text-gray-500">Sign in to continue</p>
        </div>

        <Card>
          <div className="space-y-4">
            {/* Email */}
            <div className="flex items-center gap-3">
              <label className="w-24 text-sm text-gray-600">Email</label>
              <div className="flex-1">
                <Input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div className="flex items-center gap-3">
              <label className="w-24 text-sm text-gray-600">Password</label>
              <div className="flex-1">
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>
            </div>

            {err && <div className="text-sm text-red-600">{err}</div>}

            <Button
              className="w-full mt-2"
              disabled={loading}
              onClick={async () => {
                setErr(null);
                setLoading(true);

                try {
                  await login(email, password);
                  nav("/");
                } catch (e: any) {
                  setErr(e?.message || "Login failed");
                } finally {
                  setLoading(false);
                }
              }}
            >
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </div>

          <div className="mt-4 text-sm text-gray-600 text-center">
            Don&apos;t have an account?{" "}
            <Link className="text-blue-700 hover:underline" to="/signup">
              Sign up
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
