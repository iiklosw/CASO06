const PETS_CATALOG = [
    { id: 1, name: "Pipoca", species: "Cachorro", size: "Pequeno", age: "8 meses", trait: "Brincalhão e Dócil", bio: "Vacinado, castrado e ótimo para apartamentos." },
    { id: 2, name: "Luna", species: "Gato", size: "Pequeno", age: "1 ano", trait: "Carinhosa e Calma", bio: "Adora sonecas ao sol e convive bem com crianças." },
    { id: 3, name: "Thor", species: "Cachorro", size: "Médio", age: "2 anos", trait: "Companheiro e Ativo", bio: "Ama passeios no parque e aprende comandos rápido." },
    { id: 4, name: "Apolo", species: "Cachorro", size: "Grande", age: "3 anos", trait: "Protetor e Leal", bio: "Ideal para casas com quintal e famílias ativas." }
  ];
  
  const SPONSOR_PACKS = [
    { id: "sp_1", title: "Kit Ração Premium (5kg)", desc: "Garante alimentação completa por 15 dias.", amount: 25, hearts: 40 },
    { id: "sp_2", title: "Dose Vacina Múltipla", desc: "Proteção imunológica para um filhote resgatado.", amount: 45, hearts: 75 },
    { id: "sp_3", title: "Check-up Veterinário Completo", desc: "Exames preventivos e vermifugação no abrigo.", amount: 80, hearts: 130 }
  ];
  
  const ACHIEVEMENTS = [
    { id: "a1", code: "01", title: "Primeiro Carinho", rule: "Realize 1 ação no Simulador", check: (s) => s.careActions >= 1 },
    { id: "a2", code: "GR", title: "Adotante Preparado", rule: "Conquiste o selo oficial no Simulador", check: (s) => s.isPrepared },
    { id: "a3", code: "AP", title: "Padrinho Solidário", rule: "Apadrinhe um pacote de insumos", check: (s) => s.totalDonated > 0 },
    { id: "a4", code: "VS", title: "Encontro Marcado", rule: "Agende uma visita presencial", check: (s) => s.scheduledPets.length >= 1 }
  ];
  
  const defaultState = {
    hearts: 20,
    sizeFilter: "Todos",
    selectedPetId: 1,
    health: 50,
    happiness: 50,
    care: 45,
    careActions: 0,
    isPrepared: false,
    totalDonated: 0,
    scheduledPets: []
  };
  
  let state = JSON.parse(localStorage.getItem("petguardia_state")) || defaultState;
  let modalTargetPet = null;
  
  function saveState() {
    localStorage.setItem("petguardia_state", JSON.stringify(state));
  }
  
  document.addEventListener("DOMContentLoaded", () => {
    bindEvents();
    renderAll();
  });
  
  function bindEvents() {
    document.getElementById("btn-start").addEventListener("click", () => {
      document.getElementById("splash-screen").classList.add("dismissed");
    });
  
    const drawer = document.getElementById("vet-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
  
    document.getElementById("btn-open-drawer").addEventListener("click", () => {
      drawer.classList.add("open");
      backdrop.classList.add("open");
    });
  
    const closeDrawer = () => {
      drawer.classList.remove("open");
      backdrop.classList.remove("open");
    };
  
    document.getElementById("btn-close-drawer").addEventListener("click", closeDrawer);
    backdrop.addEventListener("click", closeDrawer);
  
    document.querySelectorAll(".nav-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        navigateTo(btn.dataset.screen, btn.dataset.title);
      });
    });
  
    document.querySelectorAll("#size-filters .filter-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        document.querySelectorAll("#size-filters .filter-chip").forEach(c => c.classList.remove("active"));
        chip.classList.add("active");
        state.sizeFilter = chip.dataset.size;
        renderPetsGrid();
      });
    });
  
    document.getElementById("btn-cancel-modal").addEventListener("click", () => {
      document.getElementById("visit-modal").classList.add("hidden");
    });
  
    document.getElementById("btn-confirm-visit").addEventListener("click", confirmVisitSchedule);
  }
  
  function navigateTo(screenId, title) {
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
  
    document.getElementById(screenId).classList.add("active");
    const nav = document.querySelector(`.nav-btn[data-screen="${screenId}"]`);
    if (nav) {
      nav.classList.add("active");
      document.getElementById("header-title").textContent = title || nav.dataset.title;
    }
  }
  
  function renderAll() {
    document.getElementById("hud-hearts").textContent = state.hearts;
    renderStatusBanner();
    renderPetsGrid();
    renderSimulator();
    renderSponsor();
    renderAchievements();
  }
  
  function renderStatusBanner() {
    const banner = document.getElementById("guardian-status-banner");
    const title = document.getElementById("banner-status-title");
    const desc = document.getElementById("banner-status-desc");
    const seal = document.getElementById("banner-seal-icon");
  
    if (state.isPrepared) {
      banner.className = "status-banner approved";
      title.textContent = "Selo Adotante Preparado Ativo";
      desc.textContent = "Você já pode agendar visitas presenciais para qualquer pet.";
      seal.textContent = "LIBERADO";
    } else {
      banner.className = "status-banner pending";
      title.textContent = "Treinamento de Guardião Pendente";
      desc.textContent = "Cuide do pet no Simulador até 80% para liberar visitas.";
      seal.textContent = "BLOQUEADO";
    }
  }
  
  function renderPetsGrid() {
    const grid = document.getElementById("pets-grid");
    const filtered = state.sizeFilter === "Todos"
      ? PETS_CATALOG
      : PETS_CATALOG.filter(p => p.size === state.sizeFilter);
  
    grid.innerHTML = filtered.map(pet => {
      const isScheduled = state.scheduledPets.includes(pet.id);
      return `
        <article class="pet-card">
          <div>
            <div class="pet-card-top">
              <span class="size-badge">${pet.size}</span>
              <span class="pet-age">${pet.age}</span>
            </div>
            <h4>${pet.name}</h4>
            <p class="pet-trait">${pet.trait}</p>
            <p class="pet-bio">${pet.bio}</p>
          </div>
          <button
            class="btn-adopt-pet ${!state.isPrepared ? "secondary-action" : ""}"
            onclick="handleAdoptClick(${pet.id})"
          >
            ${isScheduled ? "Visita Agendada ✓" : state.isPrepared ? "Agendar Visita" : "Treinar com Pet"}
          </button>
        </article>
      `;
    }).join("");
  }
  
  function handleAdoptClick(petId) {
    const pet = PETS_CATALOG.find(p => p.id === petId);
    if (!pet) return;
  
    state.selectedPetId = pet.id;
    saveState();
  
    if (!state.isPrepared) {
      renderSimulator();
      navigateTo("screen-simulator", "Simulador Guardião");
      showToast(`Cuide de ${pet.name} acima de 80% para liberar a visita!`);
      return;
    }
  
    if (state.scheduledPets.includes(pet.id)) {
      return showToast(`Visita para ${pet.name} já está agendada!`);
    }
  
    modalTargetPet = pet;
    document.getElementById("modal-pet-title").textContent = `Conhecer ${pet.name}`;
    document.getElementById("modal-pet-desc").textContent = `Parabéns, Adotante Preparado! Escolha o horário para visitar ${pet.name}.`;
    document.getElementById("visit-modal").classList.remove("hidden");
  }
  
  function confirmVisitSchedule() {
    if (!modalTargetPet) return;
    const day = document.getElementById("visit-day").value;
  
    state.scheduledPets.push(modalTargetPet.id);
    state.hearts += 50;
    saveState();
    renderAll();
  
    document.getElementById("visit-modal").classList.add("hidden");
    showToast(`Visita agendada (${day})! +50 Pontos de Carinho!`);
  }
  
  function renderSimulator() {
    const pet = PETS_CATALOG.find(p => p.id === state.selectedPetId) || PETS_CATALOG[0];
  
    document.getElementById("sim-pet-species").textContent = `${pet.species} • ${pet.age}`;
    document.getElementById("sim-pet-name").textContent = pet.name;
  
    document.getElementById("sim-pet-avatar").innerHTML = `
      <svg width="42" height="42" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/>
        <path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/>
      </svg>
    `;
  
    document.getElementById("val-health").textContent = `${state.health}%`;
    document.getElementById("bar-health").style.width = `${state.health}%`;
  
    document.getElementById("val-happiness").textContent = `${state.happiness}%`;
    document.getElementById("bar-happiness").style.width = `${state.happiness}%`;
  
    document.getElementById("val-care").textContent = `${state.care}%`;
    document.getElementById("bar-care").style.width = `${state.care}%`;
  
    const moodEl = document.getElementById("sim-pet-mood");
    if (state.isPrepared) {
      moodEl.textContent = `${pet.name} está saudável, feliz e pronto para adoção!`;
    } else {
      moodEl.textContent = `Eleve todas as barras acima de 80% para ganhar seu selo.`;
    }
  }
  
  function performPetCare(action) {
    state.careActions += 1;
    state.hearts += 15;
  
    if (action === "feed") {
      state.care = Math.min(100, state.care + 25);
      state.health = Math.min(100, state.health + 10);
      showToast("Ração servida! +25% Higiene/Nutrição");
    } else if (action === "bath") {
      state.care = Math.min(100, state.care + 25);
      state.happiness = Math.min(100, state.happiness + 10);
      showToast("Banho tomado! +25% Higiene");
    } else if (action === "vaccine") {
      state.health = Math.min(100, state.health + 30);
      showToast("Vacina aplicada! +30% Saúde");
    } else if (action === "play") {
      state.happiness = Math.min(100, state.happiness + 25);
      showToast("Sessão de brincadeiras! +25% Felicidade");
    }
  
    if (!state.isPrepared && state.health >= 80 && state.happiness >= 80 && state.care >= 80) {
      state.isPrepared = true;
      state.hearts += 100;
      showToast("PARABÉNS! Selo 'Adotante Preparado' conquistado!");
    }
  
    saveState();
    renderAll();
  }
  
  function renderSponsor() {
    document.getElementById("sponsor-options").innerHTML = SPONSOR_PACKS.map(pack => `
      <div class="sponsor-card">
        <div>
          <h4>${pack.title}</h4>
          <p>${pack.desc}</p>
        </div>
        <button class="btn-sponsor" onclick="donatePack(${pack.amount}, ${pack.hearts})">
          Doar R$ ${pack.amount}
        </button>
      </div>
    `).join("");
  
    document.getElementById("total-donated-display").textContent =
      state.totalDonated.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) + " em insumos";
  }
  
  function donatePack(amount, heartsReward) {
    state.totalDonated += amount;
    state.hearts += heartsReward;
    saveState();
    renderAll();
    showToast(`Obrigado pelo apadrinhamento! +${heartsReward} Pontos de Carinho!`);
  }
  
  function renderAchievements() {
    const showcase = document.getElementById("seal-showcase-card");
    const text = document.getElementById("seal-status-text");
  
    if (state.isPrepared) {
      showcase.classList.add("earned");
      text.textContent = "Certificado conquistado! Visitas presenciais desbloqueadas na vitrine.";
    } else {
      showcase.classList.remove("earned");
      text.textContent = "Eleve os 3 indicadores do Simulador acima de 80% para conquistar este selo.";
    }
  
    let count = 0;
    document.getElementById("achievements-grid").innerHTML = ACHIEVEMENTS.map(a => {
      const unlocked = a.check(state);
      if (unlocked) count++;
      return `
        <div class="ach-card ${unlocked ? "unlocked" : "locked"}">
          <div class="ach-code">${unlocked ? a.code : "—"}</div>
          <h4>${a.title}</h4>
          <p>${a.rule}</p>
        </div>
      `;
    }).join("");
  
    document.getElementById("achievements-count").textContent = `${count}/${ACHIEVEMENTS.length}`;
  }
  
  function showToast(msg) {
    const toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.classList.add("visible");
    setTimeout(() => toast.classList.remove("visible"), 2400);
  }