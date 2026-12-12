const message = document.getElementById('startup-error');
document.getElementById('cabinet-screen').classList.add('hidden');
document.getElementById('modal-layer').classList.add('hidden');
document.getElementById('world-screen').classList.remove('hidden');
document.body.classList.remove('app-loading');
try {
  await import('./app.js');
} catch (error) {
  message.textContent = `The game could not start. ${error.message}`;
  message.classList.remove('hidden');
  document.body.classList.remove('app-loading');
}

