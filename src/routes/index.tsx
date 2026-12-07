import { createFileRoute, redirect } from "@tanstack/react-router";

// The app has no public pages: / sends everyone to the dashboard, whose gate asks for sign-in.
export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/dashboard" });
  },
});
