import { lazy, useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

// importación de los componentes
import Loadable from 'components/Loadable';
import MinimalLayout from 'layout/MinimalLayout';
import { useCrmStore } from 'hooks/useCrmStore';

const AuthLogin = Loadable(lazy(() => import('pages/authentication/login')));
const AuthRegister = Loadable(lazy(() => import('pages/authentication/register')));

export default function LoginRoutes() {

  const {getAllWallets} = useCrmStore()

  useEffect(() => {
    getAllWallets()
    

  }, []);

  return (
    <>
      <Routes>
        <Route element={<MinimalLayout />}>
          <Route path="/*" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<AuthLogin />} />
          <Route path="/register" element={<AuthRegister />} />
        </Route>
      </Routes>
    </>
  );
}
