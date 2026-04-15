export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-6 py-16">
      <section className="w-full rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[hsl(var(--muted-foreground))]">IRCMS</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[hsl(var(--foreground))]">Sign in to continue</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
          Enter your credentials to receive access and refresh cookies.
        </p>

        <form className="mt-8 space-y-4" method="post" action="/api/auth/login">
          <label className="block text-sm font-medium">
            Email
            <input
              name="email"
              type="email"
              className="mt-2 w-full rounded-lg border border-[hsl(var(--border))] bg-transparent px-4 py-3 outline-none focus:border-[hsl(var(--primary))]"
              placeholder="name@company.com"
              defaultValue="admin002@gmail.com"
              autoComplete="email"
              required
            />
          </label>

          <label className="block text-sm font-medium">
            Password
            <input
              name="password"
              type="password"
              className="mt-2 w-full rounded-lg border border-[hsl(var(--border))] bg-transparent px-4 py-3 outline-none focus:border-[hsl(var(--primary))]"
              placeholder="********"
              defaultValue="admin$002"
              autoComplete="current-password"
              required
            />
          </label>

          <label className="block text-sm font-medium">
            OTP (if enabled)
            <input
              name="otp"
              type="text"
              className="mt-2 w-full rounded-lg border border-[hsl(var(--border))] bg-transparent px-4 py-3 outline-none focus:border-[hsl(var(--primary))]"
              placeholder="123456"
              autoComplete="one-time-code"
            />
          </label>

          <button
            type="submit"
            className="w-full rounded-lg bg-[hsl(var(--primary))] px-4 py-3 text-sm font-semibold text-[hsl(var(--primary-foreground))]"
          >
            Sign in
          </button>
        </form>
      </section>
    </main>
  );
}
