import React from 'react';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import { Collapse, Divider, Table } from 'antd';
import { useCrmStore } from 'hooks/useCrmStore';

import { Button } from 'antd';
import { getColumns } from 'helpers/useTable';
import { getColumnsCompromisoRoto } from 'helpers/useTablePagos';
import { sortTicketsByDate } from 'helpers/validators';
export const TicketGestion = () => {
  const { setColorBg, gestiones, boletas, activeWallet, boletasPagadas, dicom } = useCrmStore();

  const exportToCSV = () => {
    if (!boletas || boletas.length === 0) {
      alert('No hay boletas disponibles para descargar.');
      return;
    }

    const csvData = [];
    const headers = getColumns(activeWallet.name).map((col) => col.title); // Obtener los títulos de las columnas

    csvData.push(headers.join(',')); // Unir las cabeceras con comas

    boletas.forEach((row) => {
      const rowData = getColumns(activeWallet.name).map((col) => row[col.dataIndex] || ''); // Manejar valores nulos
      csvData.push(rowData.join(','));
    });

    // Convertir a Blob y descargar el archivo
    const csvBlob = new Blob([csvData.join('\n')], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(csvBlob);
    link.download = 'Boletas.csv';
    link.click();
  };
  const getDateField = (company) => {
    switch (company) {
      case "global":
        return "fecha_emi";
      case "acsa":
        return "fecha_doc";
      case "avo":
        return "fechafacturacion";
      case "avn":
        return "fec_emi";
      case "svia":
        return "fec_emi";
      default:
        return "fecha";
    }
  };


  const mergedBoletas = boletas && boletas.map((boleta) => {
    if (activeWallet.name === 'svia') {
      const existeEnDicom = dicom && dicom.some((d) => d.folio === boleta.folio);
      return {
        ...boleta,
        dicom: existeEnDicom ? 'Sí' : 'No',
      };
    }
    return boleta;
  });
  
  const boletasOrdenadas = mergedBoletas ? sortTicketsByDate(mergedBoletas, getDateField(activeWallet.name)) : [];

  return (
    <>
      <Grid item xs={12} sm={6} md={6} lg={6}>
        <Box sx={{ minHeight: '100%', p: 1, bgcolor: 'background.paper', borderRadius: 2, boxShadow: 1 }}>
          <Divider orientation="left" style={{ color: '#344767' }}>
            Boletas Deuda
          </Divider>
          <Box border={0} borderRadius={1} p={1} mt={0.5}>
            <Collapse
              style={{ border: `2px solid ${setColorBg[0]}`, background: '#ffffff' }}
              items={[
                {
                  key: '1',
                  label: (
                    <div style={{ display: 'flex', justifyContent:'space-between' }}>
                      <div>Todos las boletas del cliente </div>
                      <samp style={{fontWeight:800}}> cantidad: {boletas && boletas.length}</samp>
                    </div>
                  ),
                  children:
                    boletas && boletas.length > 0 ? (
                      <>
                        <Table
                          columns={getColumns(activeWallet.name)}
                          dataSource={boletasOrdenadas}
                          pagination={{ pageSize: 5 }}
                          scroll={{ x: 'max-content' }}
                        />
 
                        <Button style={{ background: setColorBg[0], color: setColorBg[3] }} onClick={exportToCSV}>
                          Descargar CSV
                        </Button>
                      </>
                    ) : (
                      <p style={{ textAlign: 'center', color: '#888' }}>No hay boletas disponibles.</p>
                    )
                }
              ]}
            />
          </Box>
        </Box>
      </Grid>
      <Grid item xs={12} sm={6} md={6} lg={6}>
        <Box sx={{ minHeight: '100%', p: 1, bgcolor: 'background.paper', borderRadius: 2, boxShadow: 1 }}>
          <Divider orientation="left" style={{ color: '#344767' }}>
            Gestiones
          </Divider>
          <Box border={0} borderRadius={1} p={1} mt={0.5}>
            <Collapse
              style={{ border: `2px solid ${setColorBg[0]}`, background: '#ffffff' }}
              items={[
                {
                  key: '1',
                  label: (
                    <div style={{ display: 'flex', justifyContent:'space-between' }}>
                      <div>isualizar gestiones Realizadas</div>
                      <samp style={{fontWeight:800}}> cantidad: {gestiones && gestiones.length}</samp>
                    </div>
                  ),
                  children:
                    gestiones && gestiones.length > 0 ? (
                      <Table
                        columns={getColumns('gestiones')}
                        dataSource={(gestiones || []).map((gestion, index) => ({
                          key: index,
                          ...gestion
                        }))}
                        pagination={{ pageSize: 5 }}
                        scroll={{ x: 'max-content' }}
                      />
                    ) : (
                      <p style={{ textAlign: 'center', color: '#888' }}>No hay gestiones disponibles.</p>
                    )
                }
              ]}
            />
          </Box>
        </Box>
      </Grid>
      <Grid item xs={12} sm={6} md={6} lg={6}>
        <Box sx={{ minHeight: '100%', p: 1, bgcolor: 'background.paper', borderRadius: 2, boxShadow: 1 }}>
          <Divider orientation="left" style={{ color: '#344767' }}>
            Boletas Pagadas
          </Divider>
          <Box border={0} borderRadius={1} p={1} mt={0.5}>
            <Collapse
              style={{ border: `2px solid ${setColorBg[0]}`, background: '#ffffff' }}
              items={[
                {
                  key: '1',
                  label: (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div>Todos las boletas pagados del cliente  </div>
                      <samp style={{ fontWeight: 800 }}> Cantidad: {boletasPagadas && boletasPagadas.length}</samp>
                    </div>
                  ),
                  children:
                    boletasPagadas && boletasPagadas.length > 0 ? (
                      <>
                        <Table
                          columns={getColumnsCompromisoRoto(activeWallet.name)}
                          dataSource={(boletasPagadas || []).map((gestion, index) => ({
                            key: index,
                            ...gestion
                          }))}
                          pagination={{ pageSize: 5 }}
                          scroll={{ x: 'max-content' }}
                        />

                        <Button style={{ background: setColorBg[0], color: setColorBg[3] }} onClick={exportToCSV}>
                          Descargar CSV
                        </Button>
                      </>
                    ) : (
                      <p style={{ textAlign: 'center', color: '#888' }}>No hay boletas disponibles.</p>
                    )
                }
              ]}
            />
          </Box>
        </Box>
      </Grid>
    </>
  );
};
