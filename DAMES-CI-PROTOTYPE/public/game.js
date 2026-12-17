const boardEl = document.getElementById("board");
const messageEl = document.getElementById("message");
const turnBadge = document.getElementById("turnBadge");
const SIZE = 10;
let board = [];
let turn = "white";
let selected = null;
let legalTargets = [];

function initialBoard() {
  board = Array.from({length: SIZE}, () => Array(SIZE).fill(null));
  for (let r=0;r<4;r++) for(let c=0;c<SIZE;c++) if((r+c)%2===1) board[r][c]={color:"black",king:false};
  for (let r=6;r<10;r++) for(let c=0;c<SIZE;c++) if((r+c)%2===1) board[r][c]={color:"white",king:false};
}
function inside(r,c){return r>=0&&r<SIZE&&c>=0&&c<SIZE}
function movesFor(r,c,includeCapture=true){
  const p=board[r][c]; if(!p)return [];
  const dirs=p.king?[-1,1]:(p.color==="white"?[-1]:[1]);
  const out=[];
  for(const dr of dirs) for(const dc of [-1,1]){
    let nr=r+dr,nc=c+dc;
    if(inside(nr,nc)&&!board[nr][nc]) out.push({r:nr,c:nc,capture:null});
    else if(includeCapture&&inside(nr,nc)&&board[nr][nc]&&board[nr][nc].color!==p.color){
      const jr=nr+dr,jc=nc+dc;
      if(inside(jr,jc)&&!board[jr][jc])out.push({r:jr,c:jc,capture:{r:nr,c:nc}});
    }
  }
  return out;
}
function render(){
  boardEl.innerHTML="";
  for(let r=0;r<SIZE;r++)for(let c=0;c<SIZE;c++){
    const cell=document.createElement("button");
    cell.type="button";cell.className="cell "+(((r+c)%2)?"dark":"light");
    cell.setAttribute("aria-label",`Case ${r+1}, ${c+1}`);
    if(selected&&selected.r===r&&selected.c===c)cell.classList.add("selected");
    if(legalTargets.some(t=>t.r===r&&t.c===c))cell.classList.add("target");
    const p=board[r][c];
    if(p){const piece=document.createElement("span");piece.className=`piece ${p.color}${p.king?" king":""}`;cell.appendChild(piece);}
    cell.addEventListener("click",()=>clickCell(r,c));boardEl.appendChild(cell);
  }
  turnBadge.textContent=`Aux ${turn==="white"?"blancs":"noirs"} de jouer`;
}
function clickCell(r,c){
  const p=board[r][c];
  if(selected){
    const target=legalTargets.find(t=>t.r===r&&t.c===c);
    if(target){move(selected.r,selected.c,target);return;}
  }
  if(p&&p.color===turn){
    selected={r,c};legalTargets=movesFor(r,c);
    messageEl.textContent=legalTargets.length?"Choisissez une case marquée en vert.":"Ce pion n'a aucun déplacement simple disponible.";
  }else{selected=null;legalTargets=[];messageEl.textContent="Sélectionnez un pion de la couleur qui doit jouer.";}
  render();
}
function move(r,c,t){
  const p=board[r][c];board[t.r][t.c]=p;board[r][c]=null;
  if(t.capture)board[t.capture.r][t.capture.c]=null;
  if((p.color==="white"&&t.r===0)||(p.color==="black"&&t.r===9))p.king=true;
  selected=null;legalTargets=[];
  const winner=board.flat().some(x=>x&&x.color!==(p.color))?null:p.color;
  if(winner){messageEl.textContent=`Les ${winner==="white"?"blancs":"noirs"} gagnent cette partie d'entraînement !`;}
  else{turn=p.color==="white"?"black":"white";messageEl.textContent=`Déplacement effectué. Aux ${turn==="white"?"blancs":"noirs"} de jouer.`;}
  render();
}
function newGame(){initialBoard();turn="white";selected=null;legalTargets=[];messageEl.textContent="Nouvelle partie. Sélectionnez un pion blanc pour commencer.";render();}
document.getElementById("newGame").addEventListener("click",newGame);
newGame();