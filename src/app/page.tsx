import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary-600 to-primary-900 text-white px-4">
      <div className="max-w-2xl text-center">
        <div className="mb-6">
          <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
          </svg>
        </div>
        <h1 className="text-5xl font-bold mb-4">Secure Dashboard</h1>
        <p className="text-xl text-blue-100 mb-8">
          A full-featured user management platform with authentication, role-based access control,
          and a personalized dashboard experience.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/login"
            className="px-8 py-3 bg-white text-primary-700 font-semibold rounded-lg hover:bg-blue-50 transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="px-8 py-3 border-2 border-white text-white font-semibold rounded-lg hover:bg-white/10 transition-colors"
          >
            Create Account
          </Link>
        </div>
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          {[
            { title: "Secure Auth", desc: "Bcrypt password hashing, JWT sessions, email verification" },
            { title: "Role-Based Access", desc: "Admin and user roles with protected routes and API endpoints" },
            { title: "Activity Tracking", desc: "Full activity log for logins, profile updates, and admin actions" },
          ].map((f) => (
            <div key={f.title} className="bg-white/10 backdrop-blur rounded-lg p-5">
              <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-blue-100 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
