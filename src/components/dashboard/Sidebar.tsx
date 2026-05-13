"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { 
  LayoutDashboard, 
  BookOpen, 
  Calendar, 
  FileText, 
  Settings, 
  Users, 
  GraduationCap,
  LogOut
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  role: string;
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();

  const getNavItems = () => {
    switch (role) {
      case "STUDENT":
        return [
          { name: "Dashboard", href: "/student", icon: LayoutDashboard },
          { name: "My Courses", href: "/student/courses", icon: BookOpen },
          { name: "Schedule", href: "/student/schedule", icon: Calendar },
          { name: "Notes", href: "/student/notes", icon: FileText },
          { name: "Settings", href: "/student/settings", icon: Settings },
        ];
      case "TEACHER":
        return [
          { name: "Dashboard", href: "/teacher", icon: LayoutDashboard },
          { name: "My Courses", href: "/teacher/courses", icon: BookOpen },
          { name: "Sessions", href: "/teacher/sessions", icon: Calendar },
          { name: "Assignments", href: "/teacher/assignments", icon: GraduationCap },
          { name: "Notes", href: "/teacher/notes", icon: FileText },
          { name: "Students", href: "/teacher/students", icon: Users },
          { name: "Settings", href: "/teacher/settings", icon: Settings },
        ];
      case "ADMIN":
      case "SUPER_ADMIN":
        return [
          { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
          { name: "Users", href: "/admin/users", icon: Users },
          { name: "Enrollments", href: "/admin/enrollments", icon: GraduationCap },
          { name: "Settings", href: "/admin/settings", icon: Settings },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  return (
    <div className="flex h-full flex-col border-r border-border/80 bg-primary text-primary-foreground shadow-xl shadow-primary/10">
      <div className="flex h-16 items-center border-b border-white/10 px-6">
        <Link href="/" className="flex items-center gap-3 font-semibold">
          <Image src="/favicon.png" alt="QuranLearn" width={32} height={32} />
          <span className="font-serif text-lg">QuranLearn</span>
        </Link>
      </div>
      <div className="flex-1 overflow-auto py-4">
        <nav className="grid gap-1 px-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-white text-primary shadow-sm"
                    : "text-primary-foreground/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="border-t border-white/10 p-4">
        <form action="/logout" method="POST">
          <Button 
            type="submit" 
            variant="ghost" 
            className="w-full justify-start gap-3 text-primary-foreground/75 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </Button>
        </form>
      </div>
    </div>
  );
}
