import { Navigate, Route, Routes } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./pages/DashboardLayout";
import DashboardHome from "./pages/DashboardHome";
import MembersPage from "./pages/MembersPage";
import MemberDetailPage from "./pages/MemberDetailPage";
import DrugFormularyPage from "./pages/DrugFormularyPage";
import SubmitClaimPage from "./pages/SubmitClaimPage";
import ClaimsHistoryPage from "./pages/ClaimsHistoryPage";
import PharmaciesPage from "./pages/PharmaciesPage";
import ReportsPage from "./pages/ReportsPage";
import UsersPage from "./pages/UsersPage";
import LoginPage from "./pages/LoginPage";
import RegistrationPage from "./pages/RegistrationPage";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegistrationPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<DashboardHome />} />
          <Route path="members" element={<MembersPage />} />
          <Route path="members/:memberId" element={<MemberDetailPage />} />
          <Route path="drugs" element={<DrugFormularyPage />} />
          <Route path="claims" element={<ClaimsHistoryPage />} />
          <Route path="claims/submit" element={<SubmitClaimPage />} />
          <Route path="claims/history" element={<ClaimsHistoryPage />} />
          <Route path="pharmacies" element={<PharmaciesPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="users" element={<UsersPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
