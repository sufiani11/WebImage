// Polaroid Gallery - Main JavaScript
class PolaroidGallery {
    constructor() {
        this.polaroids = [];
        this.currentMode = 'freeform';
        this.isDragging = false;
        this.currentDragCard = null;
        this.dragOffset = { x: 0, y: 0 };
        this.slideshowIndex = 0;
        this.slideshowInterval = null;
        
        this.polaroidData = [
            {
                id: 'moriyama_01',
                photographer: 'Daido Moriyama',
                style: 'Gritty black & white street photography with are-bure-boke aesthetic',
                year: '1970s-1980s',
                caption: 'Tokyo alleyway',
                image: 'resources/polaroids/moriyama_01.png'
            },
            {
                id: 'moriyama_02',
                photographer: 'Daido Moriyama',
                style: 'Are-bure-boke: grainy, blurry, out-of-focus street scenes',
                year: '1970s-1980s',
                caption: 'Urban energy',
                image: 'resources/polaroids/moriyama_02.png'
            },
            {
                id: 'araki_01',
                photographer: 'Nobuyoshi Araki',
                style: 'Intimate diary photography with flowers and personal moments',
                year: '1980s-1990s',
                caption: 'Cherry blossoms',
                image: 'resources/polaroids/araki_01.png'
            },
            {
                id: 'araki_02',
                photographer: 'Nobuyoshi Araki',
                style: 'Kinbaku-inspired artistic restraint and intimate expression',
                year: '1980s-1990s',
                caption: 'Bound flowers',
                image: 'resources/polaroids/araki_02.png'
            },
            {
                id: 'ninagawa_01',
                photographer: 'Mika Ninagawa',
                style: 'Vivid Ninagawa Color with explosive floral compositions',
                year: '2000s-present',
                caption: 'Explosive blossoms',
                image: 'resources/polaroids/ninagawa_01.png'
            },
            {
                id: 'ninagawa_02',
                photographer: 'Mika Ninagawa',
                style: 'Hyper-saturated colors blurring reality and fantasy',
                year: '2000s-present',
                caption: 'Surreal flowers',
                image: 'resources/polaroids/ninagawa_02.png'
            },
            {
                id: 'sugimoto_01',
                photographer: 'Hiroshi Sugimoto',
                style: 'Minimalist seascapes with zen simplicity',
                year: '1980s-present',
                caption: 'Timeless sea',
                image: 'resources/polaroids/sugimoto_01.png'
            },
            {
                id: 'sugimoto_02',
                photographer: 'Hiroshi Sugimoto',
                style: 'Long exposure ocean horizons with infinite variations',
                year: '1980s-present',
                caption: 'Ocean horizon',
                image: 'resources/polaroids/sugimoto_02.png'
            },
            {
                id: 'arbus_01',
                photographer: 'Diane Arbus',
                style: 'Unusual subjects revealing human vulnerability',
                year: '1960s-1970s',
                caption: 'Unique soul',
                image: 'resources/polaroids/arbus_01.png'
            },
            {
                id: 'arbus_02',
                photographer: 'Diane Arbus',
                style: 'Strange portraits with psychological depth',
                year: '1960s-1970s',
                caption: 'Unconventional beauty',
                image: 'resources/polaroids/arbus_02.png'
            },
            {
                id: 'adams_01',
                photographer: 'Ansel Adams',
                style: 'Majestic landscapes with Zone System mastery',
                year: '1920s-1980s',
                caption: 'Mountain majesty',
                image: 'resources/polaroids/adams_01.png'
            },
            {
                id: 'adams_02',
                photographer: 'Ansel Adams',
                style: 'Environmental grandeur with perfect tonal control',
                year: '1920s-1980s',
                caption: 'Forest sanctuary',
                image: 'resources/polaroids/adams_02.png'
            }
        ];
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.createPolaroids();
        this.arrangeFreeform();
        this.startSlideshow();
        this.hideHeaderOnInactivity();
    }
    
    setupEventListeners() {
        // Mode switcher
        document.querySelectorAll('.mode-button').forEach(button => {
            button.addEventListener('click', (e) => {
                this.switchMode(e.target.dataset.mode);
            });
        });
        
        // Shuffle button
        document.getElementById('shuffleButton').addEventListener('click', () => {
            this.shufflePolaroids();
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            switch(e.key) {
                case ' ':
                    e.preventDefault();
                    this.shufflePolaroids();
                    break;
                case 'f':
                    this.switchMode('freeform');
                    break;
                case 'g':
                    this.switchMode('grid');
                    break;
                case 's':
                    this.switchMode('slideshow');
                    break;
                case 'Escape':
                    this.flipAllCards(false);
                    break;
            }
        });
        
        // Mouse events for drag and drop
        document.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        document.addEventListener('mouseup', () => this.handleMouseUp());
        
        // Touch events for mobile
        document.addEventListener('touchmove', (e) => this.handleTouchMove(e));
        document.addEventListener('touchend', () => this.handleMouseUp());
    }
    
    createPolaroids() {
        const canvas = document.getElementById('galleryCanvas');
        
        this.polaroidData.forEach((data, index) => {
            const card = document.createElement('div');
            card.className = 'polaroid-card fade-in';
            card.dataset.id = data.id;
            card.dataset.photographer = data.photographer;
            
            card.innerHTML = `
                <img src="${data.image}" alt="${data.caption}" class="polaroid-image" loading="lazy">
                <div class="polaroid-caption">${data.caption}</div>
                <div class="polaroid-back">
                    <div class="photographer-name">${data.photographer}</div>
                    <div class="photographer-style">${data.style}</div>
                    <div class="photographer-year">${data.year}</div>
                </div>
            `;
            
            // Add event listeners
            card.addEventListener('mousedown', (e) => this.handleMouseDown(e, card));
            card.addEventListener('touchstart', (e) => this.handleTouchStart(e, card));
            card.addEventListener('dblclick', () => this.flipCard(card));
            
            canvas.appendChild(card);
            this.polaroids.push(card);
            
            // Staggered fade-in animation
            setTimeout(() => {
                card.classList.remove('fade-in');
            }, index * 100);
        });
    }
    
    arrangeFreeform() {
        const canvas = document.getElementById('galleryCanvas');
        const canvasRect = canvas.getBoundingClientRect();
        
        this.polaroids.forEach((card, index) => {
            // Random positioning with some clustering
            const angle = (index / this.polaroids.length) * 2 * Math.PI + (Math.random() - 0.5) * 0.5;
            const radius = 150 + Math.random() * 200;
            
            const x = canvasRect.width / 2 + Math.cos(angle) * radius - 100;
            const y = canvasRect.height / 2 + Math.sin(angle) * radius - 120;
            
            // Random rotation for natural look
            const rotation = (Math.random() - 0.5) * 30;
            
            card.style.left = Math.max(20, Math.min(x, canvasRect.width - 220)) + 'px';
            card.style.top = Math.max(120, Math.min(y, canvasRect.height - 260)) + 'px';
            card.style.transform = `rotate(${rotation}deg)`;
            card.classList.add('floating');
        });
    }
    
    arrangeGrid() {
        const cols = 4;
        const rows = Math.ceil(this.polaroids.length / cols);
        const spacing = 240;
        const startX = 60;
        const startY = 140;
        
        this.polaroids.forEach((card, index) => {
            const col = index % cols;
            const row = Math.floor(index / cols);
            
            const x = startX + col * spacing;
            const y = startY + row * (spacing - 40);
            
            anime({
                targets: card,
                left: x + 'px',
                top: y + 'px',
                rotate: '0deg',
                duration: 800,
                easing: 'easeOutCubic',
                delay: index * 50
            });
            
            card.classList.remove('floating');
        });
    }
    
    startSlideshow() {
        this.slideshowInterval = setInterval(() => {
            if (this.currentMode === 'slideshow') {
                this.nextSlide();
            }
        }, 4000);
    }
    
    nextSlide() {
        this.polaroids.forEach(card => card.classList.remove('active'));
        this.slideshowIndex = (this.slideshowIndex + 1) % this.polaroids.length;
        this.polaroids[this.slideshowIndex].classList.add('active');
    }
    
    switchMode(mode) {
        this.currentMode = mode;
        
        // Update button states
        document.querySelectorAll('.mode-button').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-mode="${mode}"]`).classList.add('active');
        
        // Apply mode-specific styling
        const canvas = document.getElementById('galleryCanvas');
        canvas.className = `gallery-canvas ${mode}-mode`;
        
        // Clear slideshow interval if switching from slideshow
        if (mode !== 'slideshow') {
            this.polaroids.forEach(card => card.classList.remove('active'));
        }
        
        // Apply layout based on mode
        switch(mode) {
            case 'freeform':
                this.arrangeFreeform();
                break;
            case 'grid':
                this.arrangeGrid();
                break;
            case 'slideshow':
                this.polaroids[this.slideshowIndex].classList.add('active');
                break;
        }
    }
    
    shufflePolaroids() {
        if (this.currentMode === 'grid') {
            // Shuffle grid positions
            const positions = [];
            const cols = 4;
            const spacing = 240;
            const startX = 60;
            const startY = 140;
            
            for (let i = 0; i < this.polaroids.length; i++) {
                const col = i % cols;
                const row = Math.floor(i / cols);
                positions.push({
                    x: startX + col * spacing,
                    y: startY + row * (spacing - 40)
                });
            }
            
            // Shuffle positions
            positions.sort(() => Math.random() - 0.5);
            
            this.polaroids.forEach((card, index) => {
                anime({
                    targets: card,
                    left: positions[index].x + 'px',
                    top: positions[index].y + 'px',
                    rotate: (Math.random() - 0.5) * 10 + 'deg',
                    duration: 1000,
                    easing: 'easeOutElastic(1, .8)',
                    delay: index * 80
                });
            });
        } else if (this.currentMode === 'freeform') {
            // Random scatter
            const canvas = document.getElementById('galleryCanvas');
            const canvasRect = canvas.getBoundingClientRect();
            
            this.polaroids.forEach((card, index) => {
                const x = Math.random() * (canvasRect.width - 220) + 20;
                const y = Math.random() * (canvasRect.height - 260) + 120;
                const rotation = (Math.random() - 0.5) * 45;
                
                anime({
                    targets: card,
                    left: x + 'px',
                    top: y + 'px',
                    rotate: rotation + 'deg',
                    duration: 1200,
                    easing: 'easeOutElastic(1, .6)',
                    delay: index * 60
                });
            });
        }
        
        // Add shuffle animation to button
        const button = document.getElementById('shuffleButton');
        anime({
            targets: button,
            scale: [1, 1.1, 1],
            rotate: [0, 180, 360],
            duration: 600,
            easing: 'easeOutElastic(1, .8)'
        });
    }
    
    flipCard(card) {
        const isFlipped = card.classList.contains('flipped');
        
        if (isFlipped) {
            card.classList.remove('flipped');
            anime({
                targets: card,
                rotateY: '0deg',
                duration: 600,
                easing: 'easeOutCubic'
            });
        } else {
            card.classList.add('flipped');
            anime({
                targets: card,
                rotateY: '180deg',
                duration: 600,
                easing: 'easeOutCubic'
            });
        }
    }
    
    flipAllCards(flipped) {
        this.polaroids.forEach(card => {
            if (flipped && !card.classList.contains('flipped')) {
                this.flipCard(card);
            } else if (!flipped && card.classList.contains('flipped')) {
                this.flipCard(card);
            }
        });
    }
    
    handleMouseDown(e, card) {
        if (this.currentMode === 'slideshow') return;
        
        this.isDragging = true;
        this.currentDragCard = card;
        card.classList.add('dragging');
        
        const rect = card.getBoundingClientRect();
        this.dragOffset.x = e.clientX - rect.left;
        this.dragOffset.y = e.clientY - rect.top;
        
        e.preventDefault();
    }
    
    handleTouchStart(e, card) {
        if (e.touches.length === 1) {
            const touch = e.touches[0];
            const mouseEvent = {
                clientX: touch.clientX,
                clientY: touch.clientY,
                preventDefault: () => e.preventDefault()
            };
            this.handleMouseDown(mouseEvent, card);
        }
    }
    
    handleMouseMove(e) {
        if (!this.isDragging || !this.currentDragCard) return;
        
        const canvas = document.getElementById('galleryCanvas');
        const canvasRect = canvas.getBoundingClientRect();
        
        const x = e.clientX - canvasRect.left - this.dragOffset.x;
        const y = e.clientY - canvasRect.top - this.dragOffset.y;
        
        this.currentDragCard.style.left = Math.max(0, Math.min(x, canvasRect.width - 200)) + 'px';
        this.currentDragCard.style.top = Math.max(0, Math.min(y, canvasRect.height - 240)) + 'px';
    }
    
    handleTouchMove(e) {
        if (e.touches.length === 1) {
            const touch = e.touches[0];
            const mouseEvent = {
                clientX: touch.clientX,
                clientY: touch.clientY
            };
            this.handleMouseMove(mouseEvent);
        }
    }
    
    handleMouseUp() {
        if (this.isDragging && this.currentDragCard) {
            this.currentDragCard.classList.remove('dragging');
            this.isDragging = false;
            this.currentDragCard = null;
        }
    }
    
    hideHeaderOnInactivity() {
        let inactivityTimer;
        const header = document.getElementById('headerBar');
        
        const showHeader = () => {
            header.classList.remove('hidden');
            clearTimeout(inactivityTimer);
            inactivityTimer = setTimeout(() => {
                header.classList.add('hidden');
            }, 3000);
        };
        
        // Initial hide
        inactivityTimer = setTimeout(() => {
            header.classList.add('hidden');
        }, 2000);
        
        // Show on any interaction
        document.addEventListener('mousemove', showHeader);
        document.addEventListener('click', showHeader);
        document.addEventListener('touchstart', showHeader);
        document.addEventListener('keydown', showHeader);
    }
}

// Initialize gallery when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PolaroidGallery();
});

// Add some additional interactive effects
document.addEventListener('DOMContentLoaded', () => {
    // Parallax effect on mouse move
    document.addEventListener('mousemove', (e) => {
        const cards = document.querySelectorAll('.polaroid-card');
        const x = (e.clientX / window.innerWidth - 0.5) * 2;
        const y = (e.clientY / window.innerHeight - 0.5) * 2;
        
        cards.forEach((card, index) => {
            if (!card.classList.contains('dragging')) {
                const depth = (index % 3 + 1) * 0.5;
                card.style.transform += ` translate(${x * depth}px, ${y * depth}px)`;
            }
        });
    });
    
    // Add subtle breathing animation to cards
    const breathingAnimation = () => {
        const cards = document.querySelectorAll('.polaroid-card:not(.dragging)');
        cards.forEach((card, index) => {
            if (Math.random() < 0.1) { // 10% chance
                anime({
                    targets: card,
                    scale: [1, 1.02, 1],
                    duration: 2000 + Math.random() * 1000,
                    easing: 'easeInOutSine',
                    delay: Math.random() * 2000
                });
            }
        });
    };
    
    // Start breathing animation every 5 seconds
    setInterval(breathingAnimation, 5000);
});