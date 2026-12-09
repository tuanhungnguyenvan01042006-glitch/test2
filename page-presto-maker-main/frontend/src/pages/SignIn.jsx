import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function SignIn() {
  // Mỗi thành phần component, pages, sẽ lại có những biến riêng như form, error, busy để xử lý logic tại components đó
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Đây là phần diễn ra trong khoẳng khắc nhấn submit
  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      await signIn(form);     // Trước tiên là thực hiện submit, để lấy token
      navigate("/todos");    // sau đó navigate sang page mới, đồng thời lấy auth 
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-wrap">
      <form className="card auth-card stack" onSubmit={onSubmit}>
        <h2>Welcome back</h2>
        <p className="muted">Sign in to your couple space.</p>
        {error && <div className="alert error">{error}</div>}
        <div>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" required value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <label htmlFor="password">Password</label>
          <input id="password" type="password" required value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        <button className="btn" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        <p className="muted center">No account yet? <Link to="/sign-up" style={{ color: "var(--pink)" }}>Create one</Link></p>
      </form>
    </div>
  );
}
// Chưa hiểu tình uống như sai email, mkhau, điền thiếu email, mkhau thì báo lỗi thế nào
// hay cũng báo lỗi thông qua biến error ?, khá hợp lý bởi error là 1 biến state, khi có lỗi
// tức là khi có error ( error đổi) thì trang web mới re render, và chạy thông báo lỗi 
// do thông báo lỗi có điều kiện error khác rỗng
// Thắc mắc : Sau khi Sign in, sẽ chuyển tiếp sang page tiếp theo (vdu Couple, hoặc profile) (tức là cần đổi URL), thì thao tác đó ở đâu 