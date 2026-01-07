import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import clientPromise from "./mongodb";
import { ObjectId } from "mongodb";

export const authOptions: NextAuthOptions = {
  adapter: MongoDBAdapter(clientPromise) as any,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  session: {
    strategy: "database", // Default for adapter
  },
  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        // @ts-ignore - Adding role to session
        session.user.role = user.role;
        // @ts-ignore - Adding id to session
        session.user.id = user.id;
      }
      return session;
    },
  },
  events: {
    async createUser({ user }) {
      // Set default role to RETAIL if not present
      const client = await clientPromise;
      const usersCollection = client.db().collection("users");
      
      // @ts-ignore
      if (!user.role) {
        await usersCollection.updateOne(
          { _id: new ObjectId(user.id) },
          { $set: { role: "RETAIL" } }
        );
      }
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
