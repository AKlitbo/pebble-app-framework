// the smallest own settings page, which pulls in plain CSS and CSS a plugin hands back, then draws one line
import './page.css';
import './look.fake';

const root = document.getElementById('app');

if (root) {
  root.textContent = 'fixture page';
}
