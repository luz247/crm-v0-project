import { BrowserRouter } from 'react-router-dom';
import ThemeCustomization from 'themes';
import ScrollTop from 'components/ScrollTop';
import { Provider } from 'react-redux';
import { store } from 'store/store';
import { AppRoutes } from 'routes/AppRoutes';
// main.jsx o App.jsx (una sola vez en todo el proyecto)
import 'quill/dist/quill.snow.css';

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter basename="/">
        <ThemeCustomization>
          <ScrollTop>
            <AppRoutes />
          </ScrollTop>
        </ThemeCustomization>
      </BrowserRouter>
    </Provider>
  );
}
