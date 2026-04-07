'use strict';

// ===== 게임 데이터 정의 =====

const BUILDINGS = [
  {
    id: 'farm',
    icon: '🌾',
    name: '농장',
    desc: '소작농들이 열심히 일합니다.',
    baseCost: 15,
    baseGps: 0.1,
  },
  {
    id: 'mine',
    icon: '⛏️',
    name: '광산',
    desc: '광부들이 금을 캐냅니다.',
    baseCost: 100,
    baseGps: 0.5,
  },
  {
    id: 'bakery',
    icon: '🍞',
    name: '빵집',
    desc: '황금 빵을 굽습니다.',
    baseCost: 500,
    baseGps: 2,
  },
  {
    id: 'factory',
    icon: '🏭',
    name: '공장',
    desc: '자동화된 골드 생산 라인.',
    baseCost: 2000,
    baseGps: 8,
  },
  {
    id: 'bank',
    icon: '🏦',
    name: '은행',
    desc: '돈이 돈을 만듭니다.',
    baseCost: 10000,
    baseGps: 40,
  },
  {
    id: 'temple',
    icon: '🛕',
    name: '신전',
    desc: '신의 축복으로 금이 쌓입니다.',
    baseCost: 50000,
    baseGps: 200,
  },
  {
    id: 'portal',
    icon: '🌀',
    name: '포탈',
    desc: '다른 차원의 골드를 끌어옵니다.',
    baseCost: 250000,
    baseGps: 1000,
  },
];

const UPGRADES = [
  {
    id: 'better_cursor',
    icon: '👆',
    name: '강화된 손가락',
    desc: '클릭당 +2 골드',
    cost: 50,
    apply: (state) => { state.clickPower += 2; },
  },
  {
    id: 'golden_touch',
    icon: '✨',
    name: '황금 손길',
    desc: '클릭당 +8 골드',
    cost: 500,
    apply: (state) => { state.clickPower += 8; },
  },
  {
    id: 'diamond_fingers',
    icon: '💎',
    name: '다이아몬드 손가락',
    desc: '클릭당 +25 골드',
    cost: 3000,
    apply: (state) => { state.clickPower += 25; },
  },
  {
    id: 'midas_touch',
    icon: '👑',
    name: '미다스의 손',
    desc: '클릭당 +100 골드',
    cost: 20000,
    apply: (state) => { state.clickPower += 100; },
  },
  {
    id: 'farm_upgrade',
    icon: '🚜',
    name: '기계 농업',
    desc: '농장 생산량 ×2',
    cost: 200,
    apply: (state) => { state.buildingMultipliers['farm'] = (state.buildingMultipliers['farm'] || 1) * 2; },
  },
  {
    id: 'mine_upgrade',
    icon: '💣',
    name: '발파 채굴',
    desc: '광산 생산량 ×2',
    cost: 1500,
    apply: (state) => { state.buildingMultipliers['mine'] = (state.buildingMultipliers['mine'] || 1) * 2; },
  },
  {
    id: 'factory_upgrade',
    icon: '🤖',
    name: 'AI 자동화',
    desc: '공장 생산량 ×3',
    cost: 30000,
    apply: (state) => { state.buildingMultipliers['factory'] = (state.buildingMultipliers['factory'] || 1) * 3; },
  },
  {
    id: 'bank_upgrade',
    icon: '📈',
    name: '복리 투자',
    desc: '은행 생산량 ×3',
    cost: 150000,
    apply: (state) => { state.buildingMultipliers['bank'] = (state.buildingMultipliers['bank'] || 1) * 3; },
  },
];

// ===== 게임 상태 =====

const DEFAULT_STATE = {
  gold: 0,
  totalGold: 0,
  clickPower: 1,
  buildings: {},          // { id: count }
  boughtUpgrades: [],     // [ id, ... ]
  buildingMultipliers: {}, // { id: multiplier }
};

let state = JSON.parse(JSON.stringify(DEFAULT_STATE));

// ===== 유틸 =====

function formatNum(n) {
  if (n < 1000) return Math.floor(n).toLocaleString('ko-KR');
  if (n < 1e6)  return (n / 1e3).toFixed(1) + 'K';
  if (n < 1e9)  return (n / 1e6).toFixed(2) + 'M';
  if (n < 1e12) return (n / 1e9).toFixed(2) + 'B';
  return (n / 1e12).toFixed(2) + 'T';
}

function buildingCost(building) {
  const owned = state.buildings[building.id] || 0;
  return Math.floor(building.baseCost * Math.pow(1.15, owned));
}

function calcGps() {
  return BUILDINGS.reduce((sum, b) => {
    const owned = state.buildings[b.id] || 0;
    const mul = state.buildingMultipliers[b.id] || 1;
    return sum + b.baseGps * owned * mul;
  }, 0);
}

// ===== 저장 / 불러오기 =====

function saveGame() {
  localStorage.setItem('gold_clicker_save', JSON.stringify(state));
  flashBtn('btn-save', '✅ 저장됨');
}

function loadGame() {
  const raw = localStorage.getItem('gold_clicker_save');
  if (!raw) return;
  try {
    const saved = JSON.parse(raw);
    state = Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), saved);
  } catch (_) { /* 무시 */ }
}

function resetGame() {
  if (!confirm('정말 초기화하시겠습니까? 모든 진행 상황이 삭제됩니다.')) return;
  localStorage.removeItem('gold_clicker_save');
  state = JSON.parse(JSON.stringify(DEFAULT_STATE));
  renderAll();
}

function flashBtn(id, msg) {
  const btn = document.getElementById(id);
  const orig = btn.textContent;
  btn.textContent = msg;
  setTimeout(() => { btn.textContent = orig; }, 1200);
}

// ===== 클릭 =====

function onClick(e) {
  state.gold += state.clickPower;
  state.totalGold += state.clickPower;
  spawnFloat(e.clientX, e.clientY, `+${formatNum(state.clickPower)}`);
  updateStats();
}

function spawnFloat(x, y, text) {
  const el = document.createElement('div');
  el.className = 'float-num';
  el.textContent = text;
  el.style.left = (x - 20 + (Math.random() * 40 - 20)) + 'px';
  el.style.top  = (y - 20) + 'px';
  document.getElementById('floats').appendChild(el);
  el.addEventListener('animationend', () => el.remove());
}

// ===== 구매 =====

function buyBuilding(building) {
  const cost = buildingCost(building);
  if (state.gold < cost) return;
  state.gold -= cost;
  state.buildings[building.id] = (state.buildings[building.id] || 0) + 1;
  renderBuildings();
  updateStats();
}

function buyUpgrade(upgrade) {
  if (state.gold < upgrade.cost) return;
  if (state.boughtUpgrades.includes(upgrade.id)) return;
  state.gold -= upgrade.cost;
  upgrade.apply(state);
  state.boughtUpgrades.push(upgrade.id);
  renderUpgrades();
  updateStats();
}

// ===== 렌더링 =====

function updateStats() {
  const gps = calcGps();
  document.querySelector('#gold-display strong').textContent = formatNum(state.gold);
  document.querySelector('#gps-display strong').textContent = formatNum(gps) + '/s';
  document.querySelector('#total-display strong').textContent = formatNum(state.totalGold);
  document.getElementById('click-power').textContent = formatNum(state.clickPower);

  // 버튼 활성화 상태 갱신
  document.querySelectorAll('.buy-btn').forEach(btn => {
    const cost = Number(btn.dataset.cost);
    btn.disabled = state.gold < cost;
  });

  document.querySelectorAll('.upgrade-card:not(.bought)').forEach(card => {
    const cost = Number(card.dataset.cost);
    card.classList.toggle('locked', state.gold < cost);
  });
}

function renderBuildings() {
  const list = document.getElementById('buildings-list');
  list.innerHTML = '';
  BUILDINGS.forEach(b => {
    const owned = state.buildings[b.id] || 0;
    const cost  = buildingCost(b);
    const mul   = state.buildingMultipliers[b.id] || 1;
    const gps   = b.baseGps * mul;

    const card = document.createElement('div');
    card.className = 'building-card' + (state.gold < cost ? ' locked' : '');

    card.innerHTML = `
      <div class="building-icon">${b.icon}</div>
      <div class="building-info">
        <div class="building-name">${b.name}</div>
        <div class="building-desc">${b.desc}</div>
        <div class="building-owned">보유: ${owned}개 &nbsp;|&nbsp; 개당 ${formatNum(gps)}/s</div>
      </div>
      <div class="building-buy">
        <div class="building-cost">🪙 ${formatNum(cost)}</div>
        <button class="buy-btn" data-id="${b.id}" data-cost="${cost}"
          ${state.gold < cost ? 'disabled' : ''}>구매</button>
      </div>
    `;

    card.querySelector('.buy-btn').addEventListener('click', () => buyBuilding(b));
    list.appendChild(card);
  });
}

function renderUpgrades() {
  const list = document.getElementById('upgrades-list');
  list.innerHTML = '';
  UPGRADES.forEach(u => {
    const bought = state.boughtUpgrades.includes(u.id);
    const locked = !bought && state.gold < u.cost;

    const card = document.createElement('div');
    card.className = 'upgrade-card' +
      (bought ? ' bought' : '') +
      (locked ? ' locked' : '');
    card.dataset.cost = u.cost;

    card.innerHTML = `
      <div class="upgrade-icon">${u.icon}</div>
      <div class="upgrade-info">
        <div class="upgrade-name">${u.name}</div>
        <div class="upgrade-desc">${u.desc}</div>
      </div>
      <div class="upgrade-cost">${bought ? '✅' : '🪙 ' + formatNum(u.cost)}</div>
    `;

    if (!bought) card.addEventListener('click', () => buyUpgrade(u));
    list.appendChild(card);
  });
}

function renderAll() {
  renderBuildings();
  renderUpgrades();
  updateStats();
}

// ===== 게임 루프 =====

let lastTick = Date.now();

function gameTick() {
  const now = Date.now();
  const delta = (now - lastTick) / 1000;
  lastTick = now;

  const gps = calcGps();
  const earned = gps * delta;
  if (earned > 0) {
    state.gold += earned;
    state.totalGold += earned;
  }

  updateStats();
  requestAnimationFrame(gameTick);
}

// ===== 자동 저장 =====

setInterval(saveGame, 30000); // 30초마다 자동 저장

// ===== 초기화 =====

function init() {
  loadGame();
  renderAll();

  document.getElementById('click-btn').addEventListener('click', onClick);
  document.getElementById('btn-save').addEventListener('click', saveGame);
  document.getElementById('btn-reset').addEventListener('click', resetGame);

  lastTick = Date.now();
  requestAnimationFrame(gameTick);
}

document.addEventListener('DOMContentLoaded', init);
