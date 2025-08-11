import NextAuth, { DefaultSession } from "next-auth";
import { DefaultJWT } from "@auth/core/jwt";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import { connectToDatabase } from "./lib/db";
import Credentials from "next-auth/providers/credentials";
import type { User as NextAuthUser } from "next-auth";
import bcrypt from "bcryptjs";
import User, { IUser } from "@/lib/models/User";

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
    Credentials({
      credentials: {
        email: {
          label: "Email",
          type: "email",
          placeholder: "myemail@email.com",
        },
        password: {
          label: "Password",
          type: "password",
          placeholder: "your password",
        },
      },
      async authorize(credentials): Promise<NextAuthUser | null> {
        try {
          await connectToDatabase();

          const user: IUser | null = await User.findOne({
            email: credentials?.email,
          });
          if (!user) {
            throw new Error("No user found with the email address.");
          }

          if (
            typeof credentials?.password !== "string" ||
            typeof user.password !== "string"
          ) {
            throw new Error("Invalid credentials.");
          }

          const isMatch = await bcrypt.compare(
            credentials.password,
            user.password
          );
          if (!isMatch) {
            throw new Error("Invalid credentials.");
          }

          return {
            id: user.id,
            name: user.name,
            email: user.email,
          };
        } catch (error) {
          console.log(error);
        }
        return null;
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
