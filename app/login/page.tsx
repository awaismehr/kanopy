import type { Metadata } from "next";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { safeNextPath } from "@/lib/login";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center p-4">
      <Card>
        <CardHeader>
          <h1 className="text-lg font-medium">Sign in to Kanopy Projects</h1>
          <CardDescription>
            Access is limited to Kanopy team members.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm nextPath={safeNextPath(next)} />
        </CardContent>
      </Card>
    </main>
  );
}
