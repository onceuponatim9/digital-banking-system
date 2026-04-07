import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Shell from "../components/Shell";
import Card from "../components/Card";
import Button from "../components/Button";
import { fetchAccounts, type Account, api } from "../api/client";

export default function Dashboard() {
  const nav = useNavigate();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    setErr(null);
    setLoading(true);
    try {
      const data = await fetchAccounts();
      setAccounts(data);
    } catch (e: any) {
      setErr(e.message || "Failed to load accounts");
    } finally {
      setLoading(false);
    }
  }
  
  async function createAccount() {
    setErr(null);
    try {
      await api("/api/accounts", { method: "POST", body: JSON.stringify({}) });
      await load();
    } catch (e: any) {
      setErr(e.message || "Failed to create account");
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <Shell title="Digital Banking • Dashboard">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-xl font-semibold text-primary">Accounts</div>
          <div className="text-sm text-gray-500">Your balances and recent activity</div>
        </div>
        <Button onClick={createAccount}>+ Create</Button>
      </div>

      {err && <div className="mb-4 text-sm text-red-600">{err}</div>}

      {loading ? (
        <Card>Loading...</Card>
      ) : accounts.length === 0 ? (
        <Card>
          <div className="text-sm text-gray-600">No accounts yet. Create one to start.</div>
        </Card>
      ) : (
        <div className="grid gap-3">
          {accounts.map((a) => (
            <button
              key={a.accountNumber}
              className="text-left"
              onClick={() => nav(`/accounts/${a.accountNumber}`)}
            >
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-gray-500">Account Number</div>
                    <div className="font-semibold">{a.accountNumber}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-500">Balance</div>
                    <div className="text-lg font-semibold text-primary">
                      {a.balance.toLocaleString()} KRW
                    </div>
                  </div>
                </div>
              </Card>
            </button>
          ))}
        </div>
      )}

      <div className="mt-6">
        <Button variant="ghost" onClick={() => nav("/transfer")}>
          Go to Transfer →
        </Button>
      </div>
    </Shell>
  );
}
