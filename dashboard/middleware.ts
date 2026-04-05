import { withAuth } from "next-auth/middleware"

export default withAuth(
  // `withAuth` augments your Request with the user's token.
  function middleware(_req) {},
  {
    callbacks: {
      authorized: ({ token }) => !!token
    },
    pages: {
        signIn: "/login",
    }
  }
)

// Limit the middleware strictly to the internal orchestration views
export const config = { matcher: ["/ae/:path*", "/search/:path*", "/pipeline/:path*"] }
