// Menú móvil toggle
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
        const icon = mobileMenuBtn.querySelector('i');
        if (mobileMenu.classList.contains('hidden')) {
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        } else {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-times');
        }
    });
}

// Cerrar menú móvil al hacer clic en un enlace
const mobileLinks = mobileMenu.querySelectorAll('a');
mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        const icon = mobileMenuBtn.querySelector('i');
        icon.classList.remove('fa-times');
        icon.classList.add('fa-bars');
    });
});

// Navbar sticky con efecto de scroll
const navbar = document.getElementById('navbar');
let lastScroll = 0;

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
    
    lastScroll = currentScroll;
});

// Animaciones fade-in al hacer scroll
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

// Observar todos los elementos con clase fade-in
document.querySelectorAll('.fade-in').forEach(el => {
    observer.observe(el);
});

// Manejo del formulario
const contactForm = document.getElementById('contact-form');

if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Obtener valores del formulario
        const formData = {
            nombre: document.getElementById('nombre').value,
            domicilio: document.getElementById('domicilio').value,
            ciudad: document.getElementById('ciudad').value,
            telefono: document.getElementById('telefono').value,
            mensaje: document.getElementById('mensaje').value || 'Sin mensaje adicional'
        };
        
        // Aquí puedes agregar la lógica para enviar el formulario
        // Por ejemplo, usando fetch para enviar a un backend o servicio de email
        
        // Simulación de envío exitoso
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        
        submitBtn.innerHTML = '<i class="fas fa-check mr-2"></i>Enviado';
        submitBtn.disabled = true;
        submitBtn.classList.add('bg-green-500');
        submitBtn.classList.remove('btn-primary');
        
        // Mostrar mensaje de éxito (puedes personalizar esto)
        setTimeout(() => {
            alert('¡Gracias por su consulta! Nos pondremos en contacto a la brevedad.');
            contactForm.reset();
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            submitBtn.classList.remove('bg-green-500');
            submitBtn.classList.add('btn-primary');
        }, 2000);
        
        // En producción, aquí harías algo como:
        // fetch('/api/contact', {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify(formData)
        // })
        // .then(response => response.json())
        // .then(data => {
        //     // Manejar respuesta
        // })
        // .catch(error => {
        //     // Manejar error
        // });
    });
}

// Smooth scroll para enlaces de navegación
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const offsetTop = target.offsetTop - 80; // Ajuste para el navbar sticky
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// Agregar efecto parallax sutil al hero (opcional)
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.getElementById('inicio');
    if (hero && scrolled < hero.offsetHeight) {
        hero.style.transform = `translateY(${scrolled * 0.5}px)`;
    }
});

// Prevenir el efecto parallax en móviles para mejor rendimiento
if (window.innerWidth <= 768) {
    window.removeEventListener('scroll', () => {});
}

// ============================================
// SISTEMA DE CATÁLOGO DINÁMICO
// ============================================

let productosData = null;
let categoriaActual = 'todos';
let imagenesDisponibles = null;

// Función para crear elemento de imagen con manejo de errores
function crearElementoImagen(rutaImagen, altText, bgGradient, icon, iconColor) {
    const imgContainer = document.createElement('div');
    imgContainer.className = `h-48 bg-gradient-to-br ${bgGradient} flex items-center justify-center overflow-hidden relative`;
    
    const img = document.createElement('img');
    img.src = rutaImagen;
    img.alt = altText;
    img.className = 'w-full h-full object-cover transition-opacity duration-300';
    img.loading = 'lazy'; // Lazy loading para mejor rendimiento
    
    // Función para mostrar placeholder con icono
    function mostrarPlaceholder() {
        imgContainer.innerHTML = `
            <div class="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br ${bgGradient}">
                <i class="fas ${icon} text-5xl ${iconColor} opacity-60 mb-2"></i>
                <p class="text-xs text-gray-500 opacity-50 mt-2">Las Magnolias</p>
            </div>
        `;
    }
    
    // Manejar error de carga de imagen
    img.onerror = function() {
        // Si la imagen falla y no es ya el logo genérico, intentar con el logo
        if (!rutaImagen.includes('lasmagnolias-logo.jpg')) {
            img.src = 'img/lasmagnolias-logo.jpg';
            img.onerror = function() {
                // Si también falla el logo, mostrar placeholder con icono
                mostrarPlaceholder();
            };
        } else {
            // Si ya era el logo y falló, mostrar placeholder
            mostrarPlaceholder();
        }
    };
    
    // Manejar carga exitosa
    img.onload = function() {
        img.style.opacity = '1';
    };
    
    imgContainer.appendChild(img);
    return imgContainer;
}


// Cargar datos del JSON
async function cargarProductos() {
    try {
        const response = await fetch('productos.json');
        productosData = await response.json();
        inicializarCatalogo();
    } catch (error) {
        console.error('Error al cargar productos:', error);
        // Fallback: mostrar mensaje de error
        document.getElementById('productos-grid').innerHTML = 
            '<div class="col-span-full text-center text-gray-500 py-12">Error al cargar los productos. Por favor, recargue la página.</div>';
    }
}

// Inicializar catálogo: crear filtros y renderizar productos
function inicializarCatalogo() {
    if (!productosData) return;
    
    crearFiltros();
    renderizarProductos();
}

// Crear botones de filtro dinámicamente
function crearFiltros() {
    const filtrosContainer = document.querySelector('.filter-btn').parentElement;
    const categorias = productosData.categorias;
    
    categorias.forEach(categoria => {
        const btn = document.createElement('button');
        btn.className = 'filter-btn px-6 py-2 rounded-full text-sm font-semibold transition-all duration-300 bg-white text-gray-700 border border-gray-300 shadow-sm hover:shadow-md hover:bg-gray-50';
        btn.textContent = categoria.nombre;
        btn.setAttribute('data-categoria', categoria.nombre);
        btn.addEventListener('click', () => filtrarPorCategoria(categoria.nombre));
        filtrosContainer.appendChild(btn);
    });
    
    // Agregar listener al botón "Todos"
    document.querySelector('[data-categoria="todos"]').addEventListener('click', () => filtrarPorCategoria('todos'));
}

// Filtrar productos por categoría
function filtrarPorCategoria(categoria) {
    categoriaActual = categoria;
    
    // Actualizar estado visual de los botones
    document.querySelectorAll('.filter-btn').forEach(btn => {
        if (btn.getAttribute('data-categoria') === categoria) {
            btn.classList.add('active', 'bg-caramel', 'text-white');
            btn.classList.remove('bg-white', 'text-gray-700', 'border-gray-300');
        } else {
            btn.classList.remove('active', 'bg-caramel', 'text-white');
            btn.classList.add('bg-white', 'text-gray-700', 'border-gray-300');
        }
    });
    
    renderizarProductos();
}

// Renderizar productos en el grid
function renderizarProductos() {
    const grid = document.getElementById('productos-grid');
    
    // Limpiar grid con animación de fade-out
    grid.style.opacity = '0';
    
    setTimeout(() => {
        grid.innerHTML = '';
        
        let productosParaMostrar = [];
        
        if (categoriaActual === 'todos') {
            // Mostrar todos los productos de todas las categorías
            productosData.categorias.forEach(categoria => {
                categoria.productos.forEach(producto => {
                    productosParaMostrar.push({
                        ...producto,
                        categoria: categoria.nombre
                    });
                });
            });
        } else {
            // Mostrar solo productos de la categoría seleccionada
            const categoriaSeleccionada = productosData.categorias.find(cat => cat.nombre === categoriaActual);
            if (categoriaSeleccionada) {
                categoriaSeleccionada.productos.forEach(producto => {
                    productosParaMostrar.push({
                        ...producto,
                        categoria: categoriaSeleccionada.nombre
                    });
                });
            }
        }
        
        // Renderizar cada producto
        productosParaMostrar.forEach((producto, index) => {
            const card = crearCardProducto(producto);
            card.style.opacity = '0';
            grid.appendChild(card);
            
            // Animación de entrada escalonada
            setTimeout(() => {
                card.style.transition = 'opacity 0.4s ease';
                card.style.opacity = '1';
            }, index * 50);
        });
        
        // Fade-in del grid
        grid.style.transition = 'opacity 0.3s ease';
        grid.style.opacity = '1';
    }, 200);
}

// Crear card de producto individual
function crearCardProducto(producto) {
    const card = document.createElement('div');
    card.className = 'product-card bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-all duration-300 transform hover:-translate-y-1';
    
    // Determinar color de fondo según el tipo de producto
    let bgGradient = 'from-gray-100 to-gray-200';
    let iconColor = 'text-gray-500';
    let icon = 'fa-candy-cane';
    
    if (producto.nombre.toLowerCase().includes('bombon')) {
        bgGradient = 'from-pink-100 via-red-100 to-orange-100';
        iconColor = 'text-pink-500';
        icon = 'fa-candy-cane';
    } else if (producto.nombre.toLowerCase().includes('tableta') || producto.nombre.toLowerCase().includes('dulce')) {
        bgGradient = 'from-amber-100 via-yellow-100 to-orange-100';
        iconColor = 'text-amber-600';
        icon = 'fa-cube';
    } else if (producto.nombre.toLowerCase().includes('cofre')) {
        bgGradient = 'from-amber-200 via-yellow-200 to-orange-200';
        iconColor = 'text-amber-700';
        icon = 'fa-gift';
    }
    
    // Construir información técnica
    let infoTecnica = [];
    if (producto.unidades) {
        infoTecnica.push(`${producto.unidades} unidades`);
    }
    if (producto.unidades_aprox) {
        infoTecnica.push(`~${producto.unidades_aprox} unidades`);
    }
    if (producto.peso) {
        infoTecnica.push(`Peso: ${producto.peso}`);
    }
    if (producto.presentaciones) {
        infoTecnica.push(`Presentaciones: ${producto.presentaciones.join(', ')}`);
    }
    if (producto.envuelto !== undefined) {
        infoTecnica.push(producto.envuelto ? 'Envuelto' : 'Sin envoltura');
    }
    
    // Construir certificaciones
    let certificacionesHTML = '';
    if (producto.certificaciones) {
        producto.certificaciones.forEach(cert => {
            if (cert === 'Sin TACC') {
                certificacionesHTML += `
                    <span class="px-2.5 py-1 bg-red-100 text-red-700 text-xs font-semibold rounded-full">
                        <i class="fas fa-certificate mr-1"></i>Sin TACC
                    </span>
                `;
            } else if (cert === 'Vegano') {
                certificacionesHTML += `
                    <span class="px-2.5 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                        <i class="fas fa-leaf mr-1"></i>Vegano
                    </span>
                `;
            }
        });
    }
    
    // Construir sabores
    let saboresHTML = '';
    if (producto.sabores && producto.sabores.length > 0) {
        saboresHTML = `
            <div class="mt-4 pt-4 border-t border-gray-100">
                <p class="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Sabores disponibles:</p>
                <div class="flex flex-wrap gap-1.5">
                    ${producto.sabores.map(sabor => `
                        <span class="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-md">${sabor}</span>
                    `).join('')}
                </div>
            </div>
        `;
    }
    
    // Obtener ruta de imagen del JSON o usar fallback
    const rutaImagen = producto.img || 'img/lasmagnolias-logo.jpg';
    const altText = `${producto.nombre} - Las Magnolias`;
    
    // Crear contenedor de imagen
    const imgContainer = crearElementoImagen(rutaImagen, altText, bgGradient, icon, iconColor);
    
    // Construir el HTML de la card
    const cardContent = document.createElement('div');
    cardContent.className = 'p-5';
    cardContent.innerHTML = `
            ${certificacionesHTML ? `<div class="flex flex-wrap items-center gap-2 mb-3">${certificacionesHTML}</div>` : ''}
            <h3 class="text-lg font-bold text-gray-800 mb-2 font-serif leading-tight">${producto.nombre}</h3>
            ${infoTecnica.length > 0 ? `
                <div class="mb-3">
                    <p class="text-sm text-gray-600 font-medium">
                        <i class="fas fa-info-circle mr-1.5 text-caramel"></i>
                        ${infoTecnica.join(' • ')}
                    </p>
                </div>
            ` : ''}
            ${saboresHTML}
            <div class="mt-5 pt-4 border-t border-gray-100">
                <a href="https://wa.me/543517558635?text=${encodeURIComponent(`Hola! Me interesa el producto: ${producto.nombre}`)}" 
                   target="_blank"
                   class="w-full btn-primary py-2.5 px-4 rounded-lg text-sm font-semibold shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center gap-2">
                    <i class="fab fa-whatsapp"></i>
                    Pedir Presupuesto
                </a>
            </div>
    `;
    
    // Agregar imagen y contenido a la card
    card.appendChild(imgContainer);
    card.appendChild(cardContent);
    
    return card;
}

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', cargarProductos);
} else {
    cargarProductos();
}
