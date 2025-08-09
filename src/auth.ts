import NextAuth, { DefaultSession } from "next-auth";
import { DefaultJWT } from "@auth/core/jwt";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";

type UserRole = "ADMIN" | "USER";

declare module "next-auth" {
  interface User {
    role?: UserRole;
  }

  interface Session extends DefaultSession {
    user?: User &
      DefaultSession["user"] & {
        role?: UserRole;
      };
  }
}

declare module "@auth/core/jwt" {
  interface JWT extends DefaultJWT {
    role?: UserRole;
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    GitHub({
      async profile(profile) {
        console.log("Github profile: ", profile);

        let userRole: UserRole = "USER";
        if (profile.email === "borghi.matias@gmail.com") {
          userRole = "ADMIN";
        }

        return {
          ...profile,
          id: String(profile.id),
          role: userRole,
        };
      },
    }),
    Google({
      async profile(profile) {
        console.log("Google profile: ", profile);

        return {
          ...profile,
          id: profile.sub,
          role: "USER" as UserRole,
        };
      },
    }),
  ],
  // https://authjs.dev/guides/extending-the-session#with-jwt
  //  By default, the `id` property does not exist on `token` or `session`. See the [TypeScript](https://authjs.dev/getting-started/typescript) on how to add it.
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role;
      }
      return session;
    },
    async authorized({ auth }) {
      return !!auth;
    },
  },
});
