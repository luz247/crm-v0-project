
import * as Yup from 'yup';

export const collectEmails = (data) => {
  const fields = ["Email", "EMAIL", "email1", "email2", "email3", "EMAIL1", "EMAIL2", "EMAIL3", "EMAIL4", "EMAIL5", "EMAIl6"];
  const uniqueEmail = new Set(); // Crea un Set para almacenar números únicos

  fields.forEach((field) => {
    if (data[field]) {
      uniqueEmail.add(data[field]); // Añade el número al Set, asegurándote de quitar espacios
    }
  });

  // Convertir el Set a un array de elementos React
  return uniqueEmail;
};

export const collectPhoneNumbers = (data) => {
  const fields = [
    "fono1",
    "fono2",
    "fijo1",
    "fijo2",
    "fijo3",
    "Fono",
    "movil1",
    "movil2",
    "movil3",
    "fono1",
    "fono2",
    "fono3",
    "fono4",
    "fono5",
    "fono6",
    "Celular",
  ];
  const uniquePhones = new Set(); // Crea un Set para almacenar números únicos

  fields.forEach((field) => {
    if (data[field]) {
      uniquePhones.add(data[field]); // Añade el número al Set, asegurándote de quitar espacios
    }
  });

  // Convertir el Set a un array de elementos React
  return uniquePhones;
};


export const collectDireccion = (data) => {
  const direccion = data["direccion"]?.trim();
  const comuna = data["COMUNA"]?.trim();

  const uniqueDireccion = new Set();

  if (direccion || comuna) {
    // Aquí se guarda como string JSON para que el Set identifique únicos
    uniqueDireccion.add(JSON.stringify({ direccion, comuna }));
  }

  // Convertimos de nuevo a objetos reales
  return Array.from(uniqueDireccion).map((item) => JSON.parse(item));
};


export const formatCurrency = (value) => {
  // Verificar si el valor es nulo o indefinido y usar 0 como valor predeterminado
  if (value === null || value === undefined) {
    value = 0;
  }

  // Convertir el valor a número para asegurar compatibilidad con toLocaleString
  const numericValue = parseFloat(value);

  // Usar toLocaleString para formatear el valor como moneda
  return numericValue.toLocaleString('es-CL', { style: 'currency', currency: 'CLP', minimumFractionDigits: 0 });
};


// validators/formValidator.js


export function formatFecha(fechaConT) {
  if (!fechaConT) return 'N/A'; // Devuelve 'N/A' si la fecha es inválida
  return fechaConT.replace('T', ' '); // Reemplaza la "T" con un espacio
}


export const validationSchema = Yup.object().shape({
  selectedGlosaEstado: Yup.string().required('Seleccione una Tipificacion'), // Nueva validación para GLOSA ESTADO
  fonoGestion: Yup.string().required('El número de teléfono es obligatorio').min(9, 'El telefono debe tener minimo 9 digitos'),
  dateCallAgain: Yup.date().nullable().required('La fecha de volver a llamar es obligatoria'),
  glosa: Yup.string().required('La glosa es obligatoria').min(2, 'La glosa debe tener al menos 2 caracteres')
});



export const getChileTime = () => {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Santiago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const parts = formatter.formatToParts(now);
  const year = parts.find((part) => part.type === "year").value;
  const month = parts.find((part) => part.type === "month").value;
  const day = parts.find((part) => part.type === "day").value;
  const hour = parts.find((part) => part.type === "hour").value;
  const minute = parts.find((part) => part.type === "minute").value;
  const second = parts.find((part) => part.type === "second").value;

  return `${year}-${month}-${day}T${hour}:${minute}:${second}`;
};

export function determinarTipoRUT(rut) {

  let rutSinFormato = rut.replace(/\./g, "").replace(/-/g, "").slice(0, -1);

  let numeroRut = parseInt(rutSinFormato, 10);

  if (numeroRut < 50000000) {
    return "Natural";
  } else {
    return "Juridico";
  }
}


export const sortTicketsByDate = (tickets, dateField) => {
  return tickets
    .slice()
    .sort((a, b) => new Date(a[dateField]) - new Date(b[dateField]));
};