// assets
import {
  AppstoreAddOutlined,
  AntDesignOutlined,
  BarcodeOutlined,
  BgColorsOutlined,
  FontSizeOutlined,
  LoadingOutlined,
  BankOutlined,
  DollarOutlined
} from '@ant-design/icons';

// icons
const icons = {
  FontSizeOutlined,
  BgColorsOutlined,
  BarcodeOutlined,
  AntDesignOutlined,
  LoadingOutlined,
  AppstoreAddOutlined
};

// ==============================|| MENU ITEMS - UTILITIES ||============================== //

const utilities = {
  id: 'utilities',
  title: 'Servios',
  type: 'group',
  children: [
    {
      id: 'monedero-supervisor',
      title: 'Monedero',
      type: 'item',
      url: '/monedero-supervisor',
      icon: () => <DollarOutlined style={{ color: '#0a5382', fontSize: '20px' }} />, // Función que retorna el ícono
    }
    
  ]
};

export default utilities;
