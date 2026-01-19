// material-ui
import useMediaQuery from '@mui/material/useMediaQuery';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Box from '@mui/material/Box';
import acsa from '../../../../assets/images/wallets/acsa.png';
import wrete from '../../../../assets/images/wallets/wom.jpg';
import wmovil from '../../../../assets/images/wallets/wom.jpg';
import wfibra from '../../../../assets/images/wallets/wom.jpg';
import natura from '../../../../assets/images/wallets/natura.png';
import svia from '../../../../assets/images/wallets/sv.jpg';
import avo from '../../../../assets/images/wallets/avo.png';
import belcorp from '../../../../assets/images/wallets/belcorp.png';


// project import
import Search from './Search';
import Profile from './Profile';
import Notification from './Notification';
import MobileSection from './MobileSection';

// project import
import { GithubOutlined } from '@ant-design/icons';
import { useCrmStore } from 'hooks/useCrmStore';

// ==============================|| HEADER - CONTENT ||============================== //

const HeaderContent = () => {
  const downLG = useMediaQuery((theme) => theme.breakpoints.down('lg'));

  const { activeWallet } = useCrmStore();

  const getLogo = (walletName) => {


    switch (walletName.toLowerCase()) {
      case 'acsa':
        return acsa;
      case 'wrete':
        return wrete;
      case 'wfibra':
        return wfibra;
      case 'wmovil':
        return wmovil;
      case 'natura':
        return natura;
      case 'svia':
        return svia;
      case 'avo':
        return avo;
      case 'belcorp':
        return belcorp;
      default:
        return null; // O un logo por defecto si no hay coincidencia
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        width: '100%'
      }}
    >
      {/* IZQUIERDA: SEARCH */}
      {!downLG ? (
        <Box sx={{ minWidth: 260 }}>
          <Search />
        </Box>
      ) : (
        <Box sx={{ width: '100%', ml: 1 }} />
      )}

      {/* CENTRO: SOLO NOMBRE CARTERA */}
      {['WRETE', 'WFIBRA', 'WMOVIL'].includes(activeWallet?.dbName) && (
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            justifyContent: 'center'
          }}
        >
          <Box
            sx={{
              px: 2,
              py: 0.5,
              borderRadius: 1,
              bgcolor: '#f3e8ff', // Morado claro
              color: '#6b21a8',   // Morado oscuro
              fontWeight: 700,
              fontSize: 13,
              textTransform: 'uppercase',
              whiteSpace: 'nowrap'
            }}
          >
            {activeWallet.NameWallet}
          </Box>
        </Box>
      )}

      {/* DERECHA: LOGO + NOTIFICACIONES + PERFIL */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          ml: 'auto',
          gap: 1.5
        }}
      >
        {/* LOGO */}
        {activeWallet?.dbName && (
          <img
            src={getLogo(activeWallet.dbName)}
            alt={activeWallet.dbName}
            style={{
              height: 50,
              objectFit: 'fill'
            }}
          />
        )}

        <Notification />
        {!downLG && <Profile />}
        {downLG && <MobileSection />}
      </Box>
    </Box>
  );

};

export default HeaderContent;
