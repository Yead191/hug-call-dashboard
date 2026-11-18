import React, { useMemo, useState } from "react";
import { ChevronDown, Clock, Mail, MessageSquare, Phone, Search } from "lucide-react";
import { toast } from "sonner";

type Topic = "All" | "Hosts" | "Commission" | "Withdrawals" | "Account";

interface Article {
  id: string;
  topic: Exclude<Topic, "All">;
  question: string;
  answer: string;
}

const ARTICLES: Article[] = [
  {
    id: "h1",
    topic: "Hosts",
    question: "How do I register a host?",
    answer:
      "Open Host Management and choose Register host. You enter their name, username, phone, email, password, date of birth, and NID or passport photos. The host is created under your agency with a pending account. They cannot go live until an admin approves the identity.",
  },
  {
    id: "h2",
    topic: "Hosts",
    question: "Can I verify, delete, or ban a host?",
    answer:
      "No. Identity approval, deletion, suspension, and bans belong to admin. You can pause an approved host, activate them again, and resubmit documents when admin asks for a clearer NID or passport.",
  },
  {
    id: "h3",
    topic: "Hosts",
    question: "What do the host statuses mean?",
    answer:
      "Active and Inactive are yours to switch once the identity is verified. Pending means admin has not finished the identity check. Suspended is locked. Only admin can lift it.",
  },
  {
    id: "c1",
    topic: "Commission",
    question: "How is my commission calculated?",
    answer:
      "Host diamonds convert at 100 diamonds = ৳50. Your agency rate, 8% for Dream Agency, is taken from that taka. A host who earns 184,000 diamonds produces ৳92,000 of value and ৳7,360 for you.",
  },
  {
    id: "c2",
    topic: "Commission",
    question: "Where do I see the history?",
    answer:
      "Earnings & commissions lists each host's diamonds, the taka value, and your share. The same page shows what is available, what is waiting on admin, and what has already been paid.",
  },
  {
    id: "w1",
    topic: "Withdrawals",
    question: "How do I withdraw?",
    answer:
      "The balance is already in taka, so it is not converted again. Choose bKash, Nagad, Rocket, or Upay, enter at least ৳1,000, and confirm the 4-digit code sent to your verified email. The request then sits with admin.",
  },
  {
    id: "w2",
    topic: "Withdrawals",
    question: "What if admin rejects the request?",
    answer:
      "The taka stays available. A rejection note explains why, for example a wallet number that does not match the agency owner. You can send a new request after that. Only one request can be open at a time.",
  },
  {
    id: "w3",
    topic: "Withdrawals",
    question: "What is the diamond exchange rate on the earnings page?",
    answer:
      "That rate is the host cash-out rate published by admin, currently 100,000 diamonds = ৳5,000. It tells hosts how diamonds become taka. Your commission was already calculated in taka before you withdraw.",
  },
  {
    id: "a1",
    topic: "Account",
    question: "Why can a new agency not open the dashboard?",
    answer:
      "Registration verifies the email with a 4-digit code. Admin still has to approve the agency. Until that approval, login returns to the waiting screen. Dream Agency is already approved, so this demo account opens the dashboard.",
  },
  {
    id: "a2",
    topic: "Account",
    question: "Who do I contact for a payout that is still waiting?",
    answer:
      "Use the desk form on this page and include the withdrawal reference, such as WD-3114. The agency desk replies on the verified email. Payouts are usually sent within 24 hours of approval.",
  },
];

const REQUESTS = [
  { id: "HC-2041", topic: "Withdrawals", title: "Nagad number on WD-3115", status: "Answered", when: "12 Nov" },
  { id: "HC-2038", topic: "Hosts", title: "Clearer NID for Sadia Islam", status: "Open", when: "16 Nov" },
  { id: "HC-2031", topic: "Commission", title: "Farhana's November share", status: "Answered", when: "02 Nov" },
];

const TOPICS: Topic[] = ["All", "Hosts", "Commission", "Withdrawals", "Account"];

export const HelpCenterPage: React.FC = () => {
  const [topic, setTopic] = useState<Topic>("All");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string>("h1");
  const [subject, setSubject] = useState("Withdrawals");
  const [message, setMessage] = useState("");

  const articles = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return ARTICLES.filter((article) => {
      if (topic !== "All" && article.topic !== topic) return false;
      if (!needle) return true;
      return `${article.question} ${article.answer}`.toLowerCase().includes(needle);
    });
  }, [topic, query]);

  const sendMessage = (event: React.FormEvent) => {
    event.preventDefault();
    if (message.trim().length < 12) {
      toast.error("Write at least a short note for the desk.");
      return;
    }
    toast.success("Demo request sent to agency-desk@hugcall.com.");
    setMessage("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white sm:text-2xl">Help Center</h1>
        <p className="mt-1 max-w-2xl text-xs text-slate-400 sm:text-sm">
          Answers for Dream Agency, plus a direct line to the HugCall agency desk.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          { label: "Agency desk", value: "agency-desk@hugcall.com", note: "Reply on your verified email", icon: Mail },
          { label: "Phone", value: "+880 1711 000100", note: "Every day, 10:00–22:00 BST", icon: Phone },
          { label: "Live desk", value: "In this page", note: "Use the form for a payout or a host", icon: MessageSquare },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#6DF8FB]/10 text-[#6DF8FB]">
                <Icon className="h-4 w-4" />
              </div>
              <p className="mt-4 text-xs text-slate-400">{card.label}</p>
              <p className="text-sm font-bold text-white">{card.value}</p>
              <p className="mt-1 text-[11px] text-slate-500">{card.note}</p>
            </div>
          );
        })}
      </div>

      <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5 sm:p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search hosts, commission, withdrawals"
              className="w-full rounded-full border border-[#362168] bg-[#130538] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-[#6DF8FB] focus:outline-none"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {TOPICS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTopic(item)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                  topic === item ? "bg-[#6DF8FB] text-[#130538]" : "border border-[#362168] bg-[#130538] text-slate-300"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 divide-y divide-[#362168]/70">
          {articles.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">No articles match that search.</p>
          ) : (
            articles.map((article) => {
              const open = openId === article.id;
              return (
                <div key={article.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? "" : article.id)}
                    className="flex w-full items-center justify-between gap-4 py-4 text-left"
                  >
                    <span>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#6DF8FB]">{article.topic}</span>
                      <span className="mt-1 block text-sm font-bold text-white">{article.question}</span>
                    </span>
                    <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
                  </button>
                  {open && <p className="pb-4 text-xs leading-relaxed text-slate-300 sm:text-sm">{article.answer}</p>}
                </div>
              );
            })
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#6DF8FB]" />
            <h2 className="text-sm font-bold text-white">Recent desk requests</h2>
          </div>
          <div className="mt-4 divide-y divide-[#362168]/70">
            {REQUESTS.map((request) => (
              <div key={request.id} className="flex items-start justify-between gap-3 py-3">
                <div>
                  <p className="font-mono text-[11px] text-slate-400">{request.id}</p>
                  <p className="mt-0.5 text-sm font-semibold text-white">{request.title}</p>
                  <p className="text-[11px] text-slate-500">{request.topic} · {request.when}</p>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                    request.status === "Open"
                      ? "border-amber-500/30 bg-amber-500/15 text-amber-300"
                      : "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                  }`}
                >
                  {request.status}
                </span>
              </div>
            ))}
          </div>
        </section>

        <form onSubmit={sendMessage} className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5">
          <h2 className="text-sm font-bold text-white">Write to the desk</h2>
          <p className="mt-1 text-xs text-slate-400">This demo keeps the note on screen and does not open a real ticket.</p>
          <label className="mt-4 block space-y-1.5">
            <span className="text-xs font-semibold text-slate-300">Topic</span>
            <select
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              className="w-full rounded-full border border-[#362168] bg-[#130538] px-4 py-2.5 text-sm text-white focus:border-[#6DF8FB] focus:outline-none"
            >
              {TOPICS.filter((item) => item !== "All").map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="mt-3 block space-y-1.5">
            <span className="text-xs font-semibold text-slate-300">Message</span>
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={4}
              placeholder="Include a host code or a withdrawal reference"
              className="w-full rounded-2xl border border-[#362168] bg-[#130538] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#6DF8FB] focus:outline-none"
            />
          </label>
          <button
            type="submit"
            className="mt-4 rounded-full bg-[#6DF8FB] px-5 py-2 text-xs font-bold text-[#130538]"
          >
            Send message
          </button>
        </form>
      </div>
    </div>
  );
};

export default HelpCenterPage;
