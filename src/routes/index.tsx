import { createFileRoute } from "@tanstack/react-router";
import { Signup } from "@/components/Signup";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "goodstudent.ai — Sign Up" },
      { name: "description", content: "Create your goodstudent.ai account in 60 seconds." },
      { property: "og:title", content: "goodstudent.ai — Sign Up" },
      { property: "og:description", content: "Create your goodstudent.ai account in 60 seconds." },
    ],
  }),
  component: Signup,
});
