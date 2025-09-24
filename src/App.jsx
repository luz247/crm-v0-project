import { BrowserRouter } from 'react-router-dom';
import ThemeCustomization from 'themes';
import ScrollTop from 'components/ScrollTop';
import { Provider } from 'react-redux';
import { store } from 'store/store';
import { AppRoutes } from 'routes/AppRoutes';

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
