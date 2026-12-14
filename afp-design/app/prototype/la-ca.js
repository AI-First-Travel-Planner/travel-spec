/* La Cà thay nhân vật cũ ở mọi màn. Hình vẽ ở brand/mascot/mascots.js */
const mascot = (mood = 'hi', c = '') => LaCa.nv('chibi', mood, 'mc ' + c);
const replayMascot = el => { el.classList.add('still'); void el.getBoundingClientRect(); el.classList.remove('still'); };
/* Chấm màu bung ra một lần khi xong việc */
const cheer = () => `<span class="cheer" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<i style="--a:${i * 30}deg;--r:${i % 2 ? 84 : 62}px"></i>`).join('')}</span>`;
