"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Cpu,
  Search,
  MessageSquare,
  UploadCloud,
  FileText,
  History,
  Bookmark,
  Settings,
  Database,
  Menu,
  ChevronLeft,
  ChevronRight,
  LogOut,
  HelpCircle,
  Info,
  User,
  Send,
  Paperclip,
  Mic,
  MicOff,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  TrendingUp,
  FileCode,
  Maximize2,
  X,
  FileDown,
  ExternalLink,
  ChevronDown
} from "lucide-react";

// Mock Types
interface Document {
  id: string;
  name: string;
  size: string;
  type: string;
  pages: number;
  uploadedAt: string;
  status: "ready" | "uploading" | "ocr" | "indexing" | "error";
  progress: number;
  chunks: number;
}

interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
  citations?: { docName: string; page: number; content: string }[];
}

interface ChatSession {
  id: string;
  title: string;
  date: string;
  messages: Message[];
}

export default function Dashboard() {
  const router = useRouter();
  
  // Navigation & UI state
  const [activeTab, setActiveTab] = useState<string>("chat"); // chat, documents, upload, analytics, settings, saved
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showProfileMenu, setShowProfileMenu] = useState<boolean>(false);
  const [showAboutModal, setShowAboutModal] = useState<boolean>(false);
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  
  // RAG / Citations Explorer state
  const [selectedCitation, setSelectedCitation] = useState<{ docName: string; page: number; content: string } | null>(null);
  
  // Current active chat input
  const [inputText, setInputText] = useState<string>("");
  const [isAiTyping, setIsAiTyping] = useState<boolean>(false);
  
  // System configurations
  const [selectedModel, setSelectedModel] = useState<string>("llama3-8b-local");
  const [temperature, setTemperature] = useState<number>(0.2);
  const [chunkSize, setChunkSize] = useState<number>(1000);
  const [chunkOverlap, setChunkOverlap] = useState<number>(200);
  
  // Mock Data & User Session
  const [user, setUser] = useState<{ email: string; name: string; workspace?: string } | null>(null);
  const [documents, setDocuments] = useState<Document[]>([
    {
      id: "doc-1",
      name: "NDA_Agreement_v4.pdf",
      size: "1.2 MB",
      type: "PDF",
      pages: 12,
      uploadedAt: "2026-05-26 14:15",
      status: "ready",
      progress: 100,
      chunks: 24
    },
    {
      id: "doc-2",
      name: "Q4_Financial_Report.pdf",
      size: "4.8 MB",
      type: "PDF",
      pages: 48,
      uploadedAt: "2026-05-25 09:30",
      status: "ready",
      progress: 100,
      chunks: 96
    },
    {
      id: "doc-3",
      name: "Security_Compliance_Policy.pdf",
      size: "850 KB",
      type: "PDF",
      pages: 18,
      uploadedAt: "2026-05-23 11:05",
      status: "ready",
      progress: 100,
      chunks: 36
    },
    {
      id: "doc-4",
      name: "Scanned_Receipt_Invoice.png",
      size: "2.4 MB",
      type: "PNG",
      pages: 1,
      uploadedAt: "2026-05-26 16:10",
      status: "ready",
      progress: 100,
      chunks: 3
    }
  ]);

  const [chatSessions, setChatSessions] = useState<ChatSession[]>([
    {
      id: "chat-1",
      title: "NDA Liability Cap Questions",
      date: "Today",
      messages: [
        {
          id: "m1",
          sender: "user",
          text: "What is the liability cap specified in our current NDA agreement?",
          timestamp: "14:22"
        },
        {
          id: "m2",
          sender: "ai",
          text: "According to Section 8 of the NDA agreement, the liability of either party for breach of confidentiality obligations is capped at $500,000. However, this cap does not apply to instances of gross negligence, intentional misconduct, or willful breach of intellectual property rights.",
          timestamp: "14:23",
          citations: [
            {
              docName: "NDA_Agreement_v4.pdf",
              page: 5,
              content: "Section 8. Limitation of Liability: Except in the event of gross negligence or willful misconduct, neither party's total cumulative liability under this Agreement shall exceed $500,000 USD."
            }
          ]
        }
      ]
    },
    {
      id: "chat-2",
      title: "Q4 Operating Income Analysis",
      date: "Yesterday",
      messages: [
        {
          id: "m3",
          sender: "user",
          text: "What was the operating margin for Q4?",
          timestamp: "11:15"
        },
        {
          id: "m4",
          sender: "ai",
          text: "The operating margin for Q4 was 24.6%, representing an increase of 120 basis points compared to Q4 of the previous fiscal year. This expansion was primarily driven by lower administrative overhead and efficiencies in storage infrastructure.",
          timestamp: "11:16",
          citations: [
            {
              docName: "Q4_Financial_Report.pdf",
              page: 14,
              content: "Financial Highlights: Operating margin expanded to 24.6% ($48.2M operating income on $196M revenue), showing steady scaling characteristics."
            }
          ]
        }
      ]
    }
  ]);

  const [activeChatId, setActiveChatId] = useState<string>("chat-1");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // File Uploader Drag/Drop Active
  const [isDragActive, setIsDragActive] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Authentication check
  useEffect(() => {
    const storedUser = localStorage.getItem("neuraDoc_user");
    if (!storedUser) {
      // Create a default session if none exists
      const demoUser = { email: "demo@neura.ai", name: "Demo User", workspace: "Default-Workspace" };
      localStorage.setItem("neuraDoc_user", JSON.stringify(demoUser));
      setUser(demoUser);
    } else {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatSessions, activeChatId, isAiTyping]);

  const handleLogout = () => {
    localStorage.removeItem("neuraDoc_user");
    router.push("/login");
  };

  const activeChat = chatSessions.find((s) => s.id === activeChatId) || chatSessions[0];

  // Mock document uploader handler
  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFiles = (files: FileList) => {
    Array.from(files).forEach((file) => {
      // Create new mock document
      const newDocId = `doc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const newDoc: Document = {
        id: newDocId,
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        type: file.name.split(".").pop()?.toUpperCase() || "PDF",
        pages: Math.floor(Math.random() * 20) + 1,
        uploadedAt: new Date().toISOString().replace("T", " ").substring(0, 16),
        status: "uploading",
        progress: 0,
        chunks: 0
      };

      setDocuments((prev) => [newDoc, ...prev]);
      setActiveTab("upload"); // Switch to upload view to watch progress

      // Simulate Upload -> OCR -> Indexing workflow
      // 1. Uploading
      let uploadProgress = 0;
      const uploadInterval = setInterval(() => {
        uploadProgress += 10;
        setDocuments((prev) =>
          prev.map((d) => (d.id === newDocId ? { ...d, progress: uploadProgress } : d))
        );

        if (uploadProgress >= 100) {
          clearInterval(uploadInterval);
          // Transition to OCR
          setDocuments((prev) =>
            prev.map((d) => (d.id === newDocId ? { ...d, status: "ocr", progress: 0 } : d))
          );
          startOcrProgress(newDocId);
        }
      }, 200);
    });
  };

  const startOcrProgress = (docId: string) => {
    let ocrProgress = 0;
    const ocrInterval = setInterval(() => {
      ocrProgress += 8;
      setDocuments((prev) =>
        prev.map((d) => (d.id === docId ? { ...d, progress: ocrProgress } : d))
      );

      if (ocrProgress >= 100) {
        clearInterval(ocrInterval);
        // Transition to Indexing
        setDocuments((prev) =>
          prev.map((d) => (d.id === docId ? { ...d, status: "indexing", progress: 0 } : d))
        );
        startIndexingProgress(docId);
      }
    }, 250);
  };

  const startIndexingProgress = (docId: string) => {
    let indexProgress = 0;
    const indexInterval = setInterval(() => {
      indexProgress += 12;
      setDocuments((prev) =>
        prev.map((d) => (d.id === docId ? { ...d, progress: indexProgress } : d))
      );

      if (indexProgress >= 100) {
        clearInterval(indexInterval);
        // Final Ready State
        setDocuments((prev) =>
          prev.map((d) =>
            d.id === docId
              ? {
                  ...d,
                  status: "ready",
                  progress: 100,
                  chunks: Math.floor(d.pages * 2.2)
                }
              : d
          )
        );
      }
    }, 150);
  };

  // Mock RAG Engine responses based on queries
  const getMockRagAnswer = (query: string): { text: string; citations: Message["citations"] } => {
    const q = query.toLowerCase();
    
    if (q.includes("nda") || q.includes("agreement") || q.includes("liability") || q.includes("confidential")) {
      return {
        text: "Based on the uploaded **NDA_Agreement_v4.pdf**, the agreement specifies key confidentiality parameters:\n\n1. **Liability Cap**: Capped at **$500,000 USD** (found in Section 8), which excludes gross negligence.\n2. **Definition of Confidential Information**: Includes proprietary code, technical schemas, product roadmaps, and non-public financials marked as confidential (Section 1.1).\n3. **Survival Period**: The obligations survive for a duration of **five (5) years** following the termination of the overall workspace agreement (Section 4).",
        citations: [
          {
            docName: "NDA_Agreement_v4.pdf",
            page: 5,
            content: "Section 8. Limitation of Liability: Except in the event of gross negligence or willful misconduct, neither party's total cumulative liability under this Agreement shall exceed $500,000 USD."
          },
          {
            docName: "NDA_Agreement_v4.pdf",
            page: 2,
            content: "Section 1.1: 'Confidential Information' means any proprietary or non-public data, materials, formulas, schemas, or strategic directions shared during collaboration."
          }
        ]
      };
    }

    if (q.includes("q4") || q.includes("financial") || q.includes("revenue") || q.includes("operating") || q.includes("income")) {
      return {
        text: "The semantic search results inside **Q4_Financial_Report.pdf** yield the following metrics for the quarter ending December 31:\n\n* **Total Revenues**: **$196.0 Million**, reflecting a 14% year-over-year revenue expansion.\n* **Operating Income**: **$48.2 Million** with an operating margin of **24.6%**.\n* **Net Income**: **$39.1 Million**, indicating high capital efficiencies and scaling.\n* **Infrastructure Cost**: Decreased by **6.5%** due to local hosting optimizations.",
        citations: [
          {
            docName: "Q4_Financial_Report.pdf",
            page: 14,
            content: "Financial Highlights: Operating margin expanded to 24.6% ($48.2M operating income on $196M revenue), showing steady scaling characteristics."
          },
          {
            docName: "Q4_Financial_Report.pdf",
            page: 3,
            content: "Revenue Distribution: Cloud segment grew 22%, whereas local system deployments represented a recurring licensing base of $72M."
          }
        ]
      };
    }

    if (q.includes("policy") || q.includes("compliance") || q.includes("security") || q.includes("iso") || q.includes("soc2")) {
      return {
        text: "According to the **Security_Compliance_Policy.pdf**, the organization enforces strict access control policies to maintain compliance standards:\n\n1. **Data Classification**: Sensitive customer data must be isolated and encrypted at rest using AES-256 with key rotation every 90 days (Section 3.2).\n2. **Access Control**: Relies on Role-Based Access Control (RBAC). Admin access requires multi-factor authentication (MFA) and continuous logging (Section 5.1).\n3. **Incident Response**: Compliance mandates that any security breach must be reported to the security operations group within **2 hours** of discovery (Section 9.4).",
        citations: [
          {
            docName: "Security_Compliance_Policy.pdf",
            page: 8,
            content: "Section 3.2: Storage requirements mandate AES-256 encryption at rest. Keys are rotated on a automated 90-day lifecycle under KMS supervision."
          },
          {
            docName: "Security_Compliance_Policy.pdf",
            page: 12,
            content: "Section 9.4: Threat Ingress Reporting. Any suspicious or verified breaches must trigger the immediate threat mitigation response within 120 minutes."
          }
        ]
      };
    }

    if (q.includes("receipt") || q.includes("invoice") || q.includes("bill") || q.includes("spend")) {
      return {
        text: "OCR extraction of **Scanned_Receipt_Invoice.png** completed with 98.4% confidence text confidence. Extracted itemizations include:\n\n* **Merchant**: AWS Edge Services (Seattle, WA)\n* **Date**: May 25, 2026\n* **Items**: GPU Compute Instance v4 (8x H100) - $1,840.00; High-bandwidth vector indexing storage (10TB) - $560.00\n* **Tax (8.5%)**: $204.00\n* **Total Charged**: **$2,604.00**",
        citations: [
          {
            docName: "Scanned_Receipt_Invoice.png",
            page: 1,
            content: "AWS EDGE SERVICES INVOICE - INV-98124. Total charges due: $2,604.00 (includes 8x H100 instance time and vector storage nodes)."
          }
        ]
      };
    }

    // Default grounded RAG response
    const docNames = documents.map((d) => d.name).join(", ");
    return {
      text: `Your query does not match targeted topics in the primary files. Synthesizing insights across current indexed sources (${documents.length} files available):\n\nI scanned the vector database and can confirm index compliance. Your files (${docNames}) are split into **${documents.reduce((acc, curr) => acc + curr.chunks, 0)} semantic vectors** inside ChromaDB. Feel free to ask details about liability caps, Q4 revenues, security compliance timelines, or the AWS scanned receipts.`,
      citations: [
        {
          docName: documents[0].name,
          page: 1,
          content: `Metadata header block from index file ${documents[0].name}. Uploaded: ${documents[0].uploadedAt}. Status: Indexed.`
        }
      ]
    };
  };

  const handleSendMessage = (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    // Append User Message
    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    setChatSessions((prev) =>
      prev.map((session) =>
        session.id === activeChatId
          ? { ...session, messages: [...session.messages, userMsg] }
          : session
      )
    );

    setInputText("");
    setIsAiTyping(true);

    // Simulate RAG pipeline processing (fetching semantic chunks -> querying local LLM)
    setTimeout(() => {
      const ragResult = getMockRagAnswer(text);
      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: ragResult.text,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        citations: ragResult.citations
      };

      setChatSessions((prev) =>
        prev.map((session) =>
          session.id === activeChatId
            ? { ...session, messages: [...session.messages, aiMsg] }
            : session
        )
      );
      setIsAiTyping(false);
    }, 1800);
  };

  const handleNewChat = () => {
    const newSessionId = `chat-${Date.now()}`;
    const newSession: ChatSession = {
      id: newSessionId,
      title: `Analysis - Session ${chatSessions.length + 1}`,
      date: "Today",
      messages: []
    };

    setChatSessions([newSession, ...chatSessions]);
    setActiveChatId(newSessionId);
    setActiveTab("chat");
  };

  const handleSuggestedPromptClick = (prompt: string) => {
    handleSendMessage(prompt);
  };

  const handleDeleteDoc = (docId: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
  };

  // Filtered documents for search
  const filteredDocs = documents.filter((d) =>
    d.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-screen flex flex-col bg-[#0B0F19] text-gray-100 font-sans overflow-hidden">
      {/* Top Navbar */}
      <header className="h-16 border-b border-white/5 bg-[#0B0F19]/60 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between px-6">
        <div className="flex items-center gap-3">
          {/* Logo */}
          <div className="w-9 h-9 rounded-xl aurora-accent flex items-center justify-center shadow-[0_0_15px_rgba(139,92,246,0.3)]">
            <Cpu className="w-4.5 h-4.5 text-white" />
          </div>
          <span className="text-lg font-bold tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-white to-purple-400">
            NEURA<span className="text-blue-400 font-medium">-DOC</span>
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 font-semibold tracking-wider font-mono">
            RAG NODE-01
          </span>
        </div>

        {/* Center menu buttons */}
        <div className="hidden md:flex items-center gap-6 text-sm text-gray-400">
          <button
            onClick={() => setShowAboutModal(true)}
            className="hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Info className="w-4 h-4 text-purple-400" />
            About Core RAG
          </button>
          <button
            onClick={() => setShowHelpModal(true)}
            className="hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <HelpCircle className="w-4 h-4 text-blue-400" />
            Help Center
          </button>
        </div>

        {/* Right user profile & actions */}
        <div className="flex items-center gap-4 relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/5 transition-all text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold text-sm">
              {user ? user.name[0].toUpperCase() : "D"}
            </div>
            <div className="hidden sm:block">
              <div className="text-xs font-semibold text-white leading-none">{user?.name || "Demo User"}</div>
              <div className="text-[10px] text-gray-500 mt-0.5">{user?.workspace || "neura-local"}</div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
          </button>

          {/* Profile Dropdown */}
          <AnimatePresence>
            {showProfileMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowProfileMenu(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-12 w-56 rounded-xl glass-panel shadow-2xl p-2 z-50"
                >
                  <div className="px-3 py-2 border-b border-white/5 mb-1.5">
                    <div className="text-xs text-gray-400">Signed in as</div>
                    <div className="text-xs font-bold text-white truncate mt-0.5">{user?.email}</div>
                  </div>
                  <button
                    onClick={() => {
                      setActiveTab("settings");
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-lg hover:bg-white/5 text-gray-300 hover:text-white transition-colors"
                  >
                    <Settings className="w-4 h-4 text-gray-400" />
                    Workspace Settings
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab("analytics");
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-lg hover:bg-white/5 text-gray-300 hover:text-white transition-colors"
                  >
                    <Database className="w-4 h-4 text-gray-400" />
                    Data Vector Hub
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-lg hover:bg-red-500/10 text-red-400 hover:text-red-300 transition-colors border-t border-white/5 mt-1.5 pt-1.5"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout Node
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Main Workspace Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <aside
          className={`border-r border-white/5 bg-[#111827] flex flex-col justify-between transition-all duration-300 z-30 ${
            isSidebarCollapsed ? "w-16" : "w-64"
          }`}
        >
          {/* Top of Sidebar */}
          <div>
            {/* New Chat Button & Collapse Toggle */}
            <div className="p-4 flex items-center justify-between gap-2 border-b border-white/5">
              {!isSidebarCollapsed && (
                <button
                  onClick={handleNewChat}
                  className="flex-1 py-2 px-3 rounded-xl aurora-accent hover:opacity-95 text-white font-semibold text-xs transition-all flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(139,92,246,0.2)]"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  New AI Analysis
                </button>
              )}
              {isSidebarCollapsed && (
                <button
                  onClick={handleNewChat}
                  title="New AI Analysis"
                  className="w-8 h-8 rounded-lg aurora-accent flex items-center justify-center text-white"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                className="w-8 h-8 rounded-lg border border-white/5 flex items-center justify-center hover:bg-white/5 text-gray-400 hover:text-white"
              >
                {isSidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              </button>
            </div>

            {/* Sidebar Search */}
            {!isSidebarCollapsed && (
              <div className="px-4 py-3 border-b border-white/5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search documents..."
                    className="w-full bg-[#0B0F19] border border-white/5 rounded-lg py-1.5 pl-9 pr-3 text-xs focus:outline-none focus:border-purple-500/50"
                  />
                </div>
              </div>
            )}

            {/* Sidebar Menus */}
            <nav className="p-2 space-y-1">
              {[
                { id: "chat", label: "Active Chat Workspace", icon: MessageSquare, badge: chatSessions.length },
                { id: "upload", label: "Ingest / OCR Uploader", icon: UploadCloud },
                { id: "documents", label: "My Knowledge Base", icon: FileText, badge: documents.length }
              ].map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center rounded-xl p-2.5 text-xs font-medium transition-all ${
                      isActive
                        ? "bg-purple-600/10 border border-purple-500/20 text-purple-400"
                        : "border border-transparent text-gray-400 hover:bg-white/5 hover:text-white"
                    } ${isSidebarCollapsed ? "justify-center" : "justify-between"}`}
                    title={isSidebarCollapsed ? item.label : ""}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? "text-purple-400" : "text-gray-400"}`} />
                      {!isSidebarCollapsed && <span>{item.label}</span>}
                    </div>
                    {!isSidebarCollapsed && item.badge && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/5 text-gray-400 border border-white/5">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom of Sidebar - Storage Indicator */}
          <div className="p-4 border-t border-white/5">
            {!isSidebarCollapsed ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[10px] text-gray-400">
                  <span className="flex items-center gap-1">
                    <Database className="w-3 h-3 text-purple-400" />
                    Storage Used
                  </span>
                  <span>9.2 MB / 500 MB</span>
                </div>
                {/* Progress bar */}
                <div className="w-full bg-[#0B0F19] rounded-full h-1.5 border border-white/5">
                  <div className="bg-gradient-to-r from-purple-500 to-blue-500 h-1 rounded-full" style={{ width: "2%" }}></div>
                </div>
                <button
                  onClick={() => setActiveTab("settings")}
                  className="w-full py-1.5 px-2 border border-purple-500/20 rounded-lg hover:bg-purple-500/5 text-[10px] font-semibold text-purple-300 transition-all flex items-center justify-center gap-1.5"
                >
                  <Cpu className="w-3 h-3" />
                  Upgrade Node Spec
                </button>
              </div>
            ) : (
              <div className="flex justify-center" title="9.2 MB / 500 MB">
                <Database className="w-4 h-4 text-purple-400" />
              </div>
            )}
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 flex bg-[#0B0F19] relative overflow-hidden">
          {/* Main workspace panels */}
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            {/* Tab Render */}
            <div className="flex-1 overflow-y-auto p-6 md:p-8">
              
              {/* CHAT TAB */}
              {activeTab === "chat" && (
                <div className="max-w-4xl mx-auto h-full flex flex-col justify-between">
                  {activeChat.messages.length === 0 ? (
                    // Empty State
                    <div className="flex-1 flex flex-col items-center justify-center text-center my-auto px-4 py-8">
                      <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shadow-inner relative animate-float mb-6">
                        <div className="absolute inset-0 bg-purple-500/10 rounded-2xl blur-md"></div>
                        <Cpu className="w-7.5 h-7.5 text-purple-400" />
                      </div>
                      <h2 className="text-xl font-bold text-white">Semantic RAG Workspace</h2>
                      <p className="text-gray-400 text-xs max-w-sm mt-2">
                        Upload your business documents or reports. Our LLM pipeline processes and indexes them to answer grounded questions.
                      </p>

                      {/* Suggested prompts */}
                      <div className="mt-10 w-full max-w-2xl">
                        <div className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">
                          Suggested Analytical Prompts
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          {[
                            {
                              q: "What is the liability cap specified in our current NDA agreement?",
                              tag: "NDA Contract"
                            },
                            {
                              q: "What was the operating margin for Q4?",
                              tag: "Financial Statement"
                            },
                            {
                              q: "Explain ISO 27001 data encryption policies from our manual.",
                              tag: "Compliance"
                            },
                            {
                              q: "Summarize the AWS Edge compute costs from the uploaded receipt.",
                              tag: "OCR Ingestion"
                            }
                          ].map((prompt, i) => (
                            <button
                              key={i}
                              onClick={() => handleSuggestedPromptClick(prompt.q)}
                              className="text-left p-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 hover:border-purple-500/20 hover:shadow-[0_0_15px_rgba(139,92,246,0.05)] transition-all group"
                            >
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 font-mono">
                                {prompt.tag}
                              </span>
                              <div className="text-xs text-gray-300 font-medium mt-2.5 group-hover:text-white transition-colors line-clamp-2">
                                "{prompt.q}"
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    // Active Messages List
                    <div className="flex-1 space-y-6 pb-24 overflow-y-auto">
                      <div className="text-center py-2 border-b border-white/5 mb-4">
                        <span className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">
                          Secured Local session : {activeChat.title}
                        </span>
                      </div>
                      
                      {activeChat.messages.map((message) => {
                        const isUser = message.sender === "user";
                        return (
                          <div
                            key={message.id}
                            className={`flex ${isUser ? "justify-end" : "justify-start"} items-start gap-4`}
                          >
                            {!isUser && (
                              <div className="w-8.5 h-8.5 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <Cpu className="w-4 h-4 text-purple-400" />
                              </div>
                            )}
                            
                            <div className="max-w-[85%] flex flex-col">
                              <div
                                className={`rounded-2xl p-4 text-sm font-normal shadow-sm leading-relaxed ${
                                  isUser
                                    ? "bg-purple-600/15 border border-purple-500/25 text-gray-200"
                                    : "bg-white/5 border border-white/5 text-gray-300"
                                }`}
                              >
                                {/* Format content helper (Markdown bold renderer) */}
                                <div className="space-y-2 whitespace-pre-wrap">
                                  {message.text.split("\n\n").map((para, pidx) => (
                                    <p key={pidx}>
                                      {para.split("**").map((chunk, cidx) => {
                                        if (cidx % 2 === 1) {
                                          return <strong key={cidx} className="font-bold text-white text-glow-purple">{chunk}</strong>;
                                        }
                                        return chunk;
                                      })}
                                    </p>
                                  ))}
                                </div>

                                {/* Citations Section */}
                                {!isUser && message.citations && (
                                  <div className="mt-4 pt-3 border-t border-white/5">
                                    <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest mb-1.5">
                                      Semantic Sources
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                      {message.citations.map((cite, cidx) => (
                                        <button
                                          key={cidx}
                                          onClick={() => setSelectedCitation(cite)}
                                          className="text-left px-2.5 py-1 rounded bg-[#0B0F19] hover:bg-purple-950/20 border border-white/5 hover:border-purple-500/30 text-[10px] text-purple-400 font-mono transition-colors flex items-center gap-1.5"
                                        >
                                          <FileText className="w-3 h-3 text-purple-400" />
                                          {cite.docName} [p. {cite.page}]
                                          <Maximize2 className="w-2.5 h-2.5 text-gray-500 ml-0.5" />
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                              <span className="text-[9px] text-gray-600 mt-1 px-1.5 self-start">
                                {message.timestamp}
                              </span>
                            </div>

                            {isUser && (
                              <div className="w-8.5 h-8.5 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <User className="w-4 h-4 text-blue-400" />
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {/* Thinking skeleton */}
                      {isAiTyping && (
                        <div className="flex justify-start items-start gap-4 animate-pulse">
                          <div className="w-8.5 h-8.5 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center flex-shrink-0">
                            <Cpu className="w-4 h-4 text-purple-400" />
                          </div>
                          <div className="flex-1 max-w-[75%] glass-panel rounded-2xl p-4 border-white/5 space-y-2">
                            <div className="h-3 w-1/3 bg-white/5 rounded"></div>
                            <div className="h-3.5 w-full bg-white/5 rounded"></div>
                            <div className="h-3.5 w-5/6 bg-white/5 rounded"></div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Sticky Chat Input */}
                  <div className="sticky bottom-0 bg-[#0B0F19]/90 backdrop-blur-lg pt-4 pb-6">
                    <div className="relative glass-panel rounded-2xl p-2 border-white/10 shadow-2xl focus-within:border-purple-500/40 focus-within:shadow-[0_0_20px_rgba(139,92,246,0.1)] transition-all">
                      <div className="flex items-center gap-1.5 px-2 pb-2 border-b border-white/5 text-[10px] text-gray-500">
                        <span className="flex items-center gap-1 text-purple-400 font-semibold font-mono">
                          <Cpu className="w-3.5 h-3.5" />
                          {selectedModel.toUpperCase()}
                        </span>
                        <span>•</span>
                        <span>Temp: {temperature}</span>
                        <span>•</span>
                        <span>Strict Citations</span>
                      </div>
                      
                      <div className="flex items-center gap-2 mt-2">
                        {/* Attach file action */}
                        <button
                          onClick={() => setActiveTab("upload")}
                          title="Attach files to Workspace"
                          className="w-9 h-9 rounded-xl hover:bg-white/5 border border-white/5 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                        >
                          <Paperclip className="w-4 h-4" />
                        </button>
                        
                        {/* Main Stdin */}
                        <input
                          type="text"
                          value={inputText}
                          onChange={(e) => setInputText(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                          placeholder="Ask anything about NDA limits, revenues, compliance schedules..."
                          className="flex-1 bg-transparent border-none text-sm text-white placeholder-gray-500 focus:outline-none py-2 px-1"
                        />

                        {/* Mic voice button placeholder */}
                        <button
                          onClick={() => setIsRecording(!isRecording)}
                          className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors ${
                            isRecording 
                              ? "bg-red-500/10 border-red-500/30 text-red-400 animate-pulse" 
                              : "hover:bg-white/5 border-white/5 text-gray-400 hover:text-white"
                          }`}
                          title={isRecording ? "Listening..." : "Dictate Prompt"}
                        >
                          {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                        </button>

                        {/* Send button */}
                        <button
                          onClick={() => handleSendMessage()}
                          disabled={!inputText.trim()}
                          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                            inputText.trim()
                              ? "aurora-accent text-white shadow-[0_0_15px_rgba(139,92,246,0.4)] active:scale-95 cursor-pointer"
                              : "bg-white/5 border border-white/5 text-gray-600 cursor-not-allowed"
                          }`}
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* UPLOAD DOCUMENTS TAB */}
              {activeTab === "upload" && (
                <div className="max-w-3xl mx-auto space-y-8">
                  <div>
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                      <UploadCloud className="w-5 h-5 text-purple-400" />
                      Document Ingestion & OCR
                    </h2>
                    <p className="text-gray-400 text-xs mt-1">
                      Upload PDFs, documents, or scanned images. We extract layouts and build semantic vector embeddings.
                    </p>
                  </div>

                  {/* Drag and Drop Area */}
                  <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={triggerFileInput}
                    className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
                      isDragActive
                        ? "border-purple-500 bg-purple-500/5 shadow-[0_0_20px_rgba(139,92,246,0.15)]"
                        : "border-white/10 hover:border-purple-500/40 hover:bg-white/5"
                    }`}
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      multiple
                      className="hidden"
                    />
                    <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center mx-auto mb-4 text-purple-400 group-hover:text-purple-300 transition-colors">
                      <UploadCloud className="w-7 h-7" />
                    </div>
                    <h3 className="text-sm font-semibold text-white">Drag & drop files here</h3>
                    <p className="text-[11px] text-gray-500 mt-1">
                      Supports PDF, DOCX, TXT, PNG, and JPG (Max 50MB per file)
                    </p>
                    <button
                      type="button"
                      className="mt-5 px-4 py-2 border border-white/10 rounded-xl text-xs font-semibold hover:bg-white/5 transition-colors"
                    >
                      Browse Workspace Files
                    </button>
                  </div>

                  {/* Processing Queue */}
                  {documents.some((d) => d.status !== "ready") && (
                    <div className="glass-panel p-5 rounded-2xl space-y-4">
                      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                        Active Ingestion Pipeline
                      </h3>
                      <div className="space-y-4">
                        {documents
                          .filter((d) => d.status !== "ready")
                          .map((doc) => (
                            <div key={doc.id} className="space-y-2 p-3 bg-[#0B0F19]/40 rounded-xl border border-white/5">
                              <div className="flex justify-between items-center text-xs">
                                <div className="flex items-center gap-2.5">
                                  <FileText className="w-4 h-4 text-purple-400" />
                                  <span className="font-semibold text-white truncate max-w-sm">{doc.name}</span>
                                </div>
                                <span className="font-mono text-[10px] text-purple-400 font-bold uppercase">
                                  {doc.status === "uploading" && `Uploading ${doc.progress}%`}
                                  {doc.status === "ocr" && `OCR Extraction ${doc.progress}%`}
                                  {doc.status === "indexing" && `Indexing Vectors ${doc.progress}%`}
                                </span>
                              </div>
                              {/* progress bar */}
                              <div className="w-full bg-[#0B0F19] rounded-full h-1.5">
                                <div
                                  className="aurora-accent h-1.5 rounded-full transition-all duration-300"
                                  style={{ width: `${doc.progress}%` }}
                                ></div>
                              </div>
                              <div className="flex items-center gap-1.5 text-[9px] text-gray-500">
                                <RefreshCw className="w-3 h-3 animate-spin text-purple-500" />
                                <span>
                                  {doc.status === "uploading" && "Copying byte payload to secure vault..."}
                                  {doc.status === "ocr" && "Running Tesseract layout parsing..."}
                                  {doc.status === "indexing" && "Generating ChromaDB vector embeddings..."}
                                </span>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* File Support Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                      { type: "PDF Documents", desc: "Extract layouts, paragraphs, and footnotes.", count: "PDF Reader v2.1" },
                      { type: "DOCX & Office", desc: "Direct XML paragraph parsing and indices.", count: "Docx parser" },
                      { type: "Scanned Images (OCR)", desc: "Deep layout alignment text detection.", count: "Tesseract OCR Core" }
                    ].map((card, i) => (
                      <div key={i} className="glass-panel p-4 rounded-xl border-white/5 space-y-2">
                        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                          <CheckCircle2 className="w-4 h-4 text-purple-400" />
                        </div>
                        <h4 className="text-xs font-bold text-white">{card.type}</h4>
                        <p className="text-[11px] text-gray-400">{card.desc}</p>
                        <div className="text-[9px] font-mono text-purple-400/80">{card.count}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* MY DOCUMENTS TAB */}
              {activeTab === "documents" && (
                <div className="max-w-4xl mx-auto space-y-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <FileText className="w-5 h-5 text-purple-400" />
                        Knowledge Database
                      </h2>
                      <p className="text-gray-400 text-xs mt-1">
                        Active index workspace documents. AI queries scan these files for facts.
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab("upload")}
                      className="py-1.5 px-3 rounded-lg border border-purple-500/30 bg-purple-500/10 text-xs font-semibold text-purple-300 hover:bg-purple-500/20 transition-all flex items-center gap-1.5"
                    >
                      <UploadCloud className="w-4 h-4" />
                      Add Document
                    </button>
                  </div>

                  {/* Document Table */}
                  <div className="glass-panel rounded-2xl overflow-hidden shadow-xl border-white/5">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-white/5 border-b border-white/5 text-gray-400 text-[10px] uppercase tracking-wider">
                            <th className="p-4 font-semibold">Document Name</th>
                            <th className="p-4 font-semibold">Size</th>
                            <th className="p-4 font-semibold">Pages</th>
                            <th className="p-4 font-semibold">Vector Chunks</th>
                            <th className="p-4 font-semibold">Indexed Date</th>
                            <th className="p-4 font-semibold">Indexing Status</th>
                            <th className="p-4 font-semibold text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {filteredDocs.map((doc) => (
                            <tr key={doc.id} className="hover:bg-white/5 transition-colors">
                              <td className="p-4 flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
                                  <FileText className="w-3.5 h-3.5 text-purple-400" />
                                </div>
                                <span className="font-semibold text-white truncate max-w-xs">{doc.name}</span>
                              </td>
                              <td className="p-4 text-gray-400">{doc.size}</td>
                              <td className="p-4 text-gray-400">{doc.pages}</td>
                              <td className="p-4 font-mono text-purple-400">{doc.chunks || "Pending"}</td>
                              <td className="p-4 text-gray-500">{doc.uploadedAt}</td>
                              <td className="p-4">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-semibold tracking-wider font-mono ${
                                    doc.status === "ready"
                                      ? "bg-green-500/10 border border-green-500/20 text-green-400"
                                      : "bg-purple-500/10 border border-purple-500/20 text-purple-400 animate-pulse"
                                  }`}
                                >
                                  {doc.status === "ready" && "Ready (ChromaDB)"}
                                  {doc.status !== "ready" && "Ingesting..."}
                                </span>
                              </td>
                              <td className="p-4 text-right">
                                <button
                                  onClick={() => handleDeleteDoc(doc.id)}
                                  className="text-red-400 hover:text-red-300 hover:bg-red-500/10 p-1.5 rounded-lg transition-all"
                                  title="Delete Document & Clear Vectors"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}

                          {filteredDocs.length === 0 && (
                            <tr>
                              <td colSpan={7} className="text-center py-10 text-gray-500">
                                No documents match search filter.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* SYSTEM ANALYTICS TAB */}
              {activeTab === "analytics" && (
                <div className="max-w-4xl mx-auto space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-purple-400" />
                      RAG Node Performance Analytics
                    </h2>
                    <p className="text-gray-400 text-xs mt-1">
                      Real-time stats about the local ingestion server and embedding retrieval metrics.
                    </p>
                  </div>

                  {/* Metric Cards Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: "Indexed Files", val: documents.length, icon: FileText, desc: "Active Knowledge base" },
                      { label: "Vector Chunks", val: documents.reduce((acc, curr) => acc + curr.chunks, 0), icon: Database, desc: "Embeddings stored" },
                      { label: "Avg response", val: "248 ms", icon: Cpu, desc: "Retrieval-generation speed" },
                      { label: "OCR Accuracy", val: "99.2%", icon: CheckCircle2, desc: "Parsing engine efficiency" }
                    ].map((card, i) => {
                      const Icon = card.icon;
                      return (
                        <div key={i} className="glass-panel p-4 rounded-xl space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] text-gray-400 font-semibold uppercase">{card.label}</span>
                            <Icon className="w-4 h-4 text-purple-400" />
                          </div>
                          <div>
                            <div className="text-2xl font-bold text-white">{card.val}</div>
                            <p className="text-[9px] text-gray-500 mt-1">{card.desc}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Core Hardware & Indexing Stats split */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Indexing Metrics */}
                    <div className="glass-panel p-5 rounded-2xl space-y-4">
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                        Active Vector Indexes (ChromaDB)
                      </h3>
                      <div className="space-y-3">
                        {documents.slice(0, 3).map((doc, idx) => (
                          <div key={idx} className="space-y-1.5">
                            <div className="flex justify-between text-xs">
                              <span className="font-semibold text-gray-300 truncate max-w-[200px]">{doc.name}</span>
                              <span className="text-purple-400 font-mono font-semibold">{doc.chunks} chunks</span>
                            </div>
                            <div className="w-full bg-[#0B0F19] rounded-full h-1.5">
                              <div
                                className="bg-gradient-to-r from-purple-500 to-blue-500 h-1.5 rounded-full"
                                style={{ width: `${Math.min(100, doc.chunks * 1.5)}%` }}
                              ></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* GPU/CPU Inference Info */}
                    <div className="glass-panel p-5 rounded-2xl space-y-4">
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                        Local Inference Engine Health
                      </h3>
                      <div className="space-y-4 text-xs">
                        <div className="flex justify-between">
                          <span className="text-gray-400">Host Engine:</span>
                          <span className="font-mono text-purple-300 font-semibold">Ollama / Llama-3.cpp</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Hardware Allocation:</span>
                          <span className="text-green-400 font-mono">GPU Accelerated (Apple Metal / CUDA)</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Token Generation Speed:</span>
                          <span className="font-mono text-white">48 tokens/sec average</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Context Window Utilized:</span>
                          <span className="font-mono text-white">8,192 / 32,768 tokens max</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* RAG CONFIGURATION SETTINGS TAB */}
              {activeTab === "settings" && (
                <div className="max-w-2xl mx-auto space-y-8">
                  <div>
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                      <Settings className="w-5 h-5 text-purple-400" />
                      Workspace & RAG Settings
                    </h2>
                    <p className="text-gray-400 text-xs mt-1">
                      Configure parameters for document chunking, prompt strategies, and local LLM execution.
                    </p>
                  </div>

                  {/* Settings Form Card */}
                  <div className="glass-panel p-6 rounded-2xl space-y-6">
                    
                    {/* Model Selector */}
                    <div className="space-y-2">
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                        Large Language Model Engine
                      </label>
                      <select
                        value={selectedModel}
                        onChange={(e) => setSelectedModel(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl glass-input text-xs"
                      >
                        <option value="llama3-8b-local">Llama 3 (8B) - Local (Fast)</option>
                        <option value="mistral-7b-q8">Mistral (7B-Q8) - Local (Precise)</option>
                        <option value="phi3-3.8b">Microsoft Phi-3 (3.8B) - Local (Lightweight)</option>
                        <option value="gemini-1.5-pro">Gemini 1.5 Pro API (Cloud Hybrid)</option>
                      </select>
                      <p className="text-[10px] text-gray-500">
                        Local engines run on your local infrastructure. APIs require external connections.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {/* Temperature */}
                      <div className="space-y-2">
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                          Temperature ({temperature})
                        </label>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.1"
                          value={temperature}
                          onChange={(e) => setTemperature(parseFloat(e.target.value))}
                          className="w-full accent-purple-500"
                        />
                        <div className="flex justify-between text-[9px] text-gray-500">
                          <span>Deterministic (0.0)</span>
                          <span>Creative (1.0)</span>
                        </div>
                      </div>

                      {/* Top-K Retrieval Chunks */}
                      <div className="space-y-2">
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                          Semantic Chunk Size ({chunkSize} char)
                        </label>
                        <input
                          type="range"
                          min="200"
                          max="2000"
                          step="100"
                          value={chunkSize}
                          onChange={(e) => setChunkSize(parseInt(e.target.value))}
                          className="w-full accent-purple-500"
                        />
                        <div className="flex justify-between text-[9px] text-gray-500">
                          <span>Specific (200)</span>
                          <span>Synthesized (2k0)</span>
                        </div>
                      </div>
                    </div>

                    {/* Advanced parameters */}
                    <div className="border-t border-white/5 pt-4 space-y-4">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider">Indexing overlap</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <span className="text-[10px] text-gray-400">Chunk Overlap</span>
                          <input
                            type="number"
                            value={chunkOverlap}
                            onChange={(e) => setChunkOverlap(parseInt(e.target.value) || 0)}
                            className="w-full px-3 py-1.5 rounded-lg glass-input text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <span className="text-[10px] text-gray-400">Distance Metric</span>
                          <select className="w-full px-3 py-1.5 rounded-lg glass-input text-xs">
                            <option value="cosine">Cosine Distance</option>
                            <option value="dot">Dot Product</option>
                            <option value="euclidean">L2 Euclidean</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Reset Button */}
                    <div className="flex justify-end pt-2 border-t border-white/5">
                      <button
                        onClick={() => {
                          setTemperature(0.2);
                          setChunkSize(1000);
                          setChunkOverlap(200);
                        }}
                        className="px-4 py-2 bg-white/5 hover:bg-white/10 text-xs font-semibold rounded-xl text-white transition-colors"
                      >
                        Reset Defaults
                      </button>
                    </div>

                  </div>
                </div>
              )}

            </div>
          </div>

          {/* RIGHT SIDE PANEL: CITATION & SOURCE EXPLORER */}
          <AnimatePresence>
            {selectedCitation && (
              <motion.div
                initial={{ opacity: 0, x: 300 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 300 }}
                className="w-80 md:w-96 border-l border-white/5 bg-[#111827] h-full flex flex-col justify-between absolute right-0 top-0 bottom-0 z-40 shadow-2xl"
              >
                <div className="flex-1 overflow-y-auto">
                  {/* Title & Close */}
                  <div className="p-4 border-b border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-purple-400" />
                      <span className="text-xs font-bold text-white uppercase tracking-wider">Source Document Chunk</span>
                    </div>
                    <button
                      onClick={() => setSelectedCitation(null)}
                      className="w-7 h-7 rounded-lg hover:bg-white/5 border border-transparent hover:border-white/5 flex items-center justify-center text-gray-400 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Metadata Stats */}
                  <div className="p-4 bg-[#0B0F19]/40 border-b border-white/5 text-[11px] grid grid-cols-2 gap-2 text-gray-400">
                    <div>
                      <span className="block text-[9px] text-gray-500 uppercase">Document Name</span>
                      <span className="font-semibold text-white truncate block">{selectedCitation.docName}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] text-gray-500 uppercase">Page Reference</span>
                      <span className="font-semibold text-white font-mono block">Page {selectedCitation.page}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] text-gray-500 uppercase">Similarity Confidence</span>
                      <span className="font-semibold text-green-400 font-mono block">94.8% Match</span>
                    </div>
                    <div>
                      <span className="block text-[9px] text-gray-500 uppercase">Vector DB Engine</span>
                      <span className="font-semibold text-purple-400 font-mono block">ChromaDB-v0.4</span>
                    </div>
                  </div>

                  {/* Chunk text highlight */}
                  <div className="p-5 space-y-4">
                    <div className="text-xs text-gray-400 uppercase font-semibold tracking-wider">
                      Extracted Text Segment:
                    </div>
                    <div className="p-4 rounded-xl bg-[#0B0F19] border border-purple-500/20 shadow-inner text-xs text-gray-300 font-mono leading-relaxed select-all">
                      "{selectedCitation.content}"
                    </div>
                  </div>
                </div>

                {/* Footer action */}
                <div className="p-4 border-t border-white/5 bg-[#0B0F19]/50 flex gap-2">
                  <button
                    onClick={() => {
                      alert(`Downloading source segment details for ${selectedCitation.docName}`);
                    }}
                    className="flex-1 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-white transition-all flex items-center justify-center gap-1.5"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    Download Chunk
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab("documents");
                      setSelectedCitation(null);
                    }}
                    className="flex-1 py-2 rounded-xl aurora-accent text-white font-semibold text-xs transition-all flex items-center justify-center gap-1.5"
                  >
                    View File Metadata
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </main>
      </div>

      {/* ABOUT US MODAL */}
      <AnimatePresence>
        {showAboutModal && (
          <>
            <div className="fixed inset-0 bg-[#0B0F19]/80 backdrop-blur-sm z-50" onClick={() => setShowAboutModal(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-xl glass-panel p-6 rounded-2xl shadow-2xl z-50 space-y-4"
            >
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-purple-400" />
                  About Neura-Doc RAG Node
                </h3>
                <button
                  onClick={() => setShowAboutModal(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
              <div className="text-xs text-gray-300 space-y-3 leading-relaxed">
                <p>
                  Neura-Doc is a local-first RAG (Retrieval-Augmented Generation) document search and question answering pipeline.
                  It runs on local hardware using high-precision embedding engines and large language model quantization parameters.
                </p>
                <h4 className="font-bold text-white">How it works:</h4>
                <ol className="list-decimal pl-4 space-y-1 text-gray-400">
                  <li><strong>Document OCR Ingestion:</strong> Files are read and run through layout-aware parsers.</li>
                  <li><strong>Vector Storage:</strong> Text is split into semantic paragraphs, embedded via model vectors, and indexed in ChromaDB.</li>
                  <li><strong>Retrieval Strategy:</strong> Searches match prompt keywords with dense cosine vectors in real time.</li>
                  <li><strong>Grounded Answering:</strong> Answers are only formed from retrieved text segments, completely preventing LLM hallucination.</li>
                </ol>
              </div>
              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setShowAboutModal(false)}
                  className="px-4 py-2 aurora-accent rounded-xl text-xs font-semibold text-white hover:opacity-95"
                >
                  Got it
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* HELP MODAL */}
      <AnimatePresence>
        {showHelpModal && (
          <>
            <div className="fixed inset-0 bg-[#0B0F19]/80 backdrop-blur-sm z-50" onClick={() => setShowHelpModal(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-md glass-panel p-6 rounded-2xl shadow-2xl z-50 space-y-4"
            >
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-blue-400" />
                  Neura-Doc Help Center
                </h3>
                <button
                  onClick={() => setShowHelpModal(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
              <div className="space-y-4">
                {[
                  { q: "How do I query a specific file?", a: "By default, the AI searches across all files. You can select specific files in My Documents tab or ask: 'Summarize NDA file specifically'." },
                  { q: "What files are supported?", a: "PDFs, Word documents, text files, and images (such as receipts and screenshots) which are scanned automatically using OCR." },
                  { q: "Can I host this offline?", a: "Yes, Neura-Doc is designed with an air-gapped configuration toggle in Settings for fully private workspace networks." }
                ].map((item, i) => (
                  <div key={i} className="space-y-1">
                    <h4 className="text-xs font-bold text-white">{item.q}</h4>
                    <p className="text-[11px] text-gray-400 leading-relaxed">{item.a}</p>
                  </div>
                ))}
              </div>
              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setShowHelpModal(false)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-semibold text-white"
                >
                  Close Help
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
