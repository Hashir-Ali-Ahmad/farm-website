import NextAuth, { DefaultSession, DefaultUser } from "next-auth"

declare module "next-auth" {
  /**
   * Returned by `useSession`, `getSession` and received as a prop on the `SessionProvider` React Context
   */
  interface Session {
    user: {
      id: string
      role: 'OWNER' | 'ADMIN' | 'WHOLESALE' | 'RETAIL'
      status: 'ACTIVE' | 'BANNED'
    } & DefaultSession["user"]
  }

  interface User extends DefaultUser {
    role: 'OWNER' | 'ADMIN' | 'WHOLESALE' | 'RETAIL'
    status: 'ACTIVE' | 'BANNED'
  }
}
