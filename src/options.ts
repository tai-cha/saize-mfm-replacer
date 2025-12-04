interface StorageData {
  allowedDomains: string[];
}

const defaultDomains: string[] = [];

const domainInput = document.getElementById('domainInput') as HTMLInputElement;
const addBtn = document.getElementById('addBtn') as HTMLButtonElement;
const domainList = document.getElementById('domainList') as HTMLUListElement;

async function loadDomains() {
  const data = await chrome.storage.sync.get({ allowedDomains: defaultDomains }) as StorageData;
  renderList(data.allowedDomains || []);
}

async function saveDomains(domains: string[]) {
  await chrome.storage.sync.set({ allowedDomains: domains });
  renderList(domains);
}

function renderList(domains: string[]) {
  domainList.innerHTML = '';
  domains.forEach(domain => {
    const li = document.createElement('li');
    li.textContent = domain;

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = '削除';
    deleteBtn.className = 'delete-btn';
    deleteBtn.onclick = async () => {
      const current = await chrome.storage.sync.get({ allowedDomains: defaultDomains }) as StorageData;
      const newDomains = (current.allowedDomains || []).filter(d => d !== domain);
      saveDomains(newDomains);
    };

    li.appendChild(deleteBtn);
    domainList.appendChild(li);
  });
}

addBtn.addEventListener('click', async () => {
  const domain = domainInput.value.trim();
  if (!domain) return;

  const data = await chrome.storage.sync.get({ allowedDomains: defaultDomains }) as StorageData;
  const currentDomains = data.allowedDomains || [];

  if (!currentDomains.includes(domain)) {
    currentDomains.push(domain);
    await saveDomains(currentDomains);
  }

  domainInput.value = '';
});

// Load on start
document.addEventListener('DOMContentLoaded', loadDomains);
