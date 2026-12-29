
import { Navigate, Outlet } from "react-router-dom";

function ProviderRoute() {
  const token = localStorage.getItem("providerToken");
  const storedProvider = localStorage.getItem("providerUser");

  if (!token) {
    return <Navigate to="/provider/login" replace />;
  }

  let provider;

  try {
    provider = JSON.parse(storedProvider);
  } catch {
    return <Navigate to="/provider/login" replace />;
  }

  if (!provider || !provider.id) {
    return <Navigate to="/provider/login" replace />;
  }

  return <Outlet />;
}

export default ProviderRoute;
