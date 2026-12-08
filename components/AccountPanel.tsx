"use client";

import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";

export default function AccountPanel() {
  const { data: session, isPending } = authClient.useSession();
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const result = isSignUp
      ? await authClient.signUp.email({ name, email, password })
      : await authClient.signIn.email({ email, password });

    setIsSubmitting(false);
    if (result.error) {
      setError(result.error.message ?? "Something went wrong. Try again.");
      return;
    }
    setPassword("");
  }

  if (isPending) return null;

  if (session) {
    return (
      <div className="mb-6 flex items-center justify-between gap-3 text-sm text-gray-700">
        <span className="min-w-0 truncate">Signed in as {session.user.email}</span>
        <button onClick={() => authClient.signOut()} className="shrink-0 text-blue-600 hover:underline cursor-pointer">
          Log out
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6 border border-gray-200 rounded-lg p-4 space-y-3">
      <p className="text-sm text-gray-700">
        {isSignUp ? "Create an account to save your trips." : "Log in to see your saved trips."}
      </p>

      {isSignUp && (
        <input
          type="text"
          placeholder="Name"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="w-full border border-gray-400 text-black rounded-lg px-3 py-2"
        />
      )}
      <input
        type="email"
        placeholder="Email"
        autoComplete="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        className="w-full border border-gray-400 text-black rounded-lg px-3 py-2"
      />
      <input
        type="password"
        placeholder="Password (at least 8 characters)"
        autoComplete={isSignUp ? "new-password" : "current-password"}
        required
        minLength={8}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        className="w-full border border-gray-400 text-black rounded-lg px-3 py-2"
      />

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-gray-900 text-white hover:bg-gray-700 disabled:opacity-60 cursor-pointer text-sm font-medium px-4 py-2 rounded-lg"
        >
          {isSignUp ? "Sign up" : "Log in"}
        </button>
        <button
          type="button"
          onClick={() => {
            setIsSignUp(!isSignUp);
            setError("");
          }}
          className="text-sm text-blue-600 hover:underline cursor-pointer"
        >
          {isSignUp ? "Have an account? Log in" : "New here? Sign up"}
        </button>
      </div>
    </form>
  );
}
