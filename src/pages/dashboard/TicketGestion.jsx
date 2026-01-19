import React, { useMemo } from 'react';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import { Collapse, Divider, Table, Button } from 'antd';
import { useCrmStore } from 'hooks/useCrmStore';

// ---------- helpers ----------
const prettyTitle = (key) => key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const buildDynamicColumns = (rows) => {
  if (!Array.isArray(rows) || rows.length === 0) return [];

  const keys = Object.keys(rows[0]);

  return keys.map((k) => ({
    title: prettyTitle(k),
    dataIndex: k,
    key: k,
    ellipsis: true,
    render: (value) => (value === null || value === undefined || value === '' ? '—' : String(value))
  }));
};

const withRowKey = (rows, prefix = 'row') =>
  (rows || []).map((r, i) => ({
    ...r,
    // Prioridad: ID > Folio > (RUT + Indice) > (Prefijo + Indice)
    key: r.id || r.folio || (r.RUT ? `${r.RUT.toString().replace(/-/g, '')}-${i}` : `${prefix}-${i}`)
  }));

const exportRowsToCSV = (rows, fileName = 'data.csv') => {
  if (!Array.isArray(rows) || rows.length === 0) {
    alert('No hay datos disponibles para descargar.');
    return;
  }

  const keys = Object.keys(rows[0]);

  const escape = (val) => {
    const s = val === null || val === undefined ? '' : String(val);
    // Escapar comillas
    const escaped = s.replace(/"/g, '""');
    // Si tiene coma/salto de línea, envolver en comillas
    return /[,"\n]/.test(escaped) ? `"${escaped}"` : escaped;
  };

  const header = keys.map(escape).join(',');
  const body = rows.map((row) => keys.map((k) => escape(row[k])).join(',')).join('\n');
  const csv = [header, body].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  link.click();
};

// ---------- component ----------
export const TicketGestion = () => {
  const { setColorBg, gestiones, boletas, boletasPagadas } = useCrmStore();

  // columnas dinámicas
  const boletasColumns = useMemo(() => buildDynamicColumns(boletas), [boletas]);
  const gestionesColumns = useMemo(() => buildDynamicColumns(gestiones), [gestiones]);
  const boletasPagadasColumns = useMemo(() => buildDynamicColumns(boletasPagadas), [boletasPagadas]);

  // data con key
  const boletasData = useMemo(() => withRowKey(boletas), [boletas]);
  const gestionesData = useMemo(() => withRowKey(gestiones), [gestiones]);
  const boletasPagadasData = useMemo(() => withRowKey(boletasPagadas), [boletasPagadas]);

  const borderColor = setColorBg?.[0] || '#1677ff';
  const btnBg = setColorBg?.[0] || '#1677ff';
  const btnText = setColorBg?.[3] || '#fff';

  return (
    <>
      {/* Boletas Deuda */}
      <Grid item xs={12} sm={6} md={6} lg={6}>
        <Box sx={{ minHeight: '100%', p: 1, bgcolor: 'background.paper', borderRadius: 2, boxShadow: 1 }}>
          <Divider orientation="left" style={{ color: '#344767' }}>
            Boletas Deuda
          </Divider>

          <Box border={0} borderRadius={1} p={1} mt={0.5}>
            <Collapse
              style={{ border: `2px solid ${borderColor}`, background: '#ffffff' }}
              items={[
                {
                  key: '1',
                  label: (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div>Todas las boletas del cliente</div>
                      <samp style={{ fontWeight: 800 }}>cantidad: {boletasData.length}</samp>
                    </div>
                  ),
                  children:
                    boletasData.length > 0 ? (
                      <>
                        <Table

                          columns={boletasColumns}
                          dataSource={boletasData}
                          pagination={{ pageSize: 5 }}
                          scroll={{ x: 'max-content' }}
                        />

                        <Button style={{ background: btnBg, color: btnText }} onClick={() => exportRowsToCSV(boletas, 'Boletas_Deuda.csv')}>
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

      {/* Gestiones */}
      <Grid item xs={12} sm={6} md={6} lg={6}>
        <Box sx={{ minHeight: '100%', p: 1, bgcolor: 'background.paper', borderRadius: 2, boxShadow: 1 }}>
          <Divider orientation="left" style={{ color: '#344767' }}>
            Gestiones
          </Divider>

          <Box border={0} borderRadius={1} p={1} mt={0.5}>
            <Collapse
              style={{ border: `2px solid ${borderColor}`, background: '#ffffff' }}
              items={[
                {
                  key: '1',
                  label: (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div>Visualizar gestiones realizadas</div>
                      <samp style={{ fontWeight: 800 }}>cantidad: {gestionesData.length}</samp>
                    </div>
                  ),
                  children:
                    gestionesData.length > 0 ? (
                      <Table
                        
                        columns={gestionesColumns}
                        dataSource={gestionesData}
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

      {/* Boletas Pagadas */}
      <Grid item xs={12} sm={6} md={6} lg={6}>
        <Box sx={{ minHeight: '100%', p: 1, bgcolor: 'background.paper', borderRadius: 2, boxShadow: 1 }}>
          <Divider orientation="left" style={{ color: '#344767' }}>
            Boletas Pagadas
          </Divider>

          <Box border={0} borderRadius={1} p={1} mt={0.5}>
            <Collapse
              style={{ border: `2px solid ${borderColor}`, background: '#ffffff' }}
              items={[
                {
                  key: '1',
                  label: (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div>Todas las boletas pagadas del cliente</div>
                      <samp style={{ fontWeight: 800 }}>Cantidad: {boletasPagadasData.length}</samp>
                    </div>
                  ),
                  children:
                    boletasPagadasData.length > 0 ? (
                      <>
                        <Table
                          rowKey={(_, index) => index}
                          columns={boletasPagadasColumns}
                          dataSource={boletasPagadasData}
                          pagination={{ pageSize: 5 }}
                          scroll={{ x: 'max-content' }}
                        />

                        <Button
                          style={{ background: btnBg, color: btnText }}
                          onClick={() => exportRowsToCSV(boletasPagadas, 'Boletas_Pagadas.csv')}
                        >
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
