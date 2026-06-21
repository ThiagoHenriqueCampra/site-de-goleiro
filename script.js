const STORAGE_KEY = 'goalkeeperMatches';
const PROFILE_KEY = 'goalkeeperProfile';

const profileNameEl = document.getElementById('profileName');
const profileTeamEl = document.getElementById('profileTeam');
const profileNumberEl = document.getElementById('profileNumber');
const profilePositionEl = document.getElementById('profilePosition');
const profileMatchesEl = document.getElementById('profileMatches');
const profileCleanSheetsEl = document.getElementById('profileCleanSheets');
const profileAverageEl = document.getElementById('profileAverage');

const profileNameInput = document.getElementById('profileNameInput');
const teamInput = document.getElementById('teamInput');
const numberInput = document.getElementById('numberInput');
const positionInput = document.getElementById('positionInput');
const saveProfileBtn = document.getElementById('saveProfileBtn');

const dateInput = document.getElementById('date');
const resultInput = document.getElementById('result');
const championshipInput = document.getElementById('championship');
const locationInput = document.getElementById('location');
const opponentInput = document.getElementById('opponent');
const savesInput = document.getElementById('saves');
const goalsInput = document.getElementById('goals');
const minutesInput = document.getElementById('minutes');
const ratingInput = document.getElementById('rating');
const saveBtn = document.getElementById('saveBtn');
const clearBtn = document.getElementById('clearBtn');
const matchTableBody = document.getElementById('matchTableBody');
const summaryMatches = document.getElementById('summaryMatches');
const summarySaves = document.getElementById('summarySaves');
const summaryGoals = document.getElementById('summaryGoals');
const summaryRating = document.getElementById('summaryRating');
const summaryCleanSheets = document.getElementById('summaryCleanSheets');

const searchOpponent = document.getElementById('searchOpponent');
const filterDateFrom = document.getElementById('filterDateFrom');
const filterDateTo = document.getElementById('filterDateTo');
const sortOrder = document.getElementById('sortOrder');
const exportPdfBtn = document.getElementById('exportPdfBtn');
const exportXlsxBtn = document.getElementById('exportXlsxBtn');

const badgeFirstMatch = document.getElementById('badgeFirstMatch');
const badgeWall = document.getElementById('badgeWall');
const badge100Saves = document.getElementById('badge100Saves');
const badgeBestKeeper = document.getElementById('badgeBestKeeper');

const filters = {
  opponent: '',
  dateFrom: '',
  dateTo: '',
  sortOrder: 'dateDesc'
};

let matches = [];
let profile = {
  name: 'Goleiro Anônimo',
  team: '—',
  number: '—',
  position: '—'
};

let defenseChart = null;
let goalsChart = null;
let evolutionChart = null;

function loadMatches() {
  const saved = localStorage.getItem(STORAGE_KEY);
  matches = saved ? JSON.parse(saved) : [];
}

function saveMatches() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(matches));
}

function loadProfile() {
  const saved = localStorage.getItem(PROFILE_KEY);
  if (saved) {
    profile = JSON.parse(saved);
  }
}

function saveProfile() {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

function getFilteredMatches() {
  return matches
    .filter((match) => {
      const opponentMatch = match.opponent.toLowerCase().includes(filters.opponent.toLowerCase());
      const afterFrom = !filters.dateFrom || match.date >= filters.dateFrom;
      const beforeTo = !filters.dateTo || match.date <= filters.dateTo;
      return opponentMatch && afterFrom && beforeTo;
    })
    .sort((a, b) => {
      switch (filters.sortOrder) {
        case 'dateAsc':
          return a.date.localeCompare(b.date);
        case 'dateDesc':
          return b.date.localeCompare(a.date);
        case 'savesDesc':
          return b.saves - a.saves;
        case 'goalsAsc':
          return a.goals - b.goals;
        case 'ratingDesc':
          return b.rating - a.rating;
        default:
          return 0;
      }
    });
}

function renderMatches() {
  const filteredMatches = getFilteredMatches();
  matchTableBody.innerHTML = '';

  if (filteredMatches.length === 0) {
    matchTableBody.innerHTML = `
      <tr>
        <td colspan="10">Nenhuma partida encontrada.</td>
      </tr>
    `;
    return;
  }

  filteredMatches.forEach((match) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td data-label="Data">${match.date}</td>
      <td data-label="Resultado">${match.result}</td>
      <td data-label="Campeonato">${match.championship}</td>
      <td data-label="Local">${match.location}</td>
      <td data-label="Adversário">${match.opponent}</td>
      <td data-label="Defesas">${match.saves}</td>
      <td data-label="Gols">${match.goals}</td>
      <td data-label="Minutos">${match.minutes}</td>
      <td data-label="Nota">${match.rating.toFixed(1)}</td>
      <td data-label="Ações">
        <button class="action-btn delete-btn" onclick="deleteMatch(${match.id})">Excluir</button>
      </td>
    `;
    matchTableBody.appendChild(row);
  });
}

function updateSummary() {
  const totalMatches = matches.length;
  const totalSaves = matches.reduce((sum, match) => sum + match.saves, 0);
  const totalGoals = matches.reduce((sum, match) => sum + match.goals, 0);
  const ratingAverage = totalMatches ? matches.reduce((sum, match) => sum + match.rating, 0) / totalMatches : 0;
  const cleanSheets = matches.filter((match) => match.goals === 0).length;

  summaryMatches.textContent = totalMatches;
  summarySaves.textContent = totalSaves;
  summaryGoals.textContent = totalGoals;
  summaryRating.textContent = ratingAverage.toFixed(1);
  summaryCleanSheets.textContent = cleanSheets;

  profileMatchesEl.textContent = totalMatches;
  profileCleanSheetsEl.textContent = cleanSheets;
  profileAverageEl.textContent = ratingAverage.toFixed(1);
}

function updateProfileDisplay() {
  profileNameEl.textContent = profile.name || 'Goleiro Anônimo';
  profileTeamEl.textContent = `Time: ${profile.team || '—'}`;
  profileNumberEl.textContent = `Camisa: ${profile.number || '—'}`;
  profilePositionEl.textContent = `Posição: ${profile.position || '—'}`;

  profileNameInput.value = profile.name || '';
  teamInput.value = profile.team || '';
  numberInput.value = profile.number || '';
  positionInput.value = profile.position || '';
}

function initCharts() {
  const defenseCtx = document.getElementById('defenseChart').getContext('2d');
  const goalsCtx = document.getElementById('goalsChart').getContext('2d');
  const evolutionCtx = document.getElementById('evolutionChart').getContext('2d');

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { mode: 'index', intersect: false }
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#b7c2e0' } },
      y: { grid: { color: 'rgba(255,255,255,0.08)' }, ticks: { color: '#b7c2e0' } }
    }
  };

  defenseChart = new Chart(defenseCtx, {
    type: 'bar',
    data: { labels: [], datasets: [{ label: 'Defesas', data: [], backgroundColor: 'rgba(75, 125, 255, 0.8)' }] },
    options: commonOptions
  });

  goalsChart = new Chart(goalsCtx, {
    type: 'bar',
    data: { labels: [], datasets: [{ label: 'Gols sofridos', data: [], backgroundColor: 'rgba(255, 102, 102, 0.8)' }] },
    options: commonOptions
  });

  evolutionChart = new Chart(evolutionCtx, {
    type: 'line',
    data: {
      labels: [],
      datasets: [
        {
          label: 'Defesas',
          data: [],
          borderColor: 'rgba(75, 125, 255, 0.95)',
          backgroundColor: 'rgba(75, 125, 255, 0.2)',
          tension: 0.35,
          fill: true
        },
        {
          label: 'Gols sofridos',
          data: [],
          borderColor: 'rgba(255, 102, 102, 0.95)',
          backgroundColor: 'rgba(255, 102, 102, 0.18)',
          tension: 0.35,
          fill: true
        }
      ]
    },
    options: commonOptions
  });
}

function updateCharts() {
  const sortedMatches = [...matches].sort((a, b) => a.date.localeCompare(b.date));
  const labels = sortedMatches.map((match, index) => match.date || `Jogo ${index + 1}`);
  const defenseData = sortedMatches.map((match) => match.saves);
  const goalsData = sortedMatches.map((match) => match.goals);

  if (defenseChart && goalsChart && evolutionChart) {
    defenseChart.data.labels = labels;
    defenseChart.data.datasets[0].data = defenseData;
    defenseChart.update();

    goalsChart.data.labels = labels;
    goalsChart.data.datasets[0].data = goalsData;
    goalsChart.update();

    evolutionChart.data.labels = labels;
    evolutionChart.data.datasets[0].data = defenseData;
    evolutionChart.data.datasets[1].data = goalsData;
    evolutionChart.update();
  }
}

function updateAchievements() {
  const hasFirstMatch = matches.length >= 1;
  const hasWall = matches.filter((match) => match.goals === 0).length >= 3;
  const totalSaves = matches.reduce((sum, match) => sum + match.saves, 0);
  const averageRating = matches.length ? matches.reduce((sum, match) => sum + match.rating, 0) / matches.length : 0;
  const has100Saves = totalSaves >= 100;
  const hasBestKeeper = averageRating >= 8 && matches.length >= 3;

  badgeFirstMatch.classList.toggle('unlocked', hasFirstMatch);
  badgeWall.classList.toggle('unlocked', hasWall);
  badge100Saves.classList.toggle('unlocked', has100Saves);
  badgeBestKeeper.classList.toggle('unlocked', hasBestKeeper);
}

function resetForm() {
  dateInput.value = '';
  resultInput.value = '';
  championshipInput.value = '';
  locationInput.value = '';
  opponentInput.value = '';
  savesInput.value = '';
  goalsInput.value = '';
  minutesInput.value = '';
  ratingInput.value = '';
}

function deleteMatch(id) {
  matches = matches.filter((match) => match.id !== id);
  saveMatches();
  renderMatches();
  updateSummary();
  updateCharts();
  updateAchievements();
}

function exportToPdf() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const filteredMatches = getFilteredMatches();
  const rows = filteredMatches.map((match) => [
    match.date,
    match.result,
    match.championship,
    match.location,
    match.opponent,
    match.saves,
    match.goals,
    match.minutes,
    match.rating.toFixed(1)
  ]);

  doc.setFontSize(16);
  doc.text('Relatório de partidas', 40, 50);
  doc.setFontSize(10);
  doc.text(`Total de partidas: ${filteredMatches.length}`, 40, 70);

  const startY = 100;
  const columnWidths = [60, 50, 70, 60, 90, 40, 40, 40, 40];
  const headers = ['Data', 'Resultado', 'Campeonato', 'Local', 'Adversário', 'Defesas', 'Gols', 'Minutos', 'Nota'];

  let y = startY;
  doc.setFontSize(9);
  headers.forEach((text, index) => {
    doc.text(text, 40 + columnWidths.slice(0, index).reduce((sum, width) => sum + width, 0), y);
  });
  y += 16;

  rows.forEach((row) => {
    row.forEach((cell, index) => {
      doc.text(String(cell), 40 + columnWidths.slice(0, index).reduce((sum, width) => sum + width, 0), y);
    });
    y += 16;
    if (y > 740) {
      doc.addPage();
      y = 40;
    }
  });

  doc.save('relatorio-partidas.pdf');
}

function exportToXlsx() {
  const filteredMatches = getFilteredMatches();
  const worksheetData = filteredMatches.map((match) => ({
    Data: match.date,
    Resultado: match.result,
    Campeonato: match.championship,
    Local: match.location,
    Adversário: match.opponent,
    Defesas: match.saves,
    'Gols sofridos': match.goals,
    Minutos: match.minutes,
    Nota: match.rating.toFixed(1)
  }));

  const worksheet = XLSX.utils.json_to_sheet(worksheetData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Partidas');
  XLSX.writeFile(workbook, 'relatorio-partidas.xlsx');
}

function showToast(message) {
  const toastContainer = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('fade-out');
    toast.addEventListener('animationend', () => toast.remove());
  }, 2200);
}

function animateButton(button) {
  button.classList.add('button-animate');
  button.addEventListener('animationend', () => button.classList.remove('button-animate'), { once: true });
}

saveBtn.addEventListener('click', () => {
  const date = dateInput.value;
  const result = resultInput.value.trim();
  const championship = championshipInput.value.trim();
  const location = locationInput.value.trim();
  const opponent = opponentInput.value.trim();
  const saves = Number(savesInput.value);
  const goals = Number(goalsInput.value);
  const minutes = Number(minutesInput.value);
  const rating = Number(ratingInput.value);

  if (!date || !result || !championship || !location || !opponent || Number.isNaN(saves) || Number.isNaN(goals) || Number.isNaN(minutes) || Number.isNaN(rating)) {
    alert('Preencha todos os campos corretamente.');
    return;
  }

  const match = {
    id: Date.now(),
    date,
    result,
    championship,
    location,
    opponent,
    saves,
    goals,
    minutes,
    rating
  };

  matches.push(match);
  saveMatches();
  renderMatches();
  updateSummary();
  updateCharts();
  updateAchievements();
  resetForm();
  animateButton(saveBtn);
  showToast('Partida salva com sucesso!');
});

clearBtn.addEventListener('click', () => {
  if (!matches.length) {
    alert('Não há histórico para limpar.');
    return;
  }

  if (!confirm('Tem certeza de que deseja excluir todo o histórico?')) {
    return;
  }

  matches = [];
  saveMatches();
  renderMatches();
  updateSummary();
  updateCharts();
  updateAchievements();
});

saveProfileBtn.addEventListener('click', () => {
  profile = {
    name: profileNameInput.value.trim() || 'Goleiro Anônimo',
    team: teamInput.value.trim() || '—',
    number: numberInput.value.trim() || '—',
    position: positionInput.value.trim() || '—'
  };

  saveProfile();
  updateProfileDisplay();
  animateButton(saveProfileBtn);
  showToast('Perfil salvo com sucesso!');
});

searchOpponent.addEventListener('input', (event) => {
  filters.opponent = event.target.value;
  renderMatches();
});

filterDateFrom.addEventListener('change', (event) => {
  filters.dateFrom = event.target.value;
  renderMatches();
});

filterDateTo.addEventListener('change', (event) => {
  filters.dateTo = event.target.value;
  renderMatches();
});

sortOrder.addEventListener('change', (event) => {
  filters.sortOrder = event.target.value;
  renderMatches();
});

exportPdfBtn.addEventListener('click', exportToPdf);
exportXlsxBtn.addEventListener('click', exportToXlsx);

loadProfile();
loadMatches();
updateProfileDisplay();
renderMatches();
updateSummary();
updateAchievements();
initCharts();
updateCharts();
