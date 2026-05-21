/* app.js - Main logic for "Nurse Azit" */

document.addEventListener('DOMContentLoaded', () => {
  // Global App State
  const state = {
    activeTab: 'home',
    theme: 'dark',
    checklist: {
      foot: false,
      sugar: false,
      bladder: false,
      radar: false,
      rant: false
    },
    lofi: {
      playing: false,
      trackIndex: 0,
      tracks: [
        { name: "Coffee & Stethoscope", artist: "Lo-Fi Healing", bpm: 70 },
        { name: "Night Duty Rain", artist: "Sleepy Nurse", bpm: 60 },
        { name: "Off-Day Dream", artist: "Chill Pill Beats", bpm: 80 }
      ]
    },
    ekg: {
      scanning: false,
      progress: 0,
      scanInterval: null,
      beepInterval: null,
      scanCompleted: false,
      currentResult: null
    },
    memes: [
      {
        id: 1,
        title: "실습 첫날 수간호사님 포스 마주했을 때",
        tags: ["실습", "수간호사", "긴장"],
        topText: "수간호사님: 실습생 왔어?",
        bottomText: "내 뇌: 즉시 비상 탈출 경로 탐색 중",
        bgGradient: "linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)",
        emoji: "👀"
      },
      {
        id: 2,
        title: "케이스 스터디 제출 1시간 전 내 영혼",
        tags: ["과제", "케이스", "밤샘"],
        topText: "간호진단 15개 남음",
        bottomText: "눈은 뜨고 있으나 뇌사는 진행됨",
        bgGradient: "linear-gradient(135deg, #2c3e50 0%, #000000 100%)",
        emoji: "💀"
      },
      {
        id: 3,
        title: "의학용어 질문하시려는 교수님과 눈 마주침",
        tags: ["교수님", "의학용어", "시험"],
        topText: "교수님: 거기 실습생?",
        bottomText: "즉시 동공 지진 및 바닥과 물아일체",
        bgGradient: "linear-gradient(135deg, #d31027 0%, #ea384d 100%)",
        emoji: "😰"
      },
      {
        id: 4,
        title: "국시 100일 남은 4학년 단톡방 상황",
        tags: ["국시", "시험", "공부"],
        topText: "D-100일 공지 뜸",
        bottomText: "다같이 외치는 '국시 탈락은 전설속 이야기지?'",
        bgGradient: "linear-gradient(135deg, #11998e 0%, #38ef7d 100%)",
        emoji: "📖"
      },
      {
        id: 5,
        title: "드디어 듣게 된 실습 조기 퇴근 소리",
        tags: ["실습", "퇴근", "행복"],
        topText: "선생님: 오늘 정리하고 일찍 가요",
        bottomText: "빛보다 빠른 퇴근 기록 갱신 완료",
        bgGradient: "linear-gradient(135deg, #f12711 0%, #f5af19 100%)",
        emoji: "🏃"
      },
      {
        id: 6,
        title: "인계 시간에 모르는 의학 용어 나왔을 때",
        tags: ["의학용어", "긴장", "실습"],
        topText: "간호사 선생님의 초고속 인계 속도",
        bottomText: "끄덕이고는 있으나 외계어 번역 불가",
        bgGradient: "linear-gradient(135deg, #833ab4 0%, #fd1d1d 50%, #fcb045 100%)",
        emoji: "😶"
      },
      {
        id: 7,
        title: "실습 주머니 속 상태 현실",
        tags: ["실습", "과제"],
        topText: "가위, 테이프, 펜 5개, 수첩, 핸드폰",
        bottomText: "주머니 터지기 일보직전, 바지 흘러내림",
        bgGradient: "linear-gradient(135deg, #3a7bd5 0%, #3a6073 100%)",
        emoji: "🎒"
      },
      {
        id: 8,
        title: "오프 하루 전날 밤 내 모습",
        tags: ["퇴근", "행복"],
        topText: "오늘 야간 실습만 끝나면",
        bottomText: "세상의 모든 잠을 내가 다 잘 테다",
        bgGradient: "linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)",
        emoji: "🛌"
      }
    ],
    bambooPosts: []
  };

  // Web Audio API context for synth sounds & lo-fi beats
  let audioCtx = null;
  let lofiNode = null; // for Lo-Fi ambient generator

  function initAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  // Generate synthesizer beep sound for EKG
  function playBeep(freq, duration) {
    initAudio();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    
    gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + duration);
  }

  // Lo-Fi Synth Generator (Plays warm ambient lo-fi pads procedurally!)
  function playLoFiPad() {
    initAudio();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    if (lofiNode) return; // already playing

    const chords = [
      [130.81, 164.81, 196.00, 246.94], // Cmaj7
      [110.00, 130.81, 164.81, 196.00], // Am7
      [146.83, 174.61, 220.00, 261.63], // Dm7
      [98.00, 123.47, 146.83, 196.00]    // G7
    ];
    let chordIdx = 0;

    const masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.05, audioCtx.currentTime);
    masterGain.connect(audioCtx.destination);

    // Filter to make it sound warm/lo-fi
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, audioCtx.currentTime);
    filter.connect(masterGain);

    const oscillators = [];

    // Synthesize lo-fi vinyl crackle noise
    const bufferSize = audioCtx.sampleRate * 2;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    const whiteNoise = audioCtx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const noiseFilter = audioCtx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 1000;
    noiseFilter.Q.value = 1;

    const noiseGain = audioCtx.createGain();
    noiseGain.gain.value = 0.008;

    whiteNoise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterGain);
    whiteNoise.start();

    // Play next chord in loop
    function playChord() {
      if (!state.lofi.playing) return;
      
      const freqs = chords[chordIdx];
      chordIdx = (chordIdx + 1) % chords.length;
      
      const now = audioCtx.currentTime;
      const oscs = freqs.map(f => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now);
        
        // Soft envelope
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.12, now + 1.5);
        gain.gain.setValueAtTime(0.12, now + 4.5);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 6);
        
        osc.connect(gain);
        gain.connect(filter);
        osc.start(now);
        osc.stop(now + 6);
        return osc;
      });
      
      oscillators.push(...oscs);
      
      // Schedule next chord
      state.lofi.chordTimer = setTimeout(playChord, 5500);
    }

    state.lofi.playing = true;
    playChord();

    lofiNode = {
      stop: () => {
        state.lofi.playing = false;
        clearTimeout(state.lofi.chordTimer);
        oscillators.forEach(o => { try { o.stop(); } catch(e) {} });
        whiteNoise.stop();
        masterGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.5);
        setTimeout(() => {
          masterGain.disconnect();
          lofiNode = null;
        }, 500);
      }
    };
  }

  function stopLoFiPad() {
    if (lofiNode) {
      lofiNode.stop();
    }
  }

  // LocalStorage Helpers
  function loadFromStorage() {
    const savedChecklist = localStorage.getItem('nurse_checklist');
    if (savedChecklist) {
      state.checklist = JSON.parse(savedChecklist);
    }
    
    const savedPosts = localStorage.getItem('nurse_bamboo_posts');
    if (savedPosts) {
      state.bambooPosts = JSON.parse(savedPosts);
    } else {
      // Pre-populate mock bamboo posts
      state.bambooPosts = [
        {
          id: 1,
          author: "행복한오프구걸러",
          content: "오늘 진짜 9시간 실습 돌면서 한 번도 못 앉았다... 수간호사님 뒤만 졸졸 따라다니는데 내 발바닥에 물집 잡힌 듯ㅠㅠ 다들 생존해 있니?",
          tag: "#실습생",
          timestamp: new Date(Date.now() - 3600000 * 2).toLocaleString(),
          likes: 24,
          likedByUser: false
        },
        {
          id: 2,
          author: "의학용어지옥",
          content: "내일 실습 컨퍼런스 의학용어 구두 시험인데, 약어 100개 다 외우기 실화냐? p.o., NPO, q.d.는 알겠는데 갑자기 생소한 거 물어보시면 즉시 백지상태 됨...",
          tag: "#시험기간",
          timestamp: new Date(Date.now() - 3600000 * 5).toLocaleString(),
          likes: 12,
          likedByUser: false
        },
        {
          id: 3,
          author: "국시합격기원캡슐",
          content: "국시 100일 카운트다운 보고 기겁함. 다마고치 캡이 키우듯이 나부터 얼른 챙겨 먹여야 국시 합격할 텐데, 모의고사 점수 안 나와서 불안해 미치겠다 ㅠㅠ 위로 줘라...",
          tag: "#국시생",
          timestamp: new Date(Date.now() - 3600000 * 12).toLocaleString(),
          likes: 38,
          likedByUser: false
        }
      ];
      localStorage.setItem('nurse_bamboo_posts', JSON.stringify(state.bambooPosts));
    }
  }

  function saveChecklist() {
    localStorage.setItem('nurse_checklist', JSON.stringify(state.checklist));
  }

  function saveBambooPosts() {
    localStorage.setItem('nurse_bamboo_posts', JSON.stringify(state.bambooPosts));
  }

  // --- TAB ROUTING SYSTEM ---
  const navItems = document.querySelectorAll('.nav-item');
  const tabViews = document.querySelectorAll('.tab-view');

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const tabId = item.dataset.tab;
      switchTab(tabId);
    });
  });

  function switchTab(tabId) {
    state.activeTab = tabId;
    
    navItems.forEach(item => {
      if (item.dataset.tab === tabId) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    tabViews.forEach(view => {
      if (view.id === `${tabId}-view`) {
        view.classList.add('active');
      } else {
        view.classList.remove('active');
      }
    });

    // Special View Init
    if (tabId === 'meme') {
      renderMemeGrid();
      initMemeGenerator();
    } else if (tabId === 'ekg') {
      initEkgMonitor();
    } else if (tabId === 'bamboo') {
      renderBambooFeed();
    } else if (tabId === 'home') {
      updateCappyState();
    }
  }

  // --- THEME SWITCHER ---
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const themeIcon = document.getElementById('theme-icon');
  const themeText = document.getElementById('theme-text');

  themeToggleBtn.addEventListener('click', () => {
    if (state.theme === 'dark') {
      document.body.classList.add('light-theme');
      state.theme = 'light';
      themeIcon.textContent = '🌙';
      themeText.textContent = '다크 모드';
    } else {
      document.body.classList.remove('light-theme');
      state.theme = 'dark';
      themeIcon.textContent = '☀️';
      themeText.textContent = '라이트 모드';
    }
  });

  // --- LO-FI PLAYER LOGIC ---
  const playToggleBtn = document.getElementById('play-toggle-btn');
  const playIcon = document.getElementById('play-icon');
  const playerDisk = document.getElementById('player-disk');
  const trackName = document.getElementById('track-name');
  const trackArtist = document.getElementById('track-artist');
  const nextTrackBtn = document.getElementById('next-track-btn');
  const prevTrackBtn = document.getElementById('prev-track-btn');

  function updatePlayerUI() {
    const track = state.lofi.tracks[state.lofi.trackIndex];
    trackName.textContent = track.name;
    trackArtist.textContent = track.artist;
    
    if (state.lofi.playing) {
      playIcon.textContent = '⏸';
      playerDisk.classList.add('playing');
    } else {
      playIcon.textContent = '▶';
      playerDisk.classList.remove('playing');
    }
  }

  playToggleBtn.addEventListener('click', () => {
    if (state.lofi.playing) {
      stopLoFiPad();
      state.lofi.playing = false;
    } else {
      playLoFiPad();
      state.lofi.playing = true;
    }
    updatePlayerUI();
  });

  nextTrackBtn.addEventListener('click', () => {
    state.lofi.trackIndex = (state.lofi.trackIndex + 1) % state.lofi.tracks.length;
    if (state.lofi.playing) {
      stopLoFiPad();
      playLoFiPad();
    }
    updatePlayerUI();
  });

  prevTrackBtn.addEventListener('click', () => {
    state.lofi.trackIndex = (state.lofi.trackIndex - 1 + state.lofi.tracks.length) % state.lofi.tracks.length;
    if (state.lofi.playing) {
      stopLoFiPad();
      playLoFiPad();
    }
    updatePlayerUI();
  });

  // --- TAB 1: CAPPY'S HEALING DOME & CHECKLIST ---
  const checklistItems = document.querySelectorAll('.checklist-item');
  const energyFill = document.getElementById('energy-fill');
  const energyValue = document.getElementById('energy-value');
  const cappySvg = document.getElementById('cappy-svg');
  const cappyStatusText = document.getElementById('cappy-status-text');
  const cappyDomeCard = document.getElementById('cappy-dome-card');
  const stressSlider = document.getElementById('stress-slider');
  const stressVal = document.getElementById('stress-val');
  const prescJournal = document.getElementById('presc-journal');
  const prescBtn = document.getElementById('presc-btn');
  const printedPrescription = document.getElementById('printed-prescription');

  // Load state onto checklist elements
  function initChecklistUI() {
    checklistItems.forEach(item => {
      const type = item.dataset.type;
      if (state.checklist[type]) {
        item.classList.add('checked');
      } else {
        item.classList.remove('checked');
      }
      
      item.addEventListener('click', () => {
        state.checklist[type] = !state.checklist[type];
        saveChecklist();
        
        if (state.checklist[type]) {
          item.classList.add('checked');
          playBeep(440, 0.05); // quick tick tone
        } else {
          item.classList.remove('checked');
          playBeep(220, 0.05);
        }
        updateCappyState();
      });
    });
  }

  // Update Cappy visual expressions based on checkboxes checked
  function updateCappyState() {
    let checkedCount = 0;
    const totalItems = Object.keys(state.checklist).length;
    
    // Clear all status classes
    cappySvg.classList.remove('state-happy', 'state-melted', 'state-burn-bottom', 'state-jitter', 'state-sweating', 'state-steam');
    cappyDomeCard.classList.remove('all-checked');
    
    const uncheckedList = [];
    
    for (const key in state.checklist) {
      if (state.checklist[key]) {
        checkedCount++;
      } else {
        uncheckedList.push(key);
      }
    }
    
    const healthPercent = Math.round((checkedCount / totalItems) * 100);
    energyFill.style.width = `${healthPercent}%`;
    energyValue.textContent = `${healthPercent}%`;

    // Visual updates depending on what is NOT checked (priority list)
    if (uncheckedList.length === 0) {
      // All checked: absolute happiness!
      cappySvg.classList.add('state-happy');
      cappyDomeCard.classList.add('all-checked');
      cappyStatusText.textContent = "아아... 이것이 극락인가요? 모든 생존 조건을 달성했습니다! 👑";
    } else {
      // Pick the first unchecked item to show Cappy's funny symptom
      const primaryIssue = uncheckedList[0];
      
      switch (primaryIssue) {
        case 'foot':
          cappySvg.classList.add('state-burn-bottom');
          cappyStatusText.textContent = "앗 뜨거! 발바닥이 불타는 중입니다. 족욕이나 눕기가 시급해요! 🦶🔥";
          break;
        case 'sugar':
          cappySvg.classList.add('state-melted');
          cappyStatusText.textContent = "스르륵... 당 수치 제로. 몸이 액체로 기화되고 있어요. 초콜릿 급히 수혈 요망... 🍬🫠";
          break;
        case 'bladder':
          cappySvg.classList.add('state-jitter');
          cappyStatusText.textContent = "안절부절... 방광 비상! 눈치 보지 말고 화장실 다녀오세요! 🚽💦";
          break;
        case 'radar':
          cappySvg.classList.add('state-sweating');
          cappyStatusText.textContent = "헉, 교수님이 주변을 맴도십니다! 즉시 구석 탕비실로 숨어 멍 때리세요! 🤫💦";
          break;
        case 'rant':
          cappySvg.classList.add('state-steam');
          cappyStatusText.textContent = "머릿속 스팀 지수 폭발 일보직전! 퇴근 즉시 동기와 수다로 독을 빼야 해요! 🗣️💨";
          break;
      }
    }
  }

  // Stress slider number text update
  stressSlider.addEventListener('input', () => {
    stressVal.textContent = stressSlider.value;
  });

  // Printing prescription slip logic
  prescBtn.addEventListener('click', () => {
    const stress = parseInt(stressSlider.value);
    const text = prescJournal.value.trim() || "실습 과제와 시험 공부로 지쳤음";
    
    playBeep(880, 0.1);
    setTimeout(() => playBeep(1200, 0.15), 150);
    
    // Funny prescription generator logic
    let diagnosis = "실습 스트레스 증후군";
    let prescriptionText = "충분한 수면 및 휴식";
    
    if (stress >= 8) {
      diagnosis = "심각한 인계 중독 및 멘탈 붕괴 상태";
      prescriptionText = "Rx: 전공 서적 즉시 소각, 침대 잠수 12시간, 배달 음식 곱빼기 섭취, 과제물 클릭 차단 QD 3Days";
    } else if (stress >= 5) {
      diagnosis = "케이스 스터디 과다 입력으로 인한 뇌 피로";
      prescriptionText = "Rx: 넷플릭스 정주행 3시간, 디저트 당분 500mg 투여, 동기 단톡방 뒷담화 30분 PO QD 2Days";
    } else {
      diagnosis = "가벼운 피로 및 졸음 반응";
      prescriptionText = "Rx: 아이스 아메리카노 1잔 수혈, 귀여운 고양이 짤 10장 감상, 오늘 밤 10시 취심 QD";
    }

    // Set printed content
    document.getElementById('res-stress-level').textContent = stress;
    document.getElementById('res-diagnosis').textContent = diagnosis;
    document.getElementById('res-journal-text').textContent = `"${text}"`;
    document.getElementById('res-presc-rx').textContent = prescriptionText;
    document.getElementById('res-time').textContent = new Date().toLocaleString();

    // Pull receipt out
    printedPrescription.classList.add('printed');
    
    // Auto scroll to prescription slip
    printedPrescription.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  // --- TAB 2: MEME LAB ---
  const memeSearchInput = document.getElementById('meme-search-input');
  const memeGrid = document.getElementById('meme-grid');
  const memeTagContainer = document.getElementById('meme-tag-container');
  let selectedMemeTag = '전체';

  // Render tag filtering bar
  function initMemeTags() {
    const tags = ['전체', '실습', '교수님', '과제', '시험', '국시', '퇴근', '의학용어', '행복'];
    memeTagContainer.innerHTML = '';
    tags.forEach(tag => {
      const pill = document.createElement('button');
      pill.className = `meme-tag-pill ${selectedMemeTag === tag ? 'active' : ''}`;
      pill.textContent = tag === '전체' ? '전체 보기' : `#${tag}`;
      pill.addEventListener('click', () => {
        selectedMemeTag = tag;
        document.querySelectorAll('.meme-tag-pill').forEach(btn => btn.classList.remove('active'));
        pill.classList.add('active');
        renderMemeGrid();
      });
      memeTagContainer.appendChild(pill);
    });
  }

  // Filter and render meme cards in dynamic grid
  function renderMemeGrid() {
    initMemeTags();
    const query = memeSearchInput.value.toLowerCase().trim();
    memeGrid.innerHTML = '';

    const filtered = state.memes.filter(meme => {
      const matchesSearch = meme.title.toLowerCase().includes(query) || 
                            meme.topText.toLowerCase().includes(query) || 
                            meme.bottomText.toLowerCase().includes(query) ||
                            meme.tags.some(t => t.toLowerCase().includes(query));
      
      const matchesTag = selectedMemeTag === '전체' || meme.tags.includes(selectedMemeTag);
      
      return matchesSearch && matchesTag;
    });

    if (filtered.length === 0) {
      memeGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-muted);">
          🔍 매칭되는 밈이 없습니다. 다른 키워드를 입력해 보세요!
        </div>
      `;
      return;
    }

    filtered.forEach(meme => {
      const card = document.createElement('div');
      card.className = 'meme-card';
      card.innerHTML = `
        <div class="meme-img-box">
          <div class="meme-card-canvas-mock" style="background: ${meme.bgGradient}">
            <div class="meme-text-top">${meme.topText}</div>
            <div style="font-size: 3.5rem; text-shadow: 0 4px 10px rgba(0,0,0,0.5);">${meme.emoji}</div>
            <div class="meme-text-bottom">${meme.bottomText}</div>
          </div>
        </div>
        <div class="meme-card-info">
          <h4 class="meme-card-title">${meme.title}</h4>
          <div class="meme-card-tags">
            ${meme.tags.map(t => `<span class="meme-card-tag">#${t}</span>`).join(' ')}
          </div>
          <div class="meme-card-actions">
            <button class="meme-card-btn copy-btn" data-id="${meme.id}">🔗 링크 복사</button>
            <button class="meme-card-btn save-btn" data-id="${meme.id}">💾 짤 소장</button>
          </div>
        </div>
      `;

      // Copy meme text
      card.querySelector('.copy-btn').addEventListener('click', () => {
        const textToCopy = `[널스아지트 밈] ${meme.title}\n${meme.topText} -> ${meme.bottomText}`;
        navigator.clipboard.writeText(textToCopy).then(() => {
          alert('밈 텍스트가 클립보드에 복사되었습니다! 친구들에게 공유해 보세요.');
        });
      });

      // Save/Download simulated meme
      card.querySelector('.save-btn').addEventListener('click', () => {
        simulateDownloadMeme(meme);
      });

      memeGrid.appendChild(card);
    });
  }

  // Simulate meme download by generating a canvas on the fly
  function simulateDownloadMeme(meme) {
    const canvas = document.createElement('canvas');
    canvas.width = 500;
    canvas.height = 500;
    const ctx = canvas.getContext('2d');

    // Draw background gradient
    const grad = ctx.createLinearGradient(0, 0, 500, 500);
    // Extract gradient colors from mock object
    const colors = meme.bgGradient.match(/#[0-9a-fA-F]{6}/g) || ["#1e3c72", "#2a5298"];
    grad.addColorStop(0, colors[0]);
    grad.addColorStop(1, colors[1] || colors[0]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 500, 500);

    // Draw emoji/illustration in center
    ctx.font = "120px serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(meme.emoji, 250, 250);

    // Overlay text
    ctx.font = "bold 26px sans-serif";
    ctx.fillStyle = "white";
    ctx.strokeStyle = "black";
    ctx.lineWidth = 4;
    ctx.textAlign = "center";

    // Draw top text
    ctx.strokeText(meme.topText, 250, 50);
    ctx.fillText(meme.topText, 250, 50);

    // Draw bottom text
    ctx.strokeText(meme.bottomText, 250, 450);
    ctx.fillText(meme.bottomText, 250, 450);

    // Download link trigger
    const link = document.createElement('a');
    link.download = `${meme.title.replace(/\s+/g, '_')}_meme.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  memeSearchInput.addEventListener('input', renderMemeGrid);

  // Meme Generator Tool UI wiring
  const memeSubTabs = document.querySelectorAll('.meme-tab-btn');
  const memeTabContents = document.querySelectorAll('.meme-tab-content');

  memeSubTabs.forEach(btn => {
    btn.addEventListener('click', () => {
      memeSubTabs.forEach(b => b.classList.remove('active'));
      memeTabContents.forEach(c => c.classList.remove('active'));
      
      btn.classList.add('active');
      const targetContent = document.getElementById(`${btn.dataset.subtab}-content`);
      targetContent.classList.add('active');
    });
  });

  let generatorCanvas = null;
  let generatorCtx = null;
  let selectedTemplateIdx = 0;
  const templates = [
    { name: "파란 슬픔", colors: ["#2c3e50", "#000000"], emoji: "😭" },
    { name: "빨간 분노", colors: ["#ff007f", "#33001a"], emoji: "👿" },
    { name: "주황 광기", colors: ["#f12711", "#f5af19"], emoji: "🤪" },
    { name: "초록 평화", colors: ["#11998e", "#38ef7d"], emoji: "🍃" },
    { name: "보라 기묘", colors: ["#833ab4", "#fcb045"], emoji: "🔮" },
    { name: "어둠 멘붕", colors: ["#0f2027", "#2c5364"], emoji: "😵" }
  ];

  function initMemeGenerator() {
    generatorCanvas = document.getElementById('meme-generator-canvas');
    if (!generatorCanvas) return;
    generatorCtx = generatorCanvas.getContext('2d');
    
    // Draw template selection grid
    const tempGrid = document.getElementById('template-grid');
    tempGrid.innerHTML = '';
    
    templates.forEach((t, idx) => {
      const thumb = document.createElement('div');
      thumb.className = `template-thumbnail ${selectedTemplateIdx === idx ? 'selected' : ''}`;
      thumb.style.background = `linear-gradient(135deg, ${t.colors[0]} 0%, ${t.colors[1]} 100%)`;
      thumb.style.display = 'flex';
      thumb.style.alignItems = 'center';
      thumb.style.justifyContent = 'center';
      thumb.style.fontSize = '1.8rem';
      thumb.innerHTML = t.emoji;
      
      thumb.addEventListener('click', () => {
        selectedTemplateIdx = idx;
        document.querySelectorAll('.template-thumbnail').forEach(th => th.classList.remove('selected'));
        thumb.classList.add('selected');
        drawCustomMeme();
      });
      tempGrid.appendChild(thumb);
    });

    const topInput = document.getElementById('meme-gen-top');
    const bottomInput = document.getElementById('meme-gen-bottom');
    const downloadBtn = document.getElementById('meme-gen-download-btn');

    topInput.addEventListener('input', drawCustomMeme);
    bottomInput.addEventListener('input', drawCustomMeme);
    downloadBtn.addEventListener('click', () => {
      const link = document.createElement('a');
      link.download = `nurse_custom_meme.png`;
      link.href = generatorCanvas.toDataURL('image/png');
      link.click();
    });

    drawCustomMeme();
  }

  function drawCustomMeme() {
    if (!generatorCtx) return;
    
    const topText = document.getElementById('meme-gen-top').value.trim() || "상단 문구를 입력하세요";
    const bottomText = document.getElementById('meme-gen-bottom').value.trim() || "하단 문구를 입력하세요";
    const t = templates[selectedTemplateIdx];

    // Clear and draw background
    const grad = generatorCtx.createLinearGradient(0, 0, 450, 450);
    grad.addColorStop(0, t.colors[0]);
    grad.addColorStop(1, t.colors[1]);
    generatorCtx.fillStyle = grad;
    generatorCtx.fillRect(0, 0, 450, 450);

    // Draw Emoji
    generatorCtx.font = "110px serif";
    generatorCtx.textAlign = "center";
    generatorCtx.textBaseline = "middle";
    generatorCtx.fillText(t.emoji, 225, 225);

    // Draw Text Settings
    generatorCtx.font = "bold 24px sans-serif";
    generatorCtx.fillStyle = "white";
    generatorCtx.strokeStyle = "black";
    generatorCtx.lineWidth = 4;
    generatorCtx.textAlign = "center";

    // Render top text
    generatorCtx.strokeText(topText, 225, 45);
    generatorCtx.fillText(topText, 225, 45);

    // Render bottom text
    generatorCtx.strokeText(bottomText, 225, 405);
    generatorCtx.fillText(bottomText, 225, 405);
  }

  // --- TAB 3: EKG VITAL FORTUNE READER ---
  let ekgCanvas = null;
  let ekgCtx = null;
  let ekgAnimId = null;
  let ekgOffset = 0;
  let ekgGridOffset = 0;
  const ekgSignal = [
    0, 0, 0, 0, 0, 0, 10, -5, 0, 0, 0, 0, 0, 0, 0, // baseline
    5, 0, -2, 0, 60, -20, 0, 0, 15, 0, 0, 0, 0, 0 // EKG QRS Waveform representation
  ];

  function initEkgMonitor() {
    ekgCanvas = document.getElementById('ekg-canvas');
    if (!ekgCanvas) return;
    ekgCtx = ekgCanvas.getContext('2d');
    
    // Handle hold to scan interactions
    const scanBtn = document.getElementById('scanner-pad-btn');
    const scanLabel = document.getElementById('scanner-pad-label');
    const statusText = document.getElementById('ekg-status-text');
    const bpmValue = document.getElementById('bpm-value');
    
    scanBtn.addEventListener('mousedown', startEkgScan);
    scanBtn.addEventListener('mouseup', cancelEkgScan);
    scanBtn.addEventListener('mouseleave', cancelEkgScan);
    
    // Touch support
    scanBtn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      startEkgScan();
    });
    scanBtn.addEventListener('touchend', (e) => {
      e.preventDefault();
      cancelEkgScan();
    });

    // Reset button
    document.getElementById('report-reset-btn').addEventListener('click', resetEkgScreen);

    // Draw looping EKG monitor grid line
    if (ekgAnimId) cancelAnimationFrame(ekgAnimId);
    loopEkgMonitor();
  }

  // Run dynamic drawing grid of EKG line
  function loopEkgMonitor() {
    if (!ekgCtx) return;
    
    const width = ekgCanvas.width = ekgCanvas.offsetWidth;
    const height = ekgCanvas.height = ekgCanvas.offsetHeight;
    
    ekgCtx.clearRect(0, 0, width, height);

    // Draw neon trail line
    ekgCtx.beginPath();
    ekgCtx.strokeStyle = "#00ff66";
    ekgCtx.shadowColor = "#00ff66";
    ekgCtx.shadowBlur = 10;
    ekgCtx.lineWidth = 3.5;
    
    let x = 0;
    let y = height / 2;
    
    ekgCtx.moveTo(x, y);

    let speedFactor = state.ekg.scanning ? (1 + (state.ekg.progress / 50)) : 1;
    ekgOffset += 0.8 * speedFactor;
    
    for (let i = 0; i < width; i++) {
      let signalIdx = Math.floor((i + ekgOffset) % ekgSignal.length);
      let signalValue = ekgSignal[signalIdx];
      
      // flatline if EKG completed and flatline result
      if (state.ekg.scanCompleted && state.ekg.currentResult.rhythm === 'Flatline') {
        signalValue = 0;
      } else if (state.ekg.scanCompleted && state.ekg.currentResult.rhythm === 'V-Tach') {
        // Fast zigzags
        signalValue = Math.sin((i + ekgOffset * 4) * 0.4) * 45;
      }
      
      let cy = (height / 2) - signalValue * 1.5;
      ekgCtx.lineTo(i, cy);
    }
    
    ekgCtx.stroke();
    
    // Draw grid movement indicator sweep bar
    ekgGridOffset = (ekgGridOffset + 2 * speedFactor) % width;
    ekgCtx.beginPath();
    ekgCtx.strokeStyle = "rgba(0, 255, 100, 0.15)";
    ekgCtx.lineWidth = 15;
    ekgCtx.shadowBlur = 0;
    ekgCtx.moveTo(ekgGridOffset, 0);
    ekgCtx.lineTo(ekgGridOffset, height);
    ekgCtx.stroke();

    ekgAnimId = requestAnimationFrame(loopEkgMonitor);
  }

  function startEkgScan() {
    if (state.ekg.scanCompleted) return;
    
    initAudio();
    state.ekg.scanning = true;
    state.ekg.progress = 0;
    document.getElementById('scanner-pad-btn').classList.add('scanning');
    document.getElementById('scanner-pad-label').textContent = "센서 스캔 중... 떼지 마세요!";
    document.getElementById('ekg-status-text').textContent = "SCANNING SYSTEM...";

    let beepCount = 0;

    // Scan progress timer
    state.ekg.scanInterval = setInterval(() => {
      state.ekg.progress += 2;
      
      // Update simulated vital bpm reader value
      let baseBpm = 72;
      let randBpm = Math.floor(baseBpm + (state.ekg.progress / 2) + Math.random() * 5);
      document.getElementById('bpm-value').textContent = randBpm;

      if (state.ekg.progress >= 100) {
        completeEkgScan();
      }
    }, 60);

    // Beep sound oscillator schedule
    function triggerBeepLoop() {
      if (!state.ekg.scanning) return;
      
      let speed = 600 - (state.ekg.progress * 4); // goes faster as it finishes
      playBeep(980, 0.08);
      
      state.ekg.beepInterval = setTimeout(triggerBeepLoop, speed);
    }
    triggerBeepLoop();
  }

  function cancelEkgScan() {
    if (!state.ekg.scanning || state.ekg.scanCompleted) return;
    
    clearInterval(state.ekg.scanInterval);
    clearTimeout(state.ekg.beepInterval);
    state.ekg.scanning = false;
    
    document.getElementById('scanner-pad-btn').classList.remove('scanning');
    document.getElementById('scanner-pad-label').textContent = "손가락 대고 꾹 누르고 계세요";
    document.getElementById('ekg-status-text').textContent = "MONITOR STANDBY";
    document.getElementById('bpm-value').textContent = "--";
  }

  function completeEkgScan() {
    clearInterval(state.ekg.scanInterval);
    clearTimeout(state.ekg.beepInterval);
    state.ekg.scanning = false;
    state.ekg.scanCompleted = true;

    // Play complete high beep sound
    playBeep(1200, 0.3);
    setTimeout(() => playBeep(1500, 0.4), 200);

    document.getElementById('scanner-pad-btn').classList.remove('scanning');
    document.getElementById('scanner-pad-btn').style.display = 'none';
    document.getElementById('scanner-pad-label').textContent = "바이탈 측정 진단 완료!";
    document.getElementById('ekg-status-text').textContent = "DIAGNOSIS COMPLETED";

    generateEkgReport();
  }

  // EKG Diagnoses
  function generateEkgReport() {
    const results = [
      {
        rhythm: "Normal Sinus",
        rhythmKR: "정상 동리듬 (Normal)",
        class: "normal",
        bpm: 74,
        desc: "지극히 평온하고 축복받은 상태입니다. 오늘은 잔소리 레이더를 피해 온전한 실습 힐링을 맛볼 운명입니다.",
        rx: "황금 오프 꿀잠 8시간, 스무디 음료수 수혈 QD"
      },
      {
        rhythm: "V-Tach",
        rhythmKR: "심실빈맥 (V-Tach)",
        class: "danger",
        bpm: 180,
        desc: "멘붕 게이지 180%! 급격한 액팅폭탄과 인계 폭풍 질문이 쏟아질 수 있는 위험도가 감지되었습니다.",
        rx: "아이스 아메리카노 4샷 즉시 복용, 퇴근 후 절친 신세 한탄 1시간 처방"
      },
      {
        rhythm: "Flatline",
        rhythmKR: "무수축 (Asystole)",
        class: "warning",
        bpm: 0,
        desc: "경고! 영혼의 에너지 레벨 0입니다. 체력이 완전히 번아웃되어 흘러내리기 직전입니다.",
        rx: "실습 일지 쓰기 거부, 누워서 고양이/유튜브 시청 4시간 QD"
      },
      {
        rhythm: "Paced Rhythm",
        rhythmKR: "인공심박동기 리듬 (Paced)",
        class: "info",
        bpm: 80,
        desc: "선배 간호사 선생님과 동기 조원들의 파워풀한 동료애 캐리를 받아 위기를 모면할 귀여운 생존 리듬입니다.",
        rx: "조원에게 감사 카카오톡 쿠키 조공 1회, 초콜릿 주머니 나눔 QD"
      }
    ];

    // Pick random result
    const result = results[Math.floor(Math.random() * results.length)];
    state.ekg.currentResult = result;

    document.getElementById('bpm-value').textContent = result.bpm;
    
    // Hide instructions, show medical receipt slip
    document.getElementById('ekg-instructions').style.display = 'none';
    
    const reportSlip = document.getElementById('ekg-report-slip');
    reportSlip.style.display = 'block';
    
    document.getElementById('rep-rhythm-badge').textContent = result.rhythmKR;
    document.getElementById('rep-rhythm-badge').className = `report-rhythm-badge ${result.class}`;
    document.getElementById('rep-bpm').textContent = `${result.bpm} bpm`;
    document.getElementById('rep-desc').textContent = result.desc;
    document.getElementById('rep-rx').textContent = result.rx;
    document.getElementById('rep-time').textContent = new Date().toLocaleString();
  }

  function resetEkgScreen() {
    state.ekg.scanCompleted = false;
    state.ekg.currentResult = null;
    
    document.getElementById('scanner-pad-btn').style.display = 'flex';
    document.getElementById('scanner-pad-label').textContent = "손가락 대고 꾹 누르고 계세요";
    document.getElementById('ekg-status-text').textContent = "MONITOR STANDBY";
    document.getElementById('bpm-value').textContent = "--";
    
    document.getElementById('ekg-report-slip').style.display = 'none';
    document.getElementById('ekg-instructions').style.display = 'flex';
  }

  // --- TAB 4: BAMBOO FOREST (COMMUNITY) ---
  const bambooUsername = document.getElementById('bamboo-username');
  const bambooContent = document.getElementById('bamboo-content');
  const bambooTagChoices = document.querySelectorAll('.bamboo-tag-choice');
  const bambooSubmitBtn = document.getElementById('bamboo-submit-btn');
  const bambooBoardContainer = document.getElementById('bamboo-board-container');
  let selectedBambooTag = '#실습생';

  // Tag selection buttons
  bambooTagChoices.forEach(btn => {
    btn.addEventListener('click', () => {
      bambooTagChoices.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedBambooTag = btn.dataset.tag;
    });
  });

  // Submit new post
  bambooSubmitBtn.addEventListener('click', () => {
    const username = bambooUsername.value.trim() || "익명 간호요정";
    const text = bambooContent.value.trim();

    if (!text) {
      alert('이야기를 적어 주세요!');
      return;
    }

    const newPost = {
      id: Date.now(),
      author: username,
      content: text,
      tag: selectedBambooTag,
      timestamp: new Date().toLocaleString(),
      likes: 0,
      likedByUser: false
    };

    state.bambooPosts.unshift(newPost);
    saveBambooPosts();
    renderBambooFeed();

    // Clear input
    bambooContent.value = '';
    bambooUsername.value = '';
    playBeep(600, 0.2); // Success sound
  });

  // Render sticky notes in board feed
  function renderBambooFeed() {
    bambooBoardContainer.innerHTML = '';
    
    if (state.bambooPosts.length === 0) {
      bambooBoardContainer.innerHTML = `
        <div style="text-align: center; padding: 3rem; color: var(--text-muted);">
          💬 아직 사연이 없습니다. 첫 번째 실습 썰을 풀어주세요!
        </div>
      `;
      return;
    }

    state.bambooPosts.forEach(post => {
      const card = document.createElement('div');
      card.className = 'sticky-note-card';
      
      // Determine left border color according to tag style
      let tagBorderColor = 'var(--primary-sage)';
      if (post.tag === '#시험기간') tagBorderColor = 'var(--color-warning)';
      if (post.tag === '#과제폭탄') tagBorderColor = 'var(--color-danger)';
      if (post.tag === '#국시생') tagBorderColor = 'var(--color-info)';
      card.style.borderLeftColor = tagBorderColor;

      card.innerHTML = `
        <div class="sticky-note-header">
          <span class="sticky-note-author">👤 ${post.author}</span>
          <span class="sticky-note-time">${post.timestamp}</span>
        </div>
        <div class="sticky-note-content">${escapeHTML(post.content)}</div>
        <div class="sticky-note-footer">
          <span class="sticky-note-tag-badge">${post.tag}</span>
          <button class="sticky-note-like-btn ${post.likedByUser ? 'liked' : ''}" data-id="${post.id}">
            <span class="sticky-note-like-icon">${post.likedByUser ? '❤️' : '🤍'}</span>
            <span class="like-count">${post.likes}</span> 공감
          </button>
        </div>
      `;

      // Upvote Heart click event
      const likeBtn = card.querySelector('.sticky-note-like-btn');
      likeBtn.addEventListener('click', (e) => {
        post.likedByUser = !post.likedByUser;
        if (post.likedByUser) {
          post.likes++;
          likeBtn.classList.add('liked');
          likeBtn.querySelector('.sticky-note-like-icon').textContent = '❤️';
          spawnFloatingHeart(e.clientX, e.clientY);
          playBeep(650, 0.1);
        } else {
          post.likes--;
          likeBtn.classList.remove('liked');
          likeBtn.querySelector('.sticky-note-like-icon').textContent = '🤍';
          playBeep(400, 0.1);
        }
        likeBtn.querySelector('.like-count').textContent = post.likes;
        saveBambooPosts();
      });

      bambooBoardContainer.appendChild(card);
    });
  }

  // Spawns bubble heart rising from upvote cursor click location
  function spawnFloatingHeart(x, y) {
    const heart = document.createElement('div');
    heart.className = 'floating-heart';
    heart.textContent = '❤️';
    heart.style.left = `${x - 10}px`;
    heart.style.top = `${y - 20}px`;
    heart.style.position = 'fixed';
    heart.style.zIndex = 9999;
    document.body.appendChild(heart);

    setTimeout(() => {
      heart.remove();
    }, 800);
  }

  // Simple HTML Escaper
  function escapeHTML(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Init App
  loadFromStorage();
  initChecklistUI();
  updateCappyState();
  updatePlayerUI();
  
  // Set default view on load
  switchTab('home');
});
