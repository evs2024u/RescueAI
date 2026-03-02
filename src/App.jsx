import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Home from './Home'
import Auth from './Auth'
import Dashboard from "./components/Dashboard";
import LiveDonorTracking from "./components/LiveDonorTracking";
import BloodRequestForm from "./components/BloodRequestForm";
import ChatPage from "./components/ChatPage";
import AdminDashboard from "./components/AdminDashboard";
import AdminLogin from "./components/AdminLogin";
import AppointmentScheduler from "./components/AppointmentScheduler";
import BloodBankMap from "./components/BloodBankMap";
import CertificateViewer from "./components/CertificateViewer";
import Walkthrough from "./components/Walkthrough";
import BloodDonationCampForm from "./components/BloodDonationCampForm";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/auth" element={<Auth/>} />
        <Route path="/bloodForm" element={<BloodRequestForm/>} />
        <Route path="/map" element={<LiveDonorTracking/>} />
        <Route path="/chat" element={<ChatPage/>} />
        <Route path="/dashboard" element={<Dashboard/>} />
        <Route path="/admin-login" element={<AdminLogin/>} />
        <Route path="/admin-dashboard" element={<AdminDashboard/>} />
        <Route path="/campForm" element={<BloodDonationCampForm />} />
      </Routes>
    </Router>
  );
}

export default App;
