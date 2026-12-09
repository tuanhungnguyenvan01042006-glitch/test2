import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { PageLoader } from "./PageLoader.jsx";

/**
 * Client-side guard (UX only). The real protection lives in the API:
 * requireAuth + requireCouple middleware on the Express routes.
 */
export function RequireAuth({ need = "couple", children }) {
  const { loading, user, couple } = useAuth();
  const { pathname } = useLocation();

  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/sign-in" replace />;

  if (need !== "auth" && !user.profile_completed && pathname !== "/profile/setup") {
    return <Navigate to="/profile/setup" replace />;
  }
  if (need === "couple" && user.profile_completed && !couple) {
    return <Navigate to="/connect" replace />;
  }
  return children;
}
/*
1. Ticket : là điều kiện (thông tin của user) để truy cập pages của web
Ticket được sắp xếp từ thấp đến cao: auth -> profile -> couple, tương ứng với các page từ thấp đến cao. 
Mỗi page sẽ có điều kiện truy nhập : Ticket chính. Muốn vào page đấy, ta cần sở hữu ticket từ thấp nhất đến ticket chính.
Ví dụ : Muốn vào Page Connect thì cần phải có auth, profile(ticket chính) , muốn vào Page Todos thì cần phải có auth, profile, couple(ticket chính)
2. Hàm RequireAuth được thiết kế code rất tinh tế về mặt cấu trúc, để đảm bảo có thể check chuẩn xác, toàn bộ ticket, với từng page
+ Ngta đặt  if (!user) đầu tiên, vì bất cứ page nào cx cần kiểm tra auth trước tiên. Nếu chưa có auth sẽ redirect về page sign-in.
+ Sau đó là check profile_completed, nếu chưa có profile_completed thì redirect về page profile/setup
+ Cuối cùng là check couple, nếu chưa có couple thì redirect về page connect
   * Ví dụ : 1 người chưa có profile, coupple, nhưng lại muốn vào page todo, thì sẽ bị redirect về page profile/setup để hoàn thành profile
, sau đó mới có thể vào page connect để tạo couple, cuối cùng mới có thể vào page todo. Tức là người đó vẫn phải theo thứ tự, ko được nhảy cóc

+ TÓM LẠI : Hàm RequireAuth : Kiểm tra Ticket(quyền truy cập web), nếu thiếu, sẽ bị redirect về page tương ứng để hoàn thành ticket.
*/ 