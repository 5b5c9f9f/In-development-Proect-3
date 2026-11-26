import React, { useState, useEffect } from "react";
import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom';
import Header from "./components/Header";
import Footer from "./components/Footer";
import MainSlider from './components/MainSlider';
import HomePage from "./pages/HomePage";
import Shop from "./pages/Shop";
import Enter from "./pages/Enter";
import axios from "axios";

function Layout() {
    return (
        <div className="wrapper">
            <Header />
            <main className="main-content">
                
                <Outlet />
            </main>
            <Footer />
        </div>
    );
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        path: '/',
        element: <HomePage />,
      },
      {
        path: '/Shop',
        element: <Shop />,
      },
      {
        path: '/ENTER',
        element: <Enter />,
      },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}