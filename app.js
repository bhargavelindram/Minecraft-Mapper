(() => {
  const shell = document.getElementById('mapShell');
  const world = document.getElementById('mapWorld');
  const coordX = document.getElementById('coordX');
  const coordY = document.getElementById('coordY');
  const coordZ = document.getElementById('coordZ');
  const copy = document.getElementById('copyCoords');
  const zoomValue = document.getElementById('zoomValue');
  let scale = 1, offsetX = 0, offsetY = 0, dragging = false, startX = 0, startY = 0, lastX = 0, lastY = 0;
  const originX = -256, originZ = -256, blocksPerMapPixel = 1;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  function render() {
    world.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${scale})`;
    zoomValue.textContent = `${Math.round(scale * 100)}%`;
  }
  function coordsAt(event) {
    const rect = shell.getBoundingClientRect();
    const localX = (event.clientX - rect.left - rect.width / 2 - offsetX) / scale + rect.width / 2;
    const localY = (event.clientY - rect.top - rect.height / 2 - offsetY) / scale + rect.height / 2;
    return {x: Math.floor(originX + (localX / rect.width) * 512 * blocksPerMapPixel), y: 72, z: Math.floor(originZ + (localY / rect.height) * 512 * blocksPerMapPixel)};
  }
  shell.addEventListener('pointerdown', e => {
    if (e.target.closest('.poi') || e.target.closest('.zoom-controls')) return;
    dragging = true; startX = e.clientX; startY = e.clientY; lastX = offsetX; lastY = offsetY;
    shell.classList.add('dragging'); shell.setPointerCapture(e.pointerId);
  });
  shell.addEventListener('pointermove', e => {
    if (dragging) { offsetX = lastX + e.clientX - startX; offsetY = lastY + e.clientY - startY; render(); }
    const c = coordsAt(e); coordX.textContent = c.x; coordY.textContent = c.y; coordZ.textContent = c.z;
    document.getElementById('coordHelp').textContent = 'Illustrative coordinates from the demo map.';
    copy.disabled = false;
  });
  shell.addEventListener('pointerup', () => { dragging = false; shell.classList.remove('dragging'); });
  shell.addEventListener('pointercancel', () => { dragging = false; shell.classList.remove('dragging'); });
  shell.addEventListener('wheel', e => { e.preventDefault(); scale = clamp(scale * (e.deltaY < 0 ? 1.12 : 0.89), .55, 4); render(); }, {passive:false});
  document.getElementById('zoomIn').addEventListener('click', () => { scale = clamp(scale * 1.2, .55, 4); render(); });
  document.getElementById('zoomOut').addEventListener('click', () => { scale = clamp(scale / 1.2, .55, 4); render(); });
  document.getElementById('reset').addEventListener('click', () => { scale = 1; offsetX = 0; offsetY = 0; render(); });
  copy.addEventListener('click', async () => {
    const command = `/tp @s ${coordX.textContent} ${coordY.textContent} ${coordZ.textContent}`;
    try { await navigator.clipboard.writeText(command); copy.textContent = 'Copied!'; setTimeout(() => copy.textContent = 'Copy teleport command', 1200); }
    catch { copy.textContent = command; }
  });
  document.querySelectorAll('.poi').forEach(marker => marker.addEventListener('click', () => {
    document.getElementById('poiName').textContent = marker.dataset.name;
    document.getElementById('poiCoords').textContent = `X ${marker.dataset.x} · Y ${marker.dataset.y} · Z ${marker.dataset.z}`;
    coordX.textContent = marker.dataset.x; coordY.textContent = marker.dataset.y; coordZ.textContent = marker.dataset.z; copy.disabled = false;
  }));
  render();
})();