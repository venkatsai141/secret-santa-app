import { Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

import UserDashboard from "../pages/dashboard/UserDashboard";
import AdminDashboard from "../pages/dashboard/AdminDashboard";
import MyAssignment from "../pages/participation/MyAssignment";
import CreateGroup from "../pages/group/CreateGroup";
import JoinGroup from "../pages/group/JoinGroup";
import SetWish from "../pages/participation/SetWish";
import AcknowledgeGift from "../pages/participation/AcknowledgeGift";
import SubmitAddress from "../pages/participation/SubmitAddress";
import AdminGiftStatus from "../pages/dashboard/AdminGiftStatus";
import ProtectedLayout from "../components/layout/ProtectedLayout";

export default function AppRoutes() {
  return (
    <Routes>
      {/* ✅ Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* ✅ Protected USER Routes */}
      <Route element={<ProtectedLayout allowedRole="USER" />}>
        <Route path="/user" element={<UserDashboard />} />
        <Route path="/create-group" element={<CreateGroup />} />
        <Route path="/join-group" element={<JoinGroup />} />
        <Route path="/submit-address" element={<SubmitAddress />} /> ✅
        <Route path="/set-wish" element={<SetWish />} />
        <Route path="/my-assignment" element={<MyAssignment />} />
        <Route path="/acknowledge-gift" element={<AcknowledgeGift />} />


      </Route>

      {/* ✅ Protected ADMIN Routes */}
      <Route element={<ProtectedLayout allowedRole="ADMIN" />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin-gift-status" element={<AdminGiftStatus />} />  {/* NEW */}


      </Route>

      {/* ✅ Fallback */}
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}
