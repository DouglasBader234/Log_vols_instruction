const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function switchTab(tab) {
  $$('.tab').forEach(t => t.classList.add('hidden'));
  $('#tab-' + tab).classList.remove('hidden');
}
$$('.tab-btn').forEach(btn => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));

async function renderFlightsList() {
  const flights = await db.all();
  const list = $('#flights-list');
  list.innerHTML = '';
  const q = $('#search-student').value.trim().toLowerCase();
  const dFrom = $('#filter-from').value;
  const dTo = $('#filter-to').value;
  flights.filter(f => {
    const byName = !q || f.student.toLowerCase().includes(q);
    const byFrom = !dFrom || f.date >= dFrom;
    const byTo = !dTo || f.date <= dTo;
    return byName && byFrom && byTo;
  }).forEach(f => {
    const li = document.createElement('li');
    li.className = 'p-2 bg-white rounded shadow flex justify-between';
    li.innerHTML = `<div>
      <strong>${f.date}</strong> - ${f.student}<br>
      Objectifs: ${f.objectives}<br>
      Exercices: ${f.exercises || ''}<br>
      Hobbs: ${f.hobbsStart} → ${f.hobbsEnd || ''} (${f.duration || ''} h)
    </div>
    <button class="text-red-500" data-id="${f.id}">Supprimer</button>`;
    li.querySelector('button').onclick = async () => {
      if(confirm('Supprimer ce vol ?')) {
        await db.remove(f.id);
        renderFlightsList();
      }
    };
    list.appendChild(li);
  });
  // refresh close-flight select
  const openFlights = flights.filter(f => !f.hobbsEnd);
  const sel = $('#close-flight');
  sel.innerHTML = openFlights.map(f => `<option value="${f.id}">${f.date} - ${f.student}</option>`).join('');
}

$('#btn-save-new').addEventListener('click', async () => {
  const f = {
    date: $('#new-date').value || new Date().toISOString().slice(0,10),
    student: $('#new-student').value,
    objectives: $('#new-objectives').value,
    hobbsStart: $('#new-hobbs-start').value
  };
  await db.add(f);
  alert('Vol ajouté');
  renderFlightsList();
});

$('#btn-save-close').addEventListener('click', async () => {
  const id = $('#close-flight').value;
  const hobbsEnd = $('#close-hobbs-end').value;
  const exercises = $('#close-exercises').value;
  const f = await db.get(id);
  const duration = (parseFloat(hobbsEnd) - parseFloat(f.hobbsStart)).toFixed(1);
  await db.update(id, { hobbsEnd, exercises, duration });
  alert('Vol clôturé');
  renderFlightsList();
});

['#search-student','#filter-from','#filter-to'].forEach(sel => {
  $(sel).addEventListener('input', renderFlightsList);
});

// Export CSV
function exportCSV(flights) {
  if (!flights || flights.length === 0) {
    alert('Aucun vol à exporter.');
    return;
  }
  const header = [
    'Date','Élève','Objectifs','Exercices',
    'Horamètre départ','Horamètre arrivée','Durée (h)',
    'Créé le','Modifié le'
  ];
  const rows = flights.map(f => [
    f.date,
    f.student.replace(/;/g, ','),
    (f.objectives||'').replace(/;/g, ','),
    (f.exercises||'').replace(/;/g, ','),
    f.hobbsStart,
    f.hobbsEnd ?? '',
    f.duration ?? '',
    new Date(f.createdAt).toLocaleString(),
    new Date(f.updatedAt).toLocaleString()
  ]);
  const csv = [header.join(';'), ...rows.map(r => r.join(';'))].join('\n');
  const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const today = new Date().toISOString().slice(0,10);
  a.href = url;
  a.download = `vols-${today}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

$('#btn-export').addEventListener('click', async () => {
  const flights = await db.all();
  const q = $('#search-student').value.trim().toLowerCase();
  const dFrom = $('#filter-from').value;
  const dTo = $('#filter-to').value;
  const filtered = flights.filter(f => {
    const byName = !q || f.student.toLowerCase().includes(q);
    const byFrom = !dFrom || f.date >= dFrom;
    const byTo = !dTo || f.date <= dTo;
    return byName && byFrom && byTo;
  });
  exportCSV(filtered);
});

renderFlightsList();
