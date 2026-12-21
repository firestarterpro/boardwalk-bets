const message = document.getElementById('startup-error');
// Chrome may offer the install prompt before the game has finished loading. Keep it for the main menu.
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  window.__installPrompt = event;
});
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

