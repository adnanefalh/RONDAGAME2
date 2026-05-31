
// tour1
const values = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];
let rondaBonus = 0;
let tringaBonus = 0;
let aiHand = [];
let playerHand = [];
let table = [];
let playerScore = 0;
let aiScore = 0;
let deck = [];
let remainingDeck = [];
let selectedCardIndex = null;
let isPlayerTurn = true;
let rules = {
  targetScore: 41,
  captureMode: "sum+equal",
  rondaBonus: 1,
  tringaBonus: 5,
  sweepBonus: 1
};

["Oros", "Cups", "Swords", "Bastos"].forEach(suit => {
    values.forEach(v => {
        deck.push({ value: v, suit: suit });
    });
});
if(table.length > 0){
  console.log("FIRST TABLE CARD:", table[0].value);
}
function updateUI(){

  document.getElementById("pScore").innerText = playerScore;
  document.getElementById("aiScore").innerText = aiScore;
}
// tour 2
function addScore(who, value){

  if(who === "player"){
    playerScore += value;
  }

  if(who === "ai"){
    aiScore += value;
  }

  updateUI();
}

function shuffle(array) {
    return array.sort(() => Math.random() - 0.5);
}

// ETAPE 3

function initGame(){

  remainingDeck = shuffle([...deck]);

  playerHand = remainingDeck.splice(0,3);
  aiHand = remainingDeck.splice(0,3);
  table = remainingDeck.splice(0,4);

  render();
}
initGame();
function refillHands(){

  // ❌ si deck vide → rien
  if(remainingDeck.length === 0) return;

  // ✔ on remplit seulement si les DEUX joueurs ont joué leurs cartes
  if(playerHand.length === 0 && aiHand.length === 0){

    playerHand = remainingDeck.splice(0,3);
    aiHand = remainingDeck.splice(0,3);

    console.log("NEW HANDS DEALT");
  }
}
function selectCard(index){
  selectedCardIndex = index;
  render();
}
// ETAPE 4
function showMsg(text, type="info"){

  let msg = document.getElementById("msg");

  msg.innerText = text;

  if(type === "win") msg.style.color = "lime";
  else if(type === "fail") msg.style.color = "red";
  else msg.style.color = "white";

  msg.style.transform = "scale(1.1)";

  setTimeout(()=>{
    msg.style.transform = "scale(1)";
  },200);
}
function render() {
    const tableDiv = document.getElementById("table");
    const handDiv = document.getElementById("playerHand");
updateUI();
    tableDiv.innerHTML = "";
    handDiv.innerHTML = "";

    table.forEach((c, i) => {
        tableDiv.innerHTML += `<div class="card">${c.value}</div>`;
    });

  playerHand.forEach((c,i)=>{
  handDiv.innerHTML += `
    <div class="card ${i===selectedCardIndex?'selected':''}"
         onclick="selectCard(${i})">
      ${c.value}
    </div>
  `;
    });
}
// 5. SÉLECTION

function showMsg(text){
  document.getElementById("msg").innerText = text;
}
function selectCard(i){
  selectedCardIndex = i;
  render();
}

//  6. TOUR DE JEU

// FONCTION 
function getCombinations(arr) {
  let result = [];

  function helper(start, path, sum) {
    if (path.length > 0) {
      result.push([...path]);
    }

    for (let i = start; i < arr.length; i++) {
      helper(i + 1, [...path, arr[i]], sum + arr[i].value);
    }
  }

  helper(0, [], 0);
  return result;
}
function getAllCombinations(arr){

  let result = [];

  function helper(start, path){

    if(path.length > 0){
      result.push([...path]);
    }

    for(let i = start; i < arr.length; i++){
      helper(i + 1, [...path, arr[i]]);
    }
  }

  helper(0, []);

  return result;
}
console.log("TABLE:", table);
function findBestCapture(card, table){

  let target = Number(card.value);

  let best = [];

  let combos = getAllCombinations(table);

  for(let combo of combos){

    // 🔥 SAFE CHECK
    if(!combo || combo.length === 0) continue;

    let sum = 0;

    for(let c of combo){

      if(!c || c.value === undefined) continue;

      sum += Number(c.value);
    }

    if(sum === target){

      if(combo.length > best.length){
        best = combo;
      }
    }
  }

  return best;
}
// CAPTURE INTELIGANTE 

function playTurn(){

  if(!isPlayerTurn) return;

  let captured = false; // 🔥 OBLIGATOIRE

  if(!isPlayerTurn) return;
  let card = playerHand[selectedCardIndex]; // 🔥 DOIT ÊTRE EN PREMIER
  
     let best = findBestCapture(card, table);

  let capturedCards = [];

  // 🔥 1. capture identique
  let index = table.findIndex(t => Number(t.value) === Number(card.value));

  if(index !== -1){
    capturedCards.push(table[index]);
    table.splice(index,1);
  }

  // 🔥 2. capture par somme si rien trouvé
  if(capturedCards.length === 0){


    if(best.length > 0){

      capturedCards = best;

      // remove from table
      best.forEach(c => {
        let i = table.indexOf(c);
        if(i !== -1) table.splice(i,1);
      });
    }
  }

  // 🎯 résultat final
  if(capturedCards.length > 0){

    playerScore += capturedCards.length; // 1 point par carte
  } else {
    table.push(card);
  }

  playerHand.splice(selectedCardIndex,1);
  selectedCardIndex = null;

  render();
checkGameEnd();
  isPlayerTurn = false;
  setTimeout(aiPlayTurn, 600);
}

// SCORE let playerScore = 0;
function restartGame(){
  playerScore = 0;
  aiScore = 0;
  initGame();
}
function addScore(type){
  if(type === "capture") playerScore += 1;
}

//  IA 
function aiPlayTurn(){

  console.log("IA JOUE");
if(captured){
  addScore("ai", 1);
  console.log("CAPTURE OK");
}
  if(aiHand.length === 0){
    console.log("IA main vide");
    return;
  }
  let cardIndex = Math.floor(Math.random() * aiHand.length);
  let card = aiHand[cardIndex];
let best = findBestCapture(card, table);

  let captured = false;

  // capture identique
  for(let i = 0; i < table.length; i++){
    if(table[i].value === card.value){
      table.splice(i,1);
      captured = true;
      break;
    }
  }

  // sinon poser carte
  if(!captured){
    table.push(card);
  } else {
    aiScore++;
   addScore("ai", 1);
   console.log("CAPTURE DETECTED");

  }

  aiHand.splice(cardIndex, 1);

  render();

refillHands();
checkGameEnd();
isPlayerTurn = true;
render();
}
function updateUI(){
  document.getElementById("pScore").innerText = playerScore;
  document.getElementById("aiScore").innerText = aiScore;

  document.getElementById("turnText").innerText =
    isPlayerTurn ? "Ton tour 🎮" : "IA joue 🤖";
}
function checkGameEnd(){

  if(
    playerHand.length === 0 &&
    aiHand.length === 0 &&
    remainingDeck.length === 0
  ){
    showEndGame();
  }
}
function showEndGame(){

  let result = "";

  if(playerScore > aiScore){
    result = "🎉 Tu as gagné !";
  } else if(aiScore > playerScore){
    result = "🤖 IA a gagné !";
  } else {
    result = "⚖ Match nul";
  }

  document.body.innerHTML = `
    <h1>${result}</h1>
    <h2>Score final</h2>
    <p>Joueur: ${playerScore}</p>
    <p>IA: ${aiScore}</p>

    <button onclick="location.reload()">Rejouer</button>
  `;
}
console.log("Player:", playerHand.length);
console.log("AI:", aiHand.length);
console.log("Deck:", remainingDeck.length);
function setTurn(text){

  let el = document.getElementById("turnText");

  el.innerText = text;

  el.style.opacity = 0;

  setTimeout(()=>{
    el.style.opacity = 1;
  },150);
}