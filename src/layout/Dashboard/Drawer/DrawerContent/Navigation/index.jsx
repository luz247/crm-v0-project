// material-ui
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

// project import
import NavGroup from './NavGroup';
import menuItem from 'menu-items';
import menuItemSuper from 'menu-supervisor';
import { useAuthStore } from 'hooks/useAuthStore';

// ==============================|| DRAWER CONTENT - NAVIGATION ||============================== //

export default function Navigation() {
  const { user } = useAuthStore();

  // Decide el menú basado en el rol del usuario
  const menuToLoad = [2, 11, 1, 15].includes(Number(user?.idRol)) ? menuItemSuper : menuItem;

  // Renderiza los grupos de navegación
  const navGroups = menuToLoad.items.map((item) => {
    switch (item.type) {
      case 'group':
        return <NavGroup key={item.id} item={item} />;
      default:
        return (
          <Typography key={item.id} variant="h6" color="error" align="center">
            Fix - Navigation Group
          </Typography>
        );
    }
  });

  return <Box sx={{ pt: 2 }}>{navGroups}</Box>;
}
