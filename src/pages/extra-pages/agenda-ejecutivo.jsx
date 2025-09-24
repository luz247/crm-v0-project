import React, { useState, useEffect, useRef } from 'react';
import moment from 'moment';
import 'moment/locale/es'; // Importa el idioma español

import ReactDOMServer from 'react-dom/server';
import { Calendar, dayjsLocalizer } from 'react-big-calendar';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { useCrmStore } from 'hooks/useCrmStore';
import { Phone, Email, Sms } from '@mui/icons-material';
import InfoIcon from '@mui/icons-material/Info';
import { formatCurrency, formatFecha, getChileTime } from 'helpers/validators';
import { makeCall } from 'helpers/getCall';
import { useAuthStore } from 'hooks/useAuthStore';
import Quill from 'quill';
import 'quill-paste-smart';
import 'quill/dist/quill.snow.css';
import dayjs from 'dayjs';
import 'react-big-calendar/lib/css/react-big-calendar.css';

dayjs.locale('es');
const localizer = dayjsLocalizer(dayjs);

const MySwal = withReactContent(Swal);

export default function AgendaEjecutivo() {
  const { agenda, EnviarEmail, SendSms } = useCrmStore(); // Datos de la agenda
  const { user } = useAuthStore();
  const [events, setEvents] = useState([]);

  const calendarRef = useRef();

  const llamar = async (telefono) => {
    await makeCall({ user: user.Rut, phono: telefono });
  };

  const sendSMS = (defaultPhone) => {
    MySwal.fire({
      title: 'Enviar SMS',
      html: `
        <input id="swal-input1" class="swal2-input" placeholder="Teléfono" value="${defaultPhone}" />
        <textarea id="swal-input2" class="swal2-textarea" placeholder="Escribe tu mensaje aquí"></textarea>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Enviar',
      preConfirm: () => {
        const phone = document.getElementById('swal-input1').value;
        const message = document.getElementById('swal-input2').value;

        if (!phone || !message) {
          Swal.showValidationMessage('Debes completar ambos campos');
          return false;
        }

        return { phone, message };
      }
    }).then((result) => {
      if (result.isConfirmed) {
        const { phone, message } = result.value;

        // Llamada a la función SendSMS con los parámetros
        const sms = SendSms(phone, message);

        console.log(sms, 'sjsj');

        Swal.fire('¡Enviado!', 'Tu SMS ha sido enviado correctamente.', 'success');
      }
    });
  };

  const sendEmail = (defaultEmail) => {
    MySwal.fire({
      title: 'Enviar Correo',
      html: `
        <input id="swal-input1" class="swal2-input" placeholder="Correo Electrónico" value="${defaultEmail || ''}" />
        <input id="swal-input2" class="swal2-input" placeholder="Asunto" />
        <div id="editor-container" style="height: 200px; margin-bottom: 10px;"></div>
        <div style="margin-top: 10px;">
          <label for="file-attachment" style="font-weight: bold;">Adjuntar Archivos:</label>
          <input id="file-attachment" type="file" multiple />
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Enviar',
      didOpen: () => {
        // Inicializar Quill para el editor
        const quill = new Quill('#editor-container', {
          theme: 'snow',
          placeholder: 'Escribe tu mensaje aquí...',
          modules: {
            toolbar: [
              [{ header: [1, 2, false] }],
              ['bold', 'italic', 'underline'],
              ['image', 'code-block'],
              [{ list: 'ordered' }, { list: 'bullet' }]
            ]
          }
        });
      },
      preConfirm: () => {
        // Capturar valores de los campos y el editor
        const email = document.getElementById('swal-input1').value;
        const subject = document.getElementById('swal-input2').value;
        const body = document.querySelector('.ql-editor').innerHTML;
        const files = document.getElementById('file-attachment').files;

        if (!email || !subject || !body) {
          Swal.showValidationMessage('Debes completar todos los campos');
          return false;
        }

        return { email, subject, body, files };
      }
    }).then(async (result) => {
      if (result.isConfirmed) {
        const { email, subject, body, files } = result.value;

        // Crear FormData para enviar datos y archivos
        const formData = new FormData();
        formData.append('email', email);
        formData.append('subject', subject);
        formData.append('body', body);

        // Adjuntar archivos seleccionados
        for (let i = 0; i < files.length; i++) {
          formData.append('attachments', files[i]);
        }

        // Enviar datos al servidor
        const response = await EnviarEmail(formData);

        // Manejar la respuesta del servidor
        if (response.success) {
          Swal.fire('Enviado', 'El correo ha sido enviado correctamente', 'success');
        } else {
          Swal.fire('Error', 'Hubo un error al enviar el correo', 'error');
        }
      }
    });
  };

  const handleInfoClick = (data) => {
    const {
      Fecha_Agenda,
      Fecha_Gestion,
      ruteje,
      feccomp,
      fecha,
      glosageneral,
      idrespuesta,
      link,
      modo,
      monto,
      rutgeneral,
      telefono,
      GLOSA_ESTADO,
      autorizaDate,
      Email1,
      Email2,
      Email3,
      Email4,
      Email5,
      Email6,
      Email7
    } = data;

    const emailsArray = [Email1, Email2, Email3, Email4, Email5, Email6, Email7].filter((email) => email);

    // Crear HTML para los correos con íconos
    const emailsHTML =
      emailsArray.length > 0
        ? emailsArray
            .map(
              (email, index) => `
        <p style="display: flex; align-items: center; gap: 5px;">
          <span id="email-icon-${index}" style="cursor: pointer; color: #1976d2;">
            ${ReactDOMServer.renderToString(<Email style={{ verticalAlign: 'middle' }} />)}
          </span>
          ${email}
        </p>
      `
            )
            .join('')
        : 'No disponible';

    Swal.fire({
      html: `
        <div style="text-align: left;">
          <p><b>Fecha Gestión:</b> ${Fecha_Gestion || fecha || 'No disponible'}</p>
          <p><b>Autorizo Llamada:</b> ${autorizaDate || 'N/A'}</p>
          <p><b>Fecha Volver a Llamar:</b> ${formatFecha(Fecha_Agenda) || 'N/A'}</p>
          <p><b>Ruteje:</b> ${ruteje || 'No disponible'}</p>
          <p><b>Rut Cliente:</b> ${rutgeneral || 'No disponible'}</p>
          <p><b>Teléfono:</b> ${telefono || 'No disponible'}</p>
          <p><b>Monto:</b> ${formatCurrency(monto) || 'No disponible'}</p>
          <p><b>Fecha Compromiso:</b> ${feccomp || 'No disponible'}</p>
          <p><b>Glosa:</b> ${glosageneral || 'No disponible'}</p>
          <p><b>Emails:</b> ${emailsHTML}</p>
          <p><b>Link:</b> ${link || 'No disponible'}</p>
        </div>
      `,
      icon: 'info',
      confirmButtonText: 'Aceptar',
      didOpen: () => {
        // Agregar eventos de clic a los íconos
        emailsArray.forEach((email, index) => {
          const iconElement = document.getElementById(`email-icon-${index}`);
          if (iconElement) {
            iconElement.addEventListener('click', () => sendEmail(email));
          }
        });
      }
    });
  };

  const transformAgendaToEvents = (agenda) => {
    const now = moment(getChileTime());
    return agenda
      .map((item) => {
        // Fecha y hora actual

        const eventDate = item.Fecha_Agenda ? moment(item.Fecha_Agenda) : null;
        const feccompDate = item.feccomp ? moment(item.feccomp) : null;
        const autorizaDate = item.autorizaDate ? moment(item.autorizaDate) : null;

        // Determinar el color dinámico
        let textColor = '#000'; // Color por defecto
        if (eventDate) {
          if (eventDate.isBefore(now)) {
            textColor = '#FF6150'; // Rojo si ya pasó
          } else {
            textColor = '#28a745'; // Verde si está en el futuro
          }
        } else if (feccompDate) {
          if (feccompDate.isBefore(now, 'day')) {
            textColor = '#848789'; // Gris oscuro si ya pasó
          } else {
            textColor = '#35bfbf'; // Azul si está en el futuro
          }
        } else if (autorizaDate) {
          if (autorizaDate.isBefore(now)) {
            textColor = '#ffc107'; // Amarillo si ya pasó
          } else {
            textColor = '#FF8800'; // Naranja si está en el futuro
          }
        }

        // Crear la fecha de inicio para el calendario
        const startDate = eventDate
          ? new Date(eventDate)
          : feccompDate
            ? new Date(`${item.feccomp}T00:00:00`)
            : autorizaDate
              ? new Date(autorizaDate)
              : null;

        // Determinar hora solo si está disponible
        const timeOnly =
          eventDate && eventDate.format('HH:mm:ss') !== '00:00:00'
            ? eventDate.format('HH:mm')
            : autorizaDate && autorizaDate.format('HH:mm:ss') !== '00:00:00'
              ? autorizaDate.format('HH:mm')
              : '';

        if (!startDate) return null; // Ignorar eventos sin fecha válida

        return {
          title: (
            <div
              style={{ display:'grid', 
                gridColumn:'1f 1f 1f 1f',
                justifyContent:'space-around', alignItems:'center'}}
            >
              <span 
              style={{ 
                gridColumn: '1 / 2',
                 color: textColor,
                 fontFamily: 'Nunito Sans, sans-serif', 
                 fontSize: '12px'
                  }}>

                {item.GLOSA_ESTADO || 'Evento sin título'}
                {feccompDate && (
                  <span
                    style={{
                      backgroundColor: '#f1f1f1',
                      color: '#04445c',
                      padding: '2px 6px',
                      borderRadius: '8px',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      margin: '0 10px'
                    }}
                  >
                    Feccomp
                  </span>
                )}
                {autorizaDate && (
                  <span
                    style={{
                      backgroundColor: '#ffe0b2',
                      color: '#d35400',
                      padding: '2px 6px',
                      borderRadius: '8px',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      margin: '0 10px'
                    }}
                  >
                    Autorizollamado
                  </span>
                )}
                {eventDate && (
                  <span
                    style={{
                      backgroundColor: '#c8e6c9',
                      color: '#2e7d32',
                      padding: '2px 6px',
                      borderRadius: '8px',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      margin: '0 10px'
                    }}
                  >
                    Llamar
                  </span>
                )}
              </span>
              <span style={{ gridColumn: '2 / 3', color: '#04445c', fontFamily: 'Nunito Sans, sans-serif', fontSize: '12px' }}>
                Rut: {item.rutgeneral || 'Sin RUT'}
              </span>
              <span style={{ gridColumn: '3 / 4', color: '#04445c', fontFamily: 'Nunito Sans, sans-serif', fontSize: '12px' }}>
                Monto: {formatCurrency(item.monto) || 'Sin monto'}
              </span>
              <div
                style={{
                  gridColumn: '4 / 5', // Ajustar si usas grid en el contenedor general
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '4px' // Espaciado entre los íconos
                }}
              >
                <InfoIcon
                  fontSize="large"
                  titleAccess="Información"
                  style={{ cursor: 'pointer', color: textColor }}
                  onClick={(e) => {
                    e.stopPropagation(); // Evitar que se dispare el evento del calendario
                    handleInfoClick(item);
                  }}
                />
                <Phone
                  fontSize="small"
                  titleAccess="Teléfono"
                  style={{ cursor: 'pointer', color: textColor }}
                  onClick={(e) => llamar(item.telefono)}
                />
                <Sms
                  fontSize="small"
                  titleAccess="SMS"
                  style={{ cursor: 'pointer', color: textColor }}
                  onClick={(e) => sendSMS(item.telefono)}
                />
              </div>
            </div>
          ),

          start: startDate,
          end: startDate,
          timeOnly, // Guardar la hora formateada o vacío si no aplica
          allDay: !timeOnly, // Marcar como todo el día si no hay hora
          data: item, // Guardar la información completa del evento
          style: {
            backgroundColor: 'transparent', // Elimina el fondo azul
            color: '#04445c', // Color dinámico
            border: 'none' // Elimina bordes si los hay
          }
        };
      })
      .filter((event) => event !== null); // Filtrar eventos válidos
  };

  // useEffect(() => {

  //   getDiary({tipo:activeWallet.name, rut: user.Rut})

  // }, [])

  useEffect(() => {
    const updateColors = () => {
      console.log('me ejecuto de los 1000000000 ');
      if (agenda && Array.isArray(agenda)) {
        const transformedEvents = transformAgendaToEvents(agenda);
        setEvents(transformedEvents);
      }
    };

    updateColors(); // Ejecutar inicialmente

    const interval = setInterval(updateColors, 10000); // Actualizar cada 10 segundos
    return () => clearInterval(interval); // Limpiar el intervalo al desmontar
  }, []);

  return (
    <div
      style={{
        height: '600px',
        padding: '10px',
        fontFamily: 'Nunito Sans, sans-serif',
        fontSize: '14px',
        color: '#212529',
        width: '100%',
        minWidth: '300px'
      }}
    >
      <Calendar
        
        localizer={localizer}
        events={events}
        startAccessor={(event) => event.start}
        endAccessor={(event) => event.end}
        style={{
          height: 700,
          width: '100%',
          fontFamily: '__Plus_Jakarta_Sans_ff1394, __Plus_Jakarta_Sans_Fallback_ff1394, Helvetica, Arial, sans-serif',
          color: '#04445c',
          fontSize: '18px',
          fontWeight: 'bold'
        }}
        selectable
       
        messages={{
          next: 'Siguiente',
          previous: 'Anterior',
          today: 'Hoy',
          month: 'Mes',
          week: 'Semana',
          day: 'Día',
          agenda: 'Agenda',
          date: 'Fecha Gestion',
          time: 'Hora',
          event: 'Evento',
          allDay: 'Todo el día',
          noEventsInRange: 'No hay eventos en este rango',
          showMore: (count) => `+ Ver más (${count})`
        }}
        components={{
          agenda: {
            date: ({ date }) => dayjs(date).format('dddd DD [de] MMMM'), // Ejemplo: "lunes 06 de enero"
            time: ({ event }) => (event.timeOnly ? event.timeOnly : '')
          }
        }}
        eventPropGetter={(event) => {
          return {
            style: {
              backgroundColor: 'transparent', // Sin fondo
              color: event.style.color || '#000', // Color de texto
              border: 'none' // Sin borde
            }
          };
        }}
      />
    </div>
  );
}
