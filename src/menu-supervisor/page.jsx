// assets
import { LoginOutlined, ProfileOutlined } from '@ant-design/icons';

// icons
const icons = {
  LoginOutlined,
  ProfileOutlined
};

// ==============================|| MENU ITEMS - EXTRA PAGES ||============================== //
const pages = {
  id: 'envios',
  title: 'Envios',
  type: 'group',
  children: [
   /* {
      id: 'mail1',
      title: 'Email',
      type: 'item',
      url: '/agenda',
      icon: icons.LoginOutlined,
      target: true
    },
    {
      id: 'sms1',
      title: 'SMS',
      type: 'item',
      url: '/sms',
      icon: icons.ProfileOutlined,
      target: true
    }*/
  ]
};
/*
const pages = {
  id: 'authentication',
  title: 'Authentication',
  type: 'group',
  children: [
    {
      id: 'login1',
      title: 'Login',
      type: 'item',
      url: '/login',
      icon: icons.LoginOutlined,
      target: true
    },
    {
      id: 'register1',
      title: 'Register',
      type: 'item',
      url: '/register',
      icon: icons.ProfileOutlined,
      target: true
    }
  ]
};

*/

export default pages;
