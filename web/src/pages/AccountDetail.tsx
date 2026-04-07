import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Shell from "../components/Shell";
import Card from "../components/Card";
import Button from "../components/Button";
import {
  fetchAccount,
  fetchTransactionsPaged,
  deposit as depositApi,
  withdraw as withdrawApi,
  type Account,
  type Transaction,
  type PageResponse,
} from "../api/client";

export default function AccountDetail() {
  const nav = useNavigate();
  const { accountNumber } = useParams();

  const [account, setAccount] = useState<Account | null>(null);
  const [txPage, setTxPage] = useState<PageResponse<Transaction> | null>(null);
  const [page, setPage] = useState(0);

  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [amount, setAmount] = useState<string>("10000");
  const [busy, setBusy] = useState(false);

  async function loadAccount() {
    if (!accountNumber) return;
    const data = await fetchAccount(accountNumber);
    setAccount(data);
  }

  async function loadTransactions(targetPage: number) {
    if (!accountNumber) return;
    const data = await fetchTransactionsPaged(accountNumber, targetPage, 10);
    setTxPage(data);
    setPage(targetPage);
  }

  async function refresh(targetPage = page) {
    if (!accountNumber) return;
    await loadAccount();
    await loadTransactions(targetPage);
  }

  useEffect(() => {
    async function load() {
      if (!accountNumber) return;
      setErr(null);
      setLoading(true);
      try {
        await loadAccount();
        await loadTransactions(0);
      } catch (e: any) {
        setErr(e?.message || "Failed to load account");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [accountNumber]);

  function getTransactionLabel(type?: string) {
    switch (type) {
      case "DEPOSIT":
        return "Deposit";
      case "WITHDRAW":
        return "Withdraw";
      case "TRANSFER_OUT":
        return "Transfer Out";
      case "TRANSFER_IN":
        return "Transfer In";
      default:
        return "Transaction";
    }
  }

  async function onDeposit() {
    if (!accountNumber) return;

    const n = Number(amount);
    if (!Number.isFinite(n) || n <= 0) {
      setErr("Amount must be a positive number.");
      return;
    }

    setBusy(true);
    setErr(null);
    try {
      await depositApi(accountNumber, n);
      await refresh(page);
    } catch (e: any) {
      setErr(e?.message || "Deposit failed");
    } finally {
      setBusy(false);
    }
  }

  async function onWithdraw() {
    if (!accountNumber) return;

    const n = Number(amount);
    if (!Number.isFinite(n) || n <= 0) {
      setErr("Amount must be a positive number.");
      return;
    }

    setBusy(true);
    setErr(null);
    try {
      await withdrawApi(accountNumber, n);
      await refresh(page);
    } catch (e: any) {
      setErr(e?.message || "Withdraw failed");
    } finally {
      setBusy(false);
    }
  }

  async function goPrevPage() {
    if (!txPage || txPage.first) return;
    try {
      setErr(null);
      await loadTransactions(page - 1);
    } catch (e: any) {
      setErr(e?.message || "Failed to load previous page");
    }
  }

  async function goNextPage() {
    if (!txPage || txPage.last) return;
    try {
      setErr(null);
      await loadTransactions(page + 1);
    } catch (e: any) {
      setErr(e?.message || "Failed to load next page");
    }
  }

  return (
    <Shell title="Digital Banking • Account">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-xl font-semibold text-primary">Account Detail</div>
          <div className="text-sm text-gray-500">{accountNumber}</div>
        </div>

        <Button onClick={() => nav("/")}>← Back</Button>
      </div>

      {err && <div className="mb-4 text-sm text-red-600">{err}</div>}

      {loading ? (
        <Card>Loading...</Card>
      ) : !account ? (
        <Card>Not found</Card>
      ) : (
        <>
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-500">Account Number</div>
                <div className="font-semibold">{account.accountNumber}</div>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-500">Balance</div>
                <div className="text-2xl font-semibold text-primary">
                  {account.balance.toLocaleString()} KRW
                </div>
              </div>
            </div>
          </Card>

          <div className="mt-4">
            <Card>
              <div className="font-semibold text-primary mb-3">Quick Actions</div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  className="w-full sm:w-64 rounded-xl border border-gray-200 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-200"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Amount (KRW)"
                  inputMode="numeric"
                />

                <div className="flex gap-2">
                  <Button onClick={onDeposit} disabled={busy}>
                    {busy ? "Working..." : "Deposit"}
                  </Button>
                  <Button onClick={onWithdraw} disabled={busy}>
                    {busy ? "Working..." : "Withdraw"}
                  </Button>
                </div>
              </div>

              <div className="mt-2 text-xs text-gray-500">
                Tip: try Deposit 10000, then Withdraw 3000.
              </div>
            </Card>
          </div>

          <div className="mt-4">
            <Card>
              <div className="flex items-center justify-between mb-3">
                <div className="font-semibold text-primary">Transactions</div>
                <div className="text-sm text-gray-500">
                  {txPage ? `${txPage.totalElements} items` : "0 items"}
                </div>
              </div>

              {!txPage || txPage.content.length === 0 ? (
                <div className="text-sm text-gray-500">No transactions yet.</div>
              ) : (
                <>
                  <div className="divide-y">
                    {txPage.content.map((t, idx) => (
                      <div key={t.id ?? idx} className="py-3 flex items-center justify-between">
                        <div>
                          <div className="font-medium">{getTransactionLabel(t.type)}</div>
                          {t.createdAt && (
                            <div className="text-xs text-gray-500">{t.createdAt}</div>
                          )}
                        </div>

                        <div className="font-semibold">
                          {Number(t.amount ?? 0).toLocaleString()} KRW
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <Button onClick={goPrevPage} disabled={txPage.first}>
                      Previous
                    </Button>

                    <div className="text-sm text-gray-500">
                      Page {txPage.number + 1} / {txPage.totalPages}
                    </div>

                    <Button onClick={goNextPage} disabled={txPage.last}>
                      Next
                    </Button>
                  </div>
                </>
              )}
            </Card>
          </div>

          <div className="mt-6 flex gap-2">
            <Button onClick={() => nav("/transfer")}>Transfer</Button>
            <Button onClick={() => nav("/")}>Accounts</Button>
          </div>
        </>
      )}
    </Shell>
  );
}