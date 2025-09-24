import { configureStore } from "@reduxjs/toolkit";
import { authSlice } from "./Auth/authSlice";
import { crmSlice } from "./Crm/crmSlice";


export const store = configureStore({
    reducer:{
        auth:authSlice.reducer,
        crm:crmSlice.reducer
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({
        serializableCheck: false
    })
})