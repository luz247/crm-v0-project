import React from 'react';
import { useCrmStore } from 'hooks/useCrmStore';
import { Box, Typography, Grid, Paper } from '@mui/material';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
export default function Monedero() {
  const { PagosWalletAll, pagosTotalCompomisos } = useCrmStore();

  return (
    <Box sx={{ padding: 4 }}>
      <Typography variant="h4" gutterBottom>
        Información Financiera
      </Typography>
      <Grid container spacing={3}>
        {/* Monedero de Clientes */}
        <Grid item xs={12} md={6}>
          <Box sx={{ padding: 2 }}>
            <Typography variant="h5" gutterBottom>
              Total Pagados
            </Typography>
            <Grid container spacing={2}>
              {Array.isArray(PagosWalletAll) && PagosWalletAll.length > 0 ? (
                PagosWalletAll.map((pago, index) => (
                  <Grid item xs={12} key={index}>
                    <Paper
                      elevation={3}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: 2,
                        backgroundColor: '#f5f5f5',
                        borderRadius: 2,
                      }}
                    >
                      {index % 2 === 0 ? (
                        <MonetizationOnIcon
                          sx={{ fontSize: 50, color: '#4caf50', marginRight: 2 }}
                        />
                      ) : (
                        <AttachMoneyIcon
                          sx={{ fontSize: 50, color: '#4caf50', marginRight: 2 }}
                        />
                      )}
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                          Cliente: {pago.Ruts}
                        </Typography>
                        <Typography variant="body1" sx={{ color: '#757575' }}>
                          Monto Pagado:
                        </Typography>
                        <Typography variant="h5" sx={{ color: '#2e7d32' }}>
                          ${pago.Monto.toLocaleString()}
                        </Typography>
                      </Box>
                    </Paper>
                  </Grid>
                ))
              ) : (
                <Typography variant="body1" sx={{ color: '#757575', marginTop: 2 }}>
                  No hay datos disponibles.
                </Typography>
              )}
            </Grid>
          </Box>
        </Grid>

        {/* Cantidad de Compromisos */}
        <Grid item xs={12} md={6}>
          <Box sx={{ padding: 2 }}>
            <Typography variant="h5" gutterBottom>
              Cantidad de Compromisos
            </Typography>
            <Grid container spacing={2}>
              {Array.isArray(pagosTotalCompomisos) && pagosTotalCompomisos.length > 0 ? (
                pagosTotalCompomisos.map((pago, index) => (
                  <Grid item xs={12} key={index}>
                    <Paper
                      elevation={3}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: 2,
                        backgroundColor: '#f5f5f5',
                        borderRadius: 2,
                      }}
                    >
                      {index % 2 === 0 ? (
                        <MonetizationOnIcon
                          sx={{ fontSize: 50, color: '#4caf50', marginRight: 2 }}
                        />
                      ) : (
                        <AttachMoneyIcon
                          sx={{ fontSize: 50, color: '#4caf50', marginRight: 2 }}
                        />
                      )}
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                          Cliente: {pago.TotalRuts}
                        </Typography>
                        <Typography variant="body1" sx={{ color: '#757575' }}>
                          Monto Por Cobrar:
                        </Typography>
                        <Typography variant="h5" sx={{ color: '#2e7d32' }}>
                          ${pago.TotalMonto.toLocaleString()}
                        </Typography>
                      </Box>
                    </Paper>
                  </Grid>
                ))
              ) : (
                <Typography variant="body1" sx={{ color: '#757575', marginTop: 2 }}>
                  No hay datos disponibles.
                </Typography>
              )}
            </Grid>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}
