export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function setupWorkbench({
  convert,        // (text) => ({ result, info }), hata için Error fırlatır
  example,        // string veya () => string
  filename,       // indirilecek dosya adı
  mime = 'text/plain;charset=utf-8',
  emptyMessage,
  watch = [],     // değişince yeniden dönüştürecek kontrollerin id'leri
}) {
  const $ = (id) => document.getElementById(id);
  const input = $('input');
  const output = $('output');
  const status = $('status');
  const copyBtn = $('copy');
  const downloadBtn = $('download');

    function setStatus(text, state = 'idle') {
    status.textContent = text;
    status.dataset.state = state;
    status.classList.toggle('is-error', state === 'error');
  }

  function setOutput(text) {
    output.value = text;
    copyBtn.disabled = downloadBtn.disabled = !text;
  }

  function run() {
    if (!input.value.trim()) {
      setOutput('');
      setStatus(emptyMessage);
      return;
    }
    try {
      const { result, info } = convert(input.value);
      setOutput(result);
      setStatus(info, 'ok');
    } catch (e) {
      setOutput('');
      setStatus(e.message, 'error');
    }
  }

  input.addEventListener('input', run);
  watch.forEach((id) => $(id).addEventListener('change', run));

  $('example').addEventListener('click', () => {
    input.value = typeof example === 'function' ? example() : example;
    run();
  });

  $('clear').addEventListener('click', () => {
    input.value = '';
    run();
    input.focus();
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(output.value);
      copyBtn.textContent = 'Copied';
    } catch {
      copyBtn.textContent = 'Copy failed';
    }
    setTimeout(() => (copyBtn.textContent = 'Copy'), 1500);
  });

  downloadBtn.addEventListener('click', () => {
    if (!output.value) return;
    const blob = new Blob([output.value], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  });

  setStatus(emptyMessage);
}