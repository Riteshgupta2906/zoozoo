
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import toast from "react-hot-toast";

export default function SchedulePage() {
  const [formData, setFormData] = useState({
    userEmail: "",
    jobDescription: "",
    aiQuestionnaire: "",
    rating: "",
    transcript: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateJson = (str) => {
    if (!str) return null;
    try {
      JSON.parse(str);
      return true;
    } catch (e) {
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!validateJson(formData.aiQuestionnaire)) {
      toast.error("AI Questionnaire must be valid JSON");
      setLoading(false);
      return;
    }
    if (formData.rating && !validateJson(formData.rating)) {
      toast.error("Rating must be valid JSON");
      setLoading(false);
      return;
    }
     if (formData.transcript && !validateJson(formData.transcript)) {
      toast.error("Transcript must be valid JSON");
      setLoading(false);
      return;
    }

    try {
        const payload = {
            ...formData,
            aiQuestionnaire: JSON.parse(formData.aiQuestionnaire),
            rating: formData.rating ? JSON.parse(formData.rating) : undefined,
            transcript: formData.transcript ? JSON.parse(formData.transcript) : undefined,
        }

      const response = await fetch("/api/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Failed to schedule");
      }

      toast.success("Schedule created successfully!");
      setFormData({
        userEmail: "",
        jobDescription: "",
        aiQuestionnaire: "",
        rating: "",
        transcript: "",
      });
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Schedule Interview</CardTitle>
          <CardDescription>Enter the details for the new interview schedule.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
             <div className="space-y-2">
              <Label htmlFor="userEmail">User Email</Label>
              <Input
                id="userEmail"
                name="userEmail"
                type="email"
                placeholder="email@example.com"
                value={formData.userEmail}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="jobDescription">Job Description</Label>
              <textarea
                id="jobDescription"
                name="jobDescription"
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Enter job description..."
                value={formData.jobDescription}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="aiQuestionnaire">AI Questionnaire (JSON)</Label>
               <textarea
                id="aiQuestionnaire"
                name="aiQuestionnaire"
                className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 font-mono"
                placeholder='{"questions": ["Q1", "Q2"] }'
                value={formData.aiQuestionnaire}
                onChange={handleChange}
                required
              />
            </div>
             <div className="space-y-2">
              <Label htmlFor="rating">Rating (JSON) - Optional</Label>
               <textarea
                id="rating"
                name="rating"
                className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 font-mono"
                 placeholder='{"score": 5}'
                value={formData.rating}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="transcript">Transcript (JSON) - Optional</Label>
               <textarea
                id="transcript"
                name="transcript"
                 className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 font-mono"
                 placeholder='[...]'
                value={formData.transcript}
                onChange={handleChange}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Creating..." : "Create Schedule"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
