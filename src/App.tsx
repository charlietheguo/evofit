import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { LanguageSwitcher } from "./components/LanguageSwitcher";
import { AuthProvider } from "./context/AuthContext";
import LoginRegister from "./pages/LoginRegister";
import Home from "./pages/Home";
import Friends from "./pages/Friends";
import Rankings from "./pages/Rankings";
import Account from "./pages/Account";
import CalendarPage from "./pages/CalendarPage";
import CompanionSimTest from "./pages/CompanionSimTest";
import WeeklyReport from "./pages/WeeklyReport";
import Trends from "./pages/Trends";
import Templates from "./pages/Templates";
import CheckIn from "./pages/CheckIn";
import Result from "./pages/Result";
import CompanionGrowth from "./pages/CompanionGrowth";
import Landing from "./pages/Landing";
import Feedback from "./pages/Feedback";
import BetaAdmin from "./pages/BetaAdmin";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <LanguageSwitcher />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/auth" element={<LoginRegister />} />
          <Route path="/home" element={<Home />} />
          <Route path="/friends" element={<Friends />} />
          <Route path="/rankings" element={<Rankings />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/test/companion-sim" element={<CompanionSimTest />} />
          <Route path="/account" element={<Account />} />
          <Route path="/weekly" element={<WeeklyReport />} />
          <Route path="/trends" element={<Trends />} />
          <Route path="/templates" element={<Templates />} />
          <Route path="/checkin" element={<CheckIn />} />
          <Route path="/result" element={<Result />} />
          <Route path="/growth" element={<CompanionGrowth />} />
          <Route path="/feedback" element={<Feedback />} />
          <Route path="/beta-admin" element={<BetaAdmin />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
