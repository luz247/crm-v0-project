import { collectEmails, collectDireccion, collectPhoneNumbers, determinarTipoRUT, formatCurrency, getChileTime } from 'helpers/validators';
import { useCrmStore } from 'hooks/useCrmStore';
import IconButton from '@mui/material/IconButton';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import AddIcon from '@mui/icons-material/Add';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import PhoneIcon from '@mui/icons-material/Phone';
import { Collapse, Divider } from 'antd';
import DescriptionIcon from '@mui/icons-material/Description';
import Swal from 'sweetalert2';
import { useEffect, useState } from 'react';
import pasoAHTML from './paso-paso';
import { useAuthStore } from 'hooks/useAuthStore';
import withReactContent from 'sweetalert2-react-content';
import { Checkbox, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { Label } from '@mui/icons-material';
import htmlavo from '../../helpers/paso-paso-avo';

let MySwal = withReactContent(Swal);
export default function InformeDeudor() {
  const {
    infoClient,
    setColorBg,
    getDataClient,
    activeWallet,
    getRefinanciaciones,
    getDescuentos,
    descuentos,
    refi,
    getGestiones,
    getBoletas,
    patentes,
    getPatentes,
    sendEmailClient,
    getPhonoAllCliente,
    getEmailAllCliente,
    newPhonos,
    newEmail,
    newDireccion,
    setNewDireccion,
    setNewEmail,
    setNewPhono,
    getBoletasPagadas,
    getDicom,
    dicom,
    getDireccionWalletSvia,
    getPagoAutomatico,
    getConvenioPago,
    getGrupoFacturacionAcsa,
    cheques,
    getChequesAcsa,
    getInhabilitado,
    getDiary,
    getCutoas,
    cuotas,
    geConvenioCaido
  } = useCrmStore();
  const { user } = useAuthStore();
  const initialData = infoClient && infoClient.length > 0 ? infoClient[0] : {};

  const uniqueEmails = collectEmails(initialData);
  const uniquePhonos = collectPhoneNumbers(initialData);
  const uniqueDireccion = collectDireccion(initialData);

  const discounts = descuentos && descuentos.length > 0 ? descuentos[0] : [];

  const [rutCliente, setRutCliente] = useState('');
  const [convenioCaido, setconvenioCaido] = useState(false);
  const [simulacion, setsimulacion] = useState(false);

  const [tipoPerson, setTipoPerson] = useState();
  const [pagoAutomaticoAcsa, setPagoAutomatico] = useState(false);
  const [convenio, setConvenioPago] = useState(false);
  const [convenioData, setConvenioPagoData] = useState('');
  const [grupoFacturacionAcsa, setGrupoFacturacionAcsa] = useState(false);
  const [gFacturacionData, setGfacturacionData] = useState('');
  const [inhabilitado, setInhabilitado] = useState(false);
  const [inhabilitadoData, setInhabilitadoData] = useState('');

  useEffect(() => {
    if (infoClient && infoClient[0] && infoClient[0]) {
      setRutCliente(infoClient[0].RUT || infoClient[0].Rut || infoClient[0].rut);
    }

    const PagosAutomaticosAcsa = async () => {
      if (activeWallet.name == 'acsa') {
        if (infoClient != null) {
          const pago = await getPagoAutomatico({ ic: infoClient[0]?.ic });
          const convenioPapo = await getConvenioPago({ rut: infoClient[0]?.rut });
          const grupoFacturacion = await getGrupoFacturacionAcsa({ ic: infoClient[0]?.ic });
          const inhablitado = await getInhabilitado({ ic: infoClient[0]?.ic });

          console.log(pago, 'soy del ic');
          if (pago.length > 0) {
            console.log(pago, 'soy el pago trureee');

            setPagoAutomatico(true);
          } else {
            setPagoAutomatico(false);
          }

          if (convenioPapo.length > 0) {
            setConvenioPagoData(convenioPapo);
            setConvenioPago(true);
          } else {
            setConvenioPago(false);
          }
          if (grupoFacturacion.length > 0) {
            setGrupoFacturacionAcsa(true);
            setGfacturacionData(grupoFacturacion);
          } else {
            setGrupoFacturacionAcsa(false);
          }

          if (inhablitado.length > 0) {
            setInhabilitado(true);
            setInhabilitadoData(inhablitado);
          } else {
            setInhabilitado(false);
          }
        }

        console.log(pagoAutomaticoAcsa);
      }
    };
    PagosAutomaticosAcsa();

    console.log('me ejecuto,estoy en informedeudor');
  }, [infoClient]);

  const handleAddPhone = () => {
    Swal.fire({
      title: 'Agregar Teléfono',
      input: 'text',
      inputPlaceholder: 'Ingresa el número de teléfono',
      showCancelButton: true,
      confirmButtonText: 'Agregar',
      cancelButtonText: 'Cancelar',
      inputValidator: (value) => {
        if (!value) {
          return '¡Por favor, ingresa un número de teléfono!';
        } else if (!/^\d+$/.test(value)) {
          return '¡Solo se permiten números!';
        } else if (value.length !== 9) {
          return '¡El número debe tener exactamente 9 dígitos!';
        } else if (/^0+/.test(value)) {
          return '¡El número no puede comenzar con ceros!';
        }
        return null; // Validez aceptada
      }
    }).then((result) => {
      if (result.isConfirmed) {
        if (infoClient && infoClient.length > 0 && infoClient[0]) {
          const phoneNumber = result.value;
          const rut = infoClient[0].RUT || infoClient[0].Rut || infoClient[0].rut || null;

          if (rut) {
            setNewPhono({
              tipo: activeWallet.name,
              rut,
              ruteje: user.Rut,
              telefono: phoneNumber,
              fecha: getChileTime()
            });
            getPhonoAllCliente({ tipo: activeWallet.name, rut: rutCliente });
            console.log('Número agregado:', phoneNumber);
            Swal.fire('¡Número agregado!', `Teléfono: ${phoneNumber}`, 'success');
          } else {
            Swal.fire('Error', 'No se pudo obtener un RUT válido para el cliente.', 'error');
          }
        } else {
          Swal.fire('Error', 'No se encontró información válida del cliente. Por favor, verifica.', 'error');
        }
      }
    });
  };

  const handleAddEmail = () => {
    Swal.fire({
      title: 'Agregar Correo Electrónico',
      input: 'email',
      inputPlaceholder: 'Ingresa el correo electrónico',
      showCancelButton: true,
      confirmButtonText: 'Agregar',
      cancelButtonText: 'Cancelar',
      inputValidator: (value) => {
        if (!value) {
          return '¡Por favor, ingresa un correo electrónico!';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          return '¡Correo electrónico no válido!';
        }
        return null; // Validez aceptada
      }
    }).then((result) => {
      if (result.isConfirmed) {
        if (infoClient && infoClient.length > 0 && infoClient[0]) {
          const email = result.value;
          const rut = infoClient[0].RUT || infoClient[0].Rut || infoClient[0].rut || null;

          if (rut) {
            setNewEmail({
              tipo: activeWallet.name,
              rut,
              ruteje: user.Rut,
              email: email,
              fecha: getChileTime()
            })
              .then(() => {
                return getEmailAllCliente({
                  tipo: activeWallet.name,
                  rut: rutCliente
                });
              })
              .then(() => {
                console.log('Correo electrónico agregado:', email);
                Swal.fire('¡Correo agregado!', `Correo: ${email}`, 'success');
              })
              .catch((error) => {
                console.error('Error al agregar correo:', error);
                Swal.fire('Error', 'Ocurrió un error al agregar el correo.', 'error');
              });
          } else {
            Swal.fire('Error', 'No se pudo obtener un RUT válido para el cliente.', 'error');
          }
        } else {
          Swal.fire('Error', 'No se encontró información válida del cliente. Por favor, verifica.', 'error');
        }
      }
    });
  };

  const handGetClient = async () => {
    try {
      const rpt = await getDataClient({ wallet: activeWallet.name, rut: rutCliente });
      await getRefinanciaciones(rutCliente);
      await getGestiones({ tipo: activeWallet.name, rut: rutCliente });
      await getBoletas({ tipo: activeWallet.name, rut: rutCliente });

      await getEmailAllCliente({ tipo: activeWallet.name, rut: rutCliente });
      await getPhonoAllCliente({ tipo: activeWallet.name, rut: rutCliente });
      await getDireccionWalletSvia({ rut: rutCliente });

      await getBoletasPagadas({ tipo: activeWallet.name, rut: rutCliente });

      if (activeWallet.name === 'acsa') {
        await getChequesAcsa({ rut: rutCliente });
        const { convenio_caido, simulacion } = await geConvenioCaido(activeWallet.name, rutCliente);
        setconvenioCaido(convenio_caido);
        setsimulacion(simulacion);

        const tipoPer = determinarTipoRUT(rutCliente);
        console.log(tipoPer);
        setTipoPerson(tipoPer);
      }
      if (activeWallet.name === 'acsa' || activeWallet.name === 'avo' || activeWallet.name === 'svia' || activeWallet.name == 'pass') {
        await getDescuentos({ tipo: activeWallet.name, rut: rutCliente });
      }
      console.log('soy el nombre carteraaa', activeWallet.name);
      if (activeWallet.name == 'svia') {
        await getDicom({ rut: rutCliente });
      }
      if (activeWallet.name === 'avo') {
        await getPatentes({ tipo: activeWallet.name, rut: rutCliente });
        await getCutoas({ rut: rutCliente });
      }
    } catch (error) {
      console.log(error);
    }
  };

  const emailbase = async (e, email) => {
    e.preventDefault();

    try {
      // Envía el contenido HTML directamente al backend
      if (activeWallet.name === 'pass') {
        const ok = await sendEmailClient({
          email,
          subject: 'Refinanciacion Ruta Pass',
          body: pasoAHTML // Envía el HTML
        });

        if (ok) {
          // Muestra un Swal de éxito
          Swal.fire({
            icon: 'success',
            title: 'Correo enviado',
            text: 'El correo se envió correctamente.',
            showConfirmButton: false,
            timer: 2000 // Se cierra automáticamente después de 2 segundos
          });
        } else {
          // Muestra un Swal de error si el backend devuelve false
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'El correo no pudo enviarse. Inténtalo nuevamente.',
            showConfirmButton: false,
            timer: 2000
          });
        }
      }
      if (activeWallet.name === 'avo') {
        const ok = await sendEmailClient({
          email,
          subject: 'Paso a Paso ZumPago',
          body: htmlavo // Envía el HTML
        });

        if (ok) {
          // Muestra un Swal de éxito
          Swal.fire({
            icon: 'success',
            title: 'Correo enviado',
            text: 'El correo se envió correctamente.',
            showConfirmButton: false,
            timer: 2000 // Se cierra automáticamente después de 2 segundos
          });
        } else {
          // Muestra un Swal de error si el backend devuelve false
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'El correo no pudo enviarse. Inténtalo nuevamente.',
            showConfirmButton: false,
            timer: 2000
          });
        }
      }
    } catch (error) {
      // Muestra un Swal de error si ocurre un problema en el envío
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Ocurrió un error al enviar el correo. Inténtalo más tarde.',
        showConfirmButton: false,
        timer: 2000
      });
      console.error('Error al enviar el correo:', error);
    }
  };

  const handleInputChange = (e) => {
    setRutCliente(e.target.value); // Actualizamos el estado local con el valor del input
  };

  const handleAddDireccion = () => {
    MySwal.fire({
      title: 'Agregar Dirección',
      html: `
        <input id="swal-input-direccion" class="swal2-input" placeholder="Ingresa Dirección">
        <input id="swal-input-comuna" class="swal2-input" placeholder="Ingresa Comuna">
        <div style="margin-top: 10px;">
          <label>
            <input type="checkbox" id="swal-input-active">
            Dirección activa
          </label>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Agregar',
      cancelButtonText: 'Cancelar',
      preConfirm: () => {
        const direccion = document.getElementById('swal-input-direccion').value.trim();
        const comuna = document.getElementById('swal-input-comuna').value.trim();
        const active = document.getElementById('swal-input-active').checked;

        if (!direccion || !comuna || !active) {
          Swal.showValidationMessage('Por favor, completa todos los campos.');
          return false;
        }

        return { direccion, comuna, active };
      }
    }).then((result) => {
      if (result.isConfirmed) {
        const { direccion, comuna, active } = result.value;

        if (infoClient && infoClient.length > 0 && infoClient[0]) {
          const rut = infoClient[0].RUT || infoClient[0].Rut || infoClient[0].rut || null;

          if (rut) {
            setNewDireccion({
              ruteje: user.Rut,
              rut: rutCliente,
              direccion,
              comuna,
              active, // true o false según el checkbox,
              fecha: getChileTime()
            })
              .then(() => {
                return getDireccionWalletSvia({
                  rut: rutCliente
                });
              })
              .then(() => {
                Swal.fire('¡Dirección agregada!', `Dirección: ${direccion}, Comuna: ${comuna}`, 'success');
              })
              .catch((error) => {
                console.error('Error al agregar Dirección:', error);
                Swal.fire('Error', 'Ocurrió un error al agregar la dirección.', 'error');
              });
          } else {
            Swal.fire('Error', 'No se pudo obtener un RUT válido para el cliente.', 'error');
          }
        } else {
          Swal.fire('Error', 'No se encontró información válida del cliente. Por favor, verifica.', 'error');
        }
      }
    });
  };

  const handleChecboxChangeDireccion = async (item, e) => {
    if (e) {
      await setNewDireccion({
        id: item.id,
        ruteje: user.Rut,
        rut: rutCliente,
        direccion: item.direccion,
        comuna: item.comuna,
        active: e,
        fecha: getChileTime()
      });
      await getDireccionWalletSvia({ rut: rutCliente });

      Swal.fire({
        icon: 'success',
        title: '¡Éxito!',
        text: 'Direccion desactivada correctamente',
        timer: 3000,
        showConfirmButton: false
      });
    } else {
      await setNewDireccion({
        id: item.id,
        ruteje: user.Rut,
        rut: rutCliente,
        direccion: item.direccion,
        comuna: item.comuna,
        active: e,
        fecha: getChileTime()
      });

      await getDireccionWalletSvia({ rut: rutCliente });
      Swal.fire({
        icon: 'success',
        title: '¡Éxito!',
        text: 'Direccion desactivada correctamente',
        timer: 3000,
        showConfirmButton: false
      });
    }
  };

  return (
    <>
      <Grid item xs={12} sm={6} md={6} lg={6}>
        <Box
          sx={{
            minHeight: '100%',
            p: 3,
            bgcolor: 'background.paper',
            borderRadius: 2,
            boxShadow: 1,
            fontFamily: '__Plus_Jakarta_Sans_ff1394, __Plus_Jakarta_Sans_Fallback_ff1394, Helvetica, Arial, sans-serif'
          }}
        >
          <Typography variant="h6" gutterBottom style={{ color: setColorBg[2], fontWeight: 'bold', fontSize: '16px' }}>
            Información Deudor
          </Typography>
          <Box display="flex" alignItems="center" mb={1}>
            <TextField
              onChange={handleInputChange}
              value={rutCliente}
              name="rut"
              variant="outlined"
              label="Rut"
              size="small"
              sx={{ flexGrow: 1, mr: 1, borderRadius: '5px' }}
            />
            <Button onClick={handGetClient} variant="contained" style={{ background: `${setColorBg[0]}`, color: setColorBg[3] }}>
              Buscar
            </Button>
          </Box>

          <Box display="flex" alignItems="center" mb={0.5}>
            <Typography variant="body2" sx={{ fontWeight: '500', color: setColorBg[2], fontSize: '16px', mr: 1.5 }}>
              Nombre:
            </Typography>
            <Typography variant="body1" style={{ color: '#6c757d' }}>
              {initialData.nombre || initialData.NOMBRE}{' '}
            </Typography>
          </Box>

          <Box display="flex" alignItems="center" mb={0.5}>
            <Typography variant="body2" sx={{ fontWeight: '500', color: setColorBg[2], fontSize: '16px', mr: 1.5 }}>
              Región:
            </Typography>
            <Typography variant="body1" style={{ color: '#6c757d' }}>
              {initialData.Region || initialData.region}
            </Typography>
          </Box>

          {/* codigo solo para svia */}
          <Box display="flex" alignItems="center" justifyContent="space-between" mb={0.5}>
            {activeWallet.name == 'svia' ? (
              <>
                <Box display="flex">
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: '500',
                      color: setColorBg[2],
                      fontSize: '16px',
                      mr: 1.5
                    }}
                  >
                    Direccion | Comuna:
                  </Typography>

                  {Array.isArray(newDireccion) && newDireccion.some((dir) => dir.active === true)
                    ? newDireccion
                        .filter((item) => item.active === true) // 🔥 solo mostramos los que están activos
                        .map((item, index) => (
                          <Box
                            key={`direccion-activa-${item.id || index}`}
                            style={{ display: 'flex', alignItems: 'center', marginBottom: 4 }}
                          >
                            <label style={{ color: '#6c757d', marginRight: '8px' }}>
                              {item.Direccion} - {item.Comuna}
                            </label>
                            <Checkbox
                              checked={true}
                              onChange={(e) => handleChecboxChangeDireccion(item, e.target.checked)}
                              style={{ color: setColorBg[0] }}
                            />
                          </Box>
                        ))
                    : uniqueDireccion.map((item, index) => (
                        <Box key={`direccion-unique-${index}`} style={{ display: 'flex', alignItems: 'center', marginBottom: 4 }}>
                          <label style={{ color: '#6c757d', marginRight: '8px' }}>
                            {item.direccion} - {item.comuna}
                          </label>
                          <Checkbox
                            checked={false}
                            onChange={(e) => handleChecboxChangeDireccion(item, e.target.checked)}
                            style={{ color: setColorBg[0] }}
                          />
                        </Box>
                      ))}
                </Box>
              </>
            ) : (
              <>
                <Box display="flex" alignItems="center" mb={0.5}>
                  <Typography variant="body2" sx={{ fontWeight: '500', color: setColorBg[2], fontSize: '16px', mr: 1.5 }}>
                    Dirección:
                  </Typography>
                  <Typography variant="body1" style={{ color: '#6c757d' }}>
                    {initialData.direccion || initialData.ComplementoDireccion || initialData.direccion_contractual}
                  </Typography>
                </Box>
                <Box display="flex" alignItems="center" mb={0.5}>
                  <Typography variant="body2" sx={{ fontWeight: '500', color: setColorBg[2], fontSize: '16px', mr: 1.5 }}>
                    Comuna:
                  </Typography>
                  <Typography variant="body1" style={{ color: '#6c757d' }}>
                    {initialData.COMUNA || initialData.comuna}
                  </Typography>
                </Box>
              </>
            )}
            {activeWallet.name == 'svia' && (
              <Box display="flex" flexWrap="wrap" gap={1} alignItems="flex-start">
                <IconButton onClick={handleAddDireccion} style={{ color: '#023535' }} size="small">
                  <AddIcon sx={{ fontSize: '20px' }} />
                </IconButton>
                <IconButton style={{ color: '#023535' }} size="small">
                  <DescriptionIcon sx={{ fontSize: '20px' }} />
                </IconButton>
              </Box>
            )}
          </Box>

          {/* condigo normal para las demas carteras */}
          <Box display="flex" alignItems="center" justifyContent="space-between" mb={0.5}>
            <Box display="flex" alignItems="center">
              <Typography variant="body2" sx={{ fontWeight: '500', color: setColorBg[2], fontSize: '16px', mr: 1.5 }}>
                Email:
              </Typography>
              <Box display="flex" alignItems="center" flexWrap="wrap">
                {Array.from(uniqueEmails).map((mail, index) => (
                  <Box key={`email-${index}`} display="flex" alignItems="center" sx={{ mr: 1.5, mb: 0.5 }}>
                    <Typography variant="body1" style={{ color: '#6c757d' }} sx={{ mr: 0.5 }}>
                      {mail}
                    </Typography>

                    <MailOutlineIcon
                      onClick={(e) => emailbase(e, mail)}
                      sx={{ cursor: 'pointer', marginRight: 1, color: `${setColorBg[0]}` }}
                    />
                  </Box>
                ))}
                {newEmail &&
                  newEmail.length > 0 &&
                  newEmail.map(({ email, index }) => (
                    <Box key={`email-${index}`} display="flex" alignItems="center" sx={{ mr: 1.5, mb: 0.5 }}>
                      <Typography variant="body1" style={{ color: '#6c757d' }} sx={{ mr: 0.5 }}>
                        {email}
                      </Typography>
                      <MailOutlineIcon
                        onClick={(e) => emailbase(e, email)}
                        style={{ marginRight: '4px', color: setColorBg[0], cursor: 'pointer' }}
                      />
                    </Box>
                  ))}
              </Box>
            </Box>
            <Box display="flex" flexWrap="wrap" gap={1} alignItems="flex-start">
              <IconButton onClick={handleAddEmail} style={{ color: `${setColorBg[0]}` }} size="small">
                <AddIcon sx={{ fontSize: '20px' }} />
              </IconButton>
              <IconButton style={{ color: `${setColorBg[0]}` }} size="small">
                <DescriptionIcon sx={{ fontSize: '20px' }} />
              </IconButton>
            </Box>
          </Box>

          <Box display="flex" alignItems="center" justifyContent="space-between" mb={0.5}>
            <Box display="flex" alignItems="center">
              <Typography variant="body2" sx={{ fontWeight: '500', color: setColorBg[2], fontSize: '16px', mr: 1.5 }}>
                Teléfonos:
              </Typography>
              <Box display="flex" alignItems="center" flexWrap="wrap">
                {Array.from(uniquePhonos).map((phone, index) => (
                  <Box key={`phone-${index}`} display="flex" alignItems="center" sx={{ mr: 1.5, mb: 0.5 }}>
                    <Typography variant="body1" style={{ color: '#6c757d' }} sx={{ mr: 0.5 }}>
                      {phone}
                    </Typography>
                    <PhoneIcon sx={{ cursor: 'pointer', marginRight: 1, color: `${setColorBg[0]}` }} />
                  </Box>
                ))}
                {newPhonos &&
                  newPhonos.length > 0 &&
                  newPhonos.map(({ telefono }) => (
                    <Box key={`email-${telefono}`} display="flex" alignItems="center" sx={{ mr: 1.5, mb: 0.5 }}>
                      <Typography variant="body1" style={{ color: '#6c757d' }} sx={{ mr: 0.5 }}>
                        {telefono}
                      </Typography>
                      <PhoneIcon style={{ marginRight: '4px', color: setColorBg[0] }} />
                    </Box>
                  ))}
              </Box>
            </Box>
            <Box display="flex" alignItems="center" gap={1} flexWrap={'wrap'}>
              <IconButton onClick={handleAddPhone} style={{ color: `${setColorBg[0]}` }} size="small">
                <AddIcon sx={{ fontSize: '20px' }} />
              </IconButton>
              <IconButton style={{ color: `${setColorBg[0]}` }} size="small">
                <DescriptionIcon sx={{ fontSize: '20px' }} />
              </IconButton>
            </Box>
          </Box>

          <Box display="flex" alignItems="center" justifyContent="space-between" mb={0.5}>
            {activeWallet.name == 'avo' && (
              <>
                <Box display="flex" alignItems="center" mb={0.5}>
                  <Typography variant="body2" sx={{ fontWeight: '500', color: setColorBg[2], fontSize: '16px', mr: 1.5 }}>
                    Repactacion:
                  </Typography>
                  <Typography variant="body1" style={{ color: '#6c757d' }}>
                    {initialData.Repactacion}
                  </Typography>
                </Box>

                <Box display="flex" alignItems="center" mb={0.5}>
                  <Typography variant="body2" sx={{ fontWeight: '500', color: setColorBg[2], fontSize: '16px', mr: 1.5 }}>
                    Dicom:
                  </Typography>
                  <Typography variant="body1" style={{ color: '#6c757d' }}>
                    {initialData.dicom}
                  </Typography>
                </Box>
              </>
            )}
          </Box>

          {/* dicom svia */}
          {dicom && dicom.length > 0 && (
            <Box alignItems="center" mb={0.5}>
              <Typography variant="body2" sx={{ fontWeight: '500', color: '#1f2f3e', fontSize: '16px', mr: 1.5 }}>
                Dicom:
                <span variant="body1" style={{ color: '#6c757d' }}>
                  Si
                </span>
              </Typography>
            </Box>
          )}
          <Box border={0} borderRadius={1} p={0} mt={0.5}>
            <Collapse
              style={{ border: `1px solid ${setColorBg[0]}`, background: '#ffffff' }}
              items={[
                {
                  key: '1',
                  label: (
                    <Box
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '10px',
                        alignItems: 'center'
                      }}
                    >
                      <span
                        style={{
                          background: setColorBg[0],
                          padding: '5px 10px',
                          color: setColorBg[3]
                        }}
                      >
                        <span>Total: </span>
                        {formatCurrency(initialData.MONTO || initialData.DEUDA || initialData.monto)}
                      </span>
                      {refi && refi[0] && (
                        <span style={{ color: setColorBg[0] }}>
                          <strong>Refinanciación:</strong> <strong style={{ color: '#1f2f3e' }}>SI</strong>
                        </span>
                      )}
                      {descuentos && descuentos[0] && descuentos[0].MontoReal && (
                        <div
                          style={{
                            background: setColorBg[0],
                            color: setColorBg[3],
                            padding: '5px 10px'
                          }}
                          className="deudor-info"
                        >
                          Descuento:
                          {formatCurrency(descuentos[0].descuento)}{' '}
                        </div>
                      )}
                      {descuentos && descuentos[0] && descuentos[0]['30_%'] && (
                        <div
                          style={{
                            background: setColorBg[0],
                            color: '#fff',
                            padding: '5px 10px'
                          }}
                          className="deudor-info"
                        >
                          Total con Descuento [30%]: {formatCurrency(descuentos[0]['30_%'])}{' '}
                        </div>
                      )}
                      {descuentos && descuentos[0] && descuentos[0].CargoMes && (
                        <div
                          style={{
                            background: setColorBg[0],
                            color: '#fff',
                            padding: '5px 10px'
                          }}
                          className="deudor-info"
                        >
                          Total Actualizado: {formatCurrency(descuentos[0].CargoMes)}{' '}
                        </div>
                      )}
                      {descuentos && descuentos[0] && descuentos[0].allPaid && (
                        <div
                          style={{
                            background: setColorBg[0],
                            color: setColorBg[3],
                            padding: '5px 10px'
                          }}
                          className="deudor-info"
                        >
                          Total Pagar:
                          {formatCurrency(discounts.allPaid)}{' '}
                        </div>
                      )}
                      {initialData.dias && (
                        <div
                          style={{
                            background: setColorBg[0],
                            color: setColorBg[3],
                            padding: '5px 10px'
                          }}
                          className="deudor-info"
                        >
                          Mora:
                          {initialData.dias}
                        </div>
                      )}
                      {initialData.ic && (
                        <div
                          style={{
                            background: setColorBg[0],
                            color: setColorBg[3],
                            padding: '5px 10px'
                          }}
                          className="deudor-info"
                        >
                          IC:
                          {initialData.ic}
                        </div>
                      )}
                      {initialData.cc && (
                        <div
                          style={{
                            background: setColorBg[0],
                            color: setColorBg[3],
                            padding: '5px 10px'
                          }}
                          className="deudor-info"
                        >
                          CC:
                          {initialData.cc}
                        </div>
                      )}

                      {initialData.tramo && (
                        <div
                          style={{
                            background: setColorBg[0],
                            color: setColorBg[3],
                            padding: '5px 10px'
                          }}
                          className="deudor-info"
                        >
                          {initialData.tramo}
                        </div>
                      )}
                      {initialData.concession_code && (
                        <div
                          style={{
                            background: setColorBg[0],
                            color: setColorBg[3],
                            padding: '5px 10px'
                          }}
                          className="deudor-info"
                        >
                          Concession Code: {initialData.concession_code}
                        </div>
                      )}
                      {initialData.cesion && (
                        <div
                          style={{
                            background: setColorBg[0],
                            color: setColorBg[3],
                            padding: '5px 10px'
                          }}
                          className="deudor-info"
                        >
                          Cesion: {initialData.cesion}
                        </div>
                      )}
                      {convenioCaido && (
                        <div
                          style={{
                            background: setColorBg[0],
                            color: setColorBg[3],
                            padding: '5px 10px'
                          }}
                          className="deudor-info"
                        >
                          Convenio Caido
                        </div>
                      )}
                      {simulacion && (
                        <div
                          style={{
                            background: setColorBg[0],
                            color: setColorBg[3],
                            padding: '5px 10px'
                          }}
                          className="deudor-info"
                        >
                          Simulacion Web
                        </div>
                      )}
                      {inhabilitado && (
                        <div
                          style={{
                            color: setColorBg[0],
                            padding: '5px 10px'
                          }}
                          className="deudor-info"
                        >
                          Inhabilitado:
                          {inhabilitadoData[0].Fecha_Desconect}
                        </div>
                      )}
                      {pagoAutomaticoAcsa && (
                        <div
                          style={{
                            background: '#649c98',
                            color: '#fff',
                            padding: '5px 10px'
                          }}
                          className="deudor-info"
                        >
                          Pago Automatico
                        </div>
                      )}
                      {convenio && (
                        <div
                          style={{
                            background: '#649c98',
                            color: '#fff',
                            padding: '5px 10px'
                          }}
                          className="deudor-info"
                        >
                          Convenio Activo
                        </div>
                      )}
                    </Box>
                  ),
                  children: (
                    <>
                      <Box>
                        <div style={{ textAlign: 'start', display: 'flex', justifyContent: 'space-between' }}>
                          {initialData.tipo_cobranza && (
                            <div
                              style={{
                                color: setColorBg[0],
                                padding: '5px 10px'
                              }}
                              className="deudor-info"
                            >
                              Tipo Cobranza: {initialData.tipo_cobranza}
                            </div>
                          )}

                          {descuentos &&
                            descuentos[0] &&
                            descuentos[0].porcentaje != undefined &&
                            descuentos[0].porcentaje != null &&
                            descuentos[0].porcentaje !== '' &&
                            descuentos.length > 0 &&
                            descuentos[0] &&
                            (descuentos[0].descuento_total || descuentos[0].deuda_total) && (
                              <div>
                                {descuentos[0].deuda_total && (
                                  <div
                                    style={{
                                      background: '#5D6A73',
                                      color: '#fff',
                                      padding: '5px 10px'
                                    }}
                                    className="deudor-info"
                                  >
                                    Porcentaje Descuento: {descuentos[0].porcentaje}
                                  </div>
                                )}
                              </div>
                            )}
                          {descuentos &&
                            descuentos[0] &&
                            descuentos[0].descuento_total !== undefined &&
                            descuentos[0].deuda_total !== null &&
                            descuentos.length > 0 && (
                              <div style={{ marginBottom: '10px' }}>
                                <p>
                                  <strong style={{ color: setColorBg[0] }}>Descuento Total:</strong>{' '}
                                  <span style={{ color: setColorBg[2], fontWeight: 'bold' }}>
                                    {formatCurrency(descuentos[0].descuento_total)}
                                  </span>
                                </p>
                                <p>
                                  <strong style={{ color: setColorBg[0] }}>Total Pagar:</strong>{' '}
                                  {descuentos && descuentos[0] && (
                                    <>
                                      {descuentos[0].pagar !== undefined && descuentos[0].pagar !== null && descuentos[0].pagar !== '' ? (
                                        <span style={{ color: setColorBg[2], fontWeight: 'bold' }}>
                                          {formatCurrency(descuentos[0].pagar)}
                                        </span>
                                      ) : (
                                        <span>
                                          {formatCurrency(
                                            (initialData.MONTO || initialData.DEUDA || initialData.monto) - descuentos[0].descuento_total
                                          )}
                                        </span>
                                      )}
                                    </>
                                  )}
                                </p>
                              </div>
                            )}
                        </div>
                      </Box>

                      {grupoFacturacionAcsa && (
                        <table
                          style={{
                            width: '100%',
                            borderCollapse: 'collapse',
                            fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                            borderRadius: '8px',
                            overflow: 'hidden'
                          }}
                        >
                          <thead style={{ backgroundColor: '#ff9933', color: 'white' }}>
                            <tr>
                              <th
                                style={{
                                  padding: '5px',
                                  border: '1px solid #ddd',
                                  textAlign: 'center'
                                }}
                              >
                                Cuenta Contrato
                              </th>
                              <th
                                style={{
                                  padding: '5px',
                                  border: '1px solid #ddd',
                                  textAlign: 'center'
                                }}
                              >
                                Grupo Facturacion
                              </th>
                              <th
                                style={{
                                  padding: '5px',
                                  border: '1px solid #ddd',
                                  textAlign: 'center'
                                }}
                              >
                                Facturarion
                              </th>
                              <th
                                style={{
                                  padding: '5px',
                                  border: '1px solid #ddd',
                                  textAlign: 'center'
                                }}
                              >
                                Vence
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {gFacturacionData.map((item, index) => (
                              <tr key={index} style={{ borderBottom: '1px solid #ddd' }}>
                                <td
                                  style={{
                                    padding: '5px',
                                    border: '1px solid #ddd',
                                    textAlign: 'center'
                                  }}
                                >
                                  {item.cc}
                                </td>
                                <td
                                  style={{
                                    padding: '5px',
                                    border: '1px solid #ddd',
                                    textAlign: 'center'
                                  }}
                                >
                                  {item.Grupo}
                                </td>
                                <td
                                  style={{
                                    padding: '5px',
                                    border: '1px solid #ddd',
                                    textAlign: 'center'
                                  }}
                                >
                                  {item.Fecha_Facturacion}
                                </td>
                                <td
                                  style={{
                                    padding: '5px',
                                    border: '1px solid #ddd',
                                    textAlign: 'center'
                                  }}
                                >
                                  {item.Fecha_Vencimiento}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}

                      {convenio && (
                        <table
                          style={{
                            width: '100%',
                            borderCollapse: 'collapse',
                            fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                            borderRadius: '8px',
                            overflow: 'hidden'
                          }}
                        >
                          <thead style={{ backgroundColor: '#649c98', color: 'white' }}>
                            <tr>
                              <th
                                style={{
                                  padding: '5px',
                                  border: '1px solid #ddd',
                                  textAlign: 'center'
                                }}
                              >
                                Saldo Impago
                              </th>
                              <th
                                style={{
                                  padding: '5px',
                                  border: '1px solid #ddd',
                                  textAlign: 'center'
                                }}
                              >
                                Valor Cuota
                              </th>
                              <th
                                style={{
                                  padding: '5px',
                                  border: '1px solid #ddd',
                                  textAlign: 'center'
                                }}
                              >
                                Cuotas Restantes
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {convenioData.map((item, index) => (
                              <tr key={index} style={{ borderBottom: '1px solid #ddd' }}>
                                <td
                                  style={{
                                    padding: '5px',
                                    border: '1px solid #ddd',
                                    textAlign: 'center'
                                  }}
                                >
                                  {formatCurrency(item.Saldo_Impago)}
                                </td>
                                <td
                                  style={{
                                    padding: '5px',
                                    border: '1px solid #ddd',
                                    textAlign: 'center'
                                  }}
                                >
                                  {formatCurrency(item.Valor_Cuota)}
                                </td>
                                <td
                                  style={{
                                    padding: '5px',
                                    border: '1px solid #ddd',
                                    textAlign: 'center'
                                  }}
                                >
                                  {item.Cuotas_restantes}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </>
                  )
                }
              ]}
            />
          </Box>
          {cuotas && cuotas.length > 0 && (
            <Box sx={{ marginTop: 2, position: 'relative' }}>
              <Collapse
                style={{
                  width: '100%',
                  background: '#fff',
                  border: `1px solid ${setColorBg[0]}`
                }}
                className="deudor-info"
                accordion
                items={[
                  {
                    key: '1',
                    label: (
                      <div style={{ display: 'flex', justifyContent: 'space-between' }} className="more-info-acsa">
                        <div>Cuotas</div>
                      </div>
                    ),
                    children: (
                      <Box sx={{ width: '100%', overflowX: 'auto' }}>
                        <TableContainer component={Paper}>
                          <Table sx={{ minWidth: 650 }} size="small" aria-label="tabla de cuotas">
                            <TableHead style={{ background: setColorBg[0] }}>
                              <TableRow>
                                <TableCell>
                                  <strong>RUT</strong>
                                </TableCell>
                                <TableCell>
                                  <strong>Consumo Mes</strong>
                                </TableCell>
                                <TableCell>
                                  <strong>Cuota Mes</strong>
                                </TableCell>
                                <TableCell>
                                  <strong>Total</strong>
                                </TableCell>
                                <TableCell>
                                  <strong>Estado Repactación</strong>
                                </TableCell>
                                <TableCell>
                                  <strong>Cuotas Futuras</strong>
                                </TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {cuotas.map((row, index) => (
                                <TableRow key={index}>
                                  <TableCell>{row.RutDV}</TableCell>
                                  <TableCell>{formatCurrency(row.ConsumoMes)}</TableCell>
                                  <TableCell>{formatCurrency(row.CuotaMes)}</TableCell>
                                  <TableCell>{formatCurrency(row.Total)}</TableCell>
                                  <TableCell>{row.EstadoRepactacion}</TableCell>
                                  <TableCell>{row.CuotasFuturas ?? 'N/A'}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </TableContainer>
                      </Box>
                    )
                  }
                ]}
              />
            </Box>
          )}
          {patentes && patentes.length > 0 && (
            <Box
              style={{
                marginTop: '10px',
                position: 'relative'
              }}
            >
              <Collapse
                style={{
                  width: '100%',
                  background: '#fff',
                  border: `1px solid ${setColorBg[0]}`
                }}
                className="deudor-info"
                accordion
                items={[
                  {
                    key: '1',
                    label: (
                      <div style={{ display: 'flex', justifyContent: 'space-between' }} className="more-info-acsa">
                        <div>Patentes</div>
                      </div>
                    ),
                    children: (
                      <div style={{ textAlign: 'start', display: 'flex', justifyContent: 'space-between' }}>
                        <div>
                          <ul>
                            {patentes.map((patente, index) => (
                              <li key={`patente-${index}`}>{patente.Patentes}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )
                  }
                ]}
              />
            </Box>
          )}

          {tipoPerson && tipoPerson.trim && tipoPerson.trim() !== '' ? (
            <Box style={{ marginTop: '10px', position: 'relative' }}>
              <Collapse
                style={{ width: '100%', background: '#fff', border: `1px solid ${setColorBg[0]}` }}
                className="deudor-info"
                accordion
                items={[
                  {
                    key: '1',
                    label: (
                      <div style={{ display: 'flex' }}>
                        <div style={{ color: setColorBg[2], fontWeight: 'bold' }}>Tipo de Persona: </div>
                        <div
                          style={{
                            background: 'rgb(100, 156, 152)',
                            color: '#fff',
                            marginLeft: '10px',
                            padding: '0 5px'
                          }}
                        >
                          {tipoPerson === 'Juridico' ? 'Jurídica' : 'Natural'}
                        </div>
                      </div>
                    ),
                    children: (
                      <div style={{ overflowX: 'auto', maxWidth: '100%' }}>
                        {tipoPerson === 'Juridico' ? (
                          <table
                            style={{
                              minWidth: '800px',
                              borderCollapse: 'collapse',
                              marginTop: '10px'
                            }}
                          >
                            <thead>
                              <tr style={{ backgroundColor: '#649c98', color: 'white' }}>
                                <th style={{ border: '1px solid #ddd', padding: '8px' }}>Tramo de Deuda</th>
                                <th style={{ border: '1px solid #ddd', padding: '8px' }}>Q Cheques</th>
                                <th style={{ border: '1px solid #ddd', padding: '8px' }}>Q Cuotas</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr>
                                <td
                                  style={{
                                    border: '1px solid #ddd'
                                  }}
                                >
                                  Hasta MM$3
                                </td>
                                <td
                                  style={{
                                    border: '1px solid #ddd'
                                  }}
                                >
                                  12
                                </td>
                                <td
                                  style={{
                                    border: '1px solid #ddd'
                                  }}
                                >
                                  12
                                </td>
                              </tr>

                              <tr>
                                <td
                                  style={{
                                    border: '1px solid #ddd'
                                  }}
                                >
                                  MM$3 - MM$10
                                </td>
                                <td
                                  style={{
                                    border: '1px solid #ddd'
                                  }}
                                >
                                  24
                                </td>
                                <td
                                  style={{
                                    border: '1px solid #ddd'
                                  }}
                                >
                                  24
                                </td>
                              </tr>

                              <tr>
                                <td
                                  style={{
                                    border: '1px solid #ddd'
                                  }}
                                >
                                  &gt;MM$10
                                </td>
                                <td
                                  style={{
                                    border: '1px solid #ddd'
                                  }}
                                >
                                  36
                                </td>
                                <td
                                  style={{
                                    border: '1px solid #ddd'
                                  }}
                                >
                                  36
                                </td>
                              </tr>

                              {/* Fila separadora */}
                              <tr>
                                <td colSpan="3" style={{ background: '#808080', color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
                                  Información Adicional
                                </td>
                              </tr>

                              <tr>
                                <td
                                  style={{
                                    border: '1px solid #ddd',
                                    fontSize: '14px'
                                  }}
                                >
                                  Monto mínimo cheques
                                </td>
                                <td
                                  style={{
                                    border: '1px solid #ddd',
                                    fontSize: '14px'
                                  }}
                                >
                                  $30.000
                                </td>
                              </tr>
                              <tr>
                                <td
                                  style={{
                                    border: '1px solid #ddd',
                                    fontSize: '14px'
                                  }}
                                >
                                  Monto mínimo convenio
                                </td>
                                <td
                                  style={{
                                    border: '1px solid #ddd',
                                    fontSize: '14px'
                                  }}
                                >
                                  $30.000
                                </td>
                              </tr>
                              <tr>
                                <td
                                  style={{
                                    border: '1px solid #ddd',
                                    fontSize: '14px'
                                  }}
                                >
                                  Pie (para pago convenio y/o cheques)
                                </td>
                                <td
                                  style={{
                                    border: '1px solid #ddd',
                                    fontSize: '14px'
                                  }}
                                >
                                  17%
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        ) : (
                          <table style={{ minWidth: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
                            <thead>
                              <tr style={{ backgroundColor: '#649c98', color: 'white' }}>
                                <th style={{ border: '1px solid #ddd' }}>Tramo de Deuda</th>
                                <th style={{ border: '1px solid #ddd' }}>Q Cheques</th>
                                <th style={{ border: '1px solid #ddd' }}>Q Cuotas</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr>
                                <td
                                  style={{
                                    border: '1px solid #ddd'
                                  }}
                                >
                                  Hasta MM$1
                                </td>
                                <td
                                  style={{
                                    border: '1px solid #ddd'
                                  }}
                                >
                                  12
                                </td>
                                <td
                                  style={{
                                    border: '1px solid #ddd'
                                  }}
                                >
                                  12
                                </td>
                              </tr>

                              <tr>
                                <td
                                  style={{
                                    border: '1px solid #ddd'
                                  }}
                                >
                                  MM$1 - MM$3
                                </td>
                                <td
                                  style={{
                                    border: '1px solid #ddd'
                                  }}
                                >
                                  24
                                </td>
                                <td
                                  style={{
                                    border: '1px solid #ddd'
                                  }}
                                >
                                  24
                                </td>
                              </tr>

                              <tr>
                                <td
                                  style={{
                                    border: '1px solid #ddd'
                                  }}
                                >
                                  &gt;MM$3
                                </td>
                                <td
                                  style={{
                                    border: '1px solid #ddd'
                                  }}
                                >
                                  36
                                </td>
                                <td
                                  style={{
                                    border: '1px solid #ddd'
                                  }}
                                >
                                  36
                                </td>
                              </tr>

                              {/* Fila separadora */}
                              <tr>
                                <td colSpan="3" style={{ background: '#808080', color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
                                  Información Adicional
                                </td>
                              </tr>

                              <tr>
                                <td
                                  style={{
                                    border: '1px solid #ddd',
                                    fontSize: '14px'
                                  }}
                                >
                                  Monto mínimo cheques
                                </td>
                                <td
                                  style={{
                                    border: '1px solid #ddd',
                                    fontSize: '14px'
                                  }}
                                >
                                  $30.000
                                </td>
                              </tr>
                              <tr>
                                <td
                                  style={{
                                    border: '1px solid #ddd',
                                    fontSize: '14px'
                                  }}
                                >
                                  Monto mínimo convenio
                                </td>
                                <td
                                  style={{
                                    border: '1px solid #ddd',
                                    fontSize: '14px'
                                  }}
                                >
                                  $30.000
                                </td>
                              </tr>
                              <tr>
                                <td
                                  style={{
                                    border: '1px solid #ddd',
                                    fontSize: '14px'
                                  }}
                                >
                                  Pie (para pago convenio y/o cheques)
                                </td>
                                <td
                                  style={{
                                    border: '1px solid #ddd',
                                    fontSize: '14px'
                                  }}
                                >
                                  17%
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        )}
                      </div>
                    )
                  }
                ]}
              />
            </Box>
          ) : null}

          {cheques && cheques.length > 0 && (
            <Box
              style={{
                marginTop: '10px',
                position: 'relative'
              }}
            >
              <Collapse
                style={{
                  width: '100%',
                  background: '#fff',
                  border: `1px solid ${setColorBg[0]}`
                }}
                className="deudor-info"
                accordion
                items={[
                  {
                    key: '1',
                    label: (
                      <div style={{ display: 'flex', justifyContent: 'space-between' }} className="more-info-acsa">
                        <div style={{ color: setColorBg[2], fontWeight: 'bold' }}>Cheques</div>
                      </div>
                    ),
                    children: (
                      <table
                        style={{
                          width: '100%',
                          borderCollapse: 'collapse',
                          fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                          borderRadius: '8px',
                          overflow: 'hidden'
                        }}
                      >
                        <thead style={{ backgroundColor: '#ff9933', color: 'white' }}>
                          <tr>
                            <th
                              style={{
                                padding: '5px',
                                border: '1px solid #ddd',
                                textAlign: 'center'
                              }}
                            >
                              N° Cheque
                            </th>
                            <th
                              style={{
                                padding: '5px',
                                border: '1px solid #ddd',
                                textAlign: 'center'
                              }}
                            >
                              Fecha Vence
                            </th>
                            <th
                              style={{
                                padding: '5px',
                                border: '1px solid #ddd',
                                textAlign: 'center'
                              }}
                            >
                              Pago Importe
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {cheques.map((item, index) => (
                            <tr key={index} style={{ borderBottom: '1px solid #ddd' }}>
                              <td
                                style={{
                                  padding: '5px',
                                  border: '1px solid #ddd',
                                  textAlign: 'center'
                                }}
                              >
                                {item.N_cheque}
                              </td>
                              <td
                                style={{
                                  padding: '5px',
                                  border: '1px solid #ddd',
                                  textAlign: 'center'
                                }}
                              >
                                {item.Fecha_ven_cheque}
                              </td>
                              <td
                                style={{
                                  padding: '5px',
                                  border: '1px solid #ddd',
                                  textAlign: 'center'
                                }}
                              >
                                {formatCurrency(item.Importe_pago)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )
                  }
                ]}
              />
            </Box>
          )}
        </Box>
      </Grid>
    </>
  );
}
