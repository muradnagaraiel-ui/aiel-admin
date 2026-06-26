"use client";

import {
  Users,
  BookOpen,
  ImageIcon,
  Star,
} from "lucide-react";;
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Cookies from 'js-cookie'; // Isko page ke top par import kar lein


export default function DashboardPage() {
  const router = useRouter();
useEffect(() => {
  // 1. Check karein ki auth cookie available hai ya nahi
  const isAuthenticated = Cookies.get('aiel-admin-auth');

  // 2. Agar cookie nahi milti, to instantly home/login page ('/') par bounce karein
  if (!isAuthenticated) {
    router.push('/');
  }
}, [router]);
  const stats = [
    {
      title: "Demo Requests",
      value: "128",
      icon: Users,
    },
    {
      title: "Courses",
      value: "12",
      icon: BookOpen,
    },
    {
      title: "Gallery Images",
      value: "245",
      icon: ImageIcon,
    },
    {
      title: "Testimonials",
      value: "48",
      icon: Star,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">
          Dashboard
        </h1>

        <p className="text-slate-400 mt-2">
          Welcome back, Administrator 👋
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((item, index) => {
          const Icon = item.icon;

          return (
            <div
              key={index}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-slate-400 text-sm">
                    {item.title}
                  </p>

                  <h2 className="text-4xl font-bold text-white mt-3">
                    {item.value}
                  </h2>
                </div>

                <div className="h-14 w-14 rounded-xl bg-violet-600/20 flex items-center justify-center">
                  <Icon
                    size={26}
                    className="text-violet-400"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Activity */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-xl font-semibold text-white mb-6">
            Recent Activities
          </h3>

          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-800">
              <p className="text-white">
                New Demo Request Received
              </p>

              <span className="text-sm text-slate-400">
                5 minutes ago
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-800">
              <p className="text-white">
                New Gallery Image Uploaded
              </p>

              <span className="text-sm text-slate-400">
                20 minutes ago
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-800">
              <p className="text-white">
                Testimonial Added
              </p>

              <span className="text-sm text-slate-400">
                1 hour ago
              </span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-xl font-semibold text-white mb-6">
            Quick Actions
          </h3>

          <div className="space-y-3">
            <button className="w-full p-3 rounded-xl bg-violet-600 text-white hover:bg-violet-700">
              Add Hero Slide
            </button>

            <button className="w-full p-3 rounded-xl bg-slate-800 text-white hover:bg-slate-700">
              Add Course
            </button>

            <button className="w-full p-3 rounded-xl bg-slate-800 text-white hover:bg-slate-700">
              Upload Gallery
            </button>

            <button className="w-full p-3 rounded-xl bg-slate-800 text-white hover:bg-slate-700">
              View Demo Requests
            </button>
          </div>
        </div>
      </div>

      {/* Welcome Banner */}
      <div className="rounded-3xl p-8 bg-gradient-to-r from-violet-600 to-indigo-600">
        <h2 className="text-2xl font-bold text-white">
          AIEL Coaching Admin Panel
        </h2>

        <p className="text-violet-100 mt-2">
          Manage Hero Slider, Courses, Gallery,
          Testimonials and Demo Requests from one place.
        </p>
      </div>
    </div>
  );
}