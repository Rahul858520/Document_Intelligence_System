"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Cpu, Mail, Lock, ArrowRight, CheckCircle2, Shield, Sparkles } from "lucide-react";

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
  </svg>
);

const GithubIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    
    setIsLoading(true);
    setError("");

    // Simulate login
    setTimeout(() => {
      setIsLoading(false);
      // Save dummy user data in localStorage
      localStorage.setItem("neuraDoc_user", JSON.stringify({ email, name: email.split("@")[0] }));
      router.push("/");
    }, 1500);
  };

  const handleSocialLogin = (provider: string) => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      localStorage.setItem("neuraDoc_user", JSON.stringify({ email: `${provider}@neura.ai`, name: provider }));
      router.push("/");
    }, 1000);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#0B0F19] text-gray-100 overflow-hidden font-sans">
      {/* Left side: Branding / Illustration */}
      <div className="w-full md:w-1/2 aurora-bg relative flex flex-col justify-between p-8 lg:p-16 overflow-hidden border-b md:border-b-0 md:border-r border-white/5">
        {/* Decorative Grid and Glowing Orbs */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(139,92,246,0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(59,130,246,0.15),transparent_50%)]" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: "2s" }} />

        {/* Logo and Brand */}
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl aurora-accent flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.4)]">
            <Cpu className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-white via-purple-200 to-purple-400">
            NEURA<span className="text-blue-400 font-medium">-DOC</span>
          </span>
        </div>

        {/* Hero Section */}
        <div className="relative my-auto py-12 md:py-0">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="px-3 py-1 text-xs rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 font-medium inline-flex items-center gap-1.5 mb-6">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              Next-Gen Document Intelligence
            </span>
            <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Unlock the Hidden
              <span className="block bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 mt-2">
                Knowledge in Your Files
              </span>
            </h1>
            <p className="mt-4 text-gray-400 text-base lg:text-lg max-w-md">
              A private, local-first RAG pipeline that transforms PDFs, text files, and images into interactive, grounded knowledge systems.
            </p>
          </motion.div>

          {/* Core features listing */}
          <div className="mt-10 space-y-4 max-w-md">
            {[
              { title: "Multimodal OCR & Indexing", desc: "Extract structures, tables and text from scanned documents." },
              { title: "Grounded Semantic Answers", desc: "No hallucinations. Answers are always backed by clickable document citations." },
              { title: "Local Vector Database", desc: "All embeddings and data remain strictly on your infrastructure." }
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 + 0.3 }}
                className="flex gap-4 p-4 rounded-xl bg-white/5 border border-white/5 backdrop-blur-sm"
              >
                <CheckCircle2 className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-sm text-white">{feature.title}</h3>
                  <p className="text-xs text-gray-400 mt-0.5">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Footer info */}
        <div className="relative text-xs text-gray-500 flex items-center gap-2">
          <Shield className="w-3.5 h-3.5" />
          <span>AES-256 Enterprise Encrypted Pipeline</span>
        </div>
      </div>

      {/* Right side: Auth Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 lg:p-16 relative">
        {/* Glow behind card */}
        <div className="absolute w-80 h-80 bg-purple-500/10 rounded-full blur-[80px] -z-10" />

        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md glass-panel p-8 rounded-2xl relative shadow-2xl"
        >
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white">Welcome back</h2>
            <p className="text-gray-400 text-sm mt-1">
              Enter your credentials to access document workspace
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-gray-400 mb-2">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm"
                  placeholder="name@company.com"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-medium uppercase tracking-wider text-gray-400">
                  Password
                </label>
                <a href="#" className="text-xs text-purple-400 hover:text-purple-300 transition-colors">
                  Forgot?
                </a>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm"
                  placeholder="••••••••"
                  disabled={isLoading}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 rounded-xl aurora-accent text-white font-semibold text-sm hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(139,92,246,0.3)] disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Access Workspace
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/5"></div>
            </div>
            <span className="relative bg-[#0B0F19]/40 px-3 text-xs text-gray-500 uppercase tracking-wider backdrop-blur-md">
              Or connect via SSO
            </span>
          </div>

          {/* Social Logins */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleSocialLogin("Google")}
              disabled={isLoading}
              className="flex items-center justify-center gap-2 py-2 px-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition-colors text-sm font-medium disabled:opacity-50"
            >
              <GoogleIcon className="w-4 h-4" />
              Google
            </button>
            <button
              onClick={() => handleSocialLogin("GitHub")}
              disabled={isLoading}
              className="flex items-center justify-center gap-2 py-2 px-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition-colors text-sm font-medium disabled:opacity-50"
            >
              <GithubIcon className="w-4 h-4 text-white" />
              GitHub
            </button>
          </div>

          <div className="mt-8 text-center text-sm text-gray-400">
            New to Neura-Doc?{" "}
            <Link href="/signup" className="text-purple-400 font-semibold hover:text-purple-300 transition-colors">
              Request workspace invite
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
