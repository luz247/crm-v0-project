// material-ui
import useMediaQuery from '@mui/material/useMediaQuery';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Box from '@mui/material/Box';
import acsa from '../../../../assets/images/wallets/acsa.png';
import avo from '../../../../assets/images/wallets/avo.png';
import global from '../../../../assets/images/wallets/global.png';
import svia from '../../../../assets/images/wallets/sv.jpg';
import pass from '../../../../assets/images/wallets/logoPass.jpg';


// project import
import Search from './Search';
import Profile from './Profile';
import Notification from './Notification';
import MobileSection from './MobileSection';

// project import
import { GithubOutlined } from '@ant-design/icons';
import { useCrmStore } from 'hooks/useCrmStore';

// ==============================|| HEADER - CONTENT ||============================== //

 const  HeaderContent=()=> {
  const downLG = useMediaQuery((theme) => theme.breakpoints.down('lg'));

  const {activeWallet} = useCrmStore();

  const getLogo = (walletName) => {
    switch (walletName.toLowerCase()) {
      case 'acsa':
        return acsa;
      case 'avo':
        return avo;
      case 'global':
        return global;
      case 'svia':
        return svia;
      case 'pass':
        return pass;
      default:
        return null; // O un logo por defecto si no hay coincidencia
    }
  };

  return (
    <>
      {!downLG && <Search />}
      {downLG && <Box sx={{ width: '100%', ml: 1 }} />}
      <IconButton
        component={Link}
        href="https://github.com/codedthemes/mantis-free-react-admin-template"
        target="_blank"
        disableRipple
        color="secondary"
        title="Download Free Version"
        sx={{ 
          color: 'text.primary', 
          mr: 2 // Ajusta el valor para aumentar o disminuir la separación
        }}
      >
        <img src={getLogo(activeWallet.name)}  alt="ACSA" style={{ width: 90, height: 50 }} /> {/* Ajusta el tamaño aquí */}
      </IconButton>

      <Notification />
      {!downLG && <Profile />}
      {downLG && <MobileSection />}
    </>
  );
}

export default HeaderContent