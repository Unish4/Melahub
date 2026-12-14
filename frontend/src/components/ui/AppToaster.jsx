import { Toaster } from "react-hot-toast";

export function AppToaster() {
  return (
    <Toaster
      position="top-center"
      gutter={10}
      toastOptions={{
        duration: 4000,
        style: {
          background: "var(--surface)",
          color: "var(--text)",
          border: "1px solid var(--line)",
          borderRadius: "12px",
          boxShadow: "var(--shadow-pop-value)",
          fontSize: "14px",
          padding: "10px 14px",
          maxWidth: "420px",
        },
        success: {
          iconTheme: {
            primary: "var(--positive)",
            secondary: "var(--surface)",
          },
        },
        error: {
          duration: 6000,
          iconTheme: { primary: "var(--danger)", secondary: "var(--surface)" },
        },
      }}
    />
  );
}
