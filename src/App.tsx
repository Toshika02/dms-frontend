import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
//import { useAuth } from './store/auth';
import Navbar from './components/Navbar';
import OfflineBanner from './components/OfflineBanner';
import LoginPage from './pages/LoginPage';
import UploadPage from './pages/UploadPage';
import SearchPage from './pages/SearchPage';
import AdminPage from './pages/AdminPage';

//const MOCK = import.meta.env.VITE_MOCK === 'true';

/** Layout route: shows navbar + page content, but only when logged in */
function ProtectedLayout() {
  //const token = useAuth((s) => s.token);
  //const location = useLocation();

  //if (!token && !MOCK) {
    // remember where the user was going, so login can send them back
    //return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  //}

  return (
    <>
      <Navbar />
      <OfflineBanner />
      <main className="container-fluid py-3">
        <Outlet />   {/* the child page renders here */}
      </main>
    </>
  );
}

/** Login page is blocked for already-logged-in users */
/*function PublicOnly() {
  const token = useAuth((s) => s.token);
  return token ? <Navigate to="/search" replace /> : <Outlet />;
}*/

export default function App() {
  return (
    <Routes>
        <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedLayout />}>
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/search" replace />} />
    </Routes>
  );
}
//<Route element={<PublicOnly />}>
  //      </Route>