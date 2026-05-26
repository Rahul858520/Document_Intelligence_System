"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Cpu, Mail, Lock, ArrowRight, CheckCircle2, Shield, User, Globe, Server } from "lucide-react";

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

export default function Signup() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [workspace, setWorkspace] = useState("");
  const [deployMode, setDeployMode] = useState("local"); // local, hybrid, private
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !workspace) {
      setError("Please fill in all fields.");
      return;
    }
    
    setIsLoading(true);
    setError("");

    // Simulate signup
    setTimeout(() => {
      setIsLoading(false);
      localStorage.setItem("neuraDoc_user", JSON.stringify({ email, name, workspace, deployMode }));
      router.push("/");
    }, 1500);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#0B0F19] text-gray-100 overflow-hidden font-sans">
      {/* Left side: Branding / Illustration */}
      <div className="w-full md:w-1/2 aurora-bg relative flex flex-col justify-between p-8 lg:p-16 overflow-hidden border-b md:border-b-0 md:border-r border-white/5">
        {/* Decorative Grid and Glowing Orbs */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(139,92,246,0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(59,130,246,0.15),transparent_50%)]" />
        <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-purple-600/10 rounded-full blur-[100px] animate-pulse" />
        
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
            <span className="px-3 py-1 text-xs rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 font-medium inline-flex items-center gap-1.5 mb-6">
              <Globe className="w-3.5 h-3.5 text-blue-400" />
              Multi-Deployment Ready
            </span>
            <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Create Your Isolated
              <span className="block bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 mt-2">
                Knowledge Node
              </span>
            </h1>
            <p className="mt-4 text-gray-400 text-base lg:text-lg max-w-md">
              Initialize a dedicated intelligence pipeline for your team. Control where your embeddings are hosted, how they are generated, and who has access.
            </p>
          </motion.div>

          {/* Setup steps summary */}
          <div className="mt-10 space-y-3 max-w-sm">
            {[
              { step: "01", title: "Isolated Vault", desc: "Your data is stored in your secure workspace container." },
              { step: "02", title: "LLM Orchestration", desc: "Connect local models (Llama/Mistral) or secure cloud APIs." },
              { step: "03", title: "Index & Query", desc: "Instant semantic queries and grounded OCR ingestion." }
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 + 0.3 }}
                className="flex items-center gap-4 py-2 border-b border-white/5"
              >
                <span className="font-mono text-purple-400 font-bold">{item.step}</span>
                <div>
                  <h3 className="font-semibold text-xs text-white">{item.title}</h3>
                  <p className="text-[11px] text-gray-400">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Footer info */}
        <div className="relative text-xs text-gray-500 flex items-center gap-2">
          <Server className="w-3.5 h-3.5" />
          <span>Local Vector Store: Milvus, Qdrant, Chroma, or pgvector</span>
        </div>
      </div>

      {/* Right side: Auth Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 lg:p-16 relative">
        <div className="absolute w-80 h-80 bg-blue-500/10 rounded-full blur-[80px] -z-10" />

        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md glass-panel p-8 rounded-2xl relative shadow-2xl"
        >
          {/* Header */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white">Create workspace</h2>
            <p className="text-gray-400 text-sm mt-1">
              Initialize your document intelligence node
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSignup} className="space-y-3.5">
            <div>
              <label className="block text-[10px] font-medium uppercase tracking-wider text-gray-400 mb-1.5">
                Workspace Name
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                  <Globe className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  value={workspace}
                  onChange={(e) => setWorkspace(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-sm"
                  placeholder="e.g. acme-rnd-intel"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-medium uppercase tracking-wider text-gray-400 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-sm"
                    placeholder="Alex"
                    disabled={isLoading}
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-medium uppercase tracking-wider text-gray-400 mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-sm"
                    placeholder="name@company.com"
                    disabled={isLoading}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-medium uppercase tracking-wider text-gray-400 mb-1.5">
                Secret Access Key (Password)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-sm"
                  placeholder="••••••••"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-medium uppercase tracking-wider text-gray-400 mb-1.5">
                Deployment Topology
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "local", label: "Local Only", info: "Air-gapped" },
                  { id: "hybrid", label: "Hybrid", info: "Edge-hosted" },
                  { id: "private", label: "Dedicated", info: "Cloud VPC" }
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setDeployMode(mode.id)}
                    className={`p-2 rounded-xl border text-center transition-all ${
                      deployMode === mode.id
                        ? "border-purple-500/50 bg-purple-500/10 text-white"
                        : "border-white/5 bg-white/5 text-gray-400 hover:bg-white/10"
                    }`}
                  >
                    <div className="text-xs font-semibold">{mode.label}</div>
                    <div className="text-[9px] opacity-75">{mode.info}</div>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 mt-2 rounded-xl aurora-accent text-white font-semibold text-sm hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(139,92,246,0.3)] disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Initialize Node
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-4 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/5"></div>
            </div>
            <span className="relative bg-[#0B0F19]/40 px-3 text-xs text-gray-500 uppercase tracking-wider backdrop-blur-md">
              Or bootstrap with
            </span>
          </div>

          {/* Social Logins */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              className="flex items-center justify-center gap-2 py-2 px-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition-colors text-sm font-medium disabled:opacity-50"
            >
              <GoogleIcon className="w-4 h-4" />
              Google
            </button>
            <button
              type="button"
              className="flex items-center justify-center gap-2 py-2 px-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition-colors text-sm font-medium disabled:opacity-50"
            >
              <GithubIcon className="w-4 h-4 text-white" />
              GitHub
            </button>
          </div>

          <div className="mt-6 text-center text-sm text-gray-400">
            Already have a node?{" "}
            <Link href="/login" className="text-purple-400 font-semibold hover:text-purple-300 transition-colors">
              Access workspace
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
