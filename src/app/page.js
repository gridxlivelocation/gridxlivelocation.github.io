"use client";
import Link from "next/link";
export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <div className="flex-row justify-center items-center">
        <h1>Welcome to GridX Energy Live Location Page.</h1>
        <h2>
          Go to <Link href="https://gridxenergy.in/" className="underline text-blue-800">GridXenergy Website</Link>
        </h2>
      </div>
    </div>
  );
}
