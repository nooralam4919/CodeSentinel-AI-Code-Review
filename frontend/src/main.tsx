import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
    createBrowserRouter,
    RouterProvider,
} from "react-router-dom";

import { Provider } from "react-redux";

import "./index.css";

import store from "./store/store";
import App from "./App";

import HomePage from "./pages/Home/HomePage";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import Protection from "./components/AuthtProtection";
import Dashboard from "./pages/Dashboard/Dashboard";
import DashboardLayout from "./components/layout/DashboardLayout";
import Features from "./pages/Features/Features";
import Docs from "./pages/Docs/Docs";
import ConnectGithub from "./pages/Repository/ConnectGithub";
import ForgotPassword from "./pages/Auth/ForgotPassword";
import ResetPassword from "./pages/Auth/ResetPassword";



const router = createBrowserRouter([
    {
        path: "/",
        element: <App />,

        children: [

            // HOME
            {
                path: "/",
                element: (
                    <Protection authentication={true}>
                        <HomePage />
                    </Protection>
                ),
            },

            // FEATURES
            {
                path: "/features",
                element: <Features />,
            },

            // DOCS
            {
                path: "/docs",
                element: <Docs />,
            },

            // LOGIN
            {
                path: "/login",
                element: (
                    <Protection authentication={false}>
                        <Login />
                    </Protection>
                ),
            },

            // REGISTER
            {
                path: "/register",
                element: (
                    <Protection authentication={false}>
                        <Register />
                    </Protection>
                ),
            },

            // DASHBOARD
            {
                path: "/dashboard",
                element: (
                    <Protection authentication={true}>
                        <Dashboard />
                    </Protection>
                ),
            },

            // DASHBOARD LAYOUT (security overview)
            {
                path: "/overview",
                element: (
                    <Protection authentication={true}>
                        <DashboardLayout />
                    </Protection>
                ),
            },

            // CONNECT GITHUB
            {
                path: "/connect-github",
                element: (
                    <Protection authentication={true}>
                        <ConnectGithub />
                    </Protection>
                ),
            },

            // FORGOT PASSWORD (public)
            {
                path: "/forgot-password",
                element: (
                    <Protection authentication={false}>
                        <ForgotPassword />
                    </Protection>
                ),
            },

            // RESET PASSWORD (public — token comes from email link)
            {
                path: "/reset-password",
                element: (
                    <Protection authentication={false}>
                        <ResetPassword />
                    </Protection>
                ),
            },

        ],
    },
]);


createRoot(
    document.getElementById("root")!
).render(
    <StrictMode>
        <Provider store={store}>
            <RouterProvider router={router} />
        </Provider>
    </StrictMode>
);