"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Link as LinkIcon, Trash2 } from "lucide-react";
import { collection, deleteDoc, doc, onSnapshot, query, setDoc, where } from "firebase/firestore";
import { Card } from "@/components/ui/card";
import { PrimaryButton } from "@/components/ui/primary-button";
import { formatCurrency } from "@/lib/utils";
import { db } from "@/lib/firebase/client";
import { useAuth } from "@/context/auth-context";
import type { AccountDoc } from "@/lib/types";

const demoAccounts = [
  { name: "Community Bank Checking", type: "Checking", provider: "Plaid" },
  { name: "Sunrise Credit Union", type: "Savings", provider: "Plaid" },
  { name: "Neighborhood Credit Union", type: "Savings", provider: "Plaid" },
  { name: "Local Community Bank", type: "Checking", provider: "Plaid" },
];

export default function ConnectAccountsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<AccountDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    if (!user) {
      setAccounts([]);
      setLoading(false);
      return;
    }

    const q = query(collection(db, "accounts"), where("userId", "==", user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setAccounts(snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...(docSnap.data() as Omit<AccountDoc, "id">) })));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleConnect = async () => {
    if (!user) {
      router.push("/auth/login");
      return;
    }

    try {
      setConnecting(true);
      const nextAccount = demoAccounts[Math.floor(Math.random() * demoAccounts.length)];
      const docRef = doc(collection(db, "accounts"));
      await setDoc(docRef, {
        id: docRef.id,
        userId: user.uid,
        name: nextAccount.name,
        type: nextAccount.type,
        provider: nextAccount.provider,
        balance: Math.round(500 + Math.random() * 4000),
        lastSynced: new Date().toISOString(),
      });
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = async (accountId: string) => {
    await deleteDoc(doc(db, "accounts", accountId));
  };

  const lastSyncedLabel = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString();
  };

  const hasAccounts = accounts.length > 0;
  const heroCtaDisabled = connecting || loading;

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-10">
        <div className="mx-auto max-w-2xl space-y-6">
          <Card className="space-y-4 text-center">
            <h2 className="text-2xl font-semibold text-slate-900">Sign in to connect accounts</h2>
            <p className="text-sm text-slate-600">
              You need an account before we can link your institutions securely.
            </p>
            <PrimaryButton onClick={() => router.push("/auth/login")}>Go to sign in</PrimaryButton>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-3xl bg-gradient-to-br from-blue-50 via-slate-50 to-emerald-50 p-10">
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Secure setup</p>
          <h1 className="mt-2 text-4xl font-semibold text-slate-900">Connect your accounts</h1>
          <p className="mt-3 max-w-2xl text-base text-slate-600">
            We partner with Plaid to connect your institutions. ClearPath never sees or stores your credentials. Everything is encrypted and read-only.
          </p>
          <div className="mt-6 flex flex-wrap gap-4 text-sm">
            {["Bank-level encryption", "Read-only access", "Easy disconnect"].map((item) => (
              <span key={item} className="rounded-full bg-white px-4 py-2 text-slate-700">
                <ShieldCheck className="mr-2 inline h-4 w-4 text-emerald-500" />
                {item}
              </span>
            ))}
          </div>
        </div>
        <Card className="space-y-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">3 simple steps</p>
              <h2 className="text-2xl font-semibold text-slate-900">Connect in under a minute</h2>
            </div>
            <PrimaryButton onClick={handleConnect} loading={connecting} disabled={heroCtaDisabled}>
              <LinkIcon className="mr-2 h-4 w-4" /> Connect an account
            </PrimaryButton>
          </div>
          <ol className="space-y-3 text-sm text-slate-600">
            <li className="rounded-2xl bg-slate-50 p-4"><strong>1.</strong> Choose your bank or credit union.</li>
            <li className="rounded-2xl bg-slate-50 p-4"><strong>2.</strong> Sign in securely through Plaid Link.</li>
            <li className="rounded-2xl bg-slate-50 p-4"><strong>3.</strong> We sync transactions and show insights.</li>
          </ol>
          <div className="space-y-3">
            <p className="text-sm font-semibold text-slate-500">Connected accounts</p>
            {loading ? (
              <div className="space-y-3">
                {[0, 1].map((key) => (
                  <div key={key} className="h-20 animate-pulse rounded-2xl bg-slate-100" />
                ))}
              </div>
            ) : hasAccounts ? (
              <div className="space-y-3">
                {accounts.map((account) => (
                  <div key={account.id} className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{account.name}</p>
                      <p className="text-xs text-slate-500">
                        {account.type} • Last synced {lastSyncedLabel(account.lastSynced)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-900">{formatCurrency(account.balance)}</p>
                      <p className="text-xs text-slate-500">{account.provider}</p>
                    </div>
                    <button
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-500 hover:border-rose-200 hover:text-rose-600"
                      onClick={() => handleDisconnect(account.id)}
                    >
                      <Trash2 className="h-3 w-3" /> Disconnect
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-600">No accounts yet. Connect one to see your dashboard.</p>
            )}
          </div>
          {hasAccounts && (
            <PrimaryButton className="w-full" onClick={() => router.push("/dashboard")}>
              Go to my dashboard
            </PrimaryButton>
          )}
        </Card>
      </div>
    </div>
  );
}
