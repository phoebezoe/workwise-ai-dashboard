import { CalendarCheck, LayoutDashboard, Mail, MessageSquareText, NotebookPen } from "lucide-react";

export const navItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
    description: "Your starting point for every tool.",
  },
  {
    title: "Email Generator",
    url: "/email-generator",
    icon: Mail,
    description: "Turn a few key points into a polished, ready-to-send email.",
  },
  {
    title: "Meeting Summarizer",
    url: "/meeting-summarizer",
    icon: NotebookPen,
    description: "Paste your notes and get a summary, decisions and action items.",
  },
  {
    title: "Task Planner",
    url: "/task-planner",
    icon: CalendarCheck,
    description: "Add your tasks and get a realistic daily or weekly schedule.",
  },
  {
    title: "AI Assistant",
    url: "/ai-assistant",
    icon: MessageSquareText,
    description: "Ask questions, brainstorm ideas and get help with any work task.",
  },
] as const;

export const toolItems = navItems.filter((item) => item.url !== "/dashboard");
