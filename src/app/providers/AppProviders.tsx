import React from "react";
import { Provider } from "react-redux";
import { ErrorBoundary } from "react-error-boundary";
import { Toaster } from "sonner";
import { store } from "../store";
import { AuthInitializer } from "@/features/auth/components/AuthInitializer";

function ErrorFallback({ error, resetErrorBoundary }: { error: unknown; resetErrorBoundary: () => void }) {
  const message = error instanceof Error ? error.message : "An unexpected platform failure occurred.";
  return (
    <div className="min-h-screen bg-[#130538] text-white flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center justify-center mb-4 text-2xl font-bold">
        !
      </div>
      <h2 className="text-xl font-bold mb-2">Something went wrong</h2>
      <p className="text-sm text-slate-400 max-w-md mb-6">{message}</p>
      <button
        onClick={resetErrorBoundary}
        className="px-4 py-2 rounded-xl bg-[#2A1A50] hover:bg-[#362168] text-[#6DF8FB] border border-[#362168] text-xs font-semibold cursor-pointer"
      >
        Reload Application State
      </button>
    </div>
  );
}

export const AppProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <Provider store={store}>
        <AuthInitializer>{children}</AuthInitializer>
        <Toaster
          theme="dark"
          position="top-right"
          richColors
          toastOptions={{
            style: {
              backgroundColor: "#1F1142",
              borderColor: "#362168",
              color: "#F8FAFC",
            },
          }}
        />
      </Provider>
    </ErrorBoundary>
  );
};

export default AppProviders;
