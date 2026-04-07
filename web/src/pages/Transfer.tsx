import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Shell from "../components/Shell";
import Card from "../components/Card";
import Button from "../components/Button";
import { fetchAccounts, transfer, type Account } from "../api/client";

export default function TransferPage() {
  const nav = useNavigate();

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const [from, setFrom] = useState<string>("");
  const [to, setTo] = useState<string>("");
  const [amount, setAmount] = useState<string>("1000");

  async function loadAccounts() {
    setErr(null);
    setLoading(true);
    try {
      const list = await fetchAccounts();
      setAccounts(list);

      // 기본 from 자동 선택
      if (!from && list.length > 0) setFrom(list[0].accountNumber);
    } catch (e: any) {
      setErr(e?.message || "Failed to load accounts");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAccounts();
  }, []);

  const fromAccount = useMemo(
    () => accounts.find((a) => a.accountNumber === from) || null,
    [accounts, from]
  );

  async function onTransfer() {
    setErr(null);

    const n = Number(amount);
    if (!from) return setErr("Please select a 'From' account.");
    if (!to.trim()) return setErr("Please enter a 'To' account number.");
    if (!Number.isFinite(n) || n <= 0) return setErr("Amount must be a positive number.");
    if (from === to.trim()) return setErr("You cannot transfer to the same account.");

    setBusy(true);
    try {
      await transfer(from, to.trim(), n);

      // 성공 후 계좌 목록 갱신, 잔액 반영
      await loadAccounts();

      alert("Transfer success!");
      nav("/"); // Accounts로 이동
    } catch (e: any) {
      setErr(e?.message || "Transfer failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell title="Digital Banking • Transfer">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-xl font-semibold text-primary">Transfer</div>
          <div className="text-sm text-gray-500">Send money between accounts</div>
        </div>
        <Button onClick={() => nav("/")}>← Back</Button>
      </div>

      {err && <div className="mb-4 text-sm text-red-600">{err}</div>}

      {loading ? (
        <Card>Loading...</Card>
      ) : (
        <Card>
          {/* From */}
          <div className="mb-4">
            <div className="text-sm text-gray-600 mb-1">From</div>
            <select
              className="w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-200"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            >
              {accounts.length === 0 ? (
                <option value="">No accounts</option>
              ) : (
                accounts.map((a) => (
                  <option key={a.accountNumber} value={a.accountNumber}>
                    {a.accountNumber} • {a.balance.toLocaleString()} KRW
                  </option>
                ))
              )}
            </select>

            {fromAccount && (
              <div className="mt-2 text-xs text-gray-500">
                Available balance: <b>{fromAccount.balance.toLocaleString()} KRW</b>
              </div>
            )}
          </div>

          {/* To */}
          <div className="mb-4">
            <div className="text-sm text-gray-600 mb-1">To (account number)</div>
            <input
              className="w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-200"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="e.g. 1234567890"
            />
          </div>

          {/* Amount */}
          <div className="mb-4">
            <div className="text-sm text-gray-600 mb-1">Amount (KRW)</div>
            <input
              className="w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-200"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              inputMode="numeric"
              placeholder="1000"
            />
          </div>

          <div className="flex gap-2">
            <Button onClick={onTransfer} disabled={busy || accounts.length === 0}>
              {busy ? "Transferring..." : "Transfer"}
            </Button>
            <Button onClick={loadAccounts} disabled={busy}>
              Refresh
            </Button>
          </div>
        </Card>
      )}
    </Shell>
  );
}
