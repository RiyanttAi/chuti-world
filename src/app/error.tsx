'use client';
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return <div className="container-x py-20 text-center"><h1 className="text-3xl">Something went wrong</h1><p className="mt-2">Please try again. If the problem continues, contact us.</p><button onClick={reset} className="btn-coral mt-6">Try again</button></div>;
}
