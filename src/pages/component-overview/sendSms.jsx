import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);


export const sendSms = (defaultPhone) => {
  
  
        return  MySwal.fire({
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
    
    
}
