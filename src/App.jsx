import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import { Loading } from "./ui.jsx";
import Layout from "./Layout.jsx";
import { Login, Signup, VerifyEmail, ForgotPassword, ResetPassword, AcceptInvite, CheckEmail } from "./pages/AuthPages.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Contacts from "./pages/Contacts.jsx";
import Templates from "./pages/Templates.jsx";
import Campaigns from "./pages/Campaigns.jsx";
import CampaignDetail from "./pages/CampaignDetail.jsx";
import CampaignWizard from "./pages/CampaignWizard.jsx";
import Inbox from "./pages/Inbox.jsx";
import AiScript from "./pages/AiScript.jsx";
import Leads from "./pages/Leads.jsx";
import FollowUps from "./pages/FollowUps.jsx";
import WhatsApp from "./pages/WhatsApp.jsx";
import Settings from "./pages/Settings.jsx";

function Private({ children }) {
  const { me, booting } = useAuth();
  const loc = useLocation();
  if (booting) return <Loading />;
  if (!me) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  return children;
}
function Public({ children }) {
  const { me, booting } = useAuth();
  if (booting) return <Loading />;
  if (me) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Public><Login /></Public>} />
      <Route path="/signup" element={<Public><Signup /></Public>} />
      <Route path="/check-email" element={<Public><CheckEmail /></Public>} />
      <Route path="/forgot-password" element={<Public><ForgotPassword /></Public>} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/accept-invite" element={<AcceptInvite />} />
      <Route element={<Private><Layout /></Private>}>
        <Route index element={<Dashboard />} />
        <Route path="contacts/*" element={<Contacts />} />
        <Route path="templates/*" element={<Templates />} />
        <Route path="settings/whatsapp" element={<Navigate to="/whatsapp" replace />} />
        <Route path="campaigns" element={<Campaigns />} />
        <Route path="campaigns/new" element={<CampaignWizard />} />
        <Route path="campaigns/:id/edit" element={<CampaignWizard />} />
        <Route path="campaigns/:id" element={<CampaignDetail />} />
        <Route path="inbox" element={<Inbox />} />
        <Route path="inbox/:id" element={<Inbox />} />
        <Route path="ai" element={<AiScript />} />
        <Route path="leads" element={<Leads />} />
        <Route path="followups" element={<FollowUps />} />
        <Route path="whatsapp" element={<WhatsApp />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
