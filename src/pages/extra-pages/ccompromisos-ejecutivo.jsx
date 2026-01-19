import { Box, CircularProgress, Typography, List, ListItem, Button } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { getColumns } from 'helpers/useTable';
import { getColumnsCompromisoRoto } from 'helpers/useTablePagos';
import { formatCurrency, formatFecha } from 'helpers/validators';
import { useCrmStore } from 'hooks/useCrmStore';
import React, { useEffect, useState } from 'react';

export default function CompormisoRotoEjecutivo() {
  const {
    compromisos,
    getGestionesCompromisoRoto,
    gestionesCompromisoRoto,
    boletasDeuda,
    boletasPagadas,
    getBoletasDeuda,
    getBoletasPagadas,
    activeWallet
  } = useCrmStore();
  const [loading, setLoading] = useState(true);
  const [ultimaGestion, setUltimaGestion] = useState([]);
  const [columns, setColumns] = useState([]);
  const [rows, setRows] = useState([]);
  const [listLoading, setListLoading] = useState(false); // Nuevo estado para controlar el loading de la lista

  useEffect(() => {
    if (compromisos && compromisos.length > 0) {
      setLoading(false);
    }
    if (gestionesCompromisoRoto && gestionesCompromisoRoto.length > 0) {
      setUltimaGestion(
        gestionesCompromisoRoto &&
          gestionesCompromisoRoto.reduce((max, current) => {
            const currentFecha = new Date(current.fecha);
            const maxFecha = max ? new Date(max.fecha) : new Date(0);
            return currentFecha > maxFecha ? current : max;
          }, null)
      );

      setRows(
        gestionesCompromisoRoto && gestionesCompromisoRoto.length > 0
          ? gestionesCompromisoRoto.map((boleta, index) => ({
              id: index,
              ...boleta
            }))
          : [] // En caso de que no haya datos, inicializa con un array vacío
      );
      setListLoading(false);
    }
  }, [gestionesCompromisoRoto, compromisos]);

  useEffect(() => {
    if (activeWallet?.name) {
      console.log(boletasDeuda);

      const transformedColumns = getColumnsCompromisoRoto('gestiones').map((col) => ({
        field: col.dataIndex,
        headerName: col.title,
        flex: 1
      }));
      setColumns(transformedColumns);
    }
  }, [gestionesCompromisoRoto]);

  const handleClientClick = async (rutCliente) => {
    setListLoading(true); // Mostrar el loading antes de iniciar la carga
    getGestionesCompromisoRoto({ rut: rutCliente, dbwallet: activeWallet.name });
    getBoletasDeuda({ tipo: activeWallet.name, rut: rutCliente });
    if (activeWallet.name != 'acsa') {
      getBoletasPagadas({ tipo: activeWallet.name, rut: rutCliente });
    }
  };

  const handleDownloadcompromisos = () => {
    if (compromisos.length === 0) {
      alert('No hay datos de compromisos para descargar.');
      return;
    }

    const SEPARATOR = ';';

    // Escapa correctamente cada valor para CSV
    const escapeCSV = (value) => {
      if (value === null || value === undefined) return '';

      const str = String(value).replace(/"/g, '""'); // escapa comillas dobles

      // Si trae separador, comillas o saltos de línea => envolver en comillas
      if (str.includes('"') || str.includes(SEPARATOR) || str.includes('\n') || str.includes('\r')) {
        return `"${str}"`;
      }

      return str;
    };

    const csvRows = [];

    // Claves originales del objeto
    const dataKeys = Object.keys(compromisos[0]);

    // Encabezados (Estado, Días Vencido + resto de columnas)
    const headers = ['Estado', 'Días Vencido', ...dataKeys];
    csvRows.push(headers.map(escapeCSV).join(SEPARATOR));

    compromisos.forEach((item) => {
      const currentDate = new Date();
      currentDate.setHours(0, 0, 0, 0);

      const fechaCompromiso = item.feccomp ? new Date(item.feccomp) : null;
      if (fechaCompromiso) fechaCompromiso.setHours(0, 0, 0, 0);

      const fechaGestionAutorizo = item.fechaGestionAutorizo ? new Date(item.fechaGestionAutorizo.split('T')[0]) : null;

      const fechaAgenda = item.Fecha_Agenda ? new Date(item.Fecha_Agenda.split('T')[0]) : null;

      const fechas = [fechaCompromiso, fechaGestionAutorizo, fechaAgenda].filter((fecha) => fecha !== null);

      const fechaRelevante = fechas.length > 0 ? new Date(Math.min(...fechas.map((fecha) => fecha.getTime()))) : null;

      const diasVencido = fechaRelevante !== null ? Math.ceil((fechaRelevante - currentDate) / (1000 * 60 * 60 * 24)) : 'N/A';

      const estado = diasVencido !== 'N/A' && diasVencido >= 0 ? 'Vigente' : 'Vencido';

      const values = [estado, diasVencido, ...dataKeys.map((key) => item[key] ?? '')];

      csvRows.push(values.map(escapeCSV).join(SEPARATOR));
    });

    // Agregamos BOM para que Excel lea bien UTF-8
    const csvString = '\uFEFF' + csvRows.join('\r\n');

    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `compromisos_${activeWallet?.name || 'data'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      {/* Lista de clientes */}
      <Box sx={{ border: '1px solid #ddd', borderRadius: '8px', p: 2, mb: 4, height: '400px' }}>
        {loading ? (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '100%'
            }}
          >
            <CircularProgress />
          </Box>
        ) : compromisos && compromisos.length > 0 ? (
          <>
            <DataGrid
              rows={compromisos.map((item, index) => {
                const currentDate = new Date();
                currentDate.setHours(0, 0, 0, 0);

                const fechaCompromiso = item.feccomp ? new Date(item.feccomp) : null;
                if (fechaCompromiso) fechaCompromiso.setHours(0, 0, 0, 0);

                const fechaGestionAutorizo = item.fechaGestionAutorizo ? new Date(item.fechaGestionAutorizo.split('T')[0]) : null;

                const fechaAgenda = item.Fecha_Agenda ? new Date(item.Fecha_Agenda.split('T')[0]) : null;

                const fechas = [fechaCompromiso, fechaGestionAutorizo, fechaAgenda].filter((fecha) => fecha !== null);

                const fechaRelevante = fechas.length > 0 ? new Date(Math.min(...fechas.map((fecha) => fecha.getTime()))) : null;

                const diasVencido = fechaRelevante !== null ? Math.ceil((fechaRelevante - currentDate) / (1000 * 60 * 60 * 24)) : null;

                const active = diasVencido !== null && diasVencido >= 0 ? 'Vigente' : 'Vencido';

                return {
                  id: index,
                  active,
                  diasVencido,
                  monto: formatCurrency(item.monto) || 'N/A',
                  rut_cliente: item.rut_cliente || item.rut || 'N/A',
                  fechaGestion: formatFecha(item.fechaGestion) || 'N/A',
                  feccomp: item.feccomp || 'N/A',
                  Fecha_Agenda: formatFecha(item.Fecha_Agenda) || 'N/A',
                  fechaGestionAutorizo: formatFecha(item.fechaGestionAutorizo) || 'N/A',
                  fecha_gestion: item.fecha || 'N/A'
                };
              })}
              columns={[
                {
                  field: 'active',
                  headerName: 'Estado',
                  flex: 1,
                  renderCell: (params) => (
                    <span
                      style={{
                        color: params.value === 'Vigente' ? 'green' : 'red',
                        fontWeight: 'bold'
                      }}
                    >
                      {params.value}
                    </span>
                  )
                },
                {
                  field: 'diasVencido',
                  headerName: 'Días Vencido',
                  flex: 1,
                  renderCell: (params) => (
                    <span
                      style={{
                        color: params.value >= 0 ? 'green' : 'red',
                        fontWeight: 'bold'
                      }}
                    >
                      {params.value !== null ? params.value : 'N/A'}
                    </span>
                  )
                },
                {
                  field: 'monto',
                  headerName: 'Monto',
                  flex: 1,
                  renderCell: (params) => (
                    <span
                      style={{
                        color: 'orange'
                      }}
                    >
                      {params.value || 'N/A'}
                    </span>
                  )
                },
                {
                  field: 'feccomp',
                  headerName: 'Fecha Compromiso',
                  flex: 1,
                  renderCell: (params) => (
                    <span
                      style={{
                        color: 'red'
                      }}
                    >
                      {params.value || 'N/A'}
                    </span>
                  )
                },
                {
                  field: 'Fecha_Agenda',
                  headerName: 'Fecha Llamar',
                  flex: 1,
                  renderCell: (params) => (
                    <span
                      style={{
                        color: 'teal'
                      }}
                    >
                      {params.value || 'N/A'}
                    </span>
                  )
                },
                {
                  field: 'fechaGestionAutorizo',
                  headerName: 'Fecha Autorizo',
                  flex: 1,
                  renderCell: (params) => (
                    <span
                      style={{
                        color: 'purple'
                      }}
                    >
                      {params.value || 'N/A'}
                    </span>
                  )
                },
                { field: 'rut_cliente', headerName: 'RUT', flex: 1 },
                { field: 'fecha_gestion', headerName: 'Fecha Gestion', flex: 1 }

              ]}
              pageSize={5}
              rowsPerPageOptions={[5, 10, 20]}
              onRowClick={(params) => handleClientClick(params.row.rut_cliente)}
              sx={{
                '& .MuiDataGrid-columnHeaders': {
                  backgroundColor: '#f5f5f5',
                  fontWeight: 'bold'
                },
                '& .MuiDataGrid-cell': {
                  fontSize: '13px',
                  borderBottom: '1px solid #ddd'
                }
              }}
            />
          </>
        ) : (
          <Typography variant="body1" color="textSecondary">
            No se encontraron datos.
          </Typography>
        )}
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}></Box>

      <Box sx={{ display: 'flex', width: '100%' }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: '#04445c', flex: '1' }}>
          HISTORIAL GESTION
        </Typography>
        <Typography
          variant="h6"
          gutterBottom
          sx={{ fontWeight: 'bold', color: '#04445c', flex: '1', border: '1px solid #67c23a', padding: '10px', background: '#67c23a1a' }}
        >
          Última Gestión:
          {ultimaGestion && ultimaGestion.fecha ? ` ${formatFecha(ultimaGestion.fecha)} - ${ultimaGestion.GLOSA_ESTADO}` : 'N/A'}
        </Typography>
      </Box>

      {/* Lista de gestionesCompromisoRoto */}
      <Box
        sx={{
          maxHeight: '250px',
          overflowY: 'auto',
          border: '1px solid #ddd',
          borderRadius: '8px',
          p: 2,
          mb: 4
        }}
      >
        {listLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
            <CircularProgress />
          </Box>
        ) : rows.length > 0 ? (
          <List>
            {/* Encabezado dinámico basado en las claves del primer objeto */}
            <ListItem
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                fontWeight: 'bold',
                borderBottom: '2px solid #ddd',
                mb: 1,
                background: '#f3f4f6',
                color: '#64748b'
              }}
            >
              {Object.keys(gestionesCompromisoRoto[0]).map((key, index) => (
                <Typography
                  key={index}
                  sx={{
                    flex: 1,
                    minWidth: '120px',
                    textAlign: 'center',
                    fontWeight: 'bold'
                  }}
                >
                  {key.replace(/_/g, ' ').toUpperCase()}
                </Typography>
              ))}
            </ListItem>

            {/* Filas dinámicas */}
            {gestionesCompromisoRoto.map((row, rowIndex) => {
              const fechas = [row.feccomp, row.autorizaDate, row.Fecha_Agenda].filter(Boolean);
              const fechaMasReciente = fechas.length > 0 ? new Date(Math.max(...fechas.map((f) => new Date(f)))) : null;

              return (
                <ListItem
                  key={rowIndex}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderBottom: '1px solid #eee',
                    mb: 1,
                    p: 1,
                    backgroundColor: fechaMasReciente ? '#e0f7fa' : 'inherit'
                  }}
                >
                  {Object.entries(row).map(([key, value], idx) => (
                    <Typography
                      key={idx}
                      sx={{
                        flex: 1,
                        minWidth: '120px',
                        textAlign: 'center'
                      }}
                    >
                      {key.toLowerCase().includes('fecha') && value
                        ? formatFecha(value)
                        : typeof value === 'number' && key.toLowerCase().includes('monto')
                          ? formatCurrency(value)
                          : value || 'N/A'}
                    </Typography>
                  ))}
                </ListItem>
              );
            })}
          </List>
        ) : (
          <Typography variant="body1" color="textSecondary">
            No se encontraron gestionesCompromisoRoto.
          </Typography>
        )}
      </Box>

      <Box
        sx={{
          maxWidth: '100%',
          display: 'flex',
          gap: 2,
          justifyContent: 'space-between',
          overflowX: 'hidden' // Evita el desbordamiento horizontal
        }}
      >
        {/* Lista de Boletas Pagadas */}
        <Box
          sx={{
            flex: 1,
            maxWidth: '50%', // Asegura que no se desborde horizontalmente
            border: '1px solid #ddd',
            borderRadius: '8px',
            p: 2,
            maxHeight: '250px',
            overflowY: 'auto' // Scroll vertical
          }}
        >
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: '#04445c' }}>
            HISTORIAL BOLETAS PAGADAS
          </Typography>
          {listLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', overflowX: 'scroll' }}>
              <CircularProgress />
            </Box>
          ) : boletasPagadas && boletasPagadas.length > 0 ? (
            <List>
              {/* Encabezado de columnas */}
              <ListItem sx={{ background: '#f3f4f6', fontWeight: 'bold', borderBottom: '2px solid #ddd' }}>
                <Typography sx={{ flex: 1, textAlign: 'center' }}>Rut</Typography>
                <Typography sx={{ flex: 1, textAlign: 'center' }}>Emisión</Typography>
                <Typography sx={{ flex: 1, textAlign: 'center' }}>Vencimiento</Typography>
                <Typography sx={{ flex: 1, textAlign: 'center' }}>Monto</Typography>
                <Typography sx={{ flex: 1, textAlign: 'center' }}>Fecha Pago</Typography>
                <Typography sx={{ flex: 1, textAlign: 'center' }}>Folio</Typography>
              </ListItem>
              {/* Datos */}
              {boletasPagadas.map((boleta, index) => (
                <ListItem key={index} sx={{ borderBottom: '1px solid #eee', mb: 1, p: 1 }}>
                  <Typography sx={{ flex: 1, textAlign: 'center', fontWeight: 'bold' }}>{boleta.Rut}</Typography>
                  <Typography sx={{ flex: 1, textAlign: 'center' }}>{boleta.document_issue_date}</Typography>
                  <Typography sx={{ flex: 1, textAlign: 'center' }}>{boleta.document_expiration_date}</Typography>
                  <Typography sx={{ flex: 1, textAlign: 'center', fontWeight: 'bold' }}>{formatCurrency(boleta.Monto_rut)}</Typography>
                  <Typography sx={{ flex: 1, textAlign: 'center' }}>{boleta.FECHA_PAGO}</Typography>
                  <Typography sx={{ flex: 1, textAlign: 'center' }}>{boleta.FOLIO}</Typography>
                </ListItem>
              ))}
            </List>
          ) : (
            <Typography variant="body1" color="textSecondary">
              No se encontraron boletas pagadas.
            </Typography>
          )}
        </Box>

        {/* Lista de Boletas Deuda */}
        <Box
          sx={{
            flex: 1,
            maxWidth: '50%', // Asegura que no se desborde horizontalmente
            border: '1px solid #ddd',
            borderRadius: '8px',
            p: 2,
            maxHeight: '250px',
            overflowY: 'auto' // Scroll vertical
          }}
        >
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: '#04445c' }}>
            HISTORIAL BOLETAS DEUDA
          </Typography>

          {listLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
              <CircularProgress />
            </Box>
          ) : boletasDeuda && boletasDeuda.length > 0 ? (
            <List>
              {/* Encabezados dinámicos */}
              <ListItem sx={{ background: '#f3f4f6', fontWeight: 'bold', borderBottom: '2px solid #ddd' }}>
                {Object.keys(boletasDeuda[0]).map((key) => (
                  <Typography
                    key={key}
                    sx={{
                      flex: 1,
                      minWidth: '120px', // Espacio mínimo por columna
                      textAlign: 'center',
                      fontWeight: 'bold'
                    }}
                  >
                    {key.replace(/_/g, ' ').toUpperCase()}
                  </Typography>
                ))}
              </ListItem>

              {/* Filas dinámicas */}
              {boletasDeuda.map((boleta, index) => (
                <ListItem key={index} sx={{ borderBottom: '1px solid #eee', mb: 1, p: 1 }}>
                  {Object.entries(boleta).map(([key, value], idx) => (
                    <Typography
                      key={idx}
                      sx={{
                        flex: 1,
                        minWidth: '120px',
                        textAlign: 'center'
                      }}
                    >
                      {typeof value === 'number' && key.toLowerCase().includes('monto') ? formatCurrency(value) : value}
                    </Typography>
                  ))}
                </ListItem>
              ))}
            </List>
          ) : (
            <Typography variant="body1" color="textSecondary">
              No se encontraron boletas en deuda.
            </Typography>
          )}
        </Box>
      </Box>

      <div style={{ display: 'flex', padding: '10px', alignItems: 'center' }}>
        <Typography>Descargar todos los Compromisos Rotos</Typography>
        <Button onClick={handleDownloadcompromisos} variant="contained" color="primary">
          Descargar
        </Button>
      </div>
    </>
  );
}
