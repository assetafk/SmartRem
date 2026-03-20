"use client";

import { ToastContainer } from "react-toastify";

import "react-toastify/dist/ReactToastify.css";

export function Notifications() {
  return (
    <ToastContainer
      position="bottom-right"
      theme="colored"
      newestOnTop
      closeOnClick
      pauseOnHover
    />
  );
}
