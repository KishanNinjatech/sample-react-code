import { createBrowserRouter } from "react-router-dom";
import MainRoutes from "./MainRoutes";
import LoginWith from "../pages/auth/login-with-%%%%%%";
import GuestGuard from "./GuestGaurds";
import routeConstants from "../utils/routeConstants";

const router = createBrowserRouter([
  {
    path: routeConstants.login,
    element: (
      <GuestGuard>
        <LoginWith />
      </GuestGuard>
    ),
  },
  MainRoutes,
]);

export default router;
