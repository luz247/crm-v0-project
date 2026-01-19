import useMediaQuery from '@mui/material/useMediaQuery';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';

// assets
import Google from 'assets/images/icons/google.svg';
import Twitter from 'assets/images/icons/twitter.svg';
import Facebook from 'assets/images/icons/facebook.svg';
import { useEffect, useState } from 'react';
import { Checkbox, FormControlLabel } from '@mui/material';
import { useCrmStore } from 'hooks/useCrmStore';
// ==============================|| FIREBASE - SOCIAL BUTTON ||============================== //
export default function FirebaseSocial() {
  const { wallets = [], activeWallets, bgWallet } = useCrmStore();

 
  const initialOptionsState =
  Array.isArray(wallets) && wallets.length > 0
    ? wallets.reduce((acc, wallet) => {
        if (wallet && wallet.active === 1) {
          acc[wallet.NickName] = false;
        }
        return acc;
      }, {})
    : {};


  const [selectedOptions, setSelectedOptions] = useState(initialOptionsState);

  const handleChange = (event) => {
    const { name, checked } = event.target;
    const selectedWallet = wallets.find((wallet) => wallet && wallet.NickName === name);

    const newSelectedOptions = Object.keys(selectedOptions).reduce((acc, key) => {
      acc[key] = key === name ? checked : false;
      return acc;
    }, {});

    setSelectedOptions(newSelectedOptions);

    if (checked && selectedWallet) {
      activeWallets({
        name: selectedWallet.NickName,
        NameWallet: selectedWallet.NameWallet,
        dbName:selectedWallet.dbName,
        dbNumber:selectedWallet.dbNumber,
        isActive: true
      });
      bgWallet(selectedWallet.dbName.toLowerCase());
    } else {
      console.warn('Wallet no encontrado o inactivo');
    }
  };

  return (
    <Stack direction="row" spacing={1} justifyContent="center" sx={{ flexWrap: 'wrap' }}>
      {wallets && wallets.length > 0 ? (
        wallets
          .filter((wallet) => wallet && wallet.active === 1)
          .map((wallet) => (
            <FormControlLabel
              key={wallet.idWallet || `default-key-${Math.random()}`}
              control={
                <Checkbox checked={selectedOptions[wallet.NickName]} onChange={handleChange} name={wallet.NickName} color="primary" />
              }
              label={wallet.NameWallet || 'Desconocido'}
            />
          ))
      ) : (
        <p>No hay wallets disponibles</p>
      )}
    </Stack>
  );
}
