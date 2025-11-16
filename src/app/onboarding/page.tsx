"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { PrimaryButton } from "@/components/ui/primary-button";
import { Card } from "@/components/ui/card";
import { Tag } from "@/components/ui/tag";
import { db } from "@/lib/firebase/client";
import { useAuth } from "@/context/auth-context";

const steps = ["Profile", "Goals", "Habits"];

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    incomeRange: "40k-60k",
    confidence: 3,
    goals: ["Emergency fund"],
    timeHorizon: "medium",
    habits: ["I track my spending"],
    tone: "gentle",
  });
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const loadProfile = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      const userRef = doc(db, "users", user.uid);
      const snapshot = await getDoc(userRef);
      if (!isMounted) return;
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data?.onboardingComplete) {
          router.replace("/connect-accounts");
          return;
        }
        setForm({
          incomeRange: data?.incomeRange ?? "40k-60k",
          confidence: typeof data?.confidenceScore === "number" ? data.confidenceScore : 3,
          goals: Array.isArray(data?.goals) && data.goals.length ? data.goals : ["Emergency fund"],
          timeHorizon: data?.timeHorizon ?? "medium",
          habits: Array.isArray(data?.habits) && data.habits.length ? data.habits : ["I track my spending"],
          tone: data?.tonePreference ?? "gentle",
        });
      }
      setLoading(false);
    };

    if (!authLoading) {
      if (!user) {
        setLoading(false);
        router.replace("/auth/login");
      } else {
        loadProfile();
      }
    }

    return () => {
      isMounted = false;
    };
  }, [authLoading, user, router]);

  const updateArrayField = (field: "goals" | "habits", value: string) => {
    setForm((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((item) => item !== value) : [...prev[field], value],
      };
    });
  };

  const handleFinish = async () => {
    if (!user) {
      router.push("/auth/signup");
      return;
    }
    setSaving(true);
    try {
      await setDoc(
        doc(db, "users", user.uid),
        {
          incomeRange: form.incomeRange,
          confidenceScore: form.confidence,
          goals: form.goals,
          timeHorizon: form.timeHorizon,
          habits: form.habits,
          tonePreference: form.tone,
          onboardingComplete: true,
          updatedAt: new Date().toISOString(),
        },
        { merge: true },
      );
      router.push("/connect-accounts");
    } finally {
      setSaving(false);
    }
  };

  const nextStep = () => {
    if (step === steps.length - 1) {
      handleFinish();
    } else {
      setStep((prev) => prev + 1);
    }
  };

  const prevStep = () => setStep((prev) => Math.max(0, prev - 1));

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-emerald-50 px-4 py-12">
        <div className="mx-auto max-w-3xl">
          <Card className="space-y-4">
            <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
            <div className="h-8 w-2/3 animate-pulse rounded bg-slate-200" />
            <div className="h-32 animate-pulse rounded bg-slate-100" />
            <div className="flex justify-between">
              <div className="h-8 w-20 animate-pulse rounded bg-slate-200" />
              <div className="h-10 w-32 animate-pulse rounded bg-slate-300" />
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-emerald-50 px-4 py-12">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between text-sm font-semibold text-slate-500">
          {steps.map((label, index) => (
            <div key={label} className="flex flex-1 items-center gap-2">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full ${index <= step ? "bg-blue-600 text-white" : "bg-white text-slate-400"}`}>
                {index + 1}
              </div>
              <span>{label}</span>
              {index < steps.length - 1 ? <div className="h-px flex-1 bg-slate-200" /> : null}
            </div>
          ))}
        </div>
        <Card className="space-y-6">
          <div>
            <Tag className="bg-blue-50 text-blue-700">Step {step + 1} of {steps.length}</Tag>
            <h1 className="mt-3 text-3xl font-semibold text-slate-900">
              {step === 0 && "Tell us about your money comfort level"}
              {step === 1 && "What goals should we cheer for?"}
              {step === 2 && "Help us tailor the right tone"}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              We keep everything judgment-free and private.
            </p>
          </div>

          {step === 0 && (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-600">Approx monthly income</label>
                <select
                  className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3"
                  value={form.incomeRange}
                  onChange={(event) => setForm((prev) => ({ ...prev, incomeRange: event.target.value }))}
                >
                  <option value="20k-40k">$20k - $40k</option>
                  <option value="40k-60k">$40k - $60k</option>
                  <option value="60k-80k">$60k - $80k</option>
                  <option value="80k+">$80k+</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600">Financial confidence</label>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={form.confidence}
                  onChange={(event) => setForm((prev) => ({ ...prev, confidence: Number(event.target.value) }))}
                  className="w-full"
                />
                <p className="mt-2 text-sm text-slate-600">{form.confidence} / 5</p>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-slate-600">Select goals</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {["Pay off debt", "Emergency fund", "Save for a trip", "Build credit"].map((goal) => (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => updateArrayField("goals", goal)}
                      className={`rounded-full px-4 py-2 text-sm font-medium ${form.goals.includes(goal) ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"}`}
                    >
                      {goal}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600">Time horizon</p>
                <div className="mt-2 flex gap-2">
                  {["short", "medium", "long"].map((horizon) => (
                    <button
                      key={horizon}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, timeHorizon: horizon }))}
                      className={`flex-1 rounded-2xl px-4 py-3 text-sm font-semibold ${form.timeHorizon === horizon ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}
                    >
                      {horizon[0].toUpperCase() + horizon.slice(1)} term
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-slate-600">Money habits</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {["I track my spending", "I rely on credit", "I automate savings", "I avoid budgets"].map((habit) => (
                    <button
                      key={habit}
                      type="button"
                      onClick={() => updateArrayField("habits", habit)}
                      className={`rounded-full px-4 py-2 text-sm font-medium ${form.habits.includes(habit) ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}
                    >
                      {habit}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600">Preferred tone</p>
                <div className="mt-2 flex gap-4">
                  {["gentle", "direct"].map((tone) => (
                    <label key={tone} className="flex flex-1 cursor-pointer flex-col rounded-2xl border border-slate-200 px-4 py-3">
                      <input
                        type="radio"
                        name="tone"
                        className="hidden"
                        checked={form.tone === tone}
                        onChange={() => setForm((prev) => ({ ...prev, tone }))}
                      />
                      <span className="text-sm font-semibold text-slate-900">{tone === "gentle" ? "Gentle encouragement" : "Direct motivation"}</span>
                      <span className="mt-1 text-xs text-slate-500">
                        {tone === "gentle" ? "Soft reminders" : "Honest pep talks"}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between">
            <button className="text-sm font-semibold text-slate-500" type="button" onClick={prevStep} disabled={step === 0}>
              Back
            </button>
            <PrimaryButton type="button" onClick={nextStep} loading={saving} disabled={saving}>
              {step === steps.length - 1 ? "Finish & connect accounts" : "Continue"}
            </PrimaryButton>
          </div>
        </Card>
      </div>
    </div>
  );
}
