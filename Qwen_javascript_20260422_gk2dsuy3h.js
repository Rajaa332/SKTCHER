/**
 * Hydraulic Station Sketcher - Core Logic
 * Compatible avec GitHub Pages (statique uniquement)
 */

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('sketchCanvas');
  const ctx = canvas.getContext('2d');
  const statusTool = document.getElementById('currentTool');
  const cursorX = document.getElementById('cursorX');
  const cursorY = document.getElementById('cursorY');
  const itemCount = document.getElementById('itemCount');
  const propInfo = document.getElementById('propInfo');
  const propFields = document.getElementById('propFields');

  // État de l'application
  let state = {
    tool: 'select',
    items: [],
    gridSnap: true,
    gridSize: 20,
    selected: null
  };

  // Initialisation du canvas
  function initCanvas() {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawGrid();
  }

  // Dessiner la grille
  function drawGrid() {
    if (!state.gridSnap) return;
    ctx.strokeStyle = '#eee';
    ctx.lineWidth = 0.5;
    for (let x = 0; x < canvas.width; x += state.gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += state.gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
  }

  // Snap to grid
  function snap(value) {
    return state.gridSnap ? Math.round(value / state.gridSize) * state.gridSize : value;
  }

  // Gestion de la souris
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    cursorX.textContent = Math.round(x);
    cursorY.textContent = Math.round(y);
  });

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = snap(e.clientX - rect.left);
    const y = snap(e.clientY - rect.top);

    if (state.tool === 'select') {
      // Sélection d'un élément (à implémenter)
      propInfo.textContent = 'Click on an element to edit its properties.';
    } else {
      // Ajouter un nouvel élément
      const newItem = {
        id: Date.now(),
        type: state.tool,
        x, y,
        props: { label: '', size: 'medium' }
      };
      state.items.push(newItem);
      itemCount.textContent = state.items.length;
      drawItem(newItem);
      propInfo.textContent = `New ${state.tool} added at (${x}, ${y})`;
      showProperties(newItem);
    }
  });

  // Dessiner un élément
  function drawItem(item) {
    ctx.fillStyle = '#3498db';
    ctx.strokeStyle = '#2980b9';
    ctx.lineWidth = 2;

    switch(item.type) {
      case 'pump':
        ctx.beginPath();
        ctx.arc(item.x, item.y, 25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      case 'tank':
        ctx.fillRect(item.x - 30, item.y - 40, 60, 80);
        ctx.strokeRect(item.x - 30, item.y - 40, 60, 80);
        break;
      case 'pipe':
        ctx.beginPath();
        ctx.moveTo(item.x - 40, item.y);
        ctx.lineTo(item.x + 40, item.y);
        ctx.stroke();
        break;
      case 'valve':
        ctx.beginPath();
        ctx.moveTo(item.x - 15, item.y - 15);
        ctx.lineTo(item.x + 15, item.y + 15);
        ctx.moveTo(item.x + 15, item.y - 15);
        ctx.lineTo(item.x - 15, item.y + 15);
        ctx.stroke();
        break;
      default:
        ctx.font = '14px Arial';
        ctx.fillText(item.type.toUpperCase(), item.x - 20, item.y);
    }
  }

  // Afficher les propriétés
  function showProperties(item) {
    propFields.innerHTML = `
      <label>Nom / Label</label>
      <input type="text" id="propLabel" value="${item.props.label || ''}" />
      <label>Taille</label>
      <select id="propSize">
        <option value="small">Petit</option>
        <option value="medium" selected>Moyen</option>
        <option value="large">Grand</option>
      </select>
    `;
    // Écouteurs pour mise à jour en temps réel
    document.getElementById('propLabel').addEventListener('input', (e) => {
      item.props.label = e.target.value;
      initCanvas();
      state.items.forEach(drawItem);
    });
  }

  // Gestion des outils
  document.getElementById('toolSelect').addEventListener('change', (e) => {
    state.tool = e.target.value;
    statusTool.textContent = e.target.options[e.target.selectedIndex].text;
    propInfo.textContent = 'Select or place an element to edit properties.';
    propFields.innerHTML = '';
  });

  // Grid Snap toggle
  document.getElementById('gridSnap').addEventListener('click', () => {
    state.gridSnap = !state.gridSnap;
    document.getElementById('gridSnap').style.background = state.gridSnap ? '#3498db' : '#f8f9fa';
    initCanvas();
    state.items.forEach(drawItem);
  });

  // Export JSON
  document.getElementById('saveJson').addEventListener('click', () => {
    const dataStr = JSON.stringify(state.items, null, 2);
    const blob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hydraulic-sketch.json';
    a.click();
  });

  // Export PNG
  document.getElementById('exportPng').addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'hydraulic-sketch.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  });

  // Clear canvas
  document.getElementById('clear').addEventListener('click', () => {
    if(confirm('Effacer tout le croquis ?')) {
      state.items = [];
      itemCount.textContent = '0';
      initCanvas();
      propInfo.textContent = 'Select or place an element to edit properties.';
      propFields.innerHTML = '';
    }
  });

  // Démarrage
  initCanvas();
});