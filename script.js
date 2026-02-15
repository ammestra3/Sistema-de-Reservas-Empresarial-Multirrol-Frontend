// ==========================================
// BLACK PEARL DUBAI - LUXURY HOTEL SYSTEM
// ==========================================

// Variables globales
let user = null;
let reservas = [];
let usuarios = [];
let selectedRoom = null;
let selectedBed = null;

// Catálogo de Habitaciones
const HABITACIONES = [
    {
        id: 'deluxe',
        nombre: 'Deluxe Room',
        precio: 450,
        imagen: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800',
        descripcion: 'Habitación elegante con vista parcial',
        features: ['35m²', 'Vista parcial', 'WiFi', 'Minibar', 'TV 4K'],
        camas: ['king', 'twin']
    },
    {
        id: 'suite',
        nombre: 'Executive Suite',
        precio: 850,
        imagen: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
        descripcion: 'Suite amplia con vista al mar',
        features: ['65m²', 'Vista al mar', 'Sala de estar', 'Jacuzzi', 'Balcón privado'],
        camas: ['king', 'queen']
    },
    {
        id: 'royal',
        nombre: 'Royal Penthouse',
        precio: 1800,
        imagen: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',
        descripcion: 'Penthouse de lujo con vistas panorámicas',
        features: ['150m²', 'Vista 360°', 'Terraza privada', 'Mayordomo 24/7', 'Comedor privado'],
        camas: ['king']
    },
    {
        id: 'presidential',
        nombre: 'Presidential Suite',
        precio: 3500,
        imagen: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800',
        descripcion: 'La experiencia definitiva en lujo',
        features: ['300m²', 'Vistas espectaculares', 'Piscina privada', 'Chef privado', 'Helipuerto'],
        camas: ['king', 'california-king']
    }
];

// Tipos de Cama
const TIPOS_CAMA = {
    'king': { nombre: 'King Size', icono: '🛏️', descripcion: '200x200 cm' },
    'queen': { nombre: 'Queen Size', icono: '🛏️', descripcion: '160x200 cm' },
    'twin': { nombre: 'Twin Beds', icono: '🛏️🛏️', descripcion: '2 camas de 90x200 cm' },
    'california-king': { nombre: 'California King', icono: '👑', descripcion: '180x220 cm' }
};

// ==========================================
// INICIALIZACIÓN
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🏨 Black Pearl Dubai System Starting...');
    initData();
    setupEvents();
    checkSession();
});

function initData() {
    if (!localStorage.getItem('usuarios')) {
        const usuariosIniciales = [
            {
                id: genId(),
                nombre: 'Hotel Manager',
                cargo: '+971 XX XXX XXXX',
                email: 'admin@blackpearldubai.com',
                password: '123456',
                rol: 'administrador',
                fechaRegistro: new Date().toISOString()
            },
            {
                id: genId(),
                nombre: 'Front Desk Staff',
                cargo: '+971 XX XXX XXXX',
                email: 'frontdesk@blackpearldubai.com',
                password: '123456',
                rol: 'operador',
                fechaRegistro: new Date().toISOString()
            },
            {
                id: genId(),
                nombre: 'John Smith',
                cargo: '+1 XXX XXX XXXX',
                email: 'guest@example.com',
                password: '123456',
                rol: 'cliente',
                fechaRegistro: new Date().toISOString()
            }
        ];
        localStorage.setItem('usuarios', JSON.stringify(usuariosIniciales));
    }
    
    if (!localStorage.getItem('reservas')) {
        localStorage.setItem('reservas', JSON.stringify([]));
    }
    
    loadData();
}

function loadData() {
    usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    reservas = JSON.parse(localStorage.getItem('reservas')) || [];
    console.log('✅ Datos cargados:', usuarios.length, 'usuarios,', reservas.length, 'reservas');
}

function save(tipo) {
    if (tipo === 'usuarios') {
        localStorage.setItem('usuarios', JSON.stringify(usuarios));
    } else {
        localStorage.setItem('reservas', JSON.stringify(reservas));
    }
}

function genId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// ==========================================
// SISTEMA DE ALERTAS
// ==========================================

function showAlert(message, type = 'success') {
    const alertDiv = document.createElement('div');
    alertDiv.textContent = message;
    alertDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1.5rem 2rem;
        background: ${type === 'success' ? 'linear-gradient(135deg, #2d8659, #34a86f)' : type === 'error' ? 'linear-gradient(135deg, #8b0000, #a30000)' : 'linear-gradient(135deg, #b8941e, #d4af37)'};
        color: white;
        border-radius: 15px;
        font-weight: 600;
        box-shadow: 0 10px 30px rgba(0,0,0,0.5);
        z-index: 10000;
        animation: slideIn 0.3s ease;
        border: 2px solid ${type === 'success' ? '#34a86f' : type === 'error' ? '#a30000' : '#d4af37'};
    `;
    
    document.body.appendChild(alertDiv);
    setTimeout(() => {
        alertDiv.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => alertDiv.remove(), 300);
    }, 3500);
}

// ==========================================
// EVENT LISTENERS
// ==========================================

function setupEvents() {
    // Autenticación
    $('#loginForm')?.addEventListener('submit', login);
    $('#registerForm')?.addEventListener('submit', register);
    $('#showRegister')?.addEventListener('click', (e) => { e.preventDefault(); toggleAuth('register'); });
    $('#showLogin')?.addEventListener('click', (e) => { e.preventDefault(); toggleAuth('login'); });
    $('#logoutBtn')?.addEventListener('click', logout);
    
    // Navegación
    $$('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => switchView(btn.dataset.view));
    });
    
    // Reservas
    $('#reservaForm')?.addEventListener('submit', saveReserva);
    $('#filterEstado')?.addEventListener('change', renderReservas);
    $('#agendaFecha')?.addEventListener('change', renderAgenda);
    
    // Check-in/out para calcular noches
    $('#checkIn')?.addEventListener('change', calcularNoches);
    $('#checkOut')?.addEventListener('change', calcularNoches);
    
    // Transporte
    $('#transporte')?.addEventListener('change', calcularTotal);
    
    // Modal
    $('#modalCancel')?.addEventListener('click', closeModal);
    $('#closeImageModal')?.addEventListener('click', closeImageModal);
}

function $(sel) { return document.querySelector(sel); }
function $$(sel) { return document.querySelectorAll(sel); }

// ==========================================
// AUTENTICACIÓN
// ==========================================

function checkSession() {
    const session = localStorage.getItem('session');
    if (session) {
        user = JSON.parse(session);
        showPanel();
    }
}

function login(e) {
    e.preventDefault();
    const email = $('#loginEmail').value.trim();
    const pass = $('#loginPassword').value;
    
    const found = usuarios.find(u => u.email === email && u.password === pass);
    
    if (found) {
        user = found;
        localStorage.setItem('session', JSON.stringify(user));
        showAlert('✨ Welcome to Black Pearl Dubai, ' + user.nombre.split(' ')[0], 'success');
        setTimeout(() => showPanel(), 800);
    } else {
        showAlert('❌ Invalid credentials. Please try again', 'error');
    }
}

function register(e) {
    e.preventDefault();
    
    const nombre = $('#regName').value.trim();
    const cargo = $('#regCargo').value.trim();
    const email = $('#regEmail').value.trim();
    const password = $('#regPassword').value;
    const rol = $('#regRole').value;
    
    if (!nombre || !cargo || !email || !password || !rol) {
        showAlert('⚠️ Please complete all fields', 'error');
        return;
    }
    
    if (password.length < 6) {
        showAlert('⚠️ Password must be at least 6 characters', 'error');
        return;
    }
    
    if (usuarios.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        showAlert('❌ Email already registered. Please try another', 'error');
        return;
    }
    
    usuarios.push({
        id: genId(),
        nombre: nombre,
        cargo: cargo,
        email: email,
        password: password,
        rol: rol,
        fechaRegistro: new Date().toISOString()
    });
    
    save('usuarios');
    showAlert('✅ Account created successfully. Welcome!', 'success');
    
    $('#registerForm').reset();
    setTimeout(() => toggleAuth('login'), 1500);
}

function logout() {
    user = null;
    localStorage.removeItem('session');
    toggleAuth('login');
    showAlert('👋 Goodbye! Come back soon', 'success');
}

function toggleAuth(type) {
    $('#loginSection')?.classList.toggle('hidden', type !== 'login');
    $('#registerSection')?.classList.toggle('hidden', type !== 'register');
    $('#mainPanel')?.classList.add('hidden');
}

function showPanel() {
    $('#loginSection')?.classList.add('hidden');
    $('#registerSection')?.classList.add('hidden');
    $('#mainPanel')?.classList.remove('hidden');
    
    $('#userName').textContent = user.nombre;
    $('#userRole').textContent = user.rol === 'cliente' ? 'Guest' : user.rol === 'operador' ? 'Staff' : 'Manager';
    
    $('#navAgenda')?.classList.toggle('hidden', user.rol !== 'operador' && user.rol !== 'administrador');
    $('#navStats')?.classList.toggle('hidden', user.rol !== 'administrador');
    $('#navUsers')?.classList.toggle('hidden', user.rol !== 'administrador');
    
    switchView('reservas');
}

// ==========================================
// NAVEGACIÓN
// ==========================================

function switchView(view) {
    $$('.view').forEach(v => v.classList.remove('active'));
    $$('.nav-btn').forEach(b => b.classList.remove('active'));
    
    const viewElement = $(`#view${view.charAt(0).toUpperCase() + view.slice(1)}`);
    const navButton = $(`.nav-btn[data-view="${view}"]`);
    
    if (viewElement) viewElement.classList.add('active');
    if (navButton) navButton.classList.add('active');
    
    if (view === 'reservas') renderReservas();
    else if (view === 'nueva') resetForm();
    else if (view === 'agenda') { $('#agendaFecha').valueAsDate = new Date(); renderAgenda(); }
    else if (view === 'stats') renderStats();
    else if (view === 'usuarios') renderUsers();
}

// ==========================================
// HABITACIONES Y RESERVAS
// ==========================================

function resetForm() {
    $('#reservaForm')?.reset();
    selectedRoom = null;
    selectedBed = null;
    
    const hoy = new Date().toISOString().split('T')[0];
    if ($('#checkIn')) $('#checkIn').min = hoy;
    if ($('#checkOut')) $('#checkOut').min = hoy;
    
    if (user.rol === 'cliente') {
        $('#clienteEmail').value = user.email;
        $('#clienteEmail').readOnly = true;
        $('#nombreHuesped').value = user.nombre;
    } else {
        $('#clienteEmail').readOnly = false;
    }
    
    renderRoomSelection();
    $('#bedSection')?.classList.add('hidden');
}

function renderRoomSelection() {
    const container = $('#roomSelection');
    if (!container) return;
    
    container.innerHTML = HABITACIONES.map(room => `
        <div class="room-option" onclick="selectRoom('${room.id}')">
            <img src="${room.imagen}" alt="${room.nombre}" class="room-image" onclick="showImageModal('${room.imagen}', '${room.nombre}'); event.stopPropagation();">
            <div class="room-info">
                <h4>${room.nombre}</h4>
                <p class="room-price">$${room.precio} USD/night</p>
                <p style="color: var(--pearl); margin: 0.5rem 0;">${room.descripcion}</p>
                <ul class="room-features">
                    ${room.features.map(f => `<li>${f}</li>`).join('')}
                </ul>
            </div>
        </div>
    `).join('');
}

function selectRoom(roomId) {
    selectedRoom = HABITACIONES.find(r => r.id === roomId);
    
    // Marcar habitación seleccionada
    $$('.room-option').forEach(opt => opt.classList.remove('selected'));
    event.currentTarget.classList.add('selected');
    
    // Mostrar opciones de cama
    renderBedOptions();
    $('#bedSection')?.classList.remove('hidden');
    
    calcularTotal();
}

function renderBedOptions() {
    const container = $('#bedOptions');
    if (!container || !selectedRoom) return;
    
    container.innerHTML = selectedRoom.camas.map(bedType => {
        const bed = TIPOS_CAMA[bedType];
        return `
            <div class="bed-option" onclick="selectBed('${bedType}')">
                <div class="bed-icon">${bed.icono}</div>
                <h4>${bed.nombre}</h4>
                <p>${bed.descripcion}</p>
            </div>
        `;
    }).join('');
}

function selectBed(bedType) {
    selectedBed = bedType;
    $$('.bed-option').forEach(opt => opt.classList.remove('selected'));
    event.currentTarget.classList.add('selected');
}

function calcularNoches() {
    const checkIn = $('#checkIn')?.value;
    const checkOut = $('#checkOut')?.value;
    
    if (checkIn && checkOut) {
        const fecha1 = new Date(checkIn);
        const fecha2 = new Date(checkOut);
        const noches = Math.ceil((fecha2 - fecha1) / (1000 * 60 * 60 * 24));
        
        if (noches > 0) {
            $('#totalNoches').textContent = `✨ Total: ${noches} night${noches > 1 ? 's' : ''}`;
            calcularTotal();
        } else {
            $('#totalNoches').textContent = '⚠️ Check-out must be after check-in';
        }
    }
}

function calcularTotal() {
    if (!selectedRoom) return;
    
    const checkIn = $('#checkIn')?.value;
    const checkOut = $('#checkOut')?.value;
    
    if (!checkIn || !checkOut) return;
    
    const fecha1 = new Date(checkIn);
    const fecha2 = new Date(checkOut);
    const noches = Math.ceil((fecha2 - fecha1) / (1000 * 60 * 60 * 24));
    
    if (noches <= 0) return;
    
    const precioHabitacion = selectedRoom.precio * noches;
    const transporte = $('#transporte')?.checked ? 150 : 0;
    const total = precioHabitacion + transporte;
    
    $('#summaryNoches').textContent = noches;
    $('#summaryHabitacion').textContent = `$${precioHabitacion}`;
    $('#totalPrecio').textContent = `$${total} USD`;
    
    if (transporte > 0) {
        $('#transporteRow').style.display = 'flex';
    } else {
        $('#transporteRow').style.display = 'none';
    }
}

function saveReserva(e) {
    e.preventDefault();
    
    const nombreHuesped = $('#nombreHuesped')?.value.trim();
    const clienteEmail = $('#clienteEmail')?.value.trim();
    const telefono = $('#telefono')?.value.trim();
    const numPersonas = $('#numPersonas')?.value;
    const checkIn = $('#checkIn')?.value;
    const checkOut = $('#checkOut')?.value;
    const transporte = $('#transporte')?.checked;
    const metodoPago = document.querySelector('input[name="metodoPago"]:checked')?.value;
    
    // Validaciones
    if (!selectedRoom) {
        showAlert('⚠️ Please select a room', 'error');
        return;
    }
    
    if (!selectedBed) {
        showAlert('⚠️ Please select bed type', 'error');
        return;
    }
    
    if (!metodoPago) {
        showAlert('⚠️ Please select payment method', 'error');
        return;
    }
    
    const fecha1 = new Date(checkIn);
    const fecha2 = new Date(checkOut);
    const noches = Math.ceil((fecha2 - fecha1) / (1000 * 60 * 60 * 24));
    
    if (noches <= 0) {
        showAlert('⚠️ Invalid dates', 'error');
        return;
    }
    
    if (fecha1 < new Date()) {
        showAlert('⚠️ Check-in cannot be in the past', 'error');
        return;
    }
    
    const precioTotal = (selectedRoom.precio * noches) + (transporte ? 150 : 0);
    
    const reservaId = $('#reservaId')?.value;
    
    if (reservaId) {
        // Editar reserva existente
        const index = reservas.findIndex(r => r.id === reservaId);
        if (index !== -1) {
            reservas[index] = {
                ...reservas[index],
                nombreHuesped,
                clienteEmail,
                telefono,
                numPersonas,
                checkIn,
                checkOut,
                habitacion: selectedRoom.nombre,
                habitacionId: selectedRoom.id,
                tipoCama: TIPOS_CAMA[selectedBed].nombre,
                transporte,
                metodoPago,
                precioTotal,
                noches,
                modificado: new Date().toISOString()
            };
            showAlert('✅ Reservation updated successfully', 'success');
        }
    } else {
        // Nueva reserva
        const nuevaReserva = {
            id: genId(),
            nombreHuesped,
            clienteEmail,
            telefono,
            numPersonas,
            checkIn,
            checkOut,
            habitacion: selectedRoom.nombre,
            habitacionId: selectedRoom.id,
            habitacionImagen: selectedRoom.imagen,
            tipoCama: TIPOS_CAMA[selectedBed].nombre,
            transporte,
            metodoPago,
            precioTotal,
            noches,
            estado: 'confirmada', // Auto-confirmar con pago
            fechaCreacion: new Date().toISOString(),
            creadaPor: user.email,
            comentarios: []
        };
        
        reservas.push(nuevaReserva);
        showAlert('🎉 Reservation confirmed! Payment processed successfully', 'success');
    }
    
    save('reservas');
    setTimeout(() => switchView('reservas'), 1500);
}

// ==========================================
// RENDERIZADO DE RESERVAS
// ==========================================

function renderReservas() {
    const container = $('#reservasList');
    if (!container) return;
    
    const filtro = $('#filterEstado')?.value;
    let lista = reservas;
    
    if (user.rol === 'cliente') {
        lista = lista.filter(r => r.clienteEmail === user.email);
    }
    
    if (filtro) lista = lista.filter(r => r.estado === filtro);
    
    lista.sort((a, b) => new Date(b.fechaCreacion) - new Date(a.fechaCreacion));
    
    if (lista.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:3rem;color:var(--gold);font-size:1.2rem">No reservations found</div>';
        return;
    }
    
    container.innerHTML = lista.map(r => createReservaCard(r)).join('');
}

function createReservaCard(r) {
    const checkInDate = new Date(r.checkIn).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const checkOutDate = new Date(r.checkOut).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    
    let botones = '';
    
    if (user.rol === 'administrador') {
        botones = `
            <button class="btn-luxury btn-small" onclick="cambiarEstado('${r.id}')">Change Status</button>
            <button class="btn-luxury btn-small" onclick="agregarComentario('${r.id}')">Add Comment</button>
            <button class="btn-secondary btn-small" onclick="eliminar('${r.id}')">Delete</button>
        `;
    } else if (user.rol === 'operador') {
        botones = `
            <button class="btn-luxury btn-small" onclick="confirmar('${r.id}')">Confirm</button>
            <button class="btn-luxury btn-small" onclick="reprogramarFechas('${r.id}')">Reschedule</button>
            <button class="btn-secondary btn-small" onclick="agregarComentario('${r.id}')">Add Note</button>
        `;
    } else if (user.rol === 'cliente' && r.estado === 'pendiente') {
        botones = `
            <button class="btn-luxury btn-small" onclick="editarReserva('${r.id}')">Edit</button>
            <button class="btn-secondary btn-small" onclick="cancelar('${r.id}')">Cancel</button>
        `;
    }
    
    const comentariosHTML = r.comentarios && r.comentarios.length > 0 ? `
        <div class="admin-comment">
            <h4>Staff Comments:</h4>
            ${r.comentarios.map(c => `<p><strong>${c.autor}:</strong> ${c.texto} <em>(${new Date(c.fecha).toLocaleDateString()})</em></p>`).join('')}
        </div>
    ` : '';
    
    return `
        <div class="reserva-card-luxury ${r.estado}">
            ${r.habitacionImagen ? `<img src="${r.habitacionImagen}" alt="${r.habitacion}" class="reserva-image" onclick="showImageModal('${r.habitacionImagen}', '${r.habitacion}')">` : ''}
            <div class="reserva-header-luxury">
                <h3>${r.habitacion}</h3>
                <span class="estado-badge-luxury ${r.estado}">${r.estado}</span>
            </div>
            <div class="info-row"><strong>Guest:</strong><span>${r.nombreHuesped}</span></div>
            <div class="info-row"><strong>Email:</strong><span>${r.clienteEmail}</span></div>
            <div class="info-row"><strong>Phone:</strong><span>${r.telefono}</span></div>
            <div class="info-row"><strong>Check-In:</strong><span>${checkInDate}</span></div>
            <div class="info-row"><strong>Check-Out:</strong><span>${checkOutDate}</span></div>
            <div class="info-row"><strong>Nights:</strong><span>${r.noches}</span></div>
            <div class="info-row"><strong>Guests:</strong><span>${r.numPersonas}</span></div>
            <div class="info-row"><strong>Bed Type:</strong><span>${r.tipoCama}</span></div>
            <div class="info-row"><strong>Transport:</strong><span>${r.transporte ? '✅ Yes' : '❌ No'}</span></div>
            <div class="info-row"><strong>Payment:</strong><span>${r.metodoPago}</span></div>
            <div class="info-row"><strong>Total:</strong><span style="color:var(--gold);font-weight:700;font-size:1.2rem">$${r.precioTotal} USD</span></div>
            ${comentariosHTML}
            <div class="reserva-actions">${botones}</div>
        </div>
    `;
}

// ==========================================
// ACCIONES DE RESERVAS
// ==========================================

function editarReserva(id) {
    const reserva = reservas.find(r => r.id === id);
    if (!reserva) return;
    
    switchView('nueva');
    
    // Pre-llenar formulario
    $('#reservaId').value = reserva.id;
    $('#nombreHuesped').value = reserva.nombreHuesped;
    $('#clienteEmail').value = reserva.clienteEmail;
    $('#telefono').value = reserva.telefono;
    $('#numPersonas').value = reserva.numPersonas;
    $('#checkIn').value = reserva.checkIn;
    $('#checkOut').value = reserva.checkOut;
    $('#transporte').checked = reserva.transporte;
    
    // Seleccionar habitación
    selectedRoom = HABITACIONES.find(h => h.id === reserva.habitacionId);
    renderRoomSelection();
    setTimeout(() => {
        $$('.room-option')[HABITACIONES.findIndex(h => h.id === reserva.habitacionId)]?.classList.add('selected');
        renderBedOptions();
        $('#bedSection')?.classList.remove('hidden');
    }, 100);
    
    calcularNoches();
}

function eliminar(id) {
    showModal('Delete Reservation', 'Are you sure you want to delete this reservation? This action cannot be undone.', () => {
        reservas = reservas.filter(r => r.id !== id);
        save('reservas');
        renderReservas();
        showAlert('✅ Reservation deleted', 'success');
    });
}

function confirmar(id) {
    const r = reservas.find(r => r.id === id);
    if (r) {
        r.estado = 'confirmada';
        save('reservas');
        renderReservas();
        showAlert('✅ Reservation confirmed', 'success');
    }
}

function cancelar(id) {
    showModal('Cancel Reservation', 'Are you sure you want to cancel this reservation?', () => {
        const r = reservas.find(r => r.id === id);
        if (r) {
            r.estado = 'cancelada';
            save('reservas');
            renderReservas();
            showAlert('✅ Reservation cancelled', 'success');
        }
    });
}

function cambiarEstado(id) {
    const r = reservas.find(r => r.id === id);
    if (!r) return;
    
    const body = `
        <select id="nuevoEstado" style="width:100%;padding:1rem;background:rgba(26,26,26,0.8);border:2px solid var(--gold);border-radius:10px;color:var(--pearl);font-size:1rem">
            <option value="pendiente" ${r.estado === 'pendiente' ? 'selected' : ''}>Pending</option>
            <option value="confirmada" ${r.estado === 'confirmada' ? 'selected' : ''}>Confirmed</option>
            <option value="cancelada" ${r.estado === 'cancelada' ? 'selected' : ''}>Cancelled</option>
        </select>
    `;
    
    showModal('Change Status', body, () => {
        r.estado = $('#nuevoEstado').value;
        save('reservas');
        renderReservas();
        showAlert('✅ Status updated', 'success');
    });
}

function agregarComentario(id) {
    const body = `
        <textarea id="comentarioTexto" rows="4" style="width:100%;padding:1rem;background:rgba(26,26,26,0.8);border:2px solid var(--gold);border-radius:10px;color:var(--pearl);font-size:1rem" placeholder="Enter your comment..."></textarea>
    `;
    
    showModal('Add Comment', body, () => {
        const texto = $('#comentarioTexto')?.value.trim();
        if (!texto) {
            showAlert('⚠️ Comment cannot be empty', 'error');
            return;
        }
        
        const r = reservas.find(r => r.id === id);
        if (r) {
            if (!r.comentarios) r.comentarios = [];
            r.comentarios.push({
                autor: user.nombre,
                texto: texto,
                fecha: new Date().toISOString()
            });
            save('reservas');
            renderReservas();
            showAlert('✅ Comment added', 'success');
        }
    });
}

// Reprogramar Fechas (Operador)
function reprogramarFechas(id) {
    const r = reservas.find(r => r.id === id);
    if (!r) return;
    
    const hoy = new Date().toISOString().split('T')[0];
    
    const body = `
        <div style="margin-bottom:1.5rem">
            <label style="display:block;color:var(--gold-light);margin-bottom:0.5rem;font-weight:600">New Check-In Date:</label>
            <input type="date" id="nuevoCheckIn" value="${r.checkIn}" min="${hoy}" style="width:100%;padding:1rem;background:rgba(26,26,26,0.8);border:2px solid var(--gold);border-radius:10px;color:var(--pearl);font-size:1rem">
        </div>
        <div style="margin-bottom:1.5rem">
            <label style="display:block;color:var(--gold-light);margin-bottom:0.5rem;font-weight:600">New Check-Out Date:</label>
            <input type="date" id="nuevoCheckOut" value="${r.checkOut}" min="${hoy}" style="width:100%;padding:1rem;background:rgba(26,26,26,0.8);border:2px solid var(--gold);border-radius:10px;color:var(--pearl);font-size:1rem">
        </div>
        <div style="margin-bottom:1rem">
            <label style="display:block;color:var(--gold-light);margin-bottom:0.5rem;font-weight:600">Reason for Rescheduling:</label>
            <textarea id="motivoReprogramacion" rows="3" style="width:100%;padding:1rem;background:rgba(26,26,26,0.8);border:2px solid var(--gold);border-radius:10px;color:var(--pearl);font-size:1rem" placeholder="Enter reason..."></textarea>
        </div>
    `;
    
    showModal('Reschedule Reservation', body, () => {
        const nuevoCheckIn = $('#nuevoCheckIn')?.value;
        const nuevoCheckOut = $('#nuevoCheckOut')?.value;
        const motivo = $('#motivoReprogramacion')?.value.trim();
        
        // Validación de fechas
        if (!nuevoCheckIn || !nuevoCheckOut) {
            showAlert('⚠️ Please select both dates', 'error');
            return;
        }
        
        const fecha1 = new Date(nuevoCheckIn);
        const fecha2 = new Date(nuevoCheckOut);
        const hoyDate = new Date();
        hoyDate.setHours(0, 0, 0, 0);
        
        // Validar que no sea en el pasado
        if (fecha1 < hoyDate) {
            showAlert('⚠️ Check-in cannot be in the past', 'error');
            return;
        }
        
        // Validar que check-out sea después de check-in
        if (fecha2 <= fecha1) {
            showAlert('⚠️ Check-out must be after check-in', 'error');
            return;
        }
        
        // Calcular nuevas noches
        const nuevasNoches = Math.ceil((fecha2 - fecha1) / (1000 * 60 * 60 * 24));
        
        // Recalcular precio con las nuevas noches
        const habitacion = HABITACIONES.find(h => h.nombre === r.habitacion);
        const precioHabitacion = habitacion ? habitacion.precio * nuevasNoches : r.precioTotal;
        const nuevoPrecio = precioHabitacion + (r.transporte ? 150 : 0);
        
        // Actualizar reserva
        r.checkIn = nuevoCheckIn;
        r.checkOut = nuevoCheckOut;
        r.noches = nuevasNoches;
        r.precioTotal = nuevoPrecio;
        r.reprogramadaPor = user.nombre;
        r.fechaReprogramacion = new Date().toISOString();
        
        // Agregar comentario sobre la reprogramación
        if (!r.comentarios) r.comentarios = [];
        r.comentarios.push({
            autor: user.nombre + ' (Staff)',
            texto: `Reservation rescheduled. New dates: ${new Date(nuevoCheckIn).toLocaleDateString()} - ${new Date(nuevoCheckOut).toLocaleDateString()}.${motivo ? ' Reason: ' + motivo : ''}`,
            fecha: new Date().toISOString()
        });
        
        save('reservas');
        renderReservas();
        showAlert('✅ Reservation rescheduled successfully. New total: $' + nuevoPrecio + ' USD', 'success');
    });
}

// ==========================================
// AGENDA
// ==========================================

function renderAgenda() {
    const container = $('#agendaList');
    if (!container) return;
    
    const fecha = $('#agendaFecha')?.value;
    const lista = reservas.filter(r => r.checkIn <= fecha && r.checkOut >= fecha);
    
    if (lista.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:3rem;color:var(--gold)">No reservations for this date</div>';
        return;
    }
    
    container.innerHTML = lista.map(r => createReservaCard(r)).join('');
}

// ==========================================
// ESTADÍSTICAS
// ==========================================

function renderStats() {
    const total = reservas.length;
    const pendientes = reservas.filter(r => r.estado === 'pendiente').length;
    const confirmadas = reservas.filter(r => r.estado === 'confirmada').length;
    const canceladas = reservas.filter(r => r.estado === 'cancelada').length;
    
    $('#statTotal').textContent = total;
    $('#statPendiente').textContent = pendientes;
    $('#statConfirmada').textContent = confirmadas;
    $('#statCancelada').textContent = canceladas;
}

// ==========================================
// USUARIOS
// ==========================================

function renderUsers() {
    const container = $('#usersList');
    if (!container) return;
    
    container.innerHTML = usuarios.map(u => `
        <div class="reserva-card-luxury">
            <h3 style="color:var(--gold-light);font-family:'Playfair Display',serif">${u.nombre}</h3>
            <div class="info-row"><strong>Phone:</strong><span>${u.cargo}</span></div>
            <div class="info-row"><strong>Email:</strong><span>${u.email}</span></div>
            <div class="info-row"><strong>Role:</strong><span class="badge-luxury">${u.rol}</span></div>
            <div class="reserva-actions">
                ${u.id !== user.id ? `<button class="btn-secondary btn-small" onclick="eliminarUser('${u.id}')">Delete</button>` : '<span class="badge-luxury">Current User</span>'}
            </div>
        </div>
    `).join('');
}

function eliminarUser(id) {
    showModal('Delete User', 'Are you sure?', () => {
        usuarios = usuarios.filter(u => u.id !== id);
        save('usuarios');
        renderUsers();
        showAlert('✅ User deleted', 'success');
    });
}

// ==========================================
// MODALES
// ==========================================

function showModal(title, body, callback) {
    $('#modalTitle').textContent = title;
    $('#modalBody').innerHTML = typeof body === 'string' ? body : '';
    $('#modal')?.classList.remove('hidden');
    
    $('#modalOk').onclick = () => {
        if (callback) callback();
        closeModal();
    };
}

function closeModal() {
    $('#modal')?.classList.add('hidden');
}

function showImageModal(imagen, caption) {
    $('#modalImage').src = imagen;
    $('#modalImageCaption').textContent = caption;
    $('#imageModal')?.classList.remove('hidden');
}

function closeImageModal() {
    $('#imageModal')?.classList.add('hidden');
}

// Funciones globales
window.selectRoom = selectRoom;
window.selectBed = selectBed;
window.editarReserva = editarReserva;
window.eliminar = eliminar;
window.confirmar = confirmar;
window.cancelar = cancelar;
window.cambiarEstado = cambiarEstado;
window.agregarComentario = agregarComentario;
window.reprogramarFechas = reprogramarFechas;
window.eliminarUser = eliminarUser;
window.showImageModal = showImageModal;
