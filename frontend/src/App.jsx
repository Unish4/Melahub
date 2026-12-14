import { useEffect } from "react";
import { RouterProvider } from "react-router-dom";
import { router } from "@/router.jsx";
import { AppToaster } from "@/components/ui/AppToaster.jsx";
import { useAuthStore } from "@/store/authStore.js";
import "@/store/themeStore.js"; 

export default function App() {
  const initialize = useAuthStore((state) => state.initialize);

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <>
      <RouterProvider router={router} />
      <AppToaster />
    </>
  );
}
