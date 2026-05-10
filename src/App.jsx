import { Route, Routes, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Layout from "./components/common/Layout";
import OverviewPage from "./pages/OverviewPage";
import DossiersPage from "./pages/DossiersPage";
import CreatePage from "./pages/CreatePage";
import UsersPage from "./pages/UsersPage.jsx";
import TransfersPage from "./pages/TransfersPage.jsx";
import LoginPage from "./pages/LoginPage";
import RequireAuth from "./auth/RequireAuth";
import { isAuthenticated } from "./auth/authUtils";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getPermissionsFromSession } from "./components/constants/permissionsBundles";

function App() {
  const auth = isAuthenticated();

  const [permissions, setPermissions] = useState(null); 

  useEffect(() => {
    const checkPermissions = () => {
      const perms = getPermissionsFromSession();

      if (perms && perms.length > 0) {
        setPermissions(perms);
      } else {
        setTimeout(checkPermissions, 100);
      }
    };

    checkPermissions();
  }, []);

  if (auth && permissions === null) {
    return <div>Chargement des permissions...</div>;
  }

  const isSuperAdmin = permissions?.length > 45;

  const canAccess = (perm) =>
    permissions?.includes(perm) || isSuperAdmin;

  return (
    <>
      <Routes>
        <Route
          path="/login"
          element={
            auth ? <Navigate to="/overview" replace /> : <LoginPage />
          }
        />

        <Route
          element={
            <RequireAuth>
              <Layout
                title="Centre de santé de Delmas"
                institution="Centre de santé de Delmas"
              />
            </RequireAuth>
          }
        >

          <Route path="/" element={<Navigate to="/overview" replace />} />

          <Route path="/overview" element={<OverviewPage />} />

          <Route
            path="/dossiers"
            element={
              canAccess("Lister les dossiers")
                ? <DossiersPage />
                : <Navigate to="/overview" replace />
            }
          />

          <Route
            path="/creer"
            element={
              canAccess("Créer un dossier")
                ? <CreatePage />
                : <Navigate to="/overview" replace />
            }
          />

          <Route
            path="/users"
            element={
              canAccess("Lister utilisateurs")
                ? <UsersPage />
                : <Navigate to="/overview" replace />
            }
          />

          <Route
            path="/transfers"
            element={
              canAccess("Lister les transferts")
                ? <TransfersPage />
                : <Navigate to="/overview" replace />
            }
          />

        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>

      <ToastContainer />
    </>
  );
}

export default App;