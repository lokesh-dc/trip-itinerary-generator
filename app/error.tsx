"use client";
export default function ErrorPage({reset}:{reset:()=>void}) {return <main className="mx-auto max-w-lg px-6 py-20"><h1 className="font-display text-4xl">A small detour.</h1><p className="mt-4 text-ink-2">We couldn’t load this page. Please try again.</p><button onClick={reset} className="mt-6 rounded-full bg-brand px-6 py-3 text-white">Try again</button></main>;}
