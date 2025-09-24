// material-ui
import { esES } from '@mui/x-date-pickers/locales';
import dayjs from 'dayjs';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';

import * as Yup from 'yup';
import Avatar from '@mui/material/Avatar';
import AvatarGroup from '@mui/material/AvatarGroup';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import List from '@mui/material/List';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemSecondaryAction from '@mui/material/ListItemSecondaryAction';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import PhoneIcon from '@mui/icons-material/Phone';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import OutlinedInput from '@mui/material/OutlinedInput';
import Checkbox from '@mui/material/Checkbox';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import AddIcon from '@mui/icons-material/Add';
import advancedFormat from 'dayjs/plugin/advancedFormat';
dayjs.extend(advancedFormat);

import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import 'dayjs/locale/es';

dayjs.locale('es');
dayjs.extend(utc);
dayjs.extend(timezone);

// Configura la zona horaria de Chile
dayjs.tz.setDefault('America/Santiago');

import FormControlLabel from '@mui/material/FormControlLabel';

// project import
import MainCard from 'components/MainCard';
import ReportAreaChart from './ReportAreaChart';
import SaleReportCard from './SaleReportCard';
import OrdersTable from './OrdersTable';

// assets
import GiftOutlined from '@ant-design/icons/GiftOutlined';
import MessageOutlined from '@ant-design/icons/MessageOutlined';
import SettingOutlined from '@ant-design/icons/SettingOutlined';
import avatar1 from 'assets/images/users/avatar-1.png';
import avatar2 from 'assets/images/users/avatar-2.png';
import avatar3 from 'assets/images/users/avatar-3.png';
import avatar4 from 'assets/images/users/avatar-4.png';
import { collectEmails, collectPhoneNumbers, formatCurrency, getChileTime, validationSchema } from 'helpers/validators';
import { useForm } from 'hooks/useForm';
import { useCrmStore } from 'hooks/useCrmStore';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import Swal from 'sweetalert2';

import { Collapse, Divider } from 'antd';
import { useEffect } from 'react';
import { useState } from 'react';
import InformeDeudor from './InformeDeudor';
import MonthlyBarChart from './MonthlyBarChart';
import { Formik, swap } from 'formik';
import { useAuthStore } from 'hooks/useAuthStore';
import { cupCall, dispoCall, makeCall } from 'helpers/getCall';
import { TicketGestion } from './TicketGestion';

// avatar style
const avatarSX = {
  width: 36,
  height: 36,
  fontSize: '1rem'
};

// action style
const actionSX = {
  mt: 0.75,
  ml: 1,
  top: 'auto',
  right: 'auto',
  alignSelf: 'flex-start',
  transform: 'none'
};

// ==============================|| DASHBOARD - DEFAULT ||============================== //

export default function DashboardDefault() {
  const {
    setColorBg,
    insertRegisterContact,
    tipificaciones = [],
    getAllTipificaciones,
    infoClient,
    activeWallet,
    getGestiones,
    getDiary,
    getCompromisosRotoEjecutivos
  } = useCrmStore();
  const { user } = useAuthStore();

  // const { onInputChange, rut, formState, setFormState } = useForm(initialValues);
  const [glosaGestionOptions, setGlosaGestionOptions] = useState([]);
  const [glosaEstadoOptions, setGlosaEstadoOptions] = useState([]);
  const [selectedGlosaGestion, setSelectedGlosaGestion] = useState('');
  const [selectedGlosaEstado, setSelectedGlosaEstado] = useState('');
  const [blockButton, setBlockButton] = useState(false);
  const [showvisibleInputs, setshowvisibleInputs] = useState(false);
  const [autoriza, setAutoriza] = useState(false); // Para manejar la visibilidad y validación de autorizaDate
  const [showDateCallAgain, setShowDateCallAgain] = useState(false); // Para manejar dateCallAgain

  useEffect(() => {
    getAllTipificaciones(); // Cargar tipificaciones al inicio
  }, []);

  const llamar = async (phono) => {
    console.log('varias veces');
    await makeCall({ user: user.Rut, phono });
  };

  useEffect(() => {
    if (tipificaciones && tipificaciones.length > 0) {
      const uniqueGlosaGestion = [...new Set(tipificaciones.map((item) => item.glosa_gestion || item.GLOSA_GESTION))];
      setGlosaGestionOptions(uniqueGlosaGestion);
    }
  }, [tipificaciones]);

  const handleGlosaGestionChange = (event) => {
    const selected = event.target.value;
    setSelectedGlosaGestion(selected);

    const filteredGlosaEstado = tipificaciones
      .filter((item) => (item.glosa_gestion || item.GLOSA_GESTION) === selected)
      .map((item) => ({
        glosaEstado: item.glosa_estado || item.GLOSA_ESTADO,
        idrespuesta: item.idrespuesta || item.Idrespuesta,
        status: item.status
      }));

    setGlosaEstadoOptions(filteredGlosaEstado);
    setSelectedGlosaEstado('');
  };

  const endCall = async () => {
    console.log({ rut: user.Rut });
    await cupCall({ user: user.Rut });
    Swal.fire('Llamada terminada');
  };

  const handleLoginSubmit = async (values, { resetForm }) => {
    // getDiary({ tipo: activeWallet.name, rut: user.Rut });

    if (infoClient && infoClient.length > 0 && infoClient !== null) {
      setBlockButton(true);
      const [idrespuesta, status] = values.selectedGlosaEstado.split('-');
      const formattedValues = {
        lead_id: 0,
        rut: infoClient[0].RUT || infoClient[0].Rut || infoClient[0].rut,
        ruteje: user.Rut,
        telefono: values.fonoGestion,
        glosa: values.glosa,
        numdoc: 0,
        monto: infoClient[0].MONTO || infoClient[0].monto || infoClient[0].Monto,
        feccomp: values.fechaCompromiso
          ? // conservar solo YYYY-MM-DD en zona Chile (seguro)
            dayjs.tz(values.fechaCompromiso, 'America/Santiago').format('YYYY-MM-DD')
          : null,
        estcomp: 'Pendiente',
        tipocomp: 0,
        abono: values.montoCompromiso,
        modo: 'MANUAL',
        uniqueid: 0,
        Fecha_Agenda: values.dateCallAgain ? dayjs.tz(values.dateCallAgain, 'America/Santiago').format('YYYY-MM-DD HH:mm:ss') : null,
        idrespuesta: idrespuesta,
        fecha: getChileTime(),
        prefix: activeWallet.name,
        autoriza: autoriza,
        autorizaDate: values.autorizaDate ? dayjs.tz(values.autorizaDate, 'America/Santiago').format('YYYY-MM-DD HH:mm:ss') : null
      };
      await insertRegisterContact(formattedValues);
      resetForm();

      await dispoCall({ user: user.Rut, status });

      setAutoriza(false);
      setShowDateCallAgain(false);
      Swal.fire({
        title: 'Éxito',
        text: 'Datos enviados correctamente',
        icon: 'success',
        confirmButtonText: 'Ok',
        allowOutsideClick: false, // Evita cerrar la alerta al hacer clic fuera
        allowEscapeKey: false // Evita cerrar la alerta con la tecla Escape
      }).then((result) => {
        if (result.isConfirmed) {
          // Si el usuario hace clic en "Ok"
          setBlockButton(false);
          getDiary({ tipo: activeWallet.name, rut: user.Rut });
          getCompromisosRotoEjecutivos({ tipo: activeWallet.name, ruteje: user.Rut });

          getGestiones({ tipo: activeWallet.name, rut: infoClient[0].RUT || infoClient[0].Rut || infoClient[0].rut });
        }
      });
    } else {
      Swal.fire({
        title: 'Error!',
        text: 'Busque un Rut',
        icon: 'error',
        confirmButtonText: 'Ok'
      });
    }
  };

  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      {/* row 1 */}

      {<InformeDeudor></InformeDeudor>}

      <Grid item xs={12} sm={6} md={6} lg={6}>
        <Formik
          initialValues={{
            fonoGestion: '',
            fechaCompromiso: null,
            montoCompromiso: '',
            glosa: '',
            selectedGlosaEstado: '',
            dateCallAgain: null,
            autoriza: null,
            autorizaDate: null
          }}
          validationSchema={Yup.object().shape({
            // Validaciones comunes entre ambos casos
            selectedGlosaEstado: Yup.string().required('Seleccione una Tipificación'),
            fonoGestion: Yup.string().required('El número de teléfono es obligatorio').min(9, 'El teléfono debe tener mínimo 9 dígitos'),
            glosa: Yup.string().required('La glosa es obligatoria').min(2, 'La glosa debe tener al menos 2 caracteres'),
            // Validaciones adicionales si `showvisibleInputs` y `showDateCallAgain` están activos
            ...(showDateCallAgain && {
              dateCallAgain: Yup.date().nullable().required('La fecha de volver a llamar es obligatoria')
            }),
            ...(autoriza && {
              autorizaDate: Yup.date().nullable().required('La fecha de autorización es obligatoria')
            })
          })}
          onSubmit={handleLoginSubmit}
        >
          {({ errors, touched, handleBlur, handleChange, handleSubmit, values, setFieldValue }) => {
            useEffect(() => {
              if (values.selectedGlosaEstado === '5-VALL') {
                setShowDateCallAgain(true);
              } else {
                setShowDateCallAgain(false);
              }
            }, [values.selectedGlosaEstado]);
            return (
              <form onSubmit={handleSubmit}>
                <Box sx={{ minHeight: '100%', p: 3, bgcolor: 'background.paper', borderRadius: 2, boxShadow: 1 }}>
                  <Typography
                    variant="h6"
                    align="center"
                    style={{ color: setColorBg[2], fontWeight: 'bold', fontSize: '16px' }}
                    gutterBottom
                  >
                    Datos de Gestión
                  </Typography>
                  <Grid container spacing={1}>
                    <Grid item xs={12}>
                      <Select
                        fullWidth
                        displayEmpty
                        value={selectedGlosaGestion}
                        onChange={handleGlosaGestionChange}
                        style={{ boxShadow: 'none' }}
                      >
                        <MenuItem value="">
                          <span>Seleccione una glosa gestion</span>
                        </MenuItem>
                        {glosaGestionOptions.map((option, index) => (
                          <MenuItem key={index} value={option}>
                            {option}
                          </MenuItem>
                        ))}
                      </Select>
                    </Grid>

                    <Grid item xs={12}>
                      <Select
                        fullWidth
                        displayEmpty
                        value={values.selectedGlosaEstado}
                        onChange={(e) => setFieldValue('selectedGlosaEstado', e.target.value)}
                        onBlur={handleBlur}
                        sx={{ boxShadow: 'none', border: 'none' }}
                        error={touched.selectedGlosaEstado && Boolean(errors.selectedGlosaEstado)}
                      >
                        <MenuItem value="">
                          <span>Seleccione una glosa estado</span>
                        </MenuItem>
                        {glosaEstadoOptions.map((option, index) => (
                          <MenuItem key={index} value={`${option.idrespuesta}-${option.status}`}>
                            {`${option.glosaEstado} (Id: ${option.idrespuesta}, Status: ${option.status})`}
                          </MenuItem>
                        ))}
                      </Select>
                      {touched.selectedGlosaEstado && errors.selectedGlosaEstado && (
                        <Typography color="error">{errors.selectedGlosaEstado}</Typography>
                      )}
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Fono a Gestionar"
                        name="fonoGestion"
                        onChange={handleChange}
                        onBlur={handleBlur}
                        value={values.fonoGestion}
                        error={touched.fonoGestion && Boolean(errors.fonoGestion)}
                        helperText={touched.fonoGestion && errors.fonoGestion}
                        InputProps={{
                          startAdornment: (
                            <PhoneIcon onClick={() => llamar(values.fonoGestion)} sx={{ color: setColorBg[0], cursor: 'pointer' }} />
                          )
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            style={{ color: setColorBg[0] }}
                            checked={autoriza}
                            onChange={(e) => {
                              setAutoriza(e.target.checked);
                              if (!e.target.checked) setFieldValue('autorizaDate', null);
                            }}
                          />
                        }
                        label="Autoriza Llamado"
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <LocalizationProvider
                        dateAdapter={AdapterDayjs}
                        adapterLocale="es"
                        localeText={esES.components.MuiLocalizationProvider.defaultProps.localeText}
                      >
                        <DatePicker
                          label="Fecha compromiso"
                          value={values.fechaCompromiso ? dayjs(values.fechaCompromiso).tz('America/Santiago') : null}
                          onChange={(newValue) => {
                            const chileDate = newValue.tz('America/Santiago').format(); // Asegurarte que sea horario chileno
                            setFieldValue('fechaCompromiso', chileDate);
                          }}
                          onBlur={handleBlur}
                          name="fechaCompromiso"
                          slots={{
                            textField: (params) => (
                              <TextField
                                {...params}
                                name="fechaCompromiso"
                                id="fechaCompromiso"
                                error={touched.fechaCompromiso && Boolean(errors.fechaCompromiso)}
                                helperText={touched.fechaCompromiso && errors.fechaCompromiso}
                              />
                            )
                          }}
                          shouldDisableDate={(date) => {
                            const today = dayjs().tz('America/Santiago'); // Usar horario chileno
                            const maxDate = today.add(7, 'day');
                            return (
                              date.isBefore(today, 'day') || // Deshabilitar fechas pasadas
                              date.isAfter(maxDate, 'day') || // Deshabilitar fechas fuera del rango
                              date.day() === 0 || // Deshabilitar domingos
                              date.day() === 6 // Deshabilitar sábados
                            );
                          }}
                        />
                      </LocalizationProvider>
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <OutlinedInput
                        fullWidth
                        name="montoCompromiso"
                        onChange={handleChange}
                        onBlur={handleBlur}
                        value={values.montoCompromiso}
                        placeholder="Monto Compromiso"
                      />
                    </Grid>

                    {showDateCallAgain && !showvisibleInputs && (
                      <Grid item xs={12} sm={6} display="flex" alignItems="center" justifyContent={'space-between'}>
                        <LocalizationProvider
                          dateAdapter={AdapterDayjs}
                          adapterLocale="es"
                          localeText={esES.components.MuiLocalizationProvider.defaultProps.localeText}
                        >
                          <DateTimePicker
                            label="Fecha Volver a llamar"
                            value={values.dateCallAgain ? dayjs(values.dateCallAgain).tz('America/Santiago') : null}
                            onChange={(newValue) => {
                              const chileDateTime = newValue.tz('America/Santiago').format(); // Convertir a horario chileno
                              setFieldValue('dateCallAgain', chileDateTime);
                            }}
                            onBlur={handleBlur}
                            name="dateCallAgain"
                            slots={{
                              textField: (params) => (
                                <TextField
                                  {...params}
                                  name="dateCallAgain"
                                  id="dateCallAgain"
                                  error={touched.dateCallAgain && Boolean(errors.dateCallAgain)}
                                  helperText={touched.dateCallAgain && errors.dateCallAgain}
                                />
                              )
                            }}
                            shouldDisableDate={(date) => {
                              const today = dayjs().tz('America/Santiago'); // Usar horario chileno
                              const maxDate = today.add(7, 'day');
                              return (
                                date.isBefore(today, 'day') || // Deshabilitar fechas pasadas
                                date.isAfter(maxDate, 'day') || // Deshabilitar fechas fuera del rango
                                date.day() === 0 || // Deshabilitar domingos
                                date.day() === 6 // Deshabilitar sábados
                              );
                            }}
                          />
                        </LocalizationProvider>
                      </Grid>
                    )}

                    {autoriza && (
                      <Grid item xs={12}>
                        <LocalizationProvider
                          dateAdapter={AdapterDayjs}
                          adapterLocale="es"
                          localeText={esES.components.MuiLocalizationProvider.defaultProps.localeText}
                        >
                          <DateTimePicker
                            label="Fecha autoriza llamar"
                            value={values.autorizaDate ? dayjs(values.autorizaDate).tz('America/Santiago') : null}
                            onChange={(newValue) => {
                              const chileDateTime = newValue.tz('America/Santiago').format(); // Convertir a horario chileno
                              setFieldValue('autorizaDate', chileDateTime);
                            }}
                            onBlur={handleBlur}
                            name="autorizaDate"
                            slots={{
                              textField: (params) => (
                                <TextField
                                  {...params}
                                  name="autorizaDate"
                                  id="autorizaDate"
                                  error={touched.autorizaDate && Boolean(errors.autorizaDate)}
                                  helperText={touched.autorizaDate && errors.autorizaDate}
                                />
                              )
                            }}
                            shouldDisableDate={(date) => {
                              const today = dayjs().tz('America/Santiago'); // Usar horario chileno
                              const maxDate = today.add(7, 'day');
                              return (
                                date.isBefore(today, 'day') || // Deshabilitar fechas pasadas
                                date.isAfter(maxDate, 'day') || // Deshabilitar fechas fuera del rango
                                date.day() === 0 || // Deshabilitar domingos
                                date.day() === 6 // Deshabilitar sábados
                              );
                            }}
                          />
                        </LocalizationProvider>
                      </Grid>
                    )}

                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Glosa"
                        name="glosa"
                        onChange={handleChange}
                        onBlur={handleBlur}
                        value={values.glosa}
                        multiline
                        rows={3}
                        error={touched.glosa && Boolean(errors.glosa)}
                        helperText={touched.glosa && errors.glosa}
                      />
                    </Grid>

                    <Grid item xs={12} display="flex" justifyContent="space-between" alignItems="center">
                      <Button onClick={endCall} startIcon={<PhoneIcon style={{ color: setColorBg[0] }} />} style={{ color: setColorBg[0] }}>
                        Finalizar
                      </Button>
                      <Button
                        disabled={blockButton}
                        variant="contained"
                        style={{ background: `${setColorBg[0]}`, color: setColorBg[3] }}
                        type="submit"
                      >
                        Guardar
                      </Button>
                    </Grid>
                  </Grid>
                </Box>
              </form>
            );
          }}
        </Formik>
      </Grid>

      {<TicketGestion></TicketGestion>}

      {/* row 2 */}

      {/* <Grid item xs={12} md={5} lg={4}>
        <Grid container alignItems="center" justifyContent="space-between">
          <Grid item>
            <Typography variant="h5">Todos tus CD</Typography>
          </Grid>
          <Grid item />
        </Grid>
        <MainCard sx={{ mt: 2 }} content={false}>
          <Box sx={{ p: 3, pb: 0 }}>
            <Stack spacing={2}>
              <Typography variant="h6" color="text.secondary">
                Semanal
              </Typography>
              <Typography variant="h3">$7,650</Typography>
            </Stack>
          </Box>
          <MonthlyBarChart />
        </MainCard>
      </Grid> */}

      {/* row 3 */}
      {/*<Grid item xs={12} md={7} lg={8}>
        <Grid container alignItems="center" justifyContent="space-between">
          <Grid item>

            <Typography variant="h5" style={{ fontWeight: 'bold' }}>CD A GESTIONAR</Typography>
          </Grid>
          <Grid item />
        </Grid>
        <MainCard sx={{ mt: 2 }} content={false}>
          <OrdersTable />
        </MainCard>
      </Grid>
      */}
    </Grid>
  );
}
