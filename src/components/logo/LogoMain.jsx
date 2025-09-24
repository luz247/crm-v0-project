// material-ui
import { useTheme } from '@mui/material/styles';
import { useMediaQuery } from '@mui/system';
import k3 from '../../assets/images/icons/k3.png';

/**
 * if you want to use image instead of <svg> uncomment following.
 *
 * import logoDark from 'assets/images/logo-dark.svg';
 * import logo from 'assets/images/logo.svg';
 *
 */

// ==============================|| LOGO SVG ||============================== //

const Logo = () => {
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px'// Reducimos el espacio en pantallas pequeñas
      }}
    >
      <img 
        src={k3} 
        alt="K3 Logo" 
        width={isSmallScreen ? '180' : '180'} 
        height={isSmallScreen ? '45' : '45'} 
      />
    </div>
  );
};

export default Logo;

