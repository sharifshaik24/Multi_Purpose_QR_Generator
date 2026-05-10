import QRCodeStyling from 'qr-code-styling';

export function getQRData(currentType) {
    try {
        switch(currentType) {
            case 'url':
                return document.getElementById('inp-url')?.value || 'https://example.com';
            case 'text':
                return document.getElementById('inp-text')?.value || 'Hello World';
            case 'email':
                const em = document.getElementById('inp-email')?.value || '';
                const sub = document.getElementById('inp-subject')?.value || '';
                const msg = document.getElementById('inp-message')?.value || '';
                return `mailto:${em}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(msg)}`;
            case 'phone':
                return `tel:${document.getElementById('inp-phone')?.value || ''}`;
            case 'sms':
                const s_ph = document.getElementById('inp-sms-phone')?.value || '';
                const s_msg = document.getElementById('inp-sms-msg')?.value || '';
                return `smsto:${s_ph}:${s_msg}`;
            case 'wifi':
                const ssid = document.getElementById('inp-wifi-ssid')?.value || '';
                const pass = document.getElementById('inp-wifi-pass')?.value || '';
                const t = document.getElementById('inp-wifi-type')?.value || 'WPA';
                const hid = document.getElementById('inp-wifi-hidden')?.checked ? 'true' : 'false';
                return `WIFI:T:${t};S:${ssid};P:${pass};H:${hid};;`;
            case 'vcard':
                const fn = document.getElementById('inp-vc-fname')?.value || '';
                const ln = document.getElementById('inp-vc-lname')?.value || '';
                const tel = document.getElementById('inp-vc-phone')?.value || '';
                const mail = document.getElementById('inp-vc-email')?.value || '';
                const org = document.getElementById('inp-vc-company')?.value || '';
                const url = document.getElementById('inp-vc-url')?.value || '';
                return `BEGIN:VCARD\nVERSION:3.0\nN:${ln};${fn}\nFN:${fn} ${ln}\nORG:${org}\nTEL:${tel}\nEMAIL:${mail}\nURL:${url}\nEND:VCARD`;
            default:
                return 'https://example.com';
        }
    } catch(e) {
        return 'https://example.com';
    }
}

export function getQRConfig(currentType, uploadedLogo) {
    const data = getQRData(currentType);
    const size = parseInt(document.getElementById('qr-size')?.value || 300);
    const margin = parseInt(document.getElementById('qr-margin')?.value || 10);
    const ecLevel = document.getElementById('error-correction')?.value || 'Q';
    
    // Design
    const dotsTypeEl = document.querySelector('#dots-type .active');
    const dotsType = dotsTypeEl ? dotsTypeEl.dataset.val : 'square';

    const cornersSquareTypeEl = document.querySelector('#corners-square-type .active');
    const cornersSquareType = cornersSquareTypeEl ? cornersSquareTypeEl.dataset.val : 'square';

    const cornersDotTypeEl = document.querySelector('#corners-dot-type .active');
    const cornersDotType = cornersDotTypeEl ? cornersDotTypeEl.dataset.val : 'square';

    // Colors
    const color1 = document.getElementById('qr-color-1')?.value || '#000000';
    const color2 = document.getElementById('qr-color-2')?.value || '#007bff';
    const useGradient = document.getElementById('use-gradient')?.checked || false;
    const gradType = document.getElementById('gradient-type')?.value || 'linear';
    
    let dotsOptions = { type: dotsType, color: color1 };
    if (useGradient) {
        dotsOptions.gradient = {
            type: gradType,
            rotation: 0,
            colorStops: [{ offset: 0, color: color1 }, { offset: 1, color: color2 }]
        };
    }

    const bgColor = document.getElementById('qr-bg-color')?.value || '#ffffff';
    const transparentBg = document.getElementById('transparent-bg')?.checked || false;
    const backgroundOptions = {
        color: transparentBg ? "transparent" : bgColor
    };

    const logoBgHide = document.getElementById('logo-bg-hide')?.checked || false;

    return {
        width: size,
        height: size,
        data: data,
        margin: margin,
        qrOptions: { errorCorrectionLevel: ecLevel },
        imageOptions: {
            hideBackgroundDots: logoBgHide,
            imageSize: 0.4,
            margin: 5
        },
        dotsOptions: dotsOptions,
        backgroundOptions: backgroundOptions,
        image: uploadedLogo || undefined,
        cornersSquareOptions: { type: cornersSquareType, color: color1 },
        cornersDotOptions: { type: cornersDotType, color: color1 }
    };
}

export function createQRInstance(config) {
    return new QRCodeStyling(config);
}
