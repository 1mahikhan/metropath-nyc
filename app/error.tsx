"use client";

type ErrorPageProps = {
  error: Error & { digest?: string };
  retry: () => void;
};

export default function ErrorPage({ retry }: ErrorPageProps) {
  return (
    <main className="min-h-screen bg-gray-100 flex justify-center p-3 sm:p-6">
      <div className="w-full max-w-xl bg-white rounded-xl p-5 sm:p-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Something went wrong</h1>
        <p className="text-gray-600 mt-2 mb-6">The planner hit an unexpected error. Your saved trips are safe.</p>
        <button
          onClick={() => retry()}
          className="bg-blue-600 text-white hover:bg-blue-700 cursor-pointer font-medium px-6 py-3 rounded-lg"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
