import React, { useState, useMemo, useCallback } from 'react';
import dayjs from 'dayjs';
import 'dayjs/locale/es';
import { Calendar, dayjsLocalizer } from 'react-big-calendar';
import 'react-big-calendar/lib/css/react-big-calendar.css';

import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

import { useCrmStore } from 'hooks/useCrmStore';
import { useAuthStore } from 'hooks/useAuthStore';
import { formatCurrency, formatFecha, getChileTime } from 'helpers/validators';
import { makeCall } from 'helpers/getCall';

import InfoIcon from '@mui/icons-material/Info';
import PhoneIcon from '@mui/icons-material/Phone';
import SmsIcon from '@mui/icons-material/Sms';
import EmailIcon from '@mui/icons-material/Email';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { useNavigate } from 'react-router';

dayjs.locale('es');
const localizer = dayjsLocalizer(dayjs);
const MySwal = withReactContent(Swal);

/* ---------- colores por tipo de evento ---------- */
function computeColors({ eventDate, feccompDate, autorizaDate }, now) {
  const past = '#FF6150',
    future = '#28a745',
    gray = '#848789',
    blue = '#35bfbf',
    amber = '#ffc107',
    orange = '#FF8800';

  if (eventDate) return eventDate.isBefore(now) ? past : future;
  if (feccompDate) return feccompDate.isBefore(now, 'day') ? gray : blue;
  if (autorizaDate) return autorizaDate.isBefore(now) ? amber : orange;
  return '#04445c';
}

/* ---------- Event renderer MEMO ---------- */
const EventCell = React.memo(
  function EventCell({ event, view, handlers }) {
    const { data, timeOnly, textColor } = event;
    const { onInfo, onCall, onSms, onEmail, onWhats } = handlers;

    const title = `${data.GLOSA_ESTADO || 'Sin título'}${
      timeOnly ? ' • ' + timeOnly : ''
    }${data.rut_cliente ? ' • Rut ' + data.rut_cliente : ''}${data.monto ? ' • ' + formatCurrency(data.monto) : ''}`;

    // ===== VISTA MES: RESUMEN POR DÍA =====
    if (view === 'month') {
      // Evento resumen (agrupado por día)
      if (data?.isSummary) {
        const colors = data.colors || [];

        return (
          <div
            title={`${data.count} gestiones`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              minWidth: 0,
              paddingRight: 2
            }}
          >
            {/* SOLO UN PUNTITO */}
            <span
              aria-hidden
              style={{
                width: 6,
                height: 6,
                borderRadius: 9999,
                background: colors[0] || '#04445c'
              }}
            />

            <span
              style={{
                color: '#052b3a',
                fontSize: 11,
                lineHeight: 1.1,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                minWidth: 0
              }}
            >
              {data.count} gestiones
            </span>
          </div>
        );
      }

      // Fallback por si entrara un evento "normal" en Mes
      return (
        <div
          title={title}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            minWidth: 0,
            paddingRight: 2
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <span
            aria-hidden
            style={{
              width: 6,
              height: 6,
              borderRadius: 9999,
              background: textColor,
              flex: '0 0 auto'
            }}
          />
        </div>
      );
    }

    // ===== SEMANA / DÍA: EVENTO COMPLETO =====
    return (
      <div
        title={title}
        onClick={(e) => e.stopPropagation()}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          minWidth: 0,
          width: '100%',
          overflow: 'hidden'
        }}
      >
        <span
          aria-hidden
          style={{
            width: 6,
            height: 6,
            borderRadius: 9999,
            background: textColor,
            flex: '0 0 auto'
          }}
        />
        <span
          style={{
            color: '#052b3a',
            fontSize: 12,
            lineHeight: 1.2,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            minWidth: 0
          }}
        >
          <strong>{data.GLOSA_ESTADO || 'Sin título'}</strong>
          {timeOnly && <span style={{ marginLeft: 6, opacity: 0.8 }}>⏰ {timeOnly}</span>}
        </span>
        <div
          style={{
            marginLeft: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            flex: '0 0 auto'
          }}
        >
          <InfoIcon
            fontSize="small"
            style={{ cursor: 'pointer', color: textColor }}
            onClick={(e) => {
              e.stopPropagation();
              onInfo(data);
            }}
          />
          <PhoneIcon
            fontSize="small"
            style={{ cursor: 'pointer', color: textColor }}
            onClick={(e) => {
              e.stopPropagation();
              onCall(data.telefono);
            }}
          />
          <SmsIcon
            fontSize="small"
            style={{ cursor: 'pointer', color: textColor }}
            onClick={(e) => {
              e.stopPropagation();
              onSms(data.telefono);
            }}
          />
          <EmailIcon
            fontSize="small"
            style={{ cursor: 'pointer', color: textColor }}
            onClick={(e) => {
              e.stopPropagation();
              onEmail(data.email);
            }}
          />
          <WhatsAppIcon
            fontSize="small"
            style={{ cursor: 'pointer', color: '#25D366' }}
            onClick={(e) => {
              e.stopPropagation();
              onWhats(data.telefono);
            }}
          />
        </div>
      </div>
    );
  },
  (prev, next) =>
    prev.view === next.view &&
    prev.event.id === next.event.id &&
    prev.event.timeOnly === next.event.timeOnly &&
    prev.event.textColor === next.event.textColor
);

/* ---------- componente ---------- */
export default function AgendaEjecutivo() {
  const navigate = useNavigate(); // 👈 NUEVO
  const { agenda, EnviarEmail, SendSms } = useCrmStore();
  const { user } = useAuthStore();

  const [view, setView] = useState('month');
  const [range, setRange] = useState({ start: null, end: null });

  /* ---------- acciones estables ---------- */
  const llamar = useCallback(
    async (telefono) => {
      if (!telefono) return;
      await makeCall({ user: user?.Rut, phono: telefono });
    },
    [user?.Rut]
  );

  const sendSMS = useCallback(
    (defaultPhone) => {
      MySwal.fire({
        title: 'Enviar SMS',
        html: `
        <input id="swal-input1" class="swal2-input" placeholder="Teléfono" value="${defaultPhone || ''}" />
        <textarea id="swal-input2" class="swal2-textarea" placeholder="Escribe tu mensaje aquí"></textarea>
      `,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: 'Enviar',
        preConfirm: () => {
          const phone = document.getElementById('swal-input1').value.trim();
          const message = document.getElementById('swal-input2').value.trim();
          if (!phone || !message) {
            Swal.showValidationMessage('Debes completar ambos campos');
            return false;
          }
          return { phone, message };
        }
      }).then((result) => {
        if (result.isConfirmed) {
          const { phone, message } = result.value;
          SendSms(phone, message);
          Swal.fire('¡Enviado!', 'Tu SMS ha sido enviado correctamente.', 'success');
        }
      });
    },
    [SendSms]
  );

  const sendEmail = useCallback(
    async (defaultEmail) => {
      const { default: Quill } = await import('quill');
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
          // eslint-disable-next-line no-new
          new Quill('#editor-container', {
            theme: 'snow',
            placeholder: 'Escribe tu mensaje aquí...',
            modules: {
              toolbar: [
                [{ header: [1, 2, false] }],
                ['bold', 'italic', 'underline'],
                [{ list: 'ordered' }, { list: 'bullet' }],
                ['image', 'code-block']
              ]
            }
          });
        },
        preConfirm: () => {
          const email = document.getElementById('swal-input1').value.trim();
          const subject = document.getElementById('swal-input2').value.trim();
          const body = document.querySelector('.ql-editor')?.innerHTML || '';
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
          const formData = new FormData();
          formData.append('email', email);
          formData.append('subject', subject);
          formData.append('body', body);
          if (files)
            for (let i = 0; i < files.length; i += 1) {
              formData.append('attachments', files[i]);
            }
          const response = await EnviarEmail(formData);
          if (response?.success) Swal.fire('Enviado', 'El correo ha sido enviado correctamente', 'success');
          else Swal.fire('Error', 'Hubo un error al enviar el correo', 'error');
        }
      });
    },
    [EnviarEmail]
  );

  const handleInfoClick = useCallback(
    (data) => {
      const {
        Fecha_Agenda,
        Fecha_Gestion,
        rut_ejecutivo,
        feccomp,
        fecha,
        glosageneral,
        rut_cliente,
        telefono,
        autorizaDate,
        Email1,
        Email2,
        Email3,
        Email4,
        Email5,
        Email6,
        Email7,
        link,
        monto
      } = data;

      const emailsArray = [Email1, Email2, Email3, Email4, Email5, Email6, Email7].filter(Boolean);

      const emailsHTML = emailsArray.length
        ? emailsArray
            .map((email, i) => `<p style="display:flex;align-items:center;gap:6px;cursor:pointer" id="email-item-${i}">📧 ${email}</p>`)
            .join('')
        : 'No disponible';

      MySwal.fire({
        html: `
        <div style="text-align:left; line-height:1.4; font-size:14px;">
          <p><b>Fecha Gestión:</b> ${Fecha_Gestion || fecha || 'No disponible'}</p>
          <p><b>Autorizo Llamada:</b> ${autorizaDate || 'N/A'}</p>
          <p><b>Fecha Volver a Llamar:</b> ${formatFecha(Fecha_Agenda) || 'N/A'}</p>
          <p><b>Rut Ejecutivo:</b> ${rut_ejecutivo || 'No disponible'}</p>
          <p><b>Rut Cliente:</b> ${rut_cliente || 'No disponible'}</p>
          <p><b>Teléfono:</b> ${telefono || 'No disponible'}</p>
          <p><b>Monto:</b> ${formatCurrency(monto) || 'No disponible'}</p>
          <p><b>Fecha Compromiso:</b> ${feccomp || 'No disponible'}</p>
          <p><b>Glosa:</b> ${glosageneral || 'No disponible'}</p>
          <p><b>Emails:</b> ${emailsHTML}</p>
          <p><b>Link:</b> ${link || 'No disponible'}</p>
        </div>
      `,
        icon: 'info',
        showCancelButton: true,
        confirmButtonText: 'Ir a ficha deudor',
        cancelButtonText: 'Cerrar',
        didOpen: () => {
          emailsArray.forEach((email, i) => {
            const el = document.getElementById(`email-item-${i}`);
            if (el) el.addEventListener('click', () => sendEmail(email));
          });
        }
      }).then((result) => {
        if (result.isConfirmed && rut_cliente) {
          const encodedRut = encodeURIComponent(rut_cliente);
          // 👇 AQUÍ el path correcto según tu router
          navigate(`/dashboard/default?rut=${encodedRut}`);
        }
      });
    },
    [sendEmail, navigate]
  );

  /* ---------- transformar agenda -> events (LIVIANOS y MEMO) ---------- */
  const events = useMemo(() => {
    if (!Array.isArray(agenda)) return [];
    const now = dayjs(getChileTime());

    return agenda
      .map((item) => {
        const eventDate = item?.Fecha_Agenda ? dayjs(item.Fecha_Agenda) : null;
        const feccompDate = item?.feccomp ? dayjs(item.feccomp) : null;
        const autorizaDate = item?.autorizaDate ? dayjs(item.autorizaDate) : null;

        const startDate = eventDate
          ? eventDate.toDate()
          : feccompDate
            ? dayjs(item.feccomp).hour(0).minute(0).second(0).toDate()
            : autorizaDate
              ? autorizaDate.toDate()
              : null;

        if (!startDate) return null;

        const hhmm = (d) => (d && d.format('HH:mm:ss') !== '00:00:00' ? d.format('HH:mm') : '');
        const timeOnly = hhmm(eventDate) || hhmm(autorizaDate) || '';
        const textColor = computeColors({ eventDate, feccompDate, autorizaDate }, now);

        return {
          id: `${item.rut_cliente || ''}-${startDate.getTime()}-${item.GLOSA_ESTADO || ''}`,
          start: startDate,
          end: startDate,
          allDay: !timeOnly,
          data: item,
          timeOnly,
          textColor
        };
      })
      .filter(Boolean);
  }, [agenda]);

  /* ---------- filtrar por rango visible (PERF CLAVE) ---------- */
  const filteredEvents = useMemo(() => {
    if (!range.start || !range.end) return events;
    const startTime = range.start.getTime();
    const endTime = range.end.getTime();
    return events.filter((ev) => {
      const t = ev.start.getTime();
      return t >= startTime && t <= endTime;
    });
  }, [events, range]);

  /* ---------- AGRUPAR POR DÍA PARA VISTA MES ---------- */
  const monthSummaryEvents = useMemo(() => {
    if (view !== 'month') return [];
    const map = new Map(); // key: YYYY-MM-DD

    filteredEvents.forEach((ev) => {
      const key = dayjs(ev.start).format('YYYY-MM-DD');
      const current = map.get(key) || {
        date: ev.start,
        count: 0,
        colors: new Set()
      };

      current.count += 1;
      current.colors.add(ev.textColor || '#04445c');

      map.set(key, current);
    });

    return Array.from(map.entries()).map(([key, value]) => ({
      id: key,
      start: value.date,
      end: value.date,
      allDay: true,
      data: {
        isSummary: true,
        count: value.count,
        colors: Array.from(value.colors)
      },
      timeOnly: '',
      textColor: '#04445c'
    }));
  }, [view, filteredEvents]);

  const eventsToRender = useMemo(
    () => (view === 'month' ? monthSummaryEvents : filteredEvents),
    [view, monthSummaryEvents, filteredEvents]
  );

  const handlers = useMemo(
    () => ({
      onInfo: (data) => handleInfoClick(data),
      onCall: (phone) => llamar(phone),
      onSms: (phone) => sendSMS(phone),
      onEmail: (email) => sendEmail(email),
      onWhats: (phone) => {
        if (!phone) return;
        window.open(`https://wa.me/56${phone}`, '_blank');
      }
    }),
    [handleInfoClick, llamar, sendSMS, sendEmail]
  );

  const messages = useMemo(
    () => ({
      next: 'Siguiente',
      previous: 'Anterior',
      today: 'Hoy',
      month: 'Mes',
      week: 'Semana',
      day: 'Día',
      agenda: 'Agenda',
      date: 'Fecha Gestión',
      time: 'Hora',
      event: 'Evento',
      allDay: 'Todo el día',
      noEventsInRange: 'No hay eventos en este rango',
      showMore: (count) => `+ Ver más (${count})`
    }),
    []
  );

  const tooltipAccessor = useCallback((e) => {
    if (e?.data?.isSummary) return `${e.data.count} gestiones`;
    return `${e?.data?.GLOSA_ESTADO || ''}${e?.timeOnly ? ' • ' + e.timeOnly : ''}`;
  }, []);

  const eventPropGetter = useCallback(
    (event) => ({
      style: {
        backgroundColor: 'transparent',
        color: event.textColor || '#04445c',
        border: 'none',
        lineHeight: 1.1,
        padding: '2px 4px',
        overflow: 'hidden'
      }
    }),
    []
  );

  // Normalizar onRangeChange para month/week/day
  const handleRangeChange = useCallback((r) => {
    if (Array.isArray(r)) {
      if (r.length === 0) return;
      const start = r[0];
      const end = r[r.length - 1] || start;
      setRange({ start, end });
    } else if (r && r.start && r.end) {
      setRange({ start: r.start, end: r.end });
    }
  }, []);

  const components = useMemo(
    () => ({
      event: (props) => <EventCell {...props} view={view} handlers={handlers} />
    }),
    [view, handlers]
  );

  return (
    <div
      style={{
        height: 600,
        padding: 10,
        fontFamily: 'Nunito Sans, sans-serif',
        fontSize: 14,
        color: '#212529',
        width: '100%',
        minWidth: 300
      }}
    >
      <Calendar
        localizer={localizer}
        events={eventsToRender} // ← aquí sigues usando los filtrados/resumen
        startAccessor={(e) => e.start}
        endAccessor={(e) => e.end}
        components={components}
        view={view}
        onView={setView}
        onRangeChange={handleRangeChange}
        selectable
        popup={view === 'month'}
        step={30}
        timeslots={2}
        min={new Date(1970, 0, 1, 8, 0)}
        max={new Date(1970, 0, 1, 20, 0)}
        scrollToTime={new Date(1970, 0, 1, 9, 0)}
        tooltipAccessor={tooltipAccessor}
        style={{ height: 700, width: '100%', color: '#04445c' }}
        messages={messages}
        eventPropGetter={eventPropGetter}
        // 🔹 ESTA ES LA CLAVE: cuántos días muestra la vista Agenda
        length={7} // agenda de 7 días en vez de 30
      />
    </div>
  );
}
