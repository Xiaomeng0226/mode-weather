// 心情气象台 · 本地记录应用
// 数据仅保存在浏览器 localStorage，不上传服务器

const STORAGE_KEY = 'mood_records_v1';

let selectedMood = null;
let selectedColor = '#9aa5b1';

const moodGrid = document.getElementById('moodGrid');
const noteInput = document.getElementById('noteInput');
const saveBtn = document.getElementById('saveBtn');
const saveTip = document.getElementById('saveTip');
const statsBox = document.getElementById('stats');
const recordList = document.getElementById('recordList');

// 读取本地记录
function loadRecords() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveRecords(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

// 心情按钮选择
moodGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('.mood');
  if (!btn) return;
  selectedMood = btn.dataset.mood;
  selectedColor = btn.dataset.color;
  document.querySelectorAll('.mood').forEach(m => m.classList.remove('active'));
  btn.classList.add('active');
});

// 保存一条记录
saveBtn.addEventListener('click', () => {
  if (!selectedMood) {
    saveTip.textContent = '请先选择今天的心情。';
    return;
  }
  const records = loadRecords();
  const now = new Date();
  const record = {
    id: Date.now(),
    mood: selectedMood,
    color: selectedColor,
    note: noteInput.value.trim(),
    time: now.toLocaleString('zh-CN', { hour12: false })
  };
  records.unshift(record);
  saveRecords(records);
  noteInput.value = '';
  saveTip.textContent = '已保存，记录只留在本机浏览器。';
  render();
});

// 删除记录
recordList.addEventListener('click', (e) => {
  if (!e.target.classList.contains('del')) return;
  const id = Number(e.target.dataset.id);
  let records = loadRecords().filter(r => r.id !== id);
  saveRecords(records);
  render();
});

// 近 7 天分布统计
function renderStats(records) {
  const days = {};
  records.forEach(r => {
    days[r.mood] = (days[r.mood] || 0) + 1;
  });
  const entries = Object.entries(days);
  if (entries.length === 0) {
    statsBox.innerHTML = '<p class="hint">保存记录后这里会显示分布。</p>';
    return;
  }
  statsBox.innerHTML = entries.map(([mood, count]) => {
    const color = records.find(r => r.mood === mood)?.color || '#9aa5b1';
    return `<span class="stat-item"><span class="stat-dot" style="background:${color}"></span>${mood} ${count} 次</span>`;
  }).join('');
}

// 历史记录列表
function renderList(records) {
  if (records.length === 0) {
    recordList.innerHTML = '<p class="hint">还没有记录。</p>';
    return;
  }
  recordList.innerHTML = records.map(r => `
    <div class="record">
      <div>
        <div class="meta"><span class="stat-dot" style="background:${r.color}"></span>${r.mood} · ${r.time}</div>
        <div class="note">${escapeHtml(r.note || '（无备注）')}</div>
      </div>
      <button class="del" data-id="${r.id}">删除</button>
    </div>
  `).join('');
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, s => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[s]));
}

function render() {
  const records = loadRecords();
  renderStats(records);
  renderList(records);
}

render();
