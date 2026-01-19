import apiRest from 'api/apiRest';
import apiRestk3 from 'api/apiRestk3';
import { useDispatch, useSelector } from 'react-redux';
import {
  onPaintWallet,
  setActiveWallets,
  setInfoClient,
  setTipificaciones,
  setWallets,
  onRefinancianciones,
  onDescuentos,
  onGestiones,
  onBoletas,
  onAgenda,
  onPatentes,
  onsetEmail,
  onsetPhono,
  onsetDirecion,
  onUsersWallet,
  onMonedero,
  onCompromisos,
  onGetionesCompromisosRoto,
  onPagosWalletAll,
  onTatalPagosComrpromisos,
  onBoletasPagadas,
  onBoletasDeuda,
  onDicom,
  onSetCheques,
  onCuotas,
  onLogout,
  setTipificacionesWom
} from 'store/Crm/crmSlice';

export const useCrmStore = () => {
  const dispatch = useDispatch();
  const {
    wallets,
    activeWallet,
    infoClient,
    setColorBg,
    tipificaciones,
    refi,
    descuentos,
    gestiones,
    boletas,
    agenda,
    patentes,
    newPhonos,
    newEmail,
    newDireccion,
    userWallets,
    monedero,
    compromisos,
    gestionesCompromisoRoto,
    PagosWalletAll,
    pagosTotalCompomisos,
    boletasPagadas,
    boletasDeuda,
    dicom,
    cheques,
    cuotas,
    tipificacionesWom
  } = useSelector((state) => state.crm);

  const getDataClient = async ({ wallet, rut }) => {
    try {
      const data = await (await apiRest.get(`/customer-information/${rut}/${wallet}/`)).data;
      console.log(data, 'info del cliente');
      dispatch(setInfoClient(data));
    } catch (error) {
      console.log(error);
      dispatch(setInfoClient(null));
    }
  };

  const getAllWallets = async () => {
    const ws = await (await apiRestk3.get('/getWallet/')).data;
    dispatch(setWallets(ws));
  };

  const getAllTipificaciones = async (wallet) => {
    const tipificacionAll = await (await apiRest.get(`/generals-Classifications/${wallet}/`)).data;

    dispatch(setTipificaciones(tipificacionAll));
  };

  const getTipificacionesWom = async () => {
    console.log('llego a motivo');
    const tipificacionWom = await (await apiRest.get('/Classifications-motivo/')).data;

    dispatch(setTipificacionesWom(tipificacionWom));
  };

  const insertRegisterContact = async ({
    lead_id,
    telefono,
    rut,
    ruteje,
    glosa,
    numdoc,
    monto,
    feccomp,
    estcomp,
    tipocomp,
    abono,
    modo,
    uniqueid,
    Fecha_Agenda,
    idrespuesta,
    fecha,
    prefix,
    autoriza,
    autorizaDate
  }) => {
    const data = await (
      await apiRest.post(`/insert-data-customer/${prefix}/`, {
        lead_id,
        idrespuesta,
        rut,
        ruteje,
        telefono,
        glosa,
        numdoc,
        monto,
        feccomp,

        estcomp,
        fecha,
        tipocomp,
        abono,
        uniqueid,
        modo
      })
    ).data;

    if (idrespuesta === '5') {
      const data1 = await (
        await apiRest.post(`/insert-callAgain/`, {
          Rut: rut,
          Ruteje: ruteje,
          Fecha_Gestion: fecha,
          Fecha_Agenda,
          Prefix: prefix,
          telefono,
          monto,
          glosa
        })
      ).data;

      console.log('regreso', data1);
    }
    if (autoriza) {
      const authrize = await apiRest.post(`/insert-authorizesCall/`, {
        lead_id,
        telefono,
        rut,
        ruteje,
        glosa,
        numdoc,
        monto,
        feccomp,
        estcomp,
        tipocomp,
        abono,
        modo,
        uniqueid,
        Fecha_Agenda,
        idrespuesta,
        fecha,
        prefix,
        autorizo: 'si',
        autorizaDate
      });
      console.log(authrize, 'soy el authorize');
    }
  };

  const getRefinanciaciones = async (rut) => {
    const refinanciacion = await (await apiRest.get(`/refinanciaciones/${rut}/`)).data;
    dispatch(onRefinancianciones(refinanciacion));
  };

  const getDescuentos = async ({ tipo, rut }) => {
    try {
      if (tipo == 'svia' || tipo == 'pass') {
        const descuento = await (await apiRest.get(`/descuento-${tipo}/${rut}/`)).data;
        dispatch(onDescuentos(descuento));
      } else {
        const descuento = await (await apiRest.get(`/descuento-wallet/${tipo}/${rut}/`)).data;
        dispatch(onDescuentos(descuento));
      }
    } catch (error) {
      console.log(error.response.data);
    }
  };

  const getUsersWallets = async ({ tipo, idclient }) => {
    try {
      dispatch(onUsersWallet(await (await apiRest.get(`/getUserAllWallets/${tipo}/${idclient}/`)).data));
    } catch (error) {
      console.log(error);
    }
  };

  const getGestiones = async ({ tipo, rut }) => {
    try {
      // 1. Realizamos la petición
      const response = await apiRest.get(`/customer-management/${rut}/${tipo}/`);

      // 2. Si tiene éxito, guardamos la data
      dispatch(onGestiones(response.data));
    } catch (error) {
      console.error('Error al obtener gestiones:', error);

      // 3. ¡IMPORTANTE! Si falla, limpiamos el estado (enviando un array vacío)
      // para que no se vean gestiones de un cliente anterior.
      dispatch(onGestiones([]));
    }
  };

  const geConvenioCaido = async (tipo, rut) => {
    const convenio = await (await apiRest.get(`conveniocaido-simulacion-${tipo}/${rut}/`)).data;
    return convenio;
  };

  const getBoletas = async ({ tipo, rut }) => {
    try {
      const response = await apiRest.get(`/customer-boletas/${rut}/${tipo}/`);
      dispatch(onBoletas(response.data));
    } catch (error) {
      console.error('Error al obtener las boletas:', error);

      // Limpiamos el estado para que no se vean boletas de la búsqueda anterior
      dispatch(onBoletas([]));
    }
  };

  const getCdExecutives = async ({ tipo, rut }) => {
    try {
      if (tipo === 'pass') {
        return (await apiRest.get(`/getAgendaExecutivePass/${rut}/`)).data;
      } else {
        return (await apiRest.get(`/listar-agendaWallets/?db_alias=${tipo}&rut_ejecutivo=${rut}`)).data;
      }
    } catch (error) {
      console.error('Error al obtener las boletas:', error);
    }
  };

const getPatentes = async ({ tipo, rut }) => {
  try {
    const response = await apiRest.get(`/patente-${tipo}/${rut}/`);
    const data = response.data;
    
    // Si la petición es exitosa, guardamos las patentes encontradas
    dispatch(onPatentes(data));
  } catch (error) {
    console.error('Error al obtener patentes:', error);
    
    // IMPORTANTE: Si falla (404, 500, etc.), limpiamos el estado
    // Enviamos un arreglo vacío [] para que la interfaz no muestre patentes viejas
    dispatch(onPatentes([]));
  }
};

  const getMonedero = async ({ tipo }) => {
    console.log('llegooo soy el tipo', { tipo });
    try {
      dispatch(onMonedero(await (await apiRest.get(`/monederoWallets/${tipo}/`)).data));
    } catch (error) {
      console.log(error);
    }
  };

  //pagosss totales for monedero show
  const getPagos = async ({ tipo }) => {
    try {
      dispatch(onPagosWalletAll(await (await apiRest.get(`/pagosTotales/${tipo}/`)).data));
    } catch (error) {
      console.log(error, 'ERROR');
    }
  };

  const getPagosTatalCompromisos = async ({ tipo }) => {
    try {
      dispatch(onTatalPagosComrpromisos(await (await apiRest.get(`/pagosTotalesCompromiso/${tipo}/`)).data));
    } catch (error) {
      console.log(error);
    }
  };

  const getPagoAutomatico = async ({ ic }) => {
    try {
      return await (
        await apiRest.get(`/pago-automatico-acsa/${ic}/`)
      ).data;
    } catch (error) {
      console.log(error);
    }
  };

  const getCutoas = async ({ rut }) => {
    try {
      return dispatch(onCuotas(await (await apiRest.get(`/cuotas/${rut}/`)).data));
    } catch (error) {
      console.log(error);
    }
  };

  const getInhabilitado = async ({ ic }) => {
    try {
      return await (
        await apiRest.get(`/inhabilita-acsa/${ic}/`)
      ).data;
    } catch (error) {
      console.log(error);
    }
  };
  const getGrupoFacturacionAcsa = async ({ ic }) => {
    try {
      return await (
        await apiRest.get(`/grupo-facturacion-acsa/${ic}/`)
      ).data;
    } catch (error) {
      console.log(error);
    }
  };

  const getChequesAcsa = async ({ rut }) => {
    try {
      dispatch(onSetCheques(await (await apiRest.get(`/cheques-acsa/${rut}/`)).data)).data;
    } catch (error) {
      console.log(error);
    }
  };

  const getConvenioPago = async ({ rut }) => {
    try {
      return await (
        await apiRest.get(`/Convenios-acsa/${rut}/`)
      ).data;
    } catch (error) {
      console.log(error);
    }
  };

  //REVISAR FOR ANGDA
  // TODO: compromisos rotos de la cartera
  const getCompromisos = async ({ tipo }) => {
    try {
      tipo === 'pass'
        ? dispatch(onCompromisos(await (await apiRest.get(`/compromisosRotoPass/`)).data))
        : dispatch(onCompromisos(await (await apiRest.get(`/compromisosRotoAllWallet/${tipo}/`)).data));
    } catch (error) {
      console.log(error);
    }
  };

  /// REVISAR FOR  AGENDA
  // TODO: todos los compromisos que tiene una ejecutiva por gestionar rotos como vigentes
  // TODO: todos estoy trabajando
  const getCompromisosRotoEjecutivos = async ({ tipo, ruteje }) => {
    try {
      dispatch(onCompromisos(await (await apiRest.get(`/listar-agendaWallets/?db_alias=${tipo}&rut_ejecutivo=${ruteje}`)).data));
    } catch (error) {
      console.log(error);
    }
  };

  //REVISAR FOR AGENDA
  //TODO:REVISAR CUAL ES EL PROPOSITO
  const getGestionesCompromisoRoto = async ({ rut, dbwallet }) => {
    try {
      dispatch(onGetionesCompromisosRoto(await (await apiRest.get(`/getAllGestionesRutsRoto/${dbwallet}/${rut}/`)).data));
    } catch (error) {
      console.log(error);
    }
  };

  // get boletas pagadas client
  const getBoletasPagadas = async ({ tipo, rut }) => {
    try {
      dispatch(onBoletasPagadas(await (await apiRest.get(`/boletasPagados-${tipo}/${rut}/`)).data));
    } catch (error) {
      console.log(error);
    }
  };

  const getBoletasDeuda = async ({ tipo, rut }) => {
    try {
      dispatch(onBoletasDeuda(await (await apiRest.get(`/boletas-${tipo}/${rut}/`)).data));
    } catch (error) {
      console.error('Error al obtener las boletas:', error);
    }
  };

  const getDicom = async ({ rut }) => {
    try {
      const data = await (await apiRest.get(`/dicomSvia/${rut}/`)).data;
      dispatch(onDicom(data));
    } catch (error) {
      console.error('Error loading classifications:', error);
    }
  };

  const sendEmailClient = async ({ email, subject, body }) => {
    try {
      const result = await (
        await apiRest.post(`/send-mailing/`, {
          email,
          subject,
          body
        })
      ).data;
      return result.success;
    } catch (error) {
      console.log(error);
    }
  };

  const SendSms = async (numero, msg) => {
    try {
      const response = await apiRest.post(`/sms-send/`, {
        number: numero,
        message: msg
      });
      console.log('Respuesta del servidor:', response.data);
    } catch (error) {
      console.error('Error al enviar SMS:', error);
    }
  };

  //crm
  const EnviarEmail = async (formData) => {
    try {
      // Crear un objeto FormData

      // Realizar la solicitud POST con FormData
      const response = await apiRest.post('/send-mailing/', formData, {
        headers: {
          'Content-Type': 'text/plain'
        }
      });

      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al enviar el correo:', error);
      return { success: false, error };
    }
  };

  //crm
  // TODOS: este es la agenda de los ejecutivo todo lo que tiene por gestionar
  const getDiary = async ({ tipo, rut }) => {
    try {
      if (tipo != 'pass') {
        const diary = await (await apiRest.get(`/listar-agendaWallets/?db_alias=${tipo}&rut_ejecutivo=${rut}`)).data;
        console.log(diary);
        dispatch(onAgenda(diary));
      } else {
        const diary = await (await apiRest.get(`/listar-agendaPass/${rut}/`)).data;
        console.log(diary);
        dispatch(onAgenda(diary));
      }
    } catch (error) {
      console.log(error);
    }
  };

  const setNewPhono = async ({ tipo, rut, ruteje, telefono, fecha }) => {
    try {
      const phono = await (
        await apiRest.post(`/insertAllPhoneWallet/`, {
          tipo,
          rut,
          ruteje,
          telefono,
          fecha
        })
      ).data;
    } catch (error) {
      console.log(error);
    }
  };

  const setNewEmail = async ({ tipo, rut, ruteje, email, fecha }) => {
    try {
      const emaiAdd = await (
        await apiRest.post(`/insertAllEmailWallet/`, {
          tipo,
          rut,
          ruteje,
          email,
          fecha
        })
      ).data;
    } catch (error) {
      console.log(error);
    }
  };

  const getEmailAllCliente = async ({ tipo, rut }) => {
    try {
      const emails = await (await apiRest.get(`/customer-email/${rut}/${tipo}/`)).data;
      console.log(emails, 'soy los emails');
      dispatch(onsetEmail(emails));
    } catch (error) {
      console.log(error);
      dispatch(onsetEmail([]));
    }
  };

  const getPhonoAllCliente = async ({ tipo, rut }) => {
    try {
      const phonos = await (await apiRest.get(`/customer-phone/${rut}/${tipo}/`)).data;
      dispatch(onsetPhono(phonos));
    } catch (error) {
      console.log(error);
      dispatch(onsetPhono([]));
    }
  };

  const setNewDireccion = async ({ id, rut, direccion, comuna, active, ruteje, fecha }) => {
    try {
      console.log(id, rut, direccion, comuna, active, fecha);

      const directionAdd = await (
        await apiRest.post(`/insertDireccionWalletSvia/`, {
          id,
          rut,
          direccion,
          comuna,
          active,
          ruteje,
          fecha
        })
      ).data;
    } catch (error) {
      console.log(error);
    }
  };

  const getDireccionWalletSvia = async ({ rut }) => {
    try {
      const direcciones = await (await apiRest.get(`/showAllDireccionClientSvia/${rut}/`)).data;
      dispatch(onsetDirecion(direcciones));
    } catch (error) {
      console.log(error);
    }
  };

  const LogoutClient = () => {
    dispatch(onLogout());
  };

  const activeWallets = async (wallet) => {
    dispatch(setActiveWallets(wallet));
  };

  const bgWallet = async (wallet) => {
    dispatch(onPaintWallet(wallet));
  };

  return {
    getDataClient,
    getAllWallets,
    activeWallets,
    bgWallet,
    getAllTipificaciones,
    getRefinanciaciones,
    getDescuentos,
    insertRegisterContact,
    getGestiones,
    getBoletas,
    getDiary,
    getPatentes,
    sendEmailClient,
    setNewEmail,
    setNewPhono,
    setNewDireccion,
    getEmailAllCliente,
    getPhonoAllCliente,
    getUsersWallets,
    getCdExecutives,
    EnviarEmail,
    SendSms,
    getMonedero,
    getCompromisos,
    getGestionesCompromisoRoto,
    getPagos,
    getPagosTatalCompromisos,
    getBoletasPagadas,
    getBoletasDeuda,
    getCompromisosRotoEjecutivos,
    getDicom,
    getDireccionWalletSvia,
    getPagoAutomatico,
    getConvenioPago,
    getGrupoFacturacionAcsa,
    getChequesAcsa,
    getInhabilitado,
    getCutoas,
    cheques,
    LogoutClient,
    geConvenioCaido,
    getTipificacionesWom,

    wallets,
    activeWallet,
    infoClient,
    setColorBg,
    tipificaciones,
    refi,
    descuentos,
    gestiones,
    boletas,
    agenda,
    patentes,
    newPhonos,
    newEmail,
    userWallets,
    newDireccion,
    monedero,
    compromisos,
    gestionesCompromisoRoto,
    PagosWalletAll,
    pagosTotalCompomisos,
    boletasPagadas,
    boletasDeuda,
    dicom,
    tipificacionesWom,
    cuotas
  };
};
