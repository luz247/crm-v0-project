import axios from 'axios';

export const cupCall = async ({ user }) => {
  //const url = '/agc/api.php'; // Ajuste de la URL base
  const params = new URLSearchParams({
    source: 'CRM_Manual',
    user: 'apiuser',
    pass: 'SR27DKVP0SipPKOFvn2T',
    agent_user: user,
    function: 'external_hangup',
    value: '1'
  });

  try {
    // console.log(url)
    const response = await fetch(`https://konectados.integradial.us/agc/api.php?${params.toString()}`, {
      method: 'GET',
      mode: 'no-cors', // Esto evita las restricciones de CORS, pero limita el acceso a la respuesta
      headers: {
        'Content-Type': 'application/json'
      }
    });
    console.log(response);

    return response.data;
  } catch (error) {
    console.error('Error en cupCall:', error);
    throw error;
  }
};


export const manualNext = async ({ user }) => {
  const params = new URLSearchParams({
    source: "CRM",
    user: "apiuser",
    pass: "SR27DKVP0SipPKOFvn2T",   // OJO: sin el "2"
    agent_user: user,
    function: "external_dial",
    value: "MANUALNEXT",
    focus: "NO",
  });

  // mejor: NO usar no-cors si quieres leer la respuesta
  const url = `https://konectados.integradial.us/agc/api.php?${params.toString()}`;

  // Si CORS te bloquea, igual ejecutará, pero no podrás ver respuesta
  return fetch(url, { method: "GET", mode: "no-cors" });
};


export const dispoCall = async ({ user, status }) => {
  //const url = '/agc/api.php'; // Ajuste de la URL base
  const params = new URLSearchParams({
    source: "CRM_Manual",
    user: "apiuser",
    pass: "SR27DKVP0SipPKOFvn2T",
    agent_user: user,
    function: "external_status",
    value: status,
  });

  try {
    console.log({ user, status });
    const response = await fetch(
      `https://konectados.integradial.us/agc/api.php?${params.toString()}`,
      {
        method: "GET",
        mode: "no-cors", // Esto evita las restricciones de CORS, pero limita el acceso a la respuesta
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    console.log(response, "soy el ultimo");
    return response.data;
  } catch (error) {
    console.error("Error en dispoCall:", error);
    throw error;
  }
};

export const makeCall = async ({ user, phono }) => {
  const params = new URLSearchParams({
    source: "CRM",
    user: "apiuser",
    pass: "SR27DKVP0SipPKOFvn2T",
    agent_user: user,
    function: "external_dial",
    value: phono,
    phone_code: "1",
    search: "NO",
    preview: "NO",
    focus: "NO",
  });

  try {
    // Construcción de la URL con los parámetros
    const response = await fetch(
      `https://konectados.integradial.us/agc/api.php?${params.toString()}`,
      {
        method: "GET",
        mode: "no-cors", // Esto evita las restricciones de CORS, pero limita el acceso a la respuesta
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    // Con `mode: 'no-cors'`, no podrás acceder al cuerpo de la respuesta directamente
    console.log(response);

    // Si intentas acceder a `response.json()`, no funcionará porque el modo `no-cors` clasifica la respuesta como "opaque"
    return response.data;
  } catch (error) {
    console.error("Error en makeCall:", error);
    throw error;
  }
};

export const sendNotification = async ({ user, notificationText }) => {
  const params = {
    source: 'CRM_Manual',
    user: 'apiuser',
    pass: 'SR27DKVP0SipPKOFvn2T',
    agent_user: user,
    function: 'send_notification',
    recipient: user,
    recipient_type: 'USER',
    notification_text: encodeURIComponent(notificationText)
  };

  try {
    const response = await axios.get('https://apirest.k-3.cl:3000/k3/proxy/', { params });
    return response.data;
  } catch (error) {
    console.error('Error en sendNotification:', error);
    throw error;
  }
};
