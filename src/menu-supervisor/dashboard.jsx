import { DashboardOutlined } from '@ant-design/icons';
import { CalendarOutlined, DollarOutlined, HistoryOutlined } from '@ant-design/icons';

// ==============================|| MENU ITEMS - DASHBOARD ||============================== //

const dashboard = {
  id: 'group-dashboard',
  title: 'Navegacion',
  type: 'group',
  children: [
    {
      id: 'dashboard',
      title: 'Dashboard',
      type: 'item',
      url: '/dashboard/default',
      icon: () => <DashboardOutlined style={{ color: '#0a5382', fontSize: '20px' }} />, // Función que retorna el ícono
      breadcrumbs: false,
    },
    {
      id: 'historial',
      title: 'Agenda Ejecutivos',
      type: 'item',
      url: '/historial-supervisor',
      icon: () => <CalendarOutlined style={{ color: '#0a5382', fontSize: '20px' }} />, // Función que retorna el ícono
    },
    {
      id: 'compromisos',
      title: 'Compromisos',
      type: 'item',
      url: '/compromiso-roto',
      icon: () => <DollarOutlined style={{ color: '#0a5382', fontSize: '20px' }} />, // Función que retorna el ícono
    }
  ],
};

export default dashboard;
