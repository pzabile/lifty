"use client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Scale, Plus, TrendingDown, TrendingUp } from "lucide-react";
import { format } from "date-fns";
import { BodyWeightChart } from "@/components/charts/BodyWeightChart";

interface Measurement {
  id: string;
  date: string;
  weight: number | null;
  bodyFat: number | null;
  chest: number | null;
  waist: number | null;
  notes: string | null;
}

export default function BodyPage() {
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    date: format(new Date(), "yyyy-MM-dd"),
    weight: "",
    bodyFat: "",
    chest: "",
    waist: "",
    notes: "",
  });

  useEffect(() => {
    fetch("/api/body")
      .then((r) => r.json())
      .then((d) => { setMeasurements(d); setLoading(false); });
  }, []);

  const handleSave = async () => {
    const res = await fetch("/api/body", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: form.date,
        weight: form.weight ? Number(form.weight) : undefined,
        bodyFat: form.bodyFat ? Number(form.bodyFat) : undefined,
        chest: form.chest ? Number(form.chest) : undefined,
        waist: form.waist ? Number(form.waist) : undefined,
        notes: form.notes || undefined,
      }),
    });
    const newMeasurement = await res.json();
    setMeasurements([newMeasurement, ...measurements]);
    setShowForm(false);
    setForm({ date: format(new Date(), "yyyy-MM-dd"), weight: "", bodyFat: "", chest: "", waist: "", notes: "" });
  };

  const latest = measurements[0];
  const prev = measurements[1];
  const weightDiff = latest?.weight && prev?.weight ? latest.weight - prev.weight : null;

  const chartData = measurements
    .filter((m) => m.weight)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map((m) => ({ date: format(new Date(m.date), "MMM d"), weight: m.weight! }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Body Tracking</h1>
          <p className="text-muted-foreground">Track your body composition over time</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="gap-2">
          <Plus className="w-4 h-4" />
          Log Measurement
        </Button>
      </div>

      {/* Current stats */}
      {latest && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              label: "Weight",
              value: latest.weight ? `${latest.weight} kg` : "—",
              diff: weightDiff,
              unit: "kg",
            },
            {
              label: "Body Fat",
              value: latest.bodyFat ? `${latest.bodyFat}%` : "—",
              diff: null,
              unit: "%",
            },
            {
              label: "Chest",
              value: latest.chest ? `${latest.chest} cm` : "—",
              diff: null,
              unit: "cm",
            },
            {
              label: "Waist",
              value: latest.waist ? `${latest.waist} cm` : "—",
              diff: null,
              unit: "cm",
            },
          ].map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">{stat.label}</p>
                    <p className="text-xl font-bold mt-1">{stat.value}</p>
                    {stat.diff !== null && (
                      <div className={`flex items-center gap-1 text-xs mt-1 ${stat.diff > 0 ? "text-red-400" : "text-green-400"}`}>
                        {stat.diff > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {stat.diff > 0 ? "+" : ""}{stat.diff.toFixed(1)} {stat.unit}
                      </div>
                    )}
                  </div>
                  <Scale className="w-4 h-4 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Log form */}
      {showForm && (
        <Card>
          <CardHeader><CardTitle className="text-base">New Measurement</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-muted-foreground block mb-1.5">Date</label>
                <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1.5">Weight (kg)</label>
                <Input type="number" step="0.1" placeholder="75.5" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1.5">Body Fat %</label>
                <Input type="number" step="0.1" placeholder="15.0" value={form.bodyFat} onChange={(e) => setForm({ ...form, bodyFat: e.target.value })} />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1.5">Chest (cm)</label>
                <Input type="number" step="0.5" placeholder="100" value={form.chest} onChange={(e) => setForm({ ...form, chest: e.target.value })} />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1.5">Waist (cm)</label>
                <Input type="number" step="0.5" placeholder="80" value={form.waist} onChange={(e) => setForm({ ...form, waist: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1.5">Notes</label>
              <Input placeholder="How are you feeling?" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
            <div className="flex gap-3">
              <Button onClick={handleSave} className="flex-1">Save</Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Weight chart */}
      {chartData.length > 1 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Weight Over Time</CardTitle></CardHeader>
          <CardContent>
            <BodyWeightChart data={chartData} />
          </CardContent>
        </Card>
      )}

      {/* History table */}
      {measurements.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">History</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-1">
              <div className="grid grid-cols-4 text-xs text-muted-foreground font-medium mb-2">
                <span>Date</span>
                <span className="text-center">Weight</span>
                <span className="text-center">Body Fat</span>
                <span className="text-center">Waist</span>
              </div>
              {measurements.map((m) => (
                <div key={m.id} className="grid grid-cols-4 text-sm py-2 border-b last:border-0">
                  <span className="text-muted-foreground">{format(new Date(m.date), "MMM d, yyyy")}</span>
                  <span className="text-center">{m.weight ? `${m.weight} kg` : "—"}</span>
                  <span className="text-center">{m.bodyFat ? `${m.bodyFat}%` : "—"}</span>
                  <span className="text-center">{m.waist ? `${m.waist} cm` : "—"}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {!loading && measurements.length === 0 && !showForm && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Scale className="w-16 h-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No measurements yet</h3>
            <p className="text-muted-foreground mb-6">Start tracking your body composition</p>
            <Button onClick={() => setShowForm(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Log First Measurement
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
