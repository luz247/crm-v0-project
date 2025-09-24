import apiRest from 'api/apiRest';
import apiRestk3 from 'api/apiRestk3';
import { useDispatch, useSelector } from 'react-redux';
import { initialize, login, logout } from 'store/Auth/authSlice';

export const useAuthStore = () => {
  const { isInitialized, isLoggedIn, user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const startLogin = async ({ rut, password }) => {
    try {
      const data = (
        await apiRestk3.get('/getOneUser/', {
          params: { rut, password }
        })
      ).data;

      if (data.ok) {
        dispatch(login(data.user));
      }
    } catch (error) {
      if (error) {
        return error.response.data;
      }
    }
  };

  const register = async (to) => {
    try {
      const newUser = await (await apiRest.post('/login/new', to)).data;
      if (newUser.ok) {
        localStorage.setItem('token', newUser.token);
        console.log(newUser);
        dispatch(
          onLogin({
            ...newUser.user,
            logged: true,
            checking: false
          })
        );
      }
      return newUser.ok;
    } catch (error) {
      console.log(error);
    }
  };

  const loginInicialize = () => {
    dispatch(initialize());
  };

  const OutPages = () => {
    dispatch(logout());
  };

  return {
    startLogin,
    loginInicialize,
    register,
    OutPages,

    isInitialized,
    isLoggedIn,
    user
  };
};
