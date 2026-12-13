(function () {
  const panels = {
    wave: `
      <div class="tool-panel" data-tool-panel="wave">
        <label>Tốc độ v (m/s)<input type="number" step="any" data-wave-v value="340"></label>
        <label>Tần số f (Hz)<input type="number" step="any" data-wave-f value="440"></label>
        <button class="button button--dark" type="button" data-calc-wave>Tính bước sóng</button>
        <div class="tool-result" data-wave-result>λ = 0,773 m</div>
      </div>`,
    oscillator: `
      <div class="tool-panel" data-tool-panel="oscillator" hidden>
        <label>Biên độ A (cm)<input type="number" step="any" data-osc-a value="5"></label>
        <label>Tần số f (Hz)<input type="number" step="any" data-osc-f value="2"></label>
        <label>Li độ x (cm)<input type="number" step="any" data-osc-x value="3"></label>
        <button class="button button--dark" type="button" data-calc-osc>Tính các đại lượng</button>
        <div class="tool-result" data-osc-result>ω = 12,57 rad/s · vₘₐₓ = 62,83 cm/s</div>
      </div>`,
    standing: `
      <div class="tool-panel" data-tool-panel="standing" hidden>
        <label>Chiều dài L (m)<input type="number" step="any" data-stand-l value="1.2"></label>
        <label>Tốc độ v (m/s)<input type="number" step="any" data-stand-v value="60"></label>
        <label>Số bó sóng n<input type="number" min="1" step="1" data-stand-n value="3"></label>
        <button class="button button--dark" type="button" data-calc-standing>Tính f và λ</button>
        <div class="tool-result" data-stand-result>λ = 0,8 m · f = 75 Hz</div>
      </div>`
  };

  function numberText(value, digits = 3) {
    return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: digits }).format(value);
  }

  function positiveNumber(selector) {
    const value = Number(document.querySelector(selector)?.value);
    return Number.isFinite(value) && value > 0 ? value : null;
  }

  function render() {
    const root = document.querySelector('#physics-tools');
    root.innerHTML = `
      <div class="tool-tabs"><button class="is-active" type="button" data-tool-tab="wave">Sóng</button><button type="button" data-tool-tab="oscillator">Dao động</button><button type="button" data-tool-tab="standing">Sóng dừng</button></div>
      ${panels.wave}${panels.oscillator}${panels.standing}
    `;
  }

  function activate(name) {
    document.querySelectorAll('[data-tool-tab]').forEach(button => button.classList.toggle('is-active', button.dataset.toolTab === name));
    document.querySelectorAll('[data-tool-panel]').forEach(panel => { panel.hidden = panel.dataset.toolPanel !== name; });
  }

  function calculateWave() {
    const speed = positiveNumber('[data-wave-v]');
    const frequency = positiveNumber('[data-wave-f]');
    const result = document.querySelector('[data-wave-result]');
    if (!speed || !frequency) { result.textContent = 'Nhập v và f lớn hơn 0.'; return; }
    const wavelength = speed / frequency;
    result.textContent = `λ = v/f = ${numberText(wavelength)} m · T = ${numberText(1 / frequency, 5)} s`;
  }

  function calculateOscillator() {
    const amplitude = positiveNumber('[data-osc-a]');
    const frequency = positiveNumber('[data-osc-f]');
    const displacement = Number(document.querySelector('[data-osc-x]')?.value);
    const result = document.querySelector('[data-osc-result]');
    if (!amplitude || !frequency || !Number.isFinite(displacement) || Math.abs(displacement) > amplitude) {
      result.textContent = 'Cần A, f > 0 và |x| ≤ A.';
      return;
    }
    const omega = 2 * Math.PI * frequency;
    const maxSpeed = omega * amplitude;
    const speed = omega * Math.sqrt(Math.max(0, amplitude ** 2 - displacement ** 2));
    const acceleration = -(omega ** 2) * displacement;
    result.textContent = `ω = ${numberText(omega)} rad/s · vₘₐₓ = ${numberText(maxSpeed)} cm/s · |v| = ${numberText(speed)} cm/s · a = ${numberText(acceleration)} cm/s²`;
  }

  function calculateStanding() {
    const length = positiveNumber('[data-stand-l]');
    const speed = positiveNumber('[data-stand-v]');
    const loops = positiveNumber('[data-stand-n]');
    const result = document.querySelector('[data-stand-result]');
    if (!length || !speed || !loops || !Number.isInteger(loops)) { result.textContent = 'Nhập L, v > 0 và n là số nguyên dương.'; return; }
    const wavelength = 2 * length / loops;
    const frequency = speed / wavelength;
    result.textContent = `λ = 2L/n = ${numberText(wavelength)} m · f = v/λ = ${numberText(frequency)} Hz`;
  }

  function handleClick(event) {
    const tab = event.target.closest('[data-tool-tab]');
    if (tab) activate(tab.dataset.toolTab);
    if (event.target.closest('[data-calc-wave]')) calculateWave();
    if (event.target.closest('[data-calc-osc]')) calculateOscillator();
    if (event.target.closest('[data-calc-standing]')) calculateStanding();
  }

  window.PhysicsTools = { render, handleClick };
})();
