import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import ProfileClient from "@/components/profile/ProfileClient";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.email) {
    redirect("/auth/signin");
  }

  await dbConnect();
  const userData = await User.findOne({ email: session.user.email }).lean();

  if (!userData) {
    redirect("/");
  }

  // Convert MongoDB ObjectId to string for client component
  const user = JSON.parse(JSON.stringify(userData));

  return (
    <div className="min-h-screen bg-[#fdfcf8] flex flex-col">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#1b3115] via-[#2d4a22] to-[#1b3115] pt-28 pb-20 overflow-hidden -mt-20">
        {/* Decorative elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-white/20 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-[#8c6b4f]/30 rounded-full blur-3xl" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight">
            My Account
          </h1>
          <p className="text-white/60 mt-2 font-medium">
            Manage your profile, orders, and preferences
          </p>
        </div>
        
        {/* Wave transition */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" className="w-full h-12">
            <path d="M0,64 C480,150 960,-20 1440,64 L1440,120 L0,120 Z" fill="#fdfcf8"/>
          </svg>
        </div>
      </section>
      
      <main className="flex-grow pb-20 pt-8">
        <ProfileClient user={user} />
      </main>
    </div>
  );
}
