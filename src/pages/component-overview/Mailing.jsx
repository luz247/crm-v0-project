import Swal from 'sweetalert2';

import withReactContent from 'sweetalert2-react-content';
const MySwal = withReactContent(Swal);



export const Mailing = async (defaultEmail) => {

    const { default: Quill } = await import('quill');

    return MySwal.fire({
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

}
