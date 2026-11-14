import React from "react";
import { PageHeader } from "@/components/common/PageHeader";

export const TermsConditionsPage: React.FC = () => {
  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Agency Partner Terms & Compliance Guidelines"
        description="Master commercial terms, talent management standards, anti-fraud compliance, and revenue settlement contracts."
      />

      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl space-y-4 text-xs text-slate-300 leading-relaxed">
        <h4 className="text-sm font-bold text-white">1. Talent Representation & Conduct</h4>
        <p>
          Agencies are solely responsible for ensuring all signed creators under their designated agency code comply fully with HugCall Community Guidelines, child safety standards, and intellectual property rights.
        </p>

        <h4 className="text-sm font-bold text-white pt-2">2. Commission Calculation & Remittance</h4>
        <p>
          All commission payouts are calculated on net settled diamonds generated during verified live broadcasts and party rooms. Payout settlements occur on a strict bi-weekly schedule and are subjected to automated compliance audit checks.
        </p>

        <h4 className="text-sm font-bold text-white pt-2">3. Zero-Tolerance Fraud & Collusion</h4>
        <p>
          Any artificial inflation of stream metrics, credit card chargeback schemes, or diamond wash trading will result in instantaneous agency contract termination, asset forfeiture, and legal reporting.
        </p>
      </div>
    </div>
  );
};

export default TermsConditionsPage;
