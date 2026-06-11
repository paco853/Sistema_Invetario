import Swal from 'sweetalert2';

const BASE = {
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timerProgressBar: true,
};

export const showSuccessToast = (title = '¡Listo!') => {
    Swal.fire({
        ...BASE,
        timer: 1800,
        html: `
            <div style="display:flex;align-items:center;gap:10px;padding:4px 0">
                <span style="display:flex;align-items:center;justify-content:center;
                    width:28px;height:28px;border-radius:50%;background:#e0f7f7;flex-shrink:0">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                        stroke="#007979" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
                        <path d="m20 6-11 11-5-5"/>
                    </svg>
                </span>
                <span style="font-size:13px;font-weight:700;color:#112D4E">${title}</span>
            </div>
        `,
        customClass: {
            popup:           'swal-toast-verito',
            timerProgressBar: 'swal-toast-progress',
        },
        didOpen: (popup) => {
            popup.style.cssText = [
                'background:#ffffff',
                'border:1px solid #FFE0C5',
                'border-top:3px solid #24B1B1',
                'border-radius:10px',
                'padding:8px 14px',
                'box-shadow:0 4px 20px rgba(0,121,121,0.12)',
                'min-width:220px',
                'max-width:320px',
            ].join(';');
            const bar = popup.querySelector('.swal2-timer-progress-bar');
            if (bar) {
                bar.style.cssText = 'background:#24B1B1;height:2px;border-radius:0 0 8px 8px;bottom:0;top:auto';
            }
        },
    });
};

export const showErrorToast = (title = 'Ocurrió un error') => {
    Swal.fire({
        ...BASE,
        timer: 3000,
        html: `
            <div style="display:flex;align-items:center;gap:10px;padding:4px 0">
                <span style="display:flex;align-items:center;justify-content:center;
                    width:28px;height:28px;border-radius:50%;background:#fee2e2;flex-shrink:0">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                        stroke="#dc2626" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="12" r="10"/>
                        <line x1="15" y1="9" x2="9" y2="15"/>
                        <line x1="9" y1="9" x2="15" y2="15"/>
                    </svg>
                </span>
                <span style="font-size:13px;font-weight:700;color:#112D4E">${title}</span>
            </div>
        `,
        customClass: { popup: 'swal-toast-verito' },
        didOpen: (popup) => {
            popup.style.cssText = [
                'background:#ffffff',
                'border:1px solid #fecaca',
                'border-top:3px solid #ef4444',
                'border-radius:10px',
                'padding:8px 14px',
                'box-shadow:0 4px 20px rgba(220,38,38,0.10)',
                'min-width:220px',
                'max-width:320px',
            ].join(';');
            const bar = popup.querySelector('.swal2-timer-progress-bar');
            if (bar) {
                bar.style.cssText = 'background:#ef4444;height:2px;border-radius:0 0 8px 8px;bottom:0;top:auto';
            }
        },
    });
};

export const showInfoToast = (title) => {
    Swal.fire({
        ...BASE,
        timer: 2000,
        html: `
            <div style="display:flex;align-items:center;gap:10px;padding:4px 0">
                <span style="display:flex;align-items:center;justify-content:center;
                    width:28px;height:28px;border-radius:50%;background:#FFF0E4;flex-shrink:0">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                        stroke="#007979" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="12" r="10"/>
                        <line x1="12" y1="8" x2="12" y2="12"/>
                        <line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                </span>
                <span style="font-size:13px;font-weight:700;color:#112D4E">${title}</span>
            </div>
        `,
        customClass: { popup: 'swal-toast-verito' },
        didOpen: (popup) => {
            popup.style.cssText = [
                'background:#ffffff',
                'border:1px solid #FFE0C5',
                'border-top:3px solid #007979',
                'border-radius:10px',
                'padding:8px 14px',
                'box-shadow:0 4px 20px rgba(0,121,121,0.10)',
                'min-width:220px',
                'max-width:320px',
            ].join(';');
        },
    });
};
