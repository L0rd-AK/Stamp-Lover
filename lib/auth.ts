import bcrypt from "bcryptjs";
import NextAuth, { type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";

import { connectDB } from "@/lib/mongodb";
import UserModel from "@/models/User";
import { LoginSchema } from "@/schemas/index";

const authConfig = {
  trustHost: true,
  secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = LoginSchema.safeParse(credentials);

        if (!parsed.success) {
          return null;
        }

        await connectDB();

        const user = await UserModel.findOne({
          email: parsed.data.email.toLowerCase(),
        });

        if (!user || !user.passwordHash) {
          return null;
        }

        const isValidPassword = await bcrypt.compare(
          parsed.data.password,
          user.passwordHash,
        );

        if (!isValidPassword) {
          return null;
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          image: user.image,
        };
      },
    }),
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "google" || !user.email) {
        return true;
      }

      await connectDB();

      const normalizedEmail = user.email.toLowerCase();
      let existingUser = await UserModel.findOne({ email: normalizedEmail });

      if (!existingUser) {
        existingUser = await UserModel.create({
          name: user.name ?? normalizedEmail.split("@")[0],
          email: normalizedEmail,
          passwordHash: null,
          image:
            user.image ??
            "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80",
          provider: "google",
        });
      }

      user.id = existingUser._id.toString();
      user.name = existingUser.name;
      user.image = existingUser.image;

      return true;
    },
    async jwt({ token, user }) {
      if (user?.id) {
        token.id = user.id;
      }

      if (!token.id && token.email) {
        await connectDB();
        const dbUser = await UserModel.findOne({
          email: token.email.toLowerCase(),
        }).select("_id name email image");

        if (dbUser) {
          token.id = dbUser._id.toString();
          token.name = dbUser.name;
          token.email = dbUser.email;
          token.picture = dbUser.image;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        let resolvedId = token.id ? String(token.id) : "";

        if (!resolvedId && token.email) {
          await connectDB();
          const dbUser = await UserModel.findOne({
            email: token.email.toLowerCase(),
          }).select("_id");

          if (dbUser) {
            resolvedId = dbUser._id.toString();
            token.id = resolvedId;
          }
        }

        session.user.id = String(token.id ?? "");
        if (resolvedId) {
          session.user.id = resolvedId;
        }
        session.user.name = token.name ?? "";
        session.user.email = token.email ?? "";
        session.user.image = typeof token.picture === "string" ? token.picture : null;
      }

      return session;
    },
  },
} satisfies NextAuthConfig;

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
