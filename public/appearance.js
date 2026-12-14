try {
  if (localStorage.getItem('nk-theme') === 'light') {
    document.documentElement.dataset.theme = 'light';
  }
} catch {
  // The default stylesheet remains available when storage is restricted.
}
