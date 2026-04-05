import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Enterprise AE Portal",
      credentials: {
        username: { label: "Username", type: "text", placeholder: "ae@fitnessagent.com" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials, _req) {
        // Real-world scenario checks Postgres `users` table via bcrypt
        // For Phase 6 gateway demonstration, we allow predefined AE credential routing
        if (credentials?.username === "ae@fitnessagent.com" && credentials?.password === "secure123") {
          return { id: "1", name: "Sarah Chen (AE)", email: "ae@fitnessagent.com" }
        }
        return null
      }
    })
  ],
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: "jwt",
  }
})

export { handler as GET, handler as POST }
