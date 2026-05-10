import './styles/main.css';
import { gsap } from 'gsap';
import { jsPDF } from 'jspdf';
import { inputFields } from './components/ui.js';
import { getQRData, getQRConfig, createQRInstance } from './utils/qrHelpers.js';
import { saveToHistory, loadHistory, clearHistory } from './utils/historyManager.js';
import { showToast } from './utils/toast.js';

// --- State & Initialization ---
let qrCode = null;
let currentType = 'url';
let uploadedLogo = null;
let updateTimeout = null;

// DOM Elements
const inputContainer = document.getElementById('input-container');
const typeSelector = document.getElementById('type-selector');
const utilSelector = document.getElementById('util-selector');
const workspaceTitle = document.getElementById('workspace-title');
const qrLoading = document.getElementById('qr-loading');
const historyPanel = document.getElementById('history-panel');
const historyList = document.getElementById('history-list');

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

function initQR() {
    qrCode = createQRInstance(getQRConfig(currentType, uploadedLogo));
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
        qrCode.update(getQRConfig(currentType, uploadedLogo));
        qrLoading.classList.remove('active');
    }, 100);
}

function scheduleUpdate() {
    clearTimeout(updateTimeout);
    updateTimeout = setTimeout(updateQR, 500);
}

function setupEvents() {
    // Type Selector
    typeSelector.addEventListener('click', (e) => {
        const li = e.target.closest('li');
        if (!li) return;
        typeSelector.querySelectorAll('li').forEach(el => el.classList.remove('active'));
        li.classList.add('active');
        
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
            loadHistory(historyList);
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
        el?.addEventListener('input', (e) => {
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
                document.getElementById(id + '-hex')?.addEventListener('input', (e) => {
                    el.value = e.target.value;
                    scheduleUpdate();
                });
            }
        }
    });

    // Logo Upload
    const logoInput = document.getElementById('logo-input');
    const removeLogoBtn = document.getElementById('remove-logo');
    logoInput?.addEventListener('change', (e) => {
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

    removeLogoBtn?.addEventListener('click', () => {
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
                try {
                    const canvas = document.querySelector('#qr-code canvas');
                    if(!canvas) throw new Error("Canvas not found");
                    const imgData = canvas.toDataURL('image/png');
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
                qrCode.download({ name: `qr-code-${Date.now()}`, extension: ext });
                showToast(`${ext.toUpperCase()} Downloaded!`, 'success');
            }
        });
    });

    // Actions
    document.getElementById('copy-btn')?.addEventListener('click', async () => {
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

    document.getElementById('share-btn')?.addEventListener('click', async () => {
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

    document.getElementById('star-btn')?.addEventListener('click', () => {
        saveToHistory(qrCode, currentType, () => getQRData(currentType));
        showToast('Saved to History!', 'success');
    });

    document.getElementById('clear-history')?.addEventListener('click', () => {
        clearHistory(historyList, () => loadHistory(historyList));
    });
}

function init() {
    // Theme setup
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    if(savedTheme === 'dark') {
        const toggle = document.getElementById('theme-toggle');
        if(toggle) toggle.innerHTML = '<i class="fa-solid fa-sun"></i> Light Mode';
    }

    renderInputFields('url');
    setupEvents();
    
    // Initial GSAP Animation
    gsap.from(".sidebar", { x: -50, opacity: 0, duration: 0.8, ease: "power3.out" });
    gsap.from(".workspace", { y: 30, opacity: 0, duration: 0.8, ease: "power3.out", delay: 0.2 });
    gsap.from(".preview-panel", { x: 50, opacity: 0, duration: 0.8, ease: "power3.out", delay: 0.4 });
    
    showToast('Welcome to QRGen Pro!', 'success');
}

document.addEventListener('DOMContentLoaded', init);
