
import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell.jsx";
import { RequireAuth } from "./components/RequireAuth.jsx";
import Landing from "./pages/Landing.jsx";
import SignIn from "./pages/SignIn.jsx";
import SignUp from "./pages/SignUp.jsx";
import ProfileSetup from "./pages/ProfileSetup.jsx";
import Profile from "./pages/Profile.jsx";
import Connect from "./pages/Connect.jsx";
import Requests from "./pages/Requests.jsx";
import Todos from "./pages/Todos.jsx";
import Memories from "./pages/Memories.jsx";

/** Wraps a page with the guard + the application shell. */
function Private({ need = "couple", children }) {
  return (
    <RequireAuth need={need}>
      <AppShell>{children}</AppShell>
    </RequireAuth>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/sign-in" element={<SignIn />} />
      <Route path="/sign-up" element={<SignUp />} />
      <Route path="/profile/setup" element={<RequireAuth need="auth"><ProfileSetup /></RequireAuth>} />
      <Route path="/connect" element={<Private need="profile"><Connect /></Private>} />
      <Route path="/requests" element={<Private need="profile"><Requests /></Private>} />
      <Route path="/profile" element={<Private need="profile"><Profile /></Private>} />
      <Route path="/todos" element={<Private need="couple"><Todos /></Private>} />
      <Route path="/memories" element={<Private><Memories /></Private>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
/*
Để hiểu, ta cần đọc lại hàm RequireAuth.
trước tiên, vì mọi page ( trừ landing, sign-in, sign-up), nên ta phải dùng RequireAuth với mọi pages còn lại
1.profile/setup : chỉ kiểm tra auth, nếu chưa có auth thì redirect về sign-in, nếu đã có auth thì vào page profile/setup
2./connect, /requests, /profile : Cần hoàn thành profile, nếu chưa hoàn thành, bị redirect đến profile/setup ( đọc code để hiểu hơn)
3./todos, /memories : Cần hoàn thành profile và có couple, nếu chưa hoàn thành profile thì redirect về profile/setup, nếu đã hoàn thành profile nhưng chưa có couple thì redirect về connect
*/

// Hàm Private ở đây có 2 nhiệm vụ : 
// 1. Kiểm tra quyền truy cập (auth, profile, couple)
// 2. Bọc trang trong AppShell (header, footer, sidebar) : Đánh dấu là các trang private, ko phải trang public của web