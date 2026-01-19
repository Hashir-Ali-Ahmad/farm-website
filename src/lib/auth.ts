import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import clientPromise from "./mongodb";
import { ObjectId } from "mongodb";
import dbConnect from "./db";
import User from "@/models/User";

export const authOptions: NextAuthOptions = {
  adapter: MongoDBAdapter(clientPromise) as any,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      allowDangerousEmailAccountLinking: true,
    }),
  ],
  session: {
    strategy: "database", // Default for adapter
  },
  callbacks: {
    async signIn({ user }) {
      // Restrict to Gmail users only
      if (!user.email?.endsWith("@gmail.com")) {
        throw new Error("Only @gmail.com email addresses are allowed.");
      }

      await dbConnect();

      // Check if user is banned - use email lookup since user.id may not be a valid ObjectId yet
      const dbUser = await User.findOne({ email: user.email });
      if (dbUser && dbUser.status === "BANNED") {
        throw new Error(
          "Your account is banned. Please contact Administration."
        );
      }

      return true;
    },
    async session({ session, user }) {
      if (session.user) {
        // @ts-ignore - Adding role to session
        session.user.role = user.role;
        // @ts-ignore - Adding id to session
        session.user.id = user.id;
        // @ts-ignore - Adding status to session
        session.user.status = user.status;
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
      const updates: any = {};

      // @ts-ignore
      if (!user.role) {
        updates.role = "RETAIL";
      }
      // @ts-ignore
      if (!user.status) {
        updates.status = "ACTIVE";
      }

      if (Object.keys(updates).length > 0) {
        await usersCollection.updateOne(
          { _id: new ObjectId(user.id) },
          { $set: updates }
        );
      }

      // Emit new user event for real-time admin updates
      const io = (global as any).io;
      if (io) {
        io.emit("user-update", {
          ...user,
          role: updates.role || "RETAIL",
          status: updates.status || "ACTIVE",
        });
      }
    },
  },
  pages: {
    signIn: "/login",
    error: "/", // Redirect to home page on error
  },
  secret: process.env.NEXTAUTH_SECRET,
};
