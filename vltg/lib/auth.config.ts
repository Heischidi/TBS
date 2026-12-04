import type { NextAuthConfig } from "next-auth";

// Edge-safe auth config — no Prisma, no bcrypt
// Used ONLY by middleware.ts (runs on Vercel Edge runtime)
export const authConfig: NextAuthConfig = {
  providers: [], // providers are added in lib/auth.ts (Node.js only)
  trustHost: true,
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        if (typeof token.role === "string") {
          session.user.role = token.role;
        }
        if (typeof token.id === "string") {
          session.user.id = token.id;
        }
      }
      return session;
    },
  },
  pages: {
    signIn: "/admin/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
};
