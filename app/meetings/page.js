"use client";

import React, { useEffect, useState } from "react";
import {
  Video,
  Calendar,
  Loader2,
  Clock,
  User,
  FileText,
  BarChart3,
  CheckCircle2,
  Plus,
  Search,
  Filter,
} from "lucide-react";
import Link from "next/link";
import { checkSessionsBatch } from "@/app/actions/session";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";

export default function MeetingsPage() {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [availableStats, setAvailableStats] = useState({});

  useEffect(() => {
    const fetchMeetings = async () => {
      try {
        const res = await fetch("/api/meeting");
        if (!res.ok) throw new Error("Failed to fetch meetings");
        const data = await res.json();
        setMeetings(data);

        // Check for stats availability
        const sessionIds = data.map((m) => m.sessionId).filter(Boolean);
        if (sessionIds.length > 0) {
          const statsMap = await checkSessionsBatch(sessionIds);
          setAvailableStats(statsMap);
        }
      } catch (error) {
        console.error("Error fetching meetings:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMeetings();
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Generate dummy candidate name from email or use default
  const getCandidateName = (email) => {
    if (!email) return "John Doe";
    const name = email.split("@")[0];
    return name
      .split(".")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
  };

  // Generate dummy job title from description
  const getJobTitle = (description) => {
    if (!description) return "Software Engineer";
    const words = description.split(" ").slice(0, 3).join(" ");
    return words.length > 30 ? words.substring(0, 30) + "..." : words;
  };

  // Get status badge
  const getStatusBadge = (meeting) => {
    const hasStats = availableStats[meeting.sessionId];
    if (hasStats) {
      return (
        <Badge
          variant="secondary"
          className="bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200 gap-1"
        >
          <CheckCircle2 className="w-3 h-3" />
          Completed
        </Badge>
      );
    }
    return (
      <Badge
        variant="outline"
        className="text-slate-600 border-slate-300 gap-1"
      >
        <Clock className="w-3 h-3" />
        Scheduled
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const completedCount = Object.keys(availableStats).length;
  const scheduledCount = meetings.length - completedCount;
  const recentCount = meetings.filter((m) => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return new Date(m.createdAt) > weekAgo;
  }).length;

  return (
    <div className="p-6 md:p-8 min-h-screen bg-slate-50/50 space-y-8">
      <div className=" mx-auto space-y-8">
        {/* Header */}
      

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-slate-200 shadow-sm transition-all hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                Total Sessions
              </CardTitle>
              <Video className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                {meetings.length}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                All time interviews
              </p>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm transition-all hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                Completed
              </CardTitle>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                {completedCount}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                +12% from last month
              </p>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm transition-all hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                Scheduled
              </CardTitle>
              <Clock className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                {scheduledCount}
              </div>
              <p className="text-xs text-slate-500 mt-1">Upcoming sessions</p>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm transition-all hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                This Week
              </CardTitle>
              <Calendar className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                {recentCount}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Sessions in last 7 days
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search - Visual only for now */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="relative w-full sm:w-72">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-slate-400" />
                <Input placeholder="Search candidates..." className="pl-8 bg-white" />
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
                <Button variant="outline" size="sm" className="w-full sm:w-auto">
                    <Filter className="w-4 h-4 mr-2" />
                    Filter
                </Button>
            </div>
        </div>

        {/* Content */}
        {meetings.length === 0 ? (
          <Card className="border-dashed border-2">
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mb-4">
                <Video className="w-6 h-6 text-blue-500" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">
                No meetings found
              </h3>
              <p className="text-slate-500 max-w-sm mt-2 mb-6">
                You haven't conducted any interview sessions yet. Schedule your
                first interview to get started.
              </p>
              <Button asChild>
                <Link href="/schedule">Schedule Interview</Link>
              </Button>
            </div>
          </Card>
        ) : (
          <Card className="overflow-hidden border-slate-200 shadow-sm">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50 hover:bg-slate-50">
                    <TableHead className="w-[50px]">#</TableHead>
                    <TableHead>Candidate</TableHead>
                    <TableHead>Position</TableHead>
                    <TableHead>Session ID</TableHead>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {meetings.map((meeting, index) => (
                    <TableRow key={meeting.id} className="hover:bg-slate-50/50">
                      <TableCell className="font-medium text-slate-500">
                        {index + 1}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold text-xs">
                            {getCandidateName(meeting.userEmail)
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .substring(0, 2)}
                          </div>
                          <div>
                            <div className="font-medium text-slate-900">
                              {getCandidateName(meeting.userEmail)}
                            </div>
                            <div className="text-xs text-slate-500">
                              {meeting.userEmail || "candidate@example.com"}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="font-medium">
                            {getJobTitle(meeting.jobDescription)}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <code className="tex-xs bg-slate-100 px-2 py-1 rounded text-slate-600">
                          {meeting.sessionId?.slice(0, 8)}...
                        </code>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col text-sm text-slate-600">
                           <span className="font-medium">{formatDate(meeting.createdAt).split(',')[0]}</span>
                           <span className="text-xs text-slate-400">{formatDate(meeting.createdAt).split(',')[1]}</span>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(meeting)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            asChild
                            variant="ghost"
                            size="sm"
                            className="text-slate-600 hover:text-blue-600 hover:bg-blue-50"
                          >
                            <Link href={`/rooms/${meeting.sessionId}`}>
                              <Video className="w-4 h-4 mr-1.5" />
                              View
                            </Link>
                          </Button>
                          {availableStats[meeting.sessionId] && (
                            <Button
                              asChild
                              variant="outline"
                              size="sm"
                              className="border-blue-200 text-blue-700 hover:bg-blue-50 hover:text-blue-800"
                            >
                              <Link href={`/stats/${meeting.sessionId}`}>
                                <BarChart3 className="w-4 h-4 mr-1.5" />
                                Stats
                              </Link>
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}