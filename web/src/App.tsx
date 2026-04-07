import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AccountDetail from "./pages/AccountDetail";
import Transfer from "./pages/Transfer";
import type { ReactNode } from "react";
import TransferPage from "./pages/Transfer";
import SignupPage from "./pages/Signup";

// 간단한 인증 체크: accessToken 존재 여부로 판단
function isAuthenticated(): boolean {
  return Boolean(localStorage.getItem("accessToken"));
}

// 인증이 필요한 라우트 보호
function PrivateRoute({ children }: { children: ReactNode }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />

        {/* Private */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />

        <Route
          path="/accounts/:accountNumber"
          element={
            <PrivateRoute>
              <AccountDetail />
            </PrivateRoute>
          }
        />

        <Route
          path="/transfer"
          element={
            <PrivateRoute>
              <Transfer />
            </PrivateRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/transfer" element={<TransferPage />} />
      </Routes>
    </BrowserRouter>
  );
}
