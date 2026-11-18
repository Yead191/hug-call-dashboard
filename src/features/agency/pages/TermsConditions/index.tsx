import React, { useEffect, useState } from "react";
import { FileText } from "lucide-react";

const SECTIONS = [
  {
    id: "agreement",
    index: "01",
    label: "Agreement",
    title: "This agreement",
    paragraphs: [
      "These terms cover an approved HugCall agency in Bangladesh. Creating an account and passing email verification does not open the dashboard. Admin approval does.",
      "Dream Agency is the demo partner on this console. The commercial rate on this account is 8%. A different agency can have a different rate, and the rate shown in Host Management is the one that applies.",
    ],
  },
  {
    id: "account",
    index: "02",
    label: "Account",
    title: "The agency account",
    paragraphs: [
      "The login email is the verified address used for withdrawal codes. NID and passport are not collected on the application. Those documents are collected later, on each host the agency registers.",
      "Keep the password private. A shared login is still the agency's responsibility. Admin can suspend the agency, and a suspended agency cannot register hosts or request a payout.",
    ],
  },
  {
    id: "hosts",
    index: "03",
    label: "Roster",
    title: "Hosts on your roster",
    paragraphs: [
      "You may register a host with their name, username, phone, email, password, date of birth, and identity photos. NID needs a front and a back. A passport back is optional. The host is attached to your agency only.",
      "You can see the host's profile, received calls, reports, activity, and documents. You can pause or activate a verified host, and you can resubmit photos when admin marks them unclear.",
      "You cannot approve an identity, delete a host, ban a host, or move a host to another agency. Those actions stay with admin.",
    ],
  },
  {
    id: "commission",
    index: "04",
    label: "Commission",
    title: "Commission",
    paragraphs: [
      "Host diamonds are priced at 100 diamonds = ৳50. Your commission is your rate applied to that taka. It is credited from gifts and calls the host actually earns.",
      "The separate exchange rate on the earnings page, currently 100,000 diamonds = ৳5,000, is the host cash-out rate that admin publishes. Your commission is already taka, so a withdrawal does not convert it a second time.",
    ],
  },
  {
    id: "withdrawals",
    index: "05",
    label: "Payouts",
    title: "Withdrawals",
    paragraphs: [
      "You withdraw the available commission in taka to bKash, Nagad, Rocket, or Upay. The minimum is ৳1,000. The wallet number should belong to the agency owner.",
      "Confirming a request requires the 4-digit code sent to the verified email. After that, the request is pending with admin. Admin pays the wallet or rejects the request. A rejection returns the taka to the available balance and includes a reason. Only one request can be open at a time.",
      "Paid withdrawals leave the available balance. Admin's payout note, currently that payouts are sent within 24 hours, is shown on the earnings page and can change when admin updates payout details.",
    ],
  },
  {
    id: "diamonds",
    index: "06",
    label: "Diamonds",
    title: "Diamonds you sell",
    paragraphs: [
      "Sell Diamonds moves diamonds from the agency reserve to a host on your roster. Those diamonds are an allocation, not a withdrawal, and they do not increase your commission by themselves.",
      "Commission still comes from diamonds the host earns from viewers. Allocating your own reserve to a host does not count as viewer earnings.",
    ],
  },
];

const HIGHLIGHTS = [
  { label: "Your rate", value: "8%", note: "Of host diamond value" },
  { label: "Diamond price", value: "৳50", note: "For every 100 diamonds" },
  { label: "Minimum payout", value: "৳1,000", note: "One open request" },
];

export const TermsConditionsPage: React.FC = () => {
  const [active, setActive] = useState(SECTIONS[0].id);

  useEffect(() => {
    const nodes = SECTIONS.map((section) => document.getElementById(section.id)).filter(
      (node): node is HTMLElement => Boolean(node)
    );
    if (nodes.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((left, right) => right.intersectionRatio - left.intersectionRatio)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0.2, 0.6] }
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const openSection = (id: string) => {
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-3xl border border-[#362168] bg-[#1F1142]">
        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#6DF8FB]/30 bg-[#6DF8FB]/10 text-[#6DF8FB]">
              <FileText className="h-5 w-5" />
            </div>
            <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#6DF8FB]">
              Agency partner terms
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Terms & conditions
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-400">
              How Dream Agency earns commission, registers hosts, and requests a payout.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              ["Version", "1.4"],
              ["Effective", "1 Mar 2026"],
              ["Updated", "18 Nov 2026"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-[#362168] bg-[#130538] px-3 py-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
                <p className="mt-1 text-sm font-bold text-white">{value}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 border-t border-[#362168] sm:grid-cols-3">
          {HIGHLIGHTS.map((item) => (
            <div key={item.label} className="border-[#362168] px-6 py-4 sm:border-l sm:first:border-l-0">
              <p className="text-[11px] text-slate-500">{item.label}</p>
              <p className="mt-1 text-xl font-bold text-white">{item.value}</p>
              <p className="text-[11px] text-slate-400">{item.note}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[220px_1fr]">
        <nav className="h-fit rounded-2xl border border-[#362168] bg-[#1F1142] p-2 lg:sticky lg:top-4">
          <div className="flex gap-1 overflow-x-auto lg:flex-col">
            {SECTIONS.map((section) => {
              const selected = active === section.id;
              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => openSection(section.id)}
                  className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left ${
                    selected ? "bg-[#6DF8FB] text-[#130538]" : "text-slate-300 hover:bg-[#2A1A50]"
                  }`}
                >
                  <span className={`font-mono text-[11px] font-bold ${selected ? "text-[#130538]" : "text-[#6DF8FB]"}`}>
                    {section.index}
                  </span>
                  <span className="text-xs font-bold">{section.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <div className="space-y-4">
          {SECTIONS.map((section) => (
            <article
              key={section.id}
              id={section.id}
              className="scroll-mt-6 overflow-hidden rounded-3xl border border-[#362168] bg-[#1F1142]"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#362168] px-6 py-5">
                <div>
                  <p className="font-mono text-[11px] font-bold tracking-wider text-[#6DF8FB]">{section.index}</p>
                  <h2 className="mt-1 text-lg font-bold text-white">{section.title}</h2>
                </div>
                <span className="rounded-full border border-[#362168] bg-[#130538] px-3 py-1 text-[11px] font-semibold text-slate-300">
                  {section.label}
                </span>
              </div>
              <div className="space-y-4 px-6 py-5">
                {section.paragraphs.map((paragraph, index) => (
                  <p
                    key={paragraph}
                    className={`text-sm leading-7 ${index === 0 ? "text-slate-200" : "text-slate-400"}`}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TermsConditionsPage;
