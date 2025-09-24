import { lazy, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'; // Importa estilos de react-toastify
import moment from 'moment'; // Moment.js para manejar fechas fácilmente
import { getChileTime } from 'helpers/validators';

// project import
import Loadable from 'components/Loadable';
import Dashboard from 'layout/Dashboard';
import { Navigate, Route, Routes } from 'react-router';
import { useCrmStore } from 'hooks/useCrmStore';
import { useAuthStore } from 'hooks/useAuthStore';

const Color = Loadable(lazy(() => import('pages/component-overview/color')));
const Typography = Loadable(lazy(() => import('pages/component-overview/typography')));
const Shadow = Loadable(lazy(() => import('pages/component-overview/shadows')));
const DashboardDefault = Loadable(lazy(() => import('pages/dashboard/index.jsx')));
const AgendaEjecutivo = Loadable(lazy(() => import('pages/extra-pages/agenda-ejecutivo')));
const HistorialSupervisor = Loadable(lazy(() => import('pages/extra-pages/historial-supervisor')));
const CompormisoRoto = Loadable(lazy(() => import('pages/extra-pages/compromiso-roto')));
const CompormisoRotoEjecutivo = Loadable(lazy(() => import('pages/extra-pages/ccompromisos-ejecutivo')));

const Monedero = Loadable(lazy(() => import('pages/extra-pages/Monedero')));

// render - sample page
const SamplePage = Loadable(lazy(() => import('pages/extra-pages/sample-page')));

const MainRoutes = () => {
  const {

    activeWallet,
    agenda,
    getUsersWallets,
    getCompromisos,
    getMonedero,
    getPagos,
    getPagosTatalCompromiso,
    getCompromisosRotoEjecutivos,
    getDiary
  } = useCrmStore();
  const { user } = useAuthStore();

  useEffect(() => {
    const fetchData = async () => {
      if (user.idRol == 3 || user.idRol == 12 || user.idRol == 9) {

        await getDiary({ tipo: activeWallet.name, rut: user.Rut });
        await getCompromisosRotoEjecutivos({ tipo: activeWallet.name, ruteje: user.Rut });


      } else {

        console.log('me ejecutooo yo aqui del id supervisor')

        // await getCompromisosRotoEjecutivos({ tipo: activeWallet.name });
        await getUsersWallets({ tipo: activeWallet.name, idclient: activeWallet.dbNumber });
        //  await getMonedero({tipo:activeWallet.name})
        // await getPagos({ tipo: activeWallet.name });

        // await getHistorialAllCD({tipo:activeWallet.name})
        await getCompromisos({ tipo: activeWallet.name });

      }
      // Obtener los datos de getDiary y getHistorialCd usando await


    };

    fetchData(); // Llamada a la función asíncrona
  }, []);

  useEffect(() => {
    if ([2, 11, 1, 15].includes(Number(user?.idRol))) {
      toast.success('Favor Revisar Agenda Ejecutivo, y Historial CD');
    } else {
      const checkAgendaDates = () => {

        console.log('me ejecuto cada dos segundossssssssssssss')

        const now = moment(getChileTime());
        if (Array.isArray(agenda) && agenda.length > 0) {
          agenda.forEach((item) => {
            const fechaAgenda = item?.Fecha_Agenda ? moment(item.Fecha_Agenda) : null;
            const fechaComp = item?.feccomp ? moment(item.feccomp) : null;
            const autorizaDate = item?.autorizaDate ? moment(item.autorizaDate) : null;

            // Validación: FECHA_AGENDA a 2 minutos de cumplirse
            if (fechaAgenda) {
              const diffAgenda = fechaAgenda.diff(now, 'minutes');
              if (diffAgenda <= 2 && diffAgenda > 0) {
                toast.info('¡Tiene clientes que llamar en 2 minutos!', {
                  position: 'top-right',
                  autoClose: 5000
                });
              }
            }

            // Validación: FECCOMP es hoy (1 día antes)
            if (fechaComp) {
              const diffComp = fechaComp.diff(now, 'days');

              if (diffComp === 1) {
                const today = now.format('YYYY-MM-DD');
                const executions = JSON.parse(localStorage.getItem('fechaCompExecutions')) || {};

                // Validar si ya se ejecutó dos veces en el día
                if (!executions[today]) {
                  executions[today] = 0;
                }

                if (executions[today] < 2) {
                  toast.info('¡Recuerde que mañana tiene Fecha Compromiso!', {
                    position: 'top-right',
                    autoClose: 5000
                  });

                  // Incrementar el contador de ejecuciones para hoy
                  executions[today] += 1;
                  localStorage.setItem('fechaCompExecutions', JSON.stringify(executions));
                }
              }
            }

            // Validación: autorizaDate cercano a la fecha actual
            if (autorizaDate) {
              const diffAutoriza = autorizaDate.diff(now, 'minutes');
              console.log('Diferencia con autorizaDate en minutos:', diffAutoriza);
              if (diffAutoriza <= 2 && diffAutoriza > 0) {
                console.log('Disparando toast para autorizaDate');
                toast.info('¡Recuerde llamar según autorizaDate!', {
                  position: 'top-right',
                  autoClose: 5000
                });
              }
            }
          });
        } else {
          console.log('agenda no es un array válido o está vacío');
        }
      };

      const interval = setInterval(checkAgendaDates, 20000);

      toast.success('Favor Revisar Agenda!');
      return () => clearInterval(interval);
    }
  }, []);

  return (
    <div>
      {/* Asegúrate de incluir ToastContainer monedero-ejecutivos */}
      <ToastContainer />
      <Routes>
        <Route element={<Dashboard />}>
          <Route path="/*" element={<Navigate to="/dashboard/default" replace />} />
          <Route path="dashboard/default" element={<DashboardDefault />} />
          <Route path="agenda-ejecutivo" element={<AgendaEjecutivo />} />
          <Route path="historial-supervisor" element={<HistorialSupervisor />} />
          <Route path="compromiso-roto" element={<CompormisoRoto />} />
          <Route path="monedero-supervisor" element={<Monedero />} />
          <Route path="compromiso-roto-ejecutivo" element={<CompormisoRotoEjecutivo />} />
          <Route path="color" element={<Color />} />
          <Route path="sample-page" element={<SamplePage />} />
          <Route path="shadow" element={<Shadow />} />

          <Route path="typography" element={<Typography />} />
        </Route>
      </Routes>
    </div>
  );
};

export default MainRoutes;
