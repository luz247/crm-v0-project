import { useState } from 'react';

export const useForm = (initialForm = {}) => {
  const [formState, setFormState] = useState(initialForm);

  const onInputChange = (input, name) => {
    if (input?.target) {
      const { name, value } = input.target;
      setFormState({
        ...formState,
        [name]: value
      });
    } else {
      setFormState({
        ...formState,
        [name]: input
      });
    }
  };

  const onResetForm = () => {
    setFormState(initialForm);
  };

  return {
    ...formState,
    formState,
    onInputChange,
    onResetForm,
    setFormState
  };
};
