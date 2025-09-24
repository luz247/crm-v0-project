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
  } = useSelector((state) => state.crm);

  const getDataClient = async ({ wallet, rut }) => {
    try {
      const data = await (await apiRest.get(`/consulta-rut-${wallet}/${rut}/`)).data;
      dispatch(setInfoClient(data));
    } catch (error) {
      console.log(error);
    }
  };

  const getAllWallets = async () => {
    const ws = await (await apiRestk3.get('/getWallet/')).data;
    dispatch(setWallets(ws));
  };

  const getAllTipificaciones = async () => {
    const tipificacion = await (await apiRest.get('/tipificaciones-report/')).data;
    const typePass = await (await apiRest.get('/tipificaciones/')).data;

    if (activeWallet.name === 'pass') {
      dispatch(setTipificaciones(typePass));
    } else {
      dispatch(setTipificaciones(tipificacion));
    }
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
    autorizaDate,
  }) => {
    const data = await (
      await apiRest.post(`/insertar-registro-contacto-${prefix}/`, {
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
        modo,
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
          glosa,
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
        autorizaDate,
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
      dispatch(
        onUsersWallet(
          await (
            await apiRest.get(`/getUserAllWallets/${tipo}/${idclient}/`)
          ).data,
        ),
      );
    } catch (error) {
      console.log(error);
    }
  };

  const getGestiones = async ({ tipo, rut }) => {
    tipo === 'pass'
      ? dispatch(
          onGestiones(await (await apiRest.get(`/listar-gestiones-pss/${tipo}/${rut}/`)).data),
        )
      : dispatch(
          onGestiones(await (await apiRest.get(`/listar-gestiones/${tipo}/${rut}/`)).data),
        );
  };

  const geConvenioCaido = async (tipo, rut) => {
    const convenio = await (await apiRest.get(`conveniocaido-simulacion-${tipo}/${rut}/`)).data;
    return convenio
  };


  const getBoletas = async ({ tipo, rut }) => {
    try {
      dispatch(onBoletas(await (await apiRest.get(`/boletas-${tipo}/${rut}/`)).data));
    } catch (error) {
      console.error('Error al obtener las boletas:', error);
    }
  };

  const getCdExecutives = async ({ tipo, rut }) => {
    try {
      if (tipo === 'pass') {
        return (await apiRest.get(`/getAgendaExecutivePass/${rut}/`)).data;
      } else {
        return (await apiRest.get(`/getCdAllExecutive/${tipo}/${rut}/`)).data;
      }
    } catch (error) {
      console.error('Error al obtener las boletas:', error);
    }
  };

  const getPatentes = async ({ tipo, rut }) => {
    try {
      const data = await (await apiRest.get(`/patente-${tipo}/${rut}/`)).data;
      dispatch(onPatentes(data));
    } catch (error) {
      console.log(error);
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
      dispatch(
        onTatalPagosComrpromisos(
          await (
            await apiRest.get(`/pagosTotalesCompromiso/${tipo}/`)
          ).data,
        ),
      );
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
  const getCompromisos = async ({ tipo }) => {
    try {
      tipo === 'pass'
        ? dispatch(onCompromisos(await (await apiRest.get(`/compromisosRotoPass/`)).data))
        : dispatch(
            onCompromisos(await (await apiRest.get(`/compromisosRotoAllWallet/${tipo}/`)).data),
          );
    } catch (error) {
      console.log(error);
    }
  };

  /// REVISAR FOR  AGENDA
  const getCompromisosRotoEjecutivos = async ({ tipo, ruteje }) => {
    try {
      tipo === 'pass'
        ? dispatch(
            onCompromisos(
              await (
                await apiRest.get(`/compromisosRotoEjecutivosPass/${ruteje}/`)
              ).data,
            ),
          )
        : dispatch(
            onCompromisos(
              await (
                await apiRest.get(`/compromisosAllEjecutivosWallet/${tipo}/${ruteje}/`)
              ).data,
            ),
          );
    } catch (error) {
      console.log(error);
    }
  };

  //REVISAR FOR AGENDA
  const getGestionesCompromisoRoto = async ({ rut, dbwallet }) => {
    try {
      dispatch(
        onGetionesCompromisosRoto(
          await (
            await apiRest.get(`/getAllGestionesRutsRoto/${dbwallet}/${rut}/`)
          ).data,
        ),
      );
    } catch (error) {
      console.log(error);
    }
  };

  // get boletas pagadas client
  const getBoletasPagadas = async ({ tipo, rut }) => {
    try {
      dispatch(
        onBoletasPagadas(await (await apiRest.get(`/boletasPagados-${tipo}/${rut}/`)).data),
      );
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
          body,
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
        message: msg,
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
          'Content-Type': 'text/plain',
        },
      });

      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al enviar el correo:', error);
      return { success: false, error };
    }
  };

  //crm
  const getDiary = async ({ tipo, rut }) => {
    try {
      if (tipo != 'pass') {
        const diary = await (await apiRest.get(`/listar-agendaWallets/${tipo}/${rut}/`)).data;
        dispatch(onAgenda(diary));
      } else {
        const diary = await (await apiRest.get(`/listar-agendaPass/${rut}/`)).data;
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
          fecha,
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
          fecha,
        })
      ).data;
    } catch (error) {
      console.log(error);
    }
  };

  const getEmailAllCliente = async ({ tipo, rut }) => {
    try {
      const emails = await (await apiRest.get(`/showAllEmailClient/${tipo}/${rut}/`)).data;
      dispatch(onsetEmail(emails));
    } catch (error) {
      console.log(error);
    }
  };

  const getPhonoAllCliente = async ({ tipo, rut }) => {
    try {
      const phonos = await (await apiRest.get(`/showAllPhoneClient/${tipo}/${rut}/`)).data;
      dispatch(onsetPhono(phonos));
    } catch (error) {
      console.log(error);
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
          fecha,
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
    cuotas,
  };
};
