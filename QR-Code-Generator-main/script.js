/**
 * QRGen Pro - Main Application Logic
 * Uses qr-code-styling for advanced QR code generation
 */

// --- State & Initialization ---
let qrCode = null;
let currentType = 'url';
let uploadedLogo = null;
let updateTimeout = null;

// DOM Elements
const inputContainer = document.getElementById('input-container');
const typeSelector = document.getElementById('type-selector');
const utilSelector = document.getElementById('util-selector');
const themeToggle = document.getElementById('theme-toggle');
const workspaceTitle = document.getElementById('workspace-title');
const qrLoading = document.getElementById('qr-loading');
const historyPanel = document.getElementById('history-panel');
const historyList = document.getElementById('history-list');

// Toast System
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = 'fa-info-circle';
    if(type === 'success') icon = 'fa-check-circle';
    if(type === 'error') icon = 'fa-exclamation-circle';

    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// --- Dynamic Input Generators ---
const inputFields = {
    url: `<div class="form-group">
            <label>Website URL</label>
            <input type="url" id="inp-url" class="form-control" placeholder="https://example.com" value="https://example.com">
          </div>`,
    text: `<div class="form-group">
            <label>Text Content</label>
            <textarea id="inp-text" class="form-control" placeholder="Enter your text here..."></textarea>
           </div>`,
    email: `<div class="form-group">
                <label>Email Address</label>
                <input type="email" id="inp-email" class="form-control" placeholder="you@example.com">
            </div>
            <div class="form-group">
                <label>Subject</label>
                <input type="text" id="inp-subject" class="form-control" placeholder="Email Subject">
            </div>
            <div class="form-group">
                <label>Message</label>
                <textarea id="inp-message" class="form-control" placeholder="Email Body"></textarea>
            </div>`,
    phone: `<div class="form-group">
                <label>Phone Number</label>
                <input type="tel" id="inp-phone" class="form-control" placeholder="+1234567890">
            </div>`,
    sms: `<div class="form-group">
                <label>Phone Number</label>
                <input type="tel" id="inp-sms-phone" class="form-control" placeholder="+1234567890">
            </div>
            <div class="form-group">
                <label>Message</label>
                <textarea id="inp-sms-msg" class="form-control" placeholder="SMS Message"></textarea>
            </div>`,
    wifi: `<div class="form-group">
                <label>Network Name (SSID)</label>
                <input type="text" id="inp-wifi-ssid" class="form-control" placeholder="Network Name">
            </div>
            <div class="form-group">
                <label>Password</label>
                <input type="password" id="inp-wifi-pass" class="form-control" placeholder="Password">
            </div>
            <div class="form-group">
                <label>Encryption</label>
                <select id="inp-wifi-type">
                    <option value="WPA">WPA/WPA2/WPA3</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">None</option>
                </select>
            </div>
            <div class="form-group toggle-group">
                <label>Hidden Network</label>
                <label class="switch">
                    <input type="checkbox" id="inp-wifi-hidden">
                    <span class="slider round"></span>
                </label>
            </div>`,
    vcard: `<div class="form-group">
                <label>First Name</label>
                <input type="text" id="inp-vc-fname" class="form-control" placeholder="John">
            </div>
            <div class="form-group">
                <label>Last Name</label>
                <input type="text" id="inp-vc-lname" class="form-control" placeholder="Doe">
            </div>
            <div class="form-group">
                <label>Phone</label>
                <input type="tel" id="inp-vc-phone" class="form-control" placeholder="+1234567890">
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" id="inp-vc-email" class="form-control" placeholder="john@example.com">
            </div>
            <div class="form-group">
                <label>Company</label>
                <input type="text" id="inp-vc-company" class="form-control" placeholder="Company Name">
            </div>
            <div class="form-group">
                <label>Website</label>
                <input type="url" id="inp-vc-url" class="form-control" placeholder="https://example.com">
            </div>`
};

function renderInputFields(type) {
    currentType = type;
    inputContainer.innerHTML = inputFields[type];
    workspaceTitle.innerHTML = `Create ${type.toUpperCase()} QR Code`;
    
    // Attach event listeners to new inputs
    const inputs = inputContainer.querySelectorAll('input, textarea, select');
    inputs.forEach(inp => {
        inp.addEventListener('input', scheduleUpdate);
    });
    
    scheduleUpdate();
}

function getQRData() {
    try {
        switch(currentType) {
            case 'url':
                return document.getElementById('inp-url').value || 'https://example.com';
            case 'text':
                return document.getElementById('inp-text').value || 'Hello World';
            case 'email':
                const em = document.getElementById('inp-email').value;
                const sub = document.getElementById('inp-subject').value;
                const msg = document.getElementById('inp-message').value;
                return `mailto:${em}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(msg)}`;
            case 'phone':
                return `tel:${document.getElementById('inp-phone').value}`;
            case 'sms':
                const s_ph = document.getElementById('inp-sms-phone').value;
                const s_msg = document.getElementById('inp-sms-msg').value;
                return `smsto:${s_ph}:${s_msg}`;
            case 'wifi':
                const ssid = document.getElementById('inp-wifi-ssid').value;
                const pass = document.getElementById('inp-wifi-pass').value;
                const t = document.getElementById('inp-wifi-type').value;
                const hid = document.getElementById('inp-wifi-hidden').checked ? 'true' : 'false';
                return `WIFI:T:${t};S:${ssid};P:${pass};H:${hid};;`;
            case 'vcard':
                const fn = document.getElementById('inp-vc-fname').value;
                const ln = document.getElementById('inp-vc-lname').value;
                const tel = document.getElementById('inp-vc-phone').value;
                const mail = document.getElementById('inp-vc-email').value;
                const org = document.getElementById('inp-vc-company').value;
                const url = document.getElementById('inp-vc-url').value;
                return \`BEGIN:VCARD\\nVERSION:3.0\\nN:\${ln};\${fn}\\nFN:\${fn} \${ln}\\nORG:\${org}\\nTEL:\${tel}\\nEMAIL:\${mail}\\nURL:\${url}\\nEND:VCARD\`;
            default:
                return 'https://example.com';
        }
    } catch(e) {
        return 'https://example.com';
    }
}

// --- QR Configuration Builder ---
function getQRConfig() {
    const data = getQRData();
    const size = parseInt(document.getElementById('qr-size').value);
    const margin = parseInt(document.getElementById('qr-margin').value);
    const ecLevel = document.getElementById('error-correction').value;
    
    // Design
    const dotsType = document.querySelector('#dots-type .active').dataset.val;
    const cornersSquareType = document.querySelector('#corners-square-type .active').dataset.val;
    const cornersDotType = document.querySelector('#corners-dot-type .active').dataset.val;

    // Colors
    const color1 = document.getElementById('qr-color-1').value;
    const color2 = document.getElementById('qr-color-2').value;
    const useGradient = document.getElementById('use-gradient').checked;
    const gradType = document.getElementById('gradient-type').value;
    
    let dotsOptions = { type: dotsType, color: color1 };
    if (useGradient) {
        dotsOptions.gradient = {
            type: gradType,
            rotation: 0,
            colorStops: [{ offset: 0, color: color1 }, { offset: 1, color: color2 }]
        };
    }

    const bgColor = document.getElementById('qr-bg-color').value;
    const transparentBg = document.getElementById('transparent-bg').checked;
    const backgroundOptions = {
        color: transparentBg ? "transparent" : bgColor
    };

    const logoBgHide = document.getElementById('logo-bg-hide').checked;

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

// --- QR Generation & Updating ---
function initQR() {
    qrCode = new QRCodeStyling(getQRConfig());
    const container = document.getElementById("qr-code");
    container.innerHTML = '';
    qrCode.append(container);
}

function updateQR() {
    if (!qrCode) {
        initQR();
        return;
    }
    qrLoading.classList.add('active');
    
    setTimeout(() => {
        qrCode.update(getQRConfig());
        qrLoading.classList.remove('active');
    }, 100); // small delay to show loading UI
}

function scheduleUpdate() {
    clearTimeout(updateTimeout);
    updateTimeout = setTimeout(updateQR, 500);
}

// --- Event Listeners Setup ---
function setupEvents() {
    // Type Selector
    typeSelector.addEventListener('click', (e) => {
        const li = e.target.closest('li');
        if (!li) return;
        typeSelector.querySelectorAll('li').forEach(el => el.classList.remove('active'));
        li.classList.add('active');
        
        // Hide history if open
        historyPanel.style.display = 'none';
        document.querySelector('.workspace-content').style.display = 'block';

        renderInputFields(li.dataset.type);
    });

    // Utilities Selector (History, Theme)
    utilSelector.addEventListener('click', (e) => {
        const li = e.target.closest('li');
        if (!li) return;
        
        if (li.id === 'theme-toggle') {
            const html = document.documentElement;
            const current = html.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';
            html.setAttribute('data-theme', next);
            li.innerHTML = next === 'dark' ? '<i class="fa-solid fa-sun"></i> Light Mode' : '<i class="fa-solid fa-moon"></i> Dark Mode';
            localStorage.setItem('theme', next);
            return;
        }

        if (li.dataset.tab === 'history') {
            typeSelector.querySelectorAll('li').forEach(el => el.classList.remove('active'));
            document.querySelector('.workspace-content').style.display = 'none';
            historyPanel.style.display = 'block';
            workspaceTitle.innerHTML = 'History';
            loadHistory();
        }
    });

    // Customization Tabs
    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById(tab.dataset.target).classList.add('active');
        });
    });

    // Grid Selects (Design tab)
    document.querySelectorAll('.grid-select').forEach(grid => {
        grid.addEventListener('click', (e) => {
            const item = e.target.closest('.select-item');
            if (!item) return;
            grid.querySelectorAll('.select-item').forEach(el => el.classList.remove('active'));
            item.classList.add('active');
            scheduleUpdate();
        });
    });

    // Range Inputs
    ['qr-size', 'qr-margin'].forEach(id => {
        const el = document.getElementById(id);
        el.addEventListener('input', (e) => {
            document.getElementById(id.replace('qr-', '') + '-val').textContent = e.target.value;
            scheduleUpdate();
        });
    });

    // General Inputs & Selects
    const optionIds = ['error-correction', 'qr-color-1', 'qr-color-2', 'qr-bg-color', 'gradient-type', 'use-gradient', 'transparent-bg', 'logo-bg-hide'];
    optionIds.forEach(id => {
        const el = document.getElementById(id);
        if(el) {
            el.addEventListener('change', () => {
                if(id === 'use-gradient') {
                    document.querySelector('.gradient-opts').style.display = el.checked ? 'block' : 'none';
                }
                scheduleUpdate();
            });
            if(el.type === 'color') {
                el.addEventListener('input', (e) => {
                    document.getElementById(id + '-hex').value = e.target.value;
                    scheduleUpdate();
                });
                document.getElementById(id + '-hex').addEventListener('input', (e) => {
                    el.value = e.target.value;
                    scheduleUpdate();
                });
            }
        }
    });

    // Logo Upload
    const logoInput = document.getElementById('logo-input');
    const removeLogoBtn = document.getElementById('remove-logo');
    logoInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            uploadedLogo = event.target.result;
            removeLogoBtn.style.display = 'block';
            scheduleUpdate();
            showToast('Logo uploaded successfully', 'success');
        };
        reader.readAsDataURL(file);
    });

    removeLogoBtn.addEventListener('click', () => {
        uploadedLogo = null;
        logoInput.value = '';
        removeLogoBtn.style.display = 'none';
        scheduleUpdate();
        showToast('Logo removed');
    });

    // Download Buttons
    document.querySelectorAll('[data-download]').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const ext = e.target.dataset.download;
            
            if (ext === 'pdf') {
                // PDF Export logic
                try {
                    const canvas = document.querySelector('#qr-code canvas');
                    if(!canvas) throw new Error("Canvas not found");
                    const imgData = canvas.toDataURL('image/png');
                    const { jsPDF } = window.jspdf;
                    const pdf = new jsPDF({
                        orientation: 'portrait',
                        unit: 'mm',
                        format: 'a4'
                    });
                    
                    pdf.text("QR Code generated by QRGen Pro", 105, 20, {align: 'center'});
                    pdf.addImage(imgData, 'PNG', 55, 30, 100, 100);
                    pdf.save(`qr-code-${Date.now()}.pdf`);
                    showToast('PDF Downloaded!', 'success');
                } catch(err) {
                    console.error(err);
                    showToast('Error generating PDF', 'error');
                }
            } else {
                // PNG, SVG, JPG
                qrCode.download({ name: `qr-code-${Date.now()}`, extension: ext });
                showToast(`${ext.toUpperCase()} Downloaded!`, 'success');
            }
        });
    });

    // Actions
    document.getElementById('copy-btn').addEventListener('click', async () => {
        try {
            const canvas = document.querySelector('#qr-code canvas');
            canvas.toBlob(async (blob) => {
                await navigator.clipboard.write([
                    new ClipboardItem({ 'image/png': blob })
                ]);
                showToast('Image copied to clipboard!', 'success');
            });
        } catch (err) {
            showToast('Failed to copy. Browser might not support it.', 'error');
        }
    });

    document.getElementById('share-btn').addEventListener('click', async () => {
        if (navigator.share) {
            try {
                const canvas = document.querySelector('#qr-code canvas');
                canvas.toBlob(async (blob) => {
                    const file = new File([blob], 'qr-code.png', { type: 'image/png' });
                    await navigator.share({
                        title: 'My QR Code',
                        text: 'Check out this QR Code generated by QRGen Pro',
                        files: [file]
                    });
                });
            } catch (err) {
                console.log(err);
            }
        } else {
            showToast('Web Share API not supported in this browser', 'error');
        }
    });

    document.getElementById('star-btn').addEventListener('click', () => {
        saveToHistory();
        showToast('Saved to History!', 'success');
    });

    document.getElementById('clear-history').addEventListener('click', () => {
        localStorage.removeItem('qr_history');
        loadHistory();
        showToast('History Cleared');
    });
}

// --- History Management ---
function saveToHistory() {
    qrCode.getRawData('png').then(blob => {
        const reader = new FileReader();
        reader.onload = function() {
            const base64 = reader.result;
            const history = JSON.parse(localStorage.getItem('qr_history') || '[]');
            const newItem = {
                id: Date.now(),
                type: currentType,
                data: getQRData(),
                image: base64,
                date: new Date().toLocaleString()
            };
            history.unshift(newItem);
            // keep last 20
            if(history.length > 20) history.pop();
            localStorage.setItem('qr_history', JSON.stringify(history));
        };
        reader.readAsDataURL(blob);
    });
}

function loadHistory() {
    const history = JSON.parse(localStorage.getItem('qr_history') || '[]');
    historyList.innerHTML = '';
    
    if(history.length === 0) {
        historyList.innerHTML = '<div class="empty-state">No history yet. Save some QR codes!</div>';
        return;
    }

    history.forEach(item => {
        const div = document.createElement('div');
        div.className = 'history-item';
        div.innerHTML = `
            <img src="${item.image}" alt="QR">
            <span class="history-item-type">${item.type}</span>
            <span class="history-item-date">${item.date}</span>
            <button class="delete-btn" data-id="${item.id}"><i class="fa-solid fa-times"></i></button>
        `;
        
        div.querySelector('.delete-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            deleteHistoryItem(item.id);
        });

        div.addEventListener('click', () => {
            // Restore functionality could be added here
            showToast('Viewed from history');
        });

        historyList.appendChild(div);
    });
}

function deleteHistoryItem(id) {
    let history = JSON.parse(localStorage.getItem('qr_history') || '[]');
    history = history.filter(item => item.id !== id);
    localStorage.setItem('qr_history', JSON.stringify(history));
    loadHistory();
    showToast('Item deleted');
}

// --- Initialization ---
function init() {
    // Register Service Worker for PWA
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js').then(reg => {
                console.log('ServiceWorker registration successful');
            }).catch(err => {
                console.log('ServiceWorker registration failed: ', err);
            });
        });
    }

    // Theme setup
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    if(savedTheme === 'dark') {
        document.getElementById('theme-toggle').innerHTML = '<i class="fa-solid fa-sun"></i> Light Mode';
    }

    renderInputFields('url');
    setupEvents();
    
    // Initial GSAP Animation
    gsap.from(".sidebar", { x: -50, opacity: 0, duration: 0.8, ease: "power3.out" });
    gsap.from(".workspace", { y: 30, opacity: 0, duration: 0.8, ease: "power3.out", delay: 0.2 });
    gsap.from(".preview-panel", { x: 50, opacity: 0, duration: 0.8, ease: "power3.out", delay: 0.4 });
    
    showToast('Welcome to QRGen Pro!', 'success');
}

// Start
document.addEventListener('DOMContentLoaded', init);
