import { createClient } from "@/lib/supabase/server";
import { SignOutButton } from "@/components/sign-out-button";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <h1 className="text-4xl font-bold text-gray-900">
        Friend Expense Tracker
      </h1>
      <p className="mt-4 text-gray-600">
        {user ? `Signed in as ${user.email}` : "You are not signed in."}
      </p>
      {user && (
        <div className="mt-4">
          <SignOutButton />
        </div>
      )}
      <p className="mt-8 text-sm text-gray-400">
        Lesson 11: Supabase connected.
      </p>
    </main>
  );
}
