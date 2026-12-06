import bcrypt from "bcryptjs";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { connectDB } from "@/lib/db";
import { hitRateLimit, resetRateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validators/auth";
import User from "@/models/User";

// Error codes the login form turns into messages.
class InvalidLogin extends CredentialsSignin {
  code = "invalid";
}
class BlockedLogin extends CredentialsSignin {
  code = "blocked";
}
class TooManyAttempts extends CredentialsSignin {
  code = "rate_limited";
}

// Compared against when the email doesn't exist, so a wrong email takes as long
// as a wrong password and response times don't reveal which accounts exist.
const DUMMY_HASH =
  "$2b$12$9icRzsaaYSBBYTiIrGkkY.tSeX3lFp4tX9.wcRiFhqPHGU.er4jV2";

const LOGIN_LIMIT = { limit: 5, windowMs: 15 * 60 * 1000 }; // 5 failures per 15 min per email

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) throw new InvalidLogin();
        const { email, password } = parsed.data;

        const limitKey = `login:${email}`;
        if (!hitRateLimit(limitKey, LOGIN_LIMIT).allowed)
          throw new TooManyAttempts();

        await connectDB();
        const user = await User.findOne({ email })
          .select("+passwordHash")
          .lean();
        const ok = await bcrypt.compare(
          password,
          user?.passwordHash ?? DUMMY_HASH,
        );
        if (!user || !ok) throw new InvalidLogin();
        if (user.isBlocked) throw new BlockedLogin();

        resetRateLimit(limitKey);
        return {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    // The JWT is only built from the database at sign-in. Role changes, blocks
    // and password resets are enforced on the server by requireUser()/
    // requireAdmin(), which re-read the user. signedInAt stays fixed for the
    // life of the login (unlike iat, which renews), so a password reset can
    // end logins made before it.
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.signedInAt = Date.now();
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      session.signedInAt = token.signedInAt ?? 0;
      return session;
    },
  },
});
