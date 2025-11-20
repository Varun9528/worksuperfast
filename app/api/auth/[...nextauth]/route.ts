import NextAuth, { User } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { MongoDBAdapter } from "@next-auth/mongodb-adapter";
import clientPromise from "@/lib/mongodb";
import { compare } from "bcryptjs";

// Extend the User type to include id
interface CustomUser extends User {
  id: string;
}

const handler = NextAuth({
  adapter: MongoDBAdapter(clientPromise),
  session: {
    strategy: "jwt",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials: any) {
        const client = await clientPromise;
        const db = client.db();

        const user = await db.collection("users").findOne({ email: credentials.email });

        if (!user) {
          throw new Error("No user found with this email");
        }

        // Agar password plain text hai to simple compare karo
        const isValid = await compare(credentials.password, user.password);
        if (!isValid) {
          throw new Error("Invalid password");
        }

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name || "",
        } as CustomUser;
      },
    }),
    GoogleProvider({
      clientId: "37606314678-41srg58c68fhcgms31edqvp6kslinrbs.apps.googleusercontent.com",
      clientSecret: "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",
    }),
  ],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = (user as CustomUser).id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token?.id) {
        // Add id to session user object by extending it
        session.user = {
          ...session.user,
          id: token.id,
        } as CustomUser;
      }
      return session;
    },
    async signIn({ user, account, profile }) {
      // Handle Google sign in
      if (account?.provider === "google") {
        const client = await clientPromise;
        const db = client.db();
        
        // Check if user already exists
        const existingUser = await db.collection("users").findOne({ email: user.email });
        
        if (!existingUser) {
          // Create new user if doesn't exist
          await db.collection("users").insertOne({
            name: user.name,
            email: user.email,
            createdAt: new Date(),
            updatedAt: new Date(),
          });
        }
      }
      return true;
    },
    async redirect({ url, baseUrl }) {
      // Redirect to home page after login
      return baseUrl;
    },
  },
});

export { handler as GET, handler as POST };