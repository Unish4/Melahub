import { createBrowserRouter } from "react-router-dom";
import FoundationCheckPage from "@/pages/dev/FoundationCheckPage.jsx";

export const router = createBrowserRouter([
  { path: "/", element: <FoundationCheckPage /> },
]);
