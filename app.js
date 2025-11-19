// State
let entries = [];
let activeEntryId = null;

// DOM Elements
const elements = {
    entriesList: document.getElementById('entries-list'),
    btnNewEntry: document.getElementById('btn-new-entry'),
    btnSave: document.getElementById('btn-save'),
    btnDelete: document.getElementById('btn-delete'),
    entryTitle: document.getElementById('entry-title'),
    entryBody: document.getElementById('entry-body'),
    dateDisplay: document.getElementById('date-display'),
    saveStatus: document.getElementById('save-status')
};

// Initialize
function init() {
    loadEntries();
    renderEntryList();
    
    // Event Listeners
    elements.btnNewEntry.addEventListener('click', createNewEntry);
    elements.btnSave.addEventListener('click', saveEntry);
    elements.btnDelete.addEventListener('click', deleteEntry);
    
    // Auto-save on input (debounced could be better, but simple for now)
    elements.entryTitle.addEventListener('input', () => setUnsavedChanges());
    elements.entryBody.addEventListener('input', () => setUnsavedChanges());
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            saveEntry();
        }
    });

    if (entries.length > 0) {
        selectEntry(entries[0].id);
    } else {
        createNewEntry();
    }
}

// Core Functions
function loadEntries() {
    const saved = localStorage.getItem('journal_entries');
    if (saved) {
        entries = JSON.parse(saved);
        // Sort by date desc
        entries.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    }
}

function saveEntriesToStorage() {
    localStorage.setItem('journal_entries', JSON.stringify(entries));
}

function createNewEntry() {
    const newEntry = {
        id: Date.now().toString(),
        title: '',
        body: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    entries.unshift(newEntry);
    selectEntry(newEntry.id);
    renderEntryList();
    elements.entryTitle.focus();
    showStatus('New entry created');
}

function selectEntry(id) {
    activeEntryId = id;
    const entry = entries.find(e => e.id === id);
    
    if (!entry) return;
    
    // Update UI
    elements.entryTitle.value = entry.title;
    elements.entryBody.value = entry.body;
    elements.dateDisplay.textContent = formatDate(entry.updatedAt);
    elements.btnDelete.style.display = 'inline-block';
    
    // Update List Selection
    renderEntryList();
}

function saveEntry() {
    if (!activeEntryId) return;
    
    const entryIndex = entries.findIndex(e => e.id === activeEntryId);
    if (entryIndex === -1) return;
    
    const updatedEntry = {
        ...entries[entryIndex],
        title: elements.entryTitle.value,
        body: elements.entryBody.value,
        updatedAt: new Date().toISOString()
    };
    
    // Move to top if updated
    entries.splice(entryIndex, 1);
    entries.unshift(updatedEntry);
    
    saveEntriesToStorage();
    renderEntryList();
    showStatus('Saved');
    elements.dateDisplay.textContent = formatDate(updatedEntry.updatedAt);
}

function deleteEntry() {
    if (!activeEntryId) return;
    
    if (confirm('Are you sure you want to delete this entry?')) {
        entries = entries.filter(e => e.id !== activeEntryId);
        saveEntriesToStorage();
        
        if (entries.length > 0) {
            selectEntry(entries[0].id);
        } else {
            createNewEntry();
        }
        renderEntryList();
    }
}

// UI Helper Functions
function renderEntryList() {
    elements.entriesList.innerHTML = '';
    
    entries.forEach(entry => {
        const card = document.createElement('div');
        card.className = `entry-card ${entry.id === activeEntryId ? 'active' : ''}`;
        card.onclick = () => selectEntry(entry.id);
        
        const title = entry.title || 'Untitled Entry';
        const preview = entry.body ? entry.body.substring(0, 60) + '...' : 'No content';
        const date = formatDate(entry.updatedAt);
        
        card.innerHTML = `
            <div class="entry-card-title">${escapeHtml(title)}</div>
            <div class="entry-card-date">${date}</div>
            <div class="entry-card-preview">${escapeHtml(preview)}</div>
        `;
        
        elements.entriesList.appendChild(card);
    });
}

function formatDate(isoString) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(isoString).toLocaleDateString('en-US', options);
}

function setUnsavedChanges() {
    elements.saveStatus.textContent = 'Unsaved changes...';
}

function showStatus(msg) {
    elements.saveStatus.textContent = msg;
    setTimeout(() => {
        elements.saveStatus.textContent = '';
    }, 2000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Start App
init();
