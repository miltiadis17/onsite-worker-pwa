export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm">
        <h1 className="text-4xl font-bold mb-4">On-Site Worker</h1>
        <p className="text-lg text-muted-foreground">
          Offline-first PWA for field service technicians
        </p>
        <div className="mt-8 space-y-2">
          <p className="text-sm">✅ Next.js 14 configured</p>
          <p className="text-sm">✅ Tailwind CSS configured</p>
          <p className="text-sm">✅ TypeScript configured</p>
          <p className="text-sm">✅ shadcn/ui ready</p>
          <p className="text-sm">✅ Project structure created</p>
        </div>
      </div>
    </main>
  );
}
