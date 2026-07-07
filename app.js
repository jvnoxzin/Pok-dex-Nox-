const type = new URLSearchParams(location.search).get("type");

let pokemons = [];

let container, modal, mImg, mName, mInfo, searchInput;

// ======================
// INIT DOM
// ======================
document.addEventListener("DOMContentLoaded", () => {

container = document.getElementById("container");
modal = document.getElementById("modal");
mImg = document.getElementById("mImg");
mName = document.getElementById("mName");
mInfo = document.getElementById("mInfo");
searchInput = document.getElementById("search");

if(searchInput){
searchInput.addEventListener("input", (e) => {
filter(e.target.value);
});
}

load();

});

// ======================
// TIPOS PT-BR
// ======================
const typePT = {
normal:"Normal", fire:"Fogo", water:"Água", grass:"Planta",
electric:"Elétrico", ice:"Gelo", fighting:"Lutador", poison:"Veneno",
ground:"Terra", flying:"Voador", psychic:"Psíquico", bug:"Inseto",
rock:"Pedra", ghost:"Fantasma", dragon:"Dragão", steel:"Metálico",
dark:"Sombrio", fairy:"Fada"
};

// ======================
// LOAD TYPE
// ======================
async function load(){

if(!container){
setTimeout(load, 100);
return;
}

if(!type){
container.innerHTML = "<h2>Selecione um tipo</h2>";
return;
}

try{

const res = await fetch(`https://pokeapi.co/api/v2/type/${type}`);
const data = await res.json();

const list = data.pokemon.slice(0,170);

const full = await Promise.all(
list.map(p => fetch(p.pokemon.url).then(r => r.json()))
);

pokemons = await Promise.all(
full.map(async p => {

const species = await fetch(p.species.url).then(r => r.json());

let evo = [];
try {
const evoData = await fetch(species.evolution_chain.url).then(r => r.json());

function walk(node){
if(!node) return;
evo.push(node.species.name);
node.evolves_to.forEach(walk);
}

walk(evoData.chain);

} catch(e){
evo = [p.name];
}

return {

name: p.name,

front: p.sprites.front_default,
back: p.sprites.back_default,
shiny: p.sprites.front_shiny || p.sprites.front_default,

height: p.height,
weight: p.weight,

types: p.types,

generation: species.generation?.name || "",

evolution: evo
};

})
);

render(pokemons);

}catch(err){
console.error(err);
container.innerHTML = "<h2>Erro ao carregar Pokémon</h2>";
}

}

// ======================
// RENDER (SEM ÍNDICE)
// ======================
function render(list){

container.innerHTML = "";

list.forEach((p)=>{

const types = p.types.map(t => typePT[t.type.name]).join(", ");

container.innerHTML += `
<div class="card" onclick="openModalFromList('${p.name}')">

<img src="${p.front}" style="width:80px;height:80px;">

<h3>${p.name.toUpperCase()}</h3>

<p><b>Tipos:</b> ${types}</p>

</div>
`;

});

}

// ======================
// SEARCH (CORRIGIDO)
// ======================
function filter(value){

const filtered = pokemons.filter(p =>
p.name.toLowerCase().includes(value.toLowerCase())
);

render(filtered);

}

// ======================
// MODAL (SEGURO POR NOME)
// ======================
function openModalFromList(name){

const p = pokemons.find(x => x.name === name);

if(!p) return;

modal.style.display = "flex";

mImg.src = p.front;
mName.innerText = p.name.toUpperCase();

mInfo.innerHTML = `
<b>Tipo:</b> ${p.types.map(t => typePT[t.type.name]).join(", ")}<br>
<b>Geração:</b> ${p.generation}<br>
<b>Altura:</b> ${(p.height/10).toFixed(1)} m<br>
<b>Peso:</b> ${(p.weight/10).toFixed(1)} kg<br><br>
<b>Evolução:</b> ${p.evolution.join(" → ")}
`;

}

// ======================
// CLOSE MODAL
// ======================
function closeModal(){
modal.style.display = "none";
}