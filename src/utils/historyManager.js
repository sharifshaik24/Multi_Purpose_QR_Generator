import { showToast } from './toast.js';

export function saveToHistory(qrCodeInstance, currentType, getQRData) {
    qrCodeInstance.getRawData('png').then(blob => {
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
            // keep last 20 items
            if(history.length > 20) history.pop();
            localStorage.setItem('qr_history', JSON.stringify(history));
        };
        reader.readAsDataURL(blob);
    });
}

export function loadHistory(historyList, onDeleteCallback) {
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
            deleteHistoryItem(item.id, historyList, onDeleteCallback);
        });

        div.addEventListener('click', () => {
            // Placeholder for restore functionality
            showToast('Viewed from history', 'info');
        });

        historyList.appendChild(div);
    });
}

export function deleteHistoryItem(id, historyList, onDeleteCallback) {
    let history = JSON.parse(localStorage.getItem('qr_history') || '[]');
    history = history.filter(item => item.id !== id);
    localStorage.setItem('qr_history', JSON.stringify(history));
    
    if(onDeleteCallback) {
        onDeleteCallback();
    }
    showToast('Item deleted', 'success');
}

export function clearHistory(historyList, onDeleteCallback) {
    localStorage.removeItem('qr_history');
    if(onDeleteCallback) {
        onDeleteCallback();
    }
    showToast('History Cleared', 'success');
}
