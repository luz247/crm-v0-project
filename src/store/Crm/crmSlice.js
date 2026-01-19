import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  wallets: null,
  activeWallet: null,
  infoClient: null,
  tipificaciones: null,
  tipificacionesWom: null,
  userWallets: null,
  monedero: null,
  compromisos: null,
  gestionesCompromisoRoto: null,
  PagosWalletAll: null,
  pagosTotalCompomisos: null,
  boletasPagadas: null,
  boletasDeuda: null,
  colorText: {
    wrete: ['#632b92', '#82d616', '#04445c', '#fff'],
    wfibra: ['#450c74ff', '#82d616', '#04445c', '#fff'],
    wmovil: ['#7b3bb0ff', '#82d616', '#04445c', '#fff'],
    avo: ['#e29d13', '#e29d13', '#04445c', '#fff'],
    svia: ['#fa3206', '#ff6961', '#04445c', '#fff'],
    natura: ['#4bd08b', '#dffff3', '#04445c', '#fff'],
    acsa: ['#F58427', '#fff6ea', '#04445c', '#fff'],
    belcorp: ['#97A87A', '#dffff3', '#04445c', '#fff'],
  },
};

export const crmSlice = createSlice({
  name: 'crm',
  initialState: initialState,
  setColorBg: null,
  refi: null,
  descuentos: null,
  boletas: null,
  gestiones: null,
  agenda: [],
  cheques: [],
  cdExecutives: null,
  patentes: [],
  cuotas: [],
  newPhonos: null,
  newEmail: null,
  newDireccion: [],
  dicom: null,

  reducers: {
    onLogout: () => initialState, // This resets the state

    setTipificaciones: (state, { payload }) => {
      state.tipificaciones = payload;
    },
    setTipificacionesWom: (state, { payload }) => {
      state.tipificacionesWom = payload;
    },
    setWallets: (state, { payload }) => {
      state.wallets = payload;
    },
    setActiveWallets: (state, { payload }) => {
      state.activeWallet = payload;
    },

    onBoletasPagadas: (state, { payload }) => {
      state.boletasPagadas = payload;
    },
    onBoletasDeuda: (state, { payload }) => {
      state.boletasDeuda = payload;
    },
    setInfoClient: (state, { payload }) => {
      state.infoClient = payload;
    },
    onPaintWallet: (state, { payload }) => {
      state.setColorBg = state.colorText[payload];
    },
    onRefinancianciones: (state, { payload }) => {
      state.refi = payload;
    },
    onMonedero: (state, { payload }) => {
      state.monedero = payload;
    },
    onDescuentos: (state, { payload }) => {
      state.descuentos = payload;
    },
    onCuotas: (state, { payload }) => {
      state.cuotas = payload;
    },
    onGestiones: (state, { payload }) => {
      state.gestiones = payload;
    },
    onAgenda: (state, { payload }) => {
      state.agenda = payload;
    },
    onPagosWalletAll: (state, { payload }) => {
      state.PagosWalletAll = payload;
    },
    onSetCheques: (state, { payload }) => {
      state.cheques = payload;
    },
    onDicom: (state, { payload }) => {
      state.dicom = payload;
    },
    onCdExecutives: (state, { payload }) => {
      state.cdExecutives = payload;
    },
    onUsersWallet: (state, { payload }) => {
      state.userWallets = payload;
    },
    onCompromisos: (state, { payload }) => {
      state.compromisos = payload;
    },
    onTatalPagosComrpromisos: (state, { payload }) => {
      state.pagosTotalCompomisos = payload;
    },
    onGetionesCompromisosRoto: (state, { payload }) => {
      state.gestionesCompromisoRoto = payload;
    },
    onBoletas: (state, { payload }) => {
      state.boletas = payload;
    },
    onsetEmail: (state, { payload }) => {
      state.newEmail = payload;
    },
    onsetDirecion: (state, { payload }) => {
      state.newDireccion = payload;
    },
    onsetPhono: (state, { payload }) => {
      state.newPhonos = payload;
    },
    onPatentes: (state, { payload }) => {
      state.patentes = payload;
    },
  },
});

// Action creators are generated for each case reducer function
export const {
  setWallets,
  onRefinancianciones,
  setInfoClient,
  onPaintWallet,
  setTipificaciones,
  setTipificacionesWom,
  setActiveWallets,
  onDescuentos,
  onGestiones,
  onBoletas,
  onAgenda,
  onDicom,
  onHitorialCd,
  onPatentes,
  onsetPhono,
  onsetEmail,
  onsetDirecion,
  onUsersWallet,
  onCdExecutives,
  onMonedero,
  onCompromisos,
  onGetionesCompromisosRoto,
  onPagosWalletAll,
  onTatalPagosComrpromisos,
  onBoletasPagadas,
  onBoletasDeuda,
  onSetCheques,
  onCuotas,
  onLogout,
} = crmSlice.actions;
