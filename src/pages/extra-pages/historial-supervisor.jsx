import { useCrmStore } from 'hooks/useCrmStore';
import React, { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import List from '@mui/material/List';
import { ListItem, ListItemAvatar, ListItemText, Divider, CircularProgress, Button } from '@mui/material';
import Avatar from '@mui/material/Avatar';
import { DataGrid } from '@mui/x-data-grid';
import { formatCurrency } from 'helpers/validators';

import '../../assets/history-super.css';

export default function historialsupervisor() {
  const { userWallets, activeWallet, setColorBg, getCdExecutives } = useCrmStore();
  const [isLoading, setIsLoading] = useState(true);
  const [executiveData, setExecutiveData] = useState([]);
  const [isTableLoading, setIsTableLoading] = useState(false); // Estado para la carga de la tabla
  const [selectedExecutiveId, setSelectedExecutiveId] = useState(null);
  const [selectedNameExecutive, setselectedNameExecutive] = useState(null);


  console.log('soy el e supervisor')

  const getcdAllExecutives = async ({ ruteje }) => {
    setIsTableLoading(true); // Activar el indicador de carga
    try {
      const cdexecutives = await getCdExecutives({ tipo: activeWallet.name, rut: ruteje });
      console.log(cdexecutives,'llega la data ')
      setExecutiveData(cdexecutives); // Guardar los datos en el estado
    } catch (error) {
      console.error('Error al obtener los datos:', error);
    } finally {
      setIsTableLoading(false); // Desactivar el indicador de carga
    }
  };

  const downloadCSV = () => {
    const csvRows = [];

    // Encabezados
    const headers = [
      'Fecha gestión',
      'Fecha Compromiso',
      'Fecha Llamar',
      'Fecha Autorizo',
      'Rut cliente',
      'Glosa',
      'Monto',
      'Teléfono',
      'Modo',
      'Id Respuesta',
      'GLOSA_ESTADO'
    ];
    csvRows.push(headers.join(','));

    // Datos
    executiveData.forEach((row) => {
      const values = [
        row.fecha || 'N/A',
        row.feccomp || 'N/A',
        row.Fecha_Agenda || 'N/A',
        row.autorizaDate || 'N/A',
        row.rut_cliente || 'N/A',
        `"${row.glosageneral || 'N/A'}"`, // Encerrar en comillas dobles
        row.monto ? formatCurrency(row.monto) : 'N/A',
        row.telefono || 'N/A',
        row.modo || 'N/A',
        row.idrespuesta || 'N/A',
        row.GLOSA_ESTADO || 'N/A'
      ];
      csvRows.push(values.join(','));
    });

    // Agregar el BOM al principio
    const bom = '\uFEFF';
    const blob = new Blob([bom + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });

    // Crear enlace de descarga
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Cd_Ejecutivo.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  useEffect(() => {
    if (userWallets) {
      setIsLoading(false);
    }
  }, [userWallets]);


  const formatDate = (dateString) => {
    if (!dateString || dateString === 'N/A') return 'N/A';
    const [date, time] = dateString.split('T');
    return time ? `${date} ${time}` : date; // Si tiene hora, combinar
  };

  // Configuración de las columnas para el DataGrid
  const columns = [
    {
      field: 'GLOSA_ESTADO',
      headerName: 'Tipificacion',
      width: 240
    },
    {
      field: 'fecha',
      headerName: 'Fecha gestión',
      width: 150,
      renderCell: (params) => <span>{formatDate(params.value) || 'N/A'}</span>
    },
    {
      field: 'feccomp',
      headerName: 'Fecha Compromiso',
      width: 140,
      renderCell: (params) => <span style={{ color: '#FF6150' }}>{formatDate(params.value) || 'N/A'}</span>
    },
    {
      field: 'Fecha_Agenda',
      headerName: 'Fecha Llamar',
      width: 150,
      renderCell: (params) => <span style={{ color: '#35bfbf' }}>{formatDate(params.value) || 'N/A'}</span>
    },
    {
      field: 'autorizaDate',
      headerName: 'Fecha Autorizo',
      width: 150,
      renderCell: (params) => <span style={{ color: '#9560DD' }}>{formatDate(params.value) || 'N/A'}</span>
    },
    {
      field: 'rut_cliente',
      headerName: 'Rut Cliente',
      width: 100
    },
    {
      field: 'glosageneral',
      headerName: 'Glosa',
      width: 300
    },
    {
      field: 'monto',
      headerName: 'Monto',
      width: 100,
      type: 'number',
      renderCell: (params) => <span style={{ color: '#f8aa4b' }}>{formatCurrency(params.value) || 'N/A'}</span>
    },
    {
      field: 'telefono',
      headerName: 'Teléfono',
      width: 100
    },
    {
      field: 'modo',
      headerName: 'Modo',
      width: 120
    }
  ];

  return (
    <Box>
      {/* Lista de Ejecutivos */}
      <Box sx={{ maxHeight: '350px', overflowY: 'auto', border: '1px solid #ddd', borderRadius: '8px', p: 2, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          EJECUTIVOS {activeWallet.dbName}
        </Typography>
        <List>
          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
              <CircularProgress sx={{ color: setColorBg[0] }} />
            </Box>
          ) : userWallets && Array.isArray(userWallets) && userWallets.length > 0 ? (
            userWallets.map(
              (wallet, index) =>
                wallet && (
                  <React.Fragment key={index}>
                    <ListItem
                      sx={{
                        bgcolor: wallet.ruteje === selectedExecutiveId ? '#D8E7EB' : '#ffffff', // Fondo diferenciado
                        borderRadius: '8px',
                        cursor: 'pointer'
                      }}
                      onClick={() => {
                        getcdAllExecutives({ ruteje: wallet.ruteje });
                        setSelectedExecutiveId(wallet.ruteje); // Guarda el ID del ejecutivo seleccionado
                        setselectedNameExecutive(wallet.NameUser || wallet.nombre)
                      }}
                    >
                      <ListItemAvatar>
                        <Avatar sx={{ background: setColorBg[0] }}>{wallet?.NameUser?.charAt(0) || wallet?.nombre?.charAt(0) || '?'}</Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={<span>{wallet?.NameUser || wallet?.nombre || 'Nombre no disponible'}</span>}
                        secondary={
                          <span>
                            RUT: <span style={{ color: '#f1523d' }}>{wallet?.ruteje || 'RUT no disponible'}</span>
                          </span>
                        }
                      />
                    </ListItem>
                    {index < userWallets.length - 1 && <Divider />}
                  </React.Fragment>
                )
            )
          ) : (
            <Typography variant="body2" color="textSecondary" align="center">
              No transaction history available.
            </Typography>
          )}
        </List>
      </Box>

      {/* Tabla de Resultados con DataGrid */}
      <Box sx={{ height: 400, width: '100%' }}>
        <Box sx={{ mt: 2, textAlign: 'left', fontSize: '20px' }}>
          <Typography sx={{ fontWeight: 'bold', color: setColorBg[1] }}>{selectedNameExecutive}</Typography>
        </Box>
        <DataGrid
          rows={(executiveData && Array.isArray(executiveData))
            ? executiveData.map((row, index) => ({ id: index, ...row }))
            : []} // Convertir los datos para el DataGrid
          columns={columns}
          loading={isTableLoading} // Mostrar indicador de carga

          pageSize={5} // Configuración de paginación
          pageSizeOptions={[25, 50, 100]} // Opciones de filas por página
          initialState={{
            pagination: {
              paginationModel: { pageSize: 25 }, // Página inicial con 25 filas
            },
          }}
          disableSelectionOnClick // Desactivar la selección de filas al hacer clic
          sx={{
            '& .MuiDataGrid-columnSeparator': {
              visibility: 'visible', // Asegurar que las separaciones sean visibles
              borderRight: '1px solid #ddd' // Línea vertical entre columnas
            },
            fontFamily: 'Nunito Sans, Arial, sans-serif', // Aplicar fuente a todo el DataGrid
            '& .MuiDataGrid-columnHeaders': {
              fontWeight: 'bold', // Fuente más gruesa en los encabezados
              fontSize: '14px', // Tamaño de texto en encabezados
              backgroundColor: '#f5f5f5' // Fondo en encabezados
            },
            '& .MuiDataGrid-cell': {
              fontSize: '13px', // Tamaño de texto en las celdas
              color: '#333', // Color del texto en las celdas
              fontWeight: '400',
              borderBottom: '1px solid #ddd'
            },
            '& .MuiDataGrid-footerContainer': {
              fontSize: '12px', // Fuente en la paginación
              fontWeight: 'normal'
            },

          }}
        />
      </Box>
      <Box sx={{ mt: 2, textAlign: 'right' }}>
        <Button variant="contained" color="primary" onClick={downloadCSV}>
          Descargar CSV
        </Button>
      </Box>


    </Box>
  );
}
