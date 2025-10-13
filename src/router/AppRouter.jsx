import React from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import Layout from "../components/Layout";
import ChatbotPage from "../pages/ChatbotPage";
import AboutPage from "../pages/AboutPage";
import HelpPage from "../pages/HelpPage";

// ✅ Define routes in plain JavaScript (object-based)
const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <ChatbotPage /> },
      { path: "about", element: <AboutPage /> },
      { path: "help", element: <HelpPage /> },
    ],
  },
]);

export default function AppRouter() {
  return <RouterProvider router={router} />;
}
