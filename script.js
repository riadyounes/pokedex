const form = document.getElementById('searchForm');
const input = document.getElementById('pokemonInput');
const display = document.getElementById('pokemonDisplay');
const savedContainer = document.getElementById('savedPokemon');
const saveButtonContainer = document.getElementById('saveButtonContainer');
const errorMessage = document.getElementById('errorMessage');

const savedPokemon = JSON.parse(localStorage.getItem('pokedex')) || [];
let currentPokemon = null;

function createPokemonCard(pokemon) {
  const card = document.createElement('div');
  card.classList.add('pokemon-card');

  card.innerHTML = `
    <h3>${pokemon.name.toUpperCase()}</h3>
    <img src="${pokemon.sprites.front_default}" alt="${pokemon.name}" />
    <p>ID: ${pokemon.id}</p>
    <p>Tipo: ${pokemon.types.map(t => t.type.name).join(', ')}</p>
  `;

  return card;
}

function updateSavedDisplay() {
  savedContainer.innerHTML = '';
  savedPokemon.forEach(pokemon => {
    const card = createPokemonCard(pokemon);
    savedContainer.appendChild(card);
  });
}

async function fetchPokemon(query) {
  try {
    errorMessage.textContent = '';
    const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${query.toLowerCase()}`);
    if (!res.ok) throw new Error("Pokémon não encontrado.");

    const data = await res.json();
    currentPokemon = data;

    display.innerHTML = '';
    const card = createPokemonCard(data);
    display.appendChild(card);

    renderSaveButton(data.id);
  } catch (error) {
    display.innerHTML = '';
    saveButtonContainer.innerHTML = '';
    errorMessage.textContent = error.message;
  }
}

function renderSaveButton(pokemonId) {
  const alreadySaved = savedPokemon.find(p => p.id === pokemonId);
  if (alreadySaved) {
    saveButtonContainer.innerHTML = '<p>Este Pokémon já foi salvo.</p>';
    return;
  }

  const button = document.createElement('button');
  button.textContent = 'Salvar Pokémon';
  button.onclick = () => {
    if (currentPokemon) {
      savedPokemon.push(currentPokemon);
      localStorage.setItem('pokedex', JSON.stringify(savedPokemon));
      updateSavedDisplay();
      renderSaveButton(currentPokemon.id);
    }
  };

  saveButtonContainer.innerHTML = '';
  saveButtonContainer.appendChild(button);
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const query = input.value.trim();
  if (!query) {
    errorMessage.textContent = 'Por favor, digite um nome ou ID do Pokémon.';
    return;
  }

  fetchPokemon(query);
  input.value = '';
});

window.addEventListener('DOMContentLoaded', updateSavedDisplay);
