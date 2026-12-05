(() => {
  const codeInput = document.getElementById('mapCodeInput');
  const results = document.getElementById('searchResults');
  const savedWrap = document.getElementById('savedMaps');
  const storageKey = 'minecraft-mapper-saved-worlds-v1';
  const demoCode = '5831047291';
  const demoName = 'Pinewood Survival';
  let searchTimer;
  const readSaved = () => { try { return JSON.parse(localStorage.getItem(storageKey) || '[]'); } catch { return []; } };
  const writeSaved = list => { try { localStorage.setItem(storageKey, JSON.stringify(list)); } catch {} };
  function saveMap(code, name) {
    const list = readSaved().filter(item => item.code !== code);
    list.unshift({code, name, savedAt: new Date().toISOString()});
    writeSaved(list.slice(0, 30));
    renderSaved();
  }
  function renderSaved() {
    const list = readSaved();
    document.getElementById('savedCount').textContent = String(list.length).padStart(2,'0') + ' SAVED';
    if (!list.length) {
      savedWrap.innerHTML = '<div class="empty-saved"><span>▧</span><p>Your explored worlds will appear here.</p></div>';
      return;
    }
    savedWrap.innerHTML = list.map(item => '<div class="saved-item"><div class="saved-thumb">▦</div><div class="saved-info"><b></b><small></small></div><button class="saved-rename" type="button">Rename</button><button class="saved-open" type="button">Open map ↗</button></div>').join('');
    [...savedWrap.querySelectorAll('.saved-item')].forEach((node,index) => {
      const item = list[index];
      node.querySelector('b').textContent = item.name;
      node.querySelector('small').textContent = 'CODE ' + item.code;
      node.querySelector('.saved-rename').addEventListener('click', () => {
        const nextName = window.prompt('Server name for map ' + item.code + ':', item.name);
        if (nextName && nextName.trim()) { saveMap(item.code, nextName.trim()); }
      });
      node.querySelector('.saved-open').addEventListener('click', () => openMap(item.code, item.name));
    });
  }
  function showMessage(message, kind='') {
    results.className = 'search-results show';
    results.textContent = message;
    if (kind === 'success') results.style.borderColor = '#8caf69';
    else results.style.borderColor = '';
  }
  function openMap(code, name) {
    if (code !== demoCode) {
      showMessage('Map code ' + code + ' is saved on this device, but this preview only contains one sample world. Connect the map hosting service to load other server maps.');
      return;
    }
    saveMap(code, name || demoName);
    showMessage('World found: ' + (name || demoName) + '. Opening the interactive sample map…', 'success');
    window.setTimeout(() => { window.location.href = 'map.html?code=' + encodeURIComponent(code); }, 450);
  }
  function searchCode() {
    const code = codeInput.value.trim();
    if (!code) { results.className = 'search-results'; return; }
    if (!/^\d{10}$/.test(code)) { showMessage('Enter the 10-digit map code to search.'); return; }
    const serverName = code === demoCode ? demoName : 'Server ' + code;
    saveMap(code, serverName);
    if (code === demoCode) {
      showMessage('Map found — Pinewood Survival. Press Enter to open the interactive sample world.', 'success');
    } else {
      showMessage('Saved this code as "' + serverName + '". The live map directory is not connected yet, so this code cannot load a world in the preview.');
    }
  }
  codeInput.addEventListener('input', () => {
    codeInput.value = codeInput.value.replace(/\D/g,'').slice(0,10);
    clearTimeout(searchTimer);
    if (codeInput.value.length === 10) searchTimer = setTimeout(searchCode, 250);
    else results.className = 'search-results';
  });
  codeInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      const code = codeInput.value.trim();
      if (code === demoCode) openMap(code, demoName);
      else searchCode();
    }
  });
  document.querySelector('.spotlight').addEventListener('click', () => codeInput.focus());
  renderSaved();

  const modal = document.getElementById('createModal');
  const body = document.getElementById('modalBody');
  const title = document.getElementById('modalTitle');
  const stepNumber = document.getElementById('stepNumber');
  const progress = [...document.querySelectorAll('.modal-progress i')];
  const back = document.getElementById('backStep');
  const next = document.getElementById('nextStep');
  let step = 1, edition = 'Java', mapName = '', selectedFile = null;
  function openModal() { modal.hidden = false; document.body.style.overflow = 'hidden'; step = 1; edition = 'Java'; renderStep(); }
  function closeModal() { modal.hidden = true; document.body.style.overflow = ''; }
  document.getElementById('startCreate').addEventListener('click', openModal);
  document.getElementById('closeModal').addEventListener('click', closeModal);
  modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !modal.hidden) closeModal(); });
  function renderStep() {
    stepNumber.textContent = '0' + step;
    progress.forEach((bar,index) => bar.classList.toggle('active', index < step));
    back.disabled = step === 1;
    next.textContent = step === 3 ? 'Prepare map →' : 'Continue →';
    if (step === 1) {
      title.textContent = 'Choose your edition';
      body.innerHTML = '<div class="edition-options"><button class="edition-choice selected" data-edition="Java"><b>JAVA</b><small>PC · Java Edition</small></button><button class="edition-choice" data-edition="Bedrock"><b>BEDROCK</b><small>Windows · Console · Mobile</small></button></div>';
      body.querySelectorAll('[data-edition]').forEach(button => button.addEventListener('click', () => { edition = button.dataset.edition; body.querySelectorAll('[data-edition]').forEach(b => b.classList.toggle('selected', b === button)); }));
    } else if (step === 2) {
      title.textContent = 'Name your server';
      body.innerHTML = '<div class="form-field"><label for="serverName">SERVER / WORLD NAME</label><input id="serverName" maxlength="48" placeholder="e.g. Pinewood Survival" value="' + escapeHtml(mapName) + '"></div><p class="modal-note">This name will identify the world in your saved map list.</p>';
    } else {
      title.textContent = 'Choose your world file';
      body.innerHTML = '<div class="upload-zone">▧<br><br>Choose your Minecraft world save<br><small>Java: world folder / ZIP · Bedrock: exported world</small><input id="worldFile" type="file" accept=".zip,.mcworld,.mcworldtemplate"></div>';
      const fileInput = document.getElementById('worldFile');
      fileInput.addEventListener('change', () => { selectedFile = fileInput.files[0] || null; });
    }
  }
  function escapeHtml(value) { return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char])); }
  back.addEventListener('click', () => { if (step > 1) { if (step === 3) selectedFile = null; step--; renderStep(); } });
  next.addEventListener('click', () => {
    if (step === 1) { step = 2; renderStep(); return; }
    if (step === 2) {
      mapName = document.getElementById('serverName').value.trim();
      if (!mapName) { document.getElementById('serverName').focus(); document.getElementById('serverName').style.borderColor = '#df9b64'; return; }
      step = 3; renderStep(); return;
    }
    if (!selectedFile) { document.getElementById('worldFile').focus(); return; }
    title.textContent = 'Import flow preview';
    body.innerHTML = '<p class="modal-note">Ready to prepare <b>' + escapeHtml(mapName) + '</b> (' + edition + '). Selected file: <b>' + escapeHtml(selectedFile.name) + '</b>.</p><p class="modal-note">The website design flow is ready, but the actual Java/Bedrock world parser and hosted map publishing service still need to be built. Your world file has not been uploaded.</p>';
    stepNumber.textContent = '03';
    next.textContent = 'Done';
    next.onclick = () => { next.onclick = null; closeModal(); };
  });
})();