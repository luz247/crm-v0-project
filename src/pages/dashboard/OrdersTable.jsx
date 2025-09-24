import PropTypes from 'prop-types';
// material-ui
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { Phone, Email, Sms } from '@mui/icons-material';
import InfoIcon from '@mui/icons-material/Info';
import Swal from 'sweetalert2';
// third-party
import { NumericFormat } from 'react-number-format';
import Button from '@mui/material/Button';
// project import
import Dot from 'components/@extended/Dot';
import { useCrmStore } from 'hooks/useCrmStore';









const headCells = [
  { id: 'GLOSA_ESTADO', align: 'left', label: 'Tipificacion' },
  { id: 'rutcliente', align: 'left', label: 'rut cliente' },
  { id: 'accion', align: 'left', label: 'Accion' },
];

// ==============================|| ORDER TABLE - HEADER ||============================== //

function OrderTableHead({ order, orderBy }) {
  return (
    <TableHead>
      <TableRow>
        {headCells.map((headCell) => (
          <TableCell key={headCell.id} align={headCell.align}>
            {headCell.label}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}

function OrderStatus({ status }) {
  let color;
  let title;

  switch (status) {
    case 0:
      color = 'warning';
      title = 'Pending';
      break;
    case 1:
      color = 'success';
      title = 'Approved';
      break;
    case 2:
      color = 'error';
      title = 'Rejected';
      break;
    default:
      color = 'primary';
      title = 'None';
  }

  return (
    <Stack direction="row" spacing={1} alignItems="center">
      <Dot color={color} />
      <Typography>{title}</Typography>
    </Stack>
  );
}

// ==============================|| ORDER TABLE ||============================== //

export default function OrderTable() {

  const { historialCd, setColorBg } = useCrmStore();

  const handleInfoClick = (row) => {
    Swal.fire({
      title: 'Informacion Gestion',
      html: `
        <div style="text-align: left;">
            <p><strong>Fecha Gestion:</strong> ${row.fecha || 'N/A'}</p>
            <p><strong>Rut Cliente:</strong> ${row.rutgeneral || 'N/A'}</p>
            <p><strong>Teléfono:</strong> ${row.telefono || 'N/A'}</p>
            <p><strong>Modo:</strong> ${row.glosageneral || 'N/A'}</p>
        </div>
       
      `,
      icon: 'info',
      confirmButtonText: 'Cerrar',
    });
  };

  return (
    <Box>
      <TableContainer
        sx={{
          width: '100%',
          overflowX: 'auto',
          position: 'relative',
          display: 'block',
          maxWidth: '100%',
          '& td, & th': { whiteSpace: 'nowrap' },
        }}
      >
        <Table aria-labelledby="tableTitle">
          <OrderTableHead order="asc" orderBy="rutgeneral" />
          <TableBody>
            {historialCd && historialCd.length > 0 && historialCd.map((row, index) => (
              <TableRow
                hover
                key={row.rutgeneral || index}
                sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
              >
                <TableCell style={{fontSize:'12px'}}>{row.GLOSA_ESTADO}</TableCell>
                <TableCell style={{fontSize:'12px'}}>{row.rutgeneral}</TableCell>
                <TableCell style={{ display: 'flex', justifyContent: 'space-around' }}>
                  <InfoIcon
                    fontSize="small"
                    titleAccess="Información"
                    style={{ cursor: 'pointer', color: "#ff4d4f", fontFamily: "Open Sans" }}
                    onClick={() => handleInfoClick(row)}
                  />
                  <Phone
                    fontSize="small"
                    titleAccess="Teléfono"
                    style={{ cursor: 'pointer', color:"#52c41a"}}
                  />
                  <Email
                    fontSize="small"
                    titleAccess="Correo"
                    style={{ cursor: 'pointer', color:"#ffd14" }}
                  />
                  <Sms
                    fontSize="small"
                    titleAccess="SMS"
                    style={{ cursor: 'pointer', color:"#52c41a"}}
                  />
                  <Button
                    variant="contained"
                    size="small"
                    color="primary"
                    onClick={() => handleGestionarClick(row)}
                  > Gestionar</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

OrderTableHead.propTypes = { order: PropTypes.any, orderBy: PropTypes.string };

OrderStatus.propTypes = { status: PropTypes.number };
