// INITIAL STATE & MOCK DATABASE
const DEFAULT_COBERTURA_DATA = {
  id: "226",
  razonSocial: "OSDE (ORGANIZACIÓN DE SERVICIOS DIRECTOS EMPRESARIOS)",
  fantasia: "OSDE",
  cuit: "30-54637128-5",
  direccion: "Av. Leandro N. Alem 1067",
  localidad: "CIUDAD DE BUENOS AIRES",
  validador: "IMED",
  msgGeneralAdmision: "Asegurar lectura de credencial digital desde la App de OSDE. Validar vigencia y documento físico sin excepción.",
  msgGeneralTurnos: "Recuerde presentarse con su credencial virtual activa en su celular y su DNI físico 15 minutos antes de su turno.",
  msgContratoGeneral: "Cubre consultas en consultorios externos al 100%. Prácticas de alta complejidad requieren autorización previa en todos los planes excepto planes de la serie 400 y superiores. Vigencia del contrato renovada el 01/01/2026."
};

const DEFAULT_PLANES = [
  { id: "893", nombre: "PLAN OPESSA", normaOperativa: "Validar credencial con banda magnética o digital. Plan cerrado.", formatoAfiliado: "11 dígitos (99999999999)", activo: true },
  { id: "889", nombre: "PLAN OSDE A700", normaOperativa: "Cubre internación en habitación individual sin cargo extra.", formatoAfiliado: "11 dígitos", activo: true },
  { id: "884", nombre: "PLAN OSDE A704", normaOperativa: "Requiere copago de $1500 en sede médica.", formatoAfiliado: "11 dígitos", activo: true },
  { id: "891", nombre: "PLAN OSDE D750", normaOperativa: "Sin coseguros en consultas. Autorización en línea obligatoria.", formatoAfiliado: "11 dígitos", activo: true },
  { id: "892", nombre: "PLAN OSDE D756", normaOperativa: "Cubre kinesiología hasta 20 sesiones anuales.", formatoAfiliado: "11 dígitos", activo: true },
  { id: "894", nombre: "PLAN OSDE M400", normaOperativa: "Acceso libre a cartilla completa. Sin autorizaciones previas.", formatoAfiliado: "11 dígitos", activo: true }
];

const DEFAULT_PRESTACIONES_REGISTRY = [
  { codigo: "420101", descripcion: "CONSULTA MEDICA GENERAL EN CONSULTORIO" },
  { codigo: "42010140", descripcion: "CONSULTA TRAUMATOLOGIA ADULTO" },
  { codigo: "340201", descripcion: "ECOGRAFIA ABDOMINAL COMPLETA" },
  { codigo: "340501", descripcion: "RESONANCIA MAGNETICA CEREBRAL" },
  { codigo: "430101", descripcion: "SESION DE KINESIOLOGIA / FISIOTERAPIA" },
  { codigo: "340302", descripcion: "RADIOGRAFIA DE TORAX (FRENTE Y PERFIL)" },
  { codigo: "420102", descripcion: "CONSULTA MEDICA A DOMICILIO" }
];

const DEFAULT_REGLAS_PRESTACION = [
  {
    id: "r1",
    prestaciones: [
      { codigo: "42010140", descripcion: "CONSULTA TRAUMATOLOGIA ADULTO" }
    ],
    destinatario: "ADMIN",
    msgAdmin: "Atención: Validar si el traumatólogo es prestador directo de cartilla para el plan del paciente.",
    msgPatient: "",
    blockAdmission: false,
    blockTurn: false
  },
  {
    id: "r2",
    prestaciones: [
      { codigo: "340501", descripcion: "RESONANCIA MAGNETICA CEREBRAL" }
    ],
    destinatario: "BOTH",
    msgAdmin: "IMPORTANTE: Requiere orden médica física firmada y autorizada por la app de OSDE. Adjuntar comprobante en la admisión.",
    msgPatient: "Para su resonancia, recuerde traer la orden médica física autorizada previamente por OSDE. De lo contrario no podrá realizarse la práctica.",
    blockAdmission: true,
    blockTurn: true
  },
  {
    id: "r3",
    prestaciones: [
      { codigo: "430101", descripcion: "SESION DE KINESIOLOGIA / FISIOTERAPIA" }
    ],
    destinatario: "ADMIN",
    msgAdmin: "Controlar copago correspondiente según el plan del afiliado. Cargar coseguro en sistema asistencial.",
    msgPatient: "",
    blockAdmission: false,
    blockTurn: false
  },
  {
    id: "r4",
    prestaciones: [
      { codigo: "420102", descripcion: "CONSULTA MEDICA A DOMICILIO" }
    ],
    destinatario: "PATIENT",
    msgAdmin: "",
    msgPatient: "Esta cobertura médica a domicilio tiene un tiempo estimado de arribo de 2 a 4 horas. Aplican cargos de visita según plan.",
    blockAdmission: false,
    blockTurn: false
  }
];

const DEFAULT_AUTORIZACIONES = [
  {
    id: "a1",
    descripcion: "OSDE - REQUIERE AUTORIZACION PREVIA DE ALTA COMPLEJIDAD",
    desde: "01/10/2025",
    hasta: "31/12/2100",
    gestionHs: "24",
    prestaciones: ["340501 - RESONANCIA MAGNETICA CEREBRAL"]
  }
];

// STATE CONTROLLER
let state = {
  cobertura: {},
  planes: [],
  reglas: [],
  autorizaciones: [],
  selectedModalChips: [] // For storing selected prestations in the modal
};

// INITIALIZATION
document.addEventListener("DOMContentLoaded", () => {
  loadState();
  initNavigation();
  initFormBindings();
  renderAll();
  initModalLogic();
});

// LOAD STATE FROM LOCALSTORAGE OR MOCK DATA
function loadState() {
  const savedState = localStorage.getItem("markey_prototype_state");
  if (savedState) {
    try {
      state = JSON.parse(savedState);
      state.selectedModalChips = []; // Clear modal state
    } catch (e) {
      console.error("Error al cargar estado guardado, usando mocks default", e);
      resetToDefaultState();
    }
  } else {
    resetToDefaultState();
  }
}

function resetToDefaultState() {
  state.cobertura = { ...DEFAULT_COBERTURA_DATA };
  state.planes = JSON.parse(JSON.stringify(DEFAULT_PLANES));
  state.reglas = JSON.parse(JSON.stringify(DEFAULT_REGLAS_PRESTACION));
  state.autorizaciones = JSON.parse(JSON.stringify(DEFAULT_AUTORIZACIONES));
  state.selectedModalChips = [];
  saveStateToLocalStorage();
}

function saveStateToLocalStorage() {
  localStorage.setItem("markey_prototype_state", JSON.stringify(state));
}

// NAVIGATION TAB SWITCHING
function initNavigation() {
  const menuItems = document.querySelectorAll(".sidebar-menu .menu-item");
  const sections = document.querySelectorAll(".content-section");

  menuItems.forEach(item => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      
      // Remove active from all items
      menuItems.forEach(i => i.classList.remove("active"));
      // Add active to clicked item
      item.classList.add("active");

      // Hide all sections
      sections.forEach(sec => sec.classList.remove("active"));
      
      // Show targeted section
      const targetId = item.getAttribute("data-target");
      document.getElementById(targetId).classList.add("active");
    });
  });

  // Back button
  document.getElementById("btn-back-coberturas").addEventListener("click", () => {
    showToast("Volviendo al listado general de coberturas (simulado)...");
  });
}

// BIND GENERAL FORM FIELDS TO STATE
function initFormBindings() {
  const raisonInput = document.getElementById("input-razon-social");
  const fantasiaInput = document.getElementById("input-fantasia");
  const cuitInput = document.getElementById("input-cuit");
  const direccionInput = document.getElementById("input-direccion");
  const localidadInput = document.getElementById("input-localidad");
  const validadorInput = document.getElementById("input-validador");
  
  const msgAdmision = document.getElementById("msg-general-admision");
  const msgTurnos = document.getElementById("msg-general-turnos");
  const msgContrato = document.getElementById("msg-contrato-general");

  // Load current values
  raisonInput.value = state.cobertura.razonSocial;
  fantasiaInput.value = state.cobertura.fantasia;
  cuitInput.value = state.cobertura.cuit;
  direccionInput.value = state.cobertura.direccion;
  localidadInput.value = state.cobertura.localidad;
  validadorInput.value = state.cobertura.validador;
  msgAdmision.value = state.cobertura.msgGeneralAdmision;
  msgTurnos.value = state.cobertura.msgGeneralTurnos;
  msgContrato.value = state.cobertura.msgContratoGeneral;

  // Global Save Button
  document.getElementById("btn-global-save").addEventListener("click", () => {
    // Collect general info
    state.cobertura.razonSocial = raisonInput.value;
    state.cobertura.fantasia = fantasiaInput.value;
    state.cobertura.cuit = cuitInput.value;
    state.cobertura.direccion = direccionInput.value;
    state.cobertura.localidad = localidadInput.value;
    state.cobertura.validador = validadorInput.value;
    state.cobertura.msgGeneralAdmision = msgAdmision.value;
    state.cobertura.msgGeneralTurnos = msgTurnos.value;
    state.cobertura.msgContratoGeneral = msgContrato.value;

    saveStateToLocalStorage();
    showToast("¡Ficha Única guardada con éxito!");
    
    // Sync sidebar title
    document.getElementById("sidebar-cobertura-sigla").innerText = state.cobertura.fantasia;
    document.getElementById("sidebar-cobertura-nombre").innerText = state.cobertura.razonSocial;
    document.getElementById("main-cobertura-titulo").innerText = `${state.cobertura.fantasia} - ${state.cobertura.razonSocial.toUpperCase()}`;
  });
}

// RENDER FUNCTION FOR ALL SECTIONS
function renderAll() {
  renderPlanes();
  renderPrestaciones();
  renderAutorizaciones();
  updateBadgeCounts();
}

function updateBadgeCounts() {
  document.getElementById("badge-planes-count").innerText = state.planes.length;
  document.getElementById("badge-prestaciones-count").innerText = state.reglas.length;
  document.getElementById("badge-autorizaciones-count").innerText = state.autorizaciones.length;
}

// RENDER SECCIÓN 2: PLANES
function renderPlanes() {
  const tbody = document.getElementById("tbody-planes");
  tbody.innerHTML = "";

  const searchQuery = document.getElementById("search-planes").value.toLowerCase();

  const filteredPlanes = state.planes.filter(p => 
    p.nombre.toLowerCase().includes(searchQuery) || 
    p.id.includes(searchQuery)
  );

  filteredPlanes.forEach(plan => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td><input type="checkbox" data-plan-id="${plan.id}"></td>
      <td><strong>${plan.nombre}</strong></td>
      <td><code>${plan.id}</code></td>
      <td>
        <input type="text" 
               class="editable-text-field" 
               value="${plan.normaOperativa}" 
               placeholder="Escriba el mensaje para admisión por plan..."
               data-plan-id="${plan.id}">
      </td>
      <td>${plan.formatoAfiliado}</td>
      <td>
        <span class="table-toggle-badge ${plan.activo ? 'badge-active-green' : 'badge-inactive-gray'}">
          ${plan.activo ? 'Activo' : 'Inactivo'}
        </span>
      </td>
      <td>
        <div class="actions-cell">
          <button class="btn-table-icon btn-edit-plan" data-plan-id="${plan.id}" title="Configuración avanzada">
            <i class="fa-solid fa-gear"></i>
          </button>
        </div>
      </td>
    `;

    // Inline edit binding on blur (lose focus)
    const inputField = tr.querySelector(".editable-text-field");
    inputField.addEventListener("blur", (e) => {
      const newMsg = e.target.value;
      const planId = e.target.getAttribute("data-plan-id");
      const planIndex = state.planes.findIndex(p => p.id === planId);
      if (planIndex !== -1 && state.planes[planIndex].normaOperativa !== newMsg) {
        state.planes[planIndex].normaOperativa = newMsg;
        saveStateToLocalStorage();
        showToast(`Mensaje de plan ${state.planes[planIndex].nombre} auto-guardado.`);
      }
    });

    tbody.appendChild(tr);
  });

  // Search input binding
  if (!document.getElementById("search-planes").dataset.bound) {
    document.getElementById("search-planes").addEventListener("input", renderPlanes);
    document.getElementById("search-planes").dataset.bound = true;
  }
}

// RENDER SECCIÓN 3: PRESTACIONES / NORMAS OPERATIVAS POR PRESTACIÓN
function renderPrestaciones() {
  const tbody = document.getElementById("tbody-prestaciones");
  tbody.innerHTML = "";

  const searchQuery = document.getElementById("search-prestaciones").value.toLowerCase();
  const audienceFilter = document.getElementById("filter-audience").value;

  const filteredReglas = state.reglas.filter(r => {
    // Search match
    const matchSearch = r.prestaciones.some(p => 
      p.codigo.includes(searchQuery) || 
      p.descripcion.toLowerCase().includes(searchQuery)
    ) || r.msgAdmin.toLowerCase().includes(searchQuery) || r.msgPatient.toLowerCase().includes(searchQuery);

    // Audience match
    const matchAudience = audienceFilter === "ALL" || r.destinatario === audienceFilter;

    return matchSearch && matchAudience;
  });

  filteredReglas.forEach(regla => {
    const tr = document.createElement("tr");

    // Prestación display string
    const prestListHtml = regla.prestaciones.map(p => `
      <div style="margin-bottom: 4px;">
        <code>${p.codigo}</code> - <span style="font-weight: 500;">${p.descripcion}</span>
      </div>
    `).join("");

    // Destinatario badge
    let destBadge = "";
    if (regla.destinatario === "ADMIN") {
      destBadge = '<span class="table-badge-admin"><i class="fa-solid fa-user-gear"></i> Administrativo</span>';
    } else if (regla.destinatario === "PATIENT") {
      destBadge = '<span class="table-badge-patient"><i class="fa-solid fa-hospital-user"></i> Paciente</span>';
    } else {
      destBadge = '<span class="table-badge-both"><i class="fa-solid fa-users"></i> Ambos</span>';
    }

    // Toggles states
    const blockTurnBadge = regla.blockTurn 
      ? '<span class="table-toggle-badge badge-active-green"><i class="fa-solid fa-ban"></i> Bloquea Turno</span>' 
      : '<span class="table-toggle-badge badge-inactive-gray"><i class="fa-solid fa-circle-check"></i> Habilitado</span>';
      
    const blockAdmissionBadge = regla.blockAdmission 
      ? '<span class="table-toggle-badge badge-active-green"><i class="fa-solid fa-ban"></i> Bloquea Admisión</span>' 
      : '<span class="table-toggle-badge badge-inactive-gray"><i class="fa-solid fa-circle-check"></i> Habilitado</span>';

    tr.innerHTML = `
      <td>${prestListHtml}</td>
      <td>${destBadge}</td>
      <td style="color: ${regla.msgAdmin ? 'var(--color-text-dark)' : 'var(--color-text-muted)'}; font-style: ${regla.msgAdmin ? 'normal' : 'italic'}">
        ${regla.msgAdmin || "No configurado"}
      </td>
      <td style="color: ${regla.msgPatient ? 'var(--color-text-dark)' : 'var(--color-text-muted)'}; font-style: ${regla.msgPatient ? 'normal' : 'italic'}">
        ${regla.msgPatient || "No configurado"}
      </td>
      <td>${blockTurnBadge}</td>
      <td>${blockAdmissionBadge}</td>
      <td>
        <div class="actions-cell">
          <button class="btn-table-icon btn-edit-regla" data-regla-id="${regla.id}" title="Editar regla">
            <i class="fa-solid fa-pen-to-square"></i>
          </button>
          <button class="btn-table-icon btn-delete-regla" data-regla-id="${regla.id}" title="Eliminar regla" style="color: var(--color-danger)">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </td>
    `;

    // Action buttons bindings
    tr.querySelector(".btn-delete-regla").addEventListener("click", () => {
      deleteRegla(regla.id);
    });

    tr.querySelector(".btn-edit-regla").addEventListener("click", () => {
      openEditReglaModal(regla.id);
    });

    tbody.appendChild(tr);
  });

  // Input event bindings
  if (!document.getElementById("search-prestaciones").dataset.bound) {
    document.getElementById("search-prestaciones").addEventListener("input", renderPrestaciones);
    document.getElementById("filter-audience").addEventListener("change", renderPrestaciones);
    document.getElementById("search-prestaciones").dataset.bound = true;
  }
}

// RENDER SECCIÓN 4: AUTORIZACIONES
function renderAutorizaciones() {
  const tbody = document.getElementById("tbody-autorizaciones");
  tbody.innerHTML = "";

  state.autorizaciones.forEach(auth => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td><strong>${auth.descripcion}</strong></td>
      <td>Desde: ${auth.desde} <br> Hasta: ${auth.hasta}</td>
      <td><code>${auth.gestionHs} hs</code></td>
      <td>
        ${auth.prestaciones.map(p => `<div><i class="fa-solid fa-link" style="color: var(--color-orange-primary)"></i> ${p}</div>`).join("")}
      </td>
      <td>
        <div class="actions-cell">
          <button class="btn-table-icon btn-edit-auth" title="Configurar vinculaciones">
            <i class="fa-solid fa-gear"></i>
          </button>
        </div>
      </td>
    `;

    tbody.appendChild(tr);
  });
}

// DELETE RULE ACTION
function deleteRegla(id) {
  if (confirm("¿Está seguro de que desea eliminar esta regla?")) {
    state.reglas = state.reglas.filter(r => r.id !== id);
    saveStateToLocalStorage();
    renderPrestaciones();
    updateBadgeCounts();
    showToast("Regla por prestación eliminada.");
  }
}

// MODAL CONTROL AND SIMPLIFIED CONFIGURATION FLOW
let editingReglaId = null;

function initModalLogic() {
  const modal = document.getElementById("modal-rule");
  const btnNewRule = document.getElementById("btn-new-rule");
  const btnCloseX = document.getElementById("btn-modal-close");
  const btnCancel = document.getElementById("btn-modal-cancel");
  const btnSave = document.getElementById("btn-modal-save");

  // Open modal for New Rule
  btnNewRule.addEventListener("click", () => {
    editingReglaId = null;
    clearModalFields();
    document.querySelector(".modal-header h3").innerHTML = '<i class="fa-solid fa-notes-medical"></i> Configurar Reglas y Mensajes por Prestación';
    modal.classList.add("show");
  });

  // Close modal actions
  const closeModal = () => {
    modal.classList.remove("show");
    editingReglaId = null;
  };
  btnCloseX.addEventListener("click", closeModal);
  btnCancel.addEventListener("click", closeModal);

  // Audience enable toggles behavior
  const switchAdmin = document.getElementById("modal-enable-admin");
  const switchPatient = document.getElementById("modal-enable-patient");
  const adminBody = document.getElementById("modal-admin-body");
  const patientBody = document.getElementById("modal-patient-body");
  
  const msgAdmin = document.getElementById("modal-msg-admin");
  const msgPatient = document.getElementById("modal-msg-patient");
  const blockAdmin = document.getElementById("modal-block-admission");
  const blockPatient = document.getElementById("modal-block-turn");

  const toggleAudienceState = (enable, body, textarea, toggle) => {
    if (enable) {
      body.classList.remove("disabled");
      textarea.removeAttribute("disabled");
      toggle.removeAttribute("disabled");
    } else {
      body.classList.add("disabled");
      textarea.setAttribute("disabled", "true");
      toggle.setAttribute("disabled", "true");
      textarea.value = "";
      toggle.checked = false;
    }
  };

  switchAdmin.addEventListener("change", () => {
    toggleAudienceState(switchAdmin.checked, adminBody, msgAdmin, blockAdmin);
  });

  switchPatient.addEventListener("change", () => {
    toggleAudienceState(switchPatient.checked, patientBody, msgPatient, blockPatient);
  });

  // Autocomplete / Search prestations logic inside modal
  const inputSearch = document.getElementById("modal-search-prestaciones");
  const dropdown = document.getElementById("modal-autocomplete-results");

  inputSearch.addEventListener("input", (e) => {
    const val = e.target.value.toLowerCase();
    dropdown.innerHTML = "";
    if (val.length < 2) {
      dropdown.style.display = "none";
      return;
    }

    // Filter available ones that aren't already selected as chips
    const suggestions = DEFAULT_PRESTACIONES_REGISTRY.filter(p => 
      (p.codigo.includes(val) || p.descripcion.toLowerCase().includes(val)) &&
      !state.selectedModalChips.some(chip => chip.codigo === p.codigo)
    );

    if (suggestions.length === 0) {
      dropdown.style.display = "none";
      return;
    }

    suggestions.forEach(item => {
      const div = document.createElement("div");
      div.className = "autocomplete-item";
      div.innerHTML = `<code>${item.codigo}</code> - ${item.descripcion}`;
      div.addEventListener("click", () => {
        addPrestacionChip(item);
        inputSearch.value = "";
        dropdown.style.display = "none";
      });
      dropdown.appendChild(div);
    });

    dropdown.style.display = "block";
  });

  // Close dropdown on click outside
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".multiselect-container")) {
      dropdown.style.display = "none";
    }
  });

  // Modal Save button
  btnSave.addEventListener("click", () => {
    if (state.selectedModalChips.length === 0) {
      alert("Debe seleccionar al menos una prestación.");
      return;
    }

    if (!switchAdmin.checked && !switchPatient.checked) {
      alert("Debe habilitar al menos un público destinatario (Administrativo o Paciente).");
      return;
    }

    // Determine target value
    let targetVal = "BOTH";
    if (switchAdmin.checked && !switchPatient.checked) targetVal = "ADMIN";
    if (!switchAdmin.checked && switchPatient.checked) targetVal = "PATIENT";

    if (editingReglaId) {
      // Edit mode
      const idx = state.reglas.findIndex(r => r.id === editingReglaId);
      if (idx !== -1) {
        state.reglas[idx].prestaciones = [...state.selectedModalChips];
        state.reglas[idx].destinatario = targetVal;
        state.reglas[idx].msgAdmin = msgAdmin.value;
        state.reglas[idx].msgPatient = msgPatient.value;
        state.reglas[idx].blockAdmission = blockAdmin.checked;
        state.reglas[idx].blockTurn = blockPatient.checked;
        showToast("Regla por prestación actualizada.");
      }
    } else {
      // Add mode
      const newRule = {
        id: "r_" + Date.now(),
        prestaciones: [...state.selectedModalChips],
        destinatario: targetVal,
        msgAdmin: msgAdmin.value,
        msgPatient: msgPatient.value,
        blockAdmission: blockAdmin.checked,
        blockTurn: blockPatient.checked
      };
      state.reglas.push(newRule);
      showToast("Nueva regla creada correctamente.");
    }

    saveStateToLocalStorage();
    renderPrestaciones();
    updateBadgeCounts();
    closeModal();
  });
}

function clearModalFields() {
  state.selectedModalChips = [];
  document.getElementById("modal-search-prestaciones").value = "";
  document.getElementById("modal-enable-admin").checked = true;
  document.getElementById("modal-enable-patient").checked = false;
  document.getElementById("modal-msg-admin").value = "";
  document.getElementById("modal-msg-patient").value = "";
  document.getElementById("modal-block-admission").checked = false;
  document.getElementById("modal-block-turn").checked = false;

  // Reset enable states
  const adminBody = document.getElementById("modal-admin-body");
  const patientBody = document.getElementById("modal-patient-body");
  adminBody.classList.remove("disabled");
  document.getElementById("modal-msg-admin").removeAttribute("disabled");
  document.getElementById("modal-block-admission").removeAttribute("disabled");

  patientBody.classList.add("disabled");
  document.getElementById("modal-msg-patient").setAttribute("disabled", "true");
  document.getElementById("modal-block-turn").setAttribute("disabled", "true");

  renderChips();
}

function addPrestacionChip(prestacion) {
  state.selectedModalChips.push(prestacion);
  renderChips();
}

function removePrestacionChip(codigo) {
  state.selectedModalChips = state.selectedModalChips.filter(c => c.codigo !== codigo);
  renderChips();
}

function renderChips() {
  const container = document.getElementById("modal-selected-chips");
  container.innerHTML = "";
  state.selectedModalChips.forEach(chip => {
    const span = document.createElement("span");
    span.className = "chip";
    span.innerHTML = `
      <code>${chip.codigo}</code> - ${chip.descripcion}
      <i class="fa-solid fa-xmark chip-remove" data-code="${chip.codigo}"></i>
    `;
    span.querySelector(".chip-remove").addEventListener("click", () => {
      removePrestacionChip(chip.codigo);
    });
    container.appendChild(span);
  });
}

// OPEN MODAL FOR EDITING AN EXISTING RULE
function openEditReglaModal(id) {
  const modal = document.getElementById("modal-rule");
  const regla = state.reglas.find(r => r.id === id);
  if (!regla) return;

  editingReglaId = id;
  document.querySelector(".modal-header h3").innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Editar Reglas y Mensajes por Prestación';

  // Load chips
  state.selectedModalChips = [...regla.prestaciones];
  renderChips();

  // Load audience configs
  const isMsgAdmin = (regla.destinatario === "ADMIN" || regla.destinatario === "BOTH");
  const isMsgPatient = (regla.destinatario === "PATIENT" || regla.destinatario === "BOTH");

  document.getElementById("modal-enable-admin").checked = isMsgAdmin;
  document.getElementById("modal-enable-patient").checked = isMsgPatient;

  const adminBody = document.getElementById("modal-admin-body");
  const patientBody = document.getElementById("modal-patient-body");
  const msgAdmin = document.getElementById("modal-msg-admin");
  const msgPatient = document.getElementById("modal-msg-patient");
  const blockAdmin = document.getElementById("modal-block-admission");
  const blockPatient = document.getElementById("modal-block-turn");

  msgAdmin.value = regla.msgAdmin || "";
  msgPatient.value = regla.msgPatient || "";
  blockAdmin.checked = regla.blockAdmission;
  blockPatient.checked = regla.blockTurn;

  // Toggle visual states
  if (isMsgAdmin) {
    adminBody.classList.remove("disabled");
    msgAdmin.removeAttribute("disabled");
    blockAdmin.removeAttribute("disabled");
  } else {
    adminBody.classList.add("disabled");
    msgAdmin.setAttribute("disabled", "true");
    blockAdmin.setAttribute("disabled", "true");
  }

  if (isMsgPatient) {
    patientBody.classList.remove("disabled");
    msgPatient.removeAttribute("disabled");
    blockPatient.removeAttribute("disabled");
  } else {
    patientBody.classList.add("disabled");
    msgPatient.setAttribute("disabled", "true");
    blockPatient.setAttribute("disabled", "true");
  }

  modal.classList.add("show");
}

// TOAST SYSTEM
function showToast(text) {
  const toast = document.getElementById("toast-message");
  const toastText = document.getElementById("toast-text");
  
  toastText.innerText = text;
  toast.classList.add("show");
  
  setTimeout(() => {
    toast.classList.remove("show");
  }, 3500);
}
