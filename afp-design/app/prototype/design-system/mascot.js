/* Nhân vật nón lá. Tâm trạng: hi chào, think đang nghĩ (lặp khi chờ), happy ăn mừng, oops có lỗi, sleep mất mạng */
const MOOD = {
  hi: ['<circle cx="40" cy="56" r="3.8"/><circle cx="60" cy="56" r="3.8"/>', 'M41 65Q50 74 59 65'],
  think: ['<circle cx="40" cy="55" r="3.8"/><circle cx="60" cy="55" r="3.8"/>', 'M45 68Q50 70 55 68'],
  happy: ['<path class="ln" d="M34.500 57Q40 50 45.500 57M54.500 57Q60 50 65.500 57"/>', 'M40 64H60Q58 76 50 76Q42 76 40 64Z'],
  oops: ['<circle cx="40" cy="57" r="3.8"/><circle cx="60" cy="57" r="3.8"/>', 'M41 70Q45.500 65 50 69T59 68'],
  sleep: ['<path class="ln" d="M34.500 56Q40 61 45.500 56M54.500 56Q60 61 65.500 56"/>', 'M46 69Q50 71 54 69']
};
const mascot = (mood = 'hi', c = '', at = '') => `<svg class="mc ${mood} ${c}" ${at} viewBox="0 0 100 100" aria-hidden="true"><g class="all"><path class="pin" d="M50 95C38 80 23 69 23 48V40H77V48C77 69 62 80 50 95Z"/><g class="eyes">${MOOD[mood][0]}</g><path class="ln mouth" d="${MOOD[mood][1]}"/><path class="cap" d="M50 7C58 23 72 34 91 40C95 41.500 94 47 89 47H11C6 47 5 41.500 9 40C28 34 42 23 50 7Z"/></g></svg>`;
const replayMascot = el => { el.classList.add('still'); void el.getBoundingClientRect(); el.classList.remove('still'); };
/* Chấm màu bung ra một lần khi xong việc */
const cheer = () => `<span class="cheer" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<i style="--a:${i * 30}deg;--r:${i % 2 ? 84 : 62}px"></i>`).join('')}</span>`;
