// assets
import {
  AppstoreAddOutlined,
  AntDesignOutlined,
  BarcodeOutlined,
  BgColorsOutlined,
  FontSizeOutlined,
  LoadingOutlined,
  BankOutlined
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
      id: 'historial-agenda',
      title: 'Historial',
      type: 'item',
      url: '/historial-agenda',
      icon: () => <BankOutlined style={{ fontSize: '20px', color: '#0a5382' }} />
    }
  ]
};

export default utilities;
