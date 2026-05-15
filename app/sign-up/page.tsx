import { signUp } from "./actions";
import Link from "next/link";

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <form
        action={signUp}
        className="flex w-full max-w-sm flex-col gap-4 rounded-lg border border-gray-200 bg-white p-6"
      >
        <h1 className="text-2xl font-bold">Create your account</h1>

        {params.error && (
          <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
            {params.error}
          </p>
        )}

        <label className="flex flex-col gap-1">
          <span className="text-sm text-gray-600">Email</span>
          <input
            name="email"
            type="email"
            required
            className="rounded border border-gray-300 px-3 py-2"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-sm text-gray-600">Password</span>
          <input
            name="password"
            type="password"
            required
            minLength={8}
            className="rounded border border-gray-300 px-3 py-2"
          />
        </label>

        <button
          type="submit"
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Sign up
        </button>

        <p className="text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link href="/sign-in" className="text-blue-600 hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </main>
  );
}
