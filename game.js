
let currentPlayer = 'X';
let board = Array(9).fill('');
let gameActive = true;
let moveHistory = { X: [], O: [] };
let scores = { X: 0, O: 0 };
let currentTheme = 'classic';


let audioContext = null;
let isMusicPlaying = false;


const themes = {
    classic: { X: 'X', O: 'O', title: 'Klasična Tema', player1: 'Igrač X', player2: 'Igrač O' },
    space: { X: '🚀', O: '🌙', title: 'Svemir Tema', player1: 'Raketa 🚀', player2: 'Mjesec 🌙' },
    nature: { X: '🌸', O: '🍃', title: 'Priroda Tema', player1: 'Cvijet 🌸', player2: 'List 🍃' }
};


function initAudio() {
    if (!audioContext) {
        try {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            audioContext = new AudioContextClass();
        } catch (e) {
            console.log('Audio nije podržan');
        }
    }
}

function toggleMusic() {
    const btn = document.getElementById('musicBtn');
    if (!btn) return;

    initAudio();

    if (isMusicPlaying) {
        stopMusic();
        btn.textContent = '🔇';
        btn.classList.remove('playing');
    } else {
        playMusic();
        btn.textContent = '🔊';
        btn.classList.add('playing');
    }
}

function playMusic() {
    if (isMusicPlaying || !audioContext) return;
    isMusicPlaying = true;

    const melody = [261.63, 293.66, 329.63, 349.23, 392.00, 349.23, 329.63, 293.66];
    let noteIndex = 0;

    function playNote() {
        if (!isMusicPlaying) return;

        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = melody[noteIndex];
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.05, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);

        noteIndex = (noteIndex + 1) % melody.length;
        setTimeout(playNote, 600);
    }

    playNote();
}

function stopMusic() {
    isMusicPlaying = false;
}

function playClickSound() {
    initAudio();
    if (!audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
}

function playWinSound() {
    initAudio();
    if (!audioContext) return;

    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = freq;
        oscillator.type = 'sine';

        const startTime = audioContext.currentTime + (i * 0.15);
        gainNode.gain.setValueAtTime(0.3, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);

        oscillator.start(startTime);
        oscillator.stop(startTime + 0.3);
    });
}

function playFadeSound() {
    initAudio();
    if (!audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 400;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
}


function goToThemes() {
    playClickSound();
    setTimeout(() => {
        window.location.href = 'themes.html';
    }, 200);
}

function selectTheme(theme) {
    playClickSound();
    stopMusic();
    setTimeout(() => {
        window.location.href = `game-${theme}.html`;
    }, 200);
}

function backToThemes() {
    playClickSound();
    setTimeout(() => {
        window.location.href = 'themes.html';
    }, 200);
}


function initGame() {
  
    const body = document.body;
    currentTheme = body.dataset.theme || 'classic';

    const theme = themes[currentTheme];
    
  
    document.getElementById('playerTurn').textContent = theme[currentPlayer];

    
    const cells = document.querySelectorAll('.cell');
    cells.forEach(cell => {
        cell.addEventListener('click', handleCellClick);
    });

   
    loadScores();
}


function handleCellClick(e) {
    const cell = e.target;
    const index = parseInt(cell.dataset.index);

    
    if (board[index] !== '' || !gameActive) return;

    playClickSound();

   
    if (moveHistory[currentPlayer].length >= 3) {
        
        const oldestMove = moveHistory[currentPlayer].shift();
        board[oldestMove] = '';

        const oldCell = document.querySelector(`.cell[data-index="${oldestMove}"]`);
        oldCell.classList.add('fading');
        playFadeSound();

        setTimeout(() => {
            oldCell.textContent = '';
            oldCell.classList.remove('fading');
        }, 500);
    }

 
    board[index] = currentPlayer;
    cell.textContent = themes[currentTheme][currentPlayer];
    cell.classList.add('placed');

   
    moveHistory[currentPlayer].push(index);

 
    updateMoveOpacity(currentPlayer);

    setTimeout(() => {
        cell.classList.remove('placed');
    }, 400);

  
    if (checkWin()) {
        gameActive = false;
        playWinSound();
        scores[currentPlayer]++;
        updateScoreDisplay();
        saveScores();
        setTimeout(() => {
            showWinner();
        }, 500);
        return;
    }

  
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    document.getElementById('playerTurn').textContent = themes[currentTheme][currentPlayer];
}

function updateMoveOpacity(player) {
    const moves = moveHistory[player];
    const cells = document.querySelectorAll('.cell');

    cells.forEach(cell => {
        const index = parseInt(cell.dataset.index);
        const moveIndex = moves.indexOf(index);

        if (moveIndex !== -1 && cell.textContent !== '') {
            
            const opacity = 0.4 + (moveIndex / moves.length) * 0.6;
            cell.style.opacity = opacity;
        }
    });
}

function checkWin() {
    const winPatterns = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], 
        [0, 3, 6], [1, 4, 7], [2, 5, 8], 
        [0, 4, 8], [2, 4, 6]              
    ];

    return winPatterns.some(pattern => {
        const [a, b, c] = pattern;
        return board[a] !== '' && board[a] === board[b] && board[a] === board[c];
    });
}

function showWinner() {
    const modal = document.getElementById('winModal');
    const message = document.getElementById('winMessage');
    const winnerSymbol = themes[currentTheme][currentPlayer];
    
    message.textContent = `🎉 Pobijedio ${winnerSymbol}!`;
    modal.classList.add('show');
}

function closeModal() {
    playClickSound();
    document.getElementById('winModal').classList.remove('show');
    restartRound();
}


function restartRound() {
    playClickSound();
    
   
    board = Array(9).fill('');
    moveHistory = { X: [], O: [] };
    currentPlayer = 'X';
    gameActive = true;

    
    const cells = document.querySelectorAll('.cell');
    cells.forEach(cell => {
        cell.textContent = '';
        cell.style.opacity = 1;
        cell.classList.remove('placed', 'fading');
    });

  
    document.getElementById('playerTurn').textContent = themes[currentTheme][currentPlayer];
    document.getElementById('winModal').classList.remove('show');
}


function updateScoreDisplay() {
    document.getElementById('scoreX').textContent = scores.X;
    document.getElementById('scoreO').textContent = scores.O;
}

function saveScores() {
    const key = `xo3_scores_${currentTheme}`;
    const data = { scores, timestamp: Date.now() };
    
    try {
       
        const storage = {};
        storage[key] = JSON.stringify(data);
        console.log('Rezultati sačuvani:', data);
    } catch (e) {
        console.log('Greška pri čuvanju rezultata');
    }
}

function loadScores() {
    const key = `xo3_scores_${currentTheme}`;
    
    try {
       
        const storage = {};
        const saved = storage[key];
        
        if (saved) {
            const data = JSON.parse(saved);
            scores = data.scores || { X: 0, O: 0 };
        } else {
            scores = { X: 0, O: 0 };
        }
        
        updateScoreDisplay();
    } catch (e) {
        console.log('Greška pri učitavanju rezultata');
        scores = { X: 0, O: 0 };
        updateScoreDisplay();
    }
}


if (document.body.classList.contains('game-page')) {
    window.addEventListener('load', initGame);
}