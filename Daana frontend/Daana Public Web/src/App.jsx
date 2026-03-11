import { Navigate, Route, Routes } from "react-router-dom";
import { isAuthenticated } from "./lib/auth";
import { AppLayout } from "./components/AppLayout";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";
import { SignupPage } from "./pages/SignupPage";
import { VerifyEmailPage } from "./pages/VerifyEmailPage";
import { SearchProgramsPage } from "./pages/SearchProgramsPage";
import { ProgramDetailsPage } from "./pages/ProgramDetailsPage";
import { DonorProfilePage } from "./pages/DonorProfilePage";
import { DonationHistoryPage } from "./pages/DonationHistoryPage";
import { CharityRegistrationPage } from "./pages/CharityRegistrationPage";

function ProtectedRoute({ children }) {
  if (!isAuthenticated()) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/search-programs" element={<SearchProgramsPage />} />
        <Route path="/program/:slug" element={<ProgramDetailsPage />} />
        <Route path="/charity-registration" element={<CharityRegistrationPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route
          path="/donor-profile"
          element={
            <ProtectedRoute>
              <DonorProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/donation-history"
          element={
            <ProtectedRoute>
              <DonationHistoryPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
