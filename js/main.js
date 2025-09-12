// Puzzle Maker Application
class PuzzleMaker {
    constructor() {
        this.uploadedImage = null;
        this.canvas = document.getElementById('puzzleCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.initializeEventListeners();
        this.initializeSliderTicks();
        this.updateSliderValues();
    }

    initializeEventListeners() {
        // File upload handlers
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('fileInput');
        
        uploadArea.addEventListener('click', () => fileInput.click());
        
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('drag-over');
        });
        
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('drag-over');
        });
        
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('drag-over');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.handleFileSelect(files[0]);
            }
        });
        
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.handleFileSelect(e.target.files[0]);
            }
        });

        // Slider handlers
        document.getElementById('piecesX').addEventListener('input', () => {
            this.updateSliderValues();
            this.updateActiveTicks();
        });
        document.getElementById('piecesY').addEventListener('input', () => {
            this.updateSliderValues();
            this.updateActiveTicks();
        });
        document.getElementById('lineWidth').addEventListener('input', () => {
            this.updateSliderValues();
            this.updateActiveTicks();
        });

        // Button handlers
        document.getElementById('generateBtn').addEventListener('click', () => this.generatePuzzle());
        document.getElementById('downloadPdfBtn').addEventListener('click', () => this.downloadPDF());
        document.getElementById('resetBtn').addEventListener('click', () => this.reset());
    }

    updateSliderValues() {
        document.getElementById('piecesXValue').textContent = document.getElementById('piecesX').value;
        document.getElementById('piecesYValue').textContent = document.getElementById('piecesY').value;
        document.getElementById('lineWidthValue').textContent = document.getElementById('lineWidth').value;
    }

    initializeSliderTicks() {
        // Definizione dei parametri per ogni slider
        const sliders = [
            { id: 'piecesX', min: 2, max: 8, ticksId: 'piecesXTicks' },
            { id: 'piecesY', min: 2, max: 6, ticksId: 'piecesYTicks' },
            { id: 'lineWidth', min: 1, max: 5, ticksId: 'lineWidthTicks' }
        ];

        sliders.forEach(slider => {
            this.createSliderTicks(slider);
        });

        // Aggiorna i tick attivi inizialmente
        this.updateActiveTicks();
    }

    createSliderTicks(slider) {
        const ticksContainer = document.getElementById(slider.ticksId);
        ticksContainer.innerHTML = '';

        for (let i = slider.min; i <= slider.max; i++) {
            const tick = document.createElement('div');
            tick.className = 'tick';
            tick.dataset.value = i;

            const tickMark = document.createElement('div');
            tickMark.className = 'tick-mark';

            const tickLabel = document.createElement('div');
            tickLabel.className = 'tick-label';
            tickLabel.textContent = i;

            tick.appendChild(tickMark);
            tick.appendChild(tickLabel);
            ticksContainer.appendChild(tick);
        }
    }

    updateActiveTicks() {
        const sliders = [
            { id: 'piecesX', ticksId: 'piecesXTicks' },
            { id: 'piecesY', ticksId: 'piecesYTicks' },
            { id: 'lineWidth', ticksId: 'lineWidthTicks' }
        ];

        sliders.forEach(slider => {
            const sliderElement = document.getElementById(slider.id);
            const ticksContainer = document.getElementById(slider.ticksId);
            const currentValue = parseInt(sliderElement.value);

            // Rimuovi la classe active da tutti i tick
            ticksContainer.querySelectorAll('.tick').forEach(tick => {
                tick.classList.remove('active');
            });

            // Aggiungi la classe active al tick corrispondente al valore corrente
            const activeTick = ticksContainer.querySelector(`[data-value="${currentValue}"]`);
            if (activeTick) {
                activeTick.classList.add('active');
            }
        });
    }

    async handleFileSelect(file) {
        // Validate file type
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
        if (!validTypes.includes(file.type)) {
            this.showError('Per favore seleziona un file JPG, PNG o PDF');
            return;
        }

        this.showLoading(true);

        try {
            if (file.type === 'application/pdf') {
                await this.loadPDF(file);
            } else {
                await this.loadImage(file);
            }
            
            // Show controls section
            document.getElementById('controlsSection').style.display = 'block';
            this.showSuccess('Immagine caricata con successo!');
        } catch (error) {
            this.showError('Errore nel caricamento del file: ' + error.message);
        } finally {
            this.showLoading(false);
        }
    }

    loadImage(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    this.uploadedImage = img;
                    resolve();
                };
                img.onerror = reject;
                img.src = e.target.result;
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    async loadPDF(file) {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({data: arrayBuffer}).promise;
        const page = await pdf.getPage(1); // Get first page
        
        const viewport = page.getViewport({scale: 2});
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        
        await page.render({
            canvasContext: context,
            viewport: viewport
        }).promise;
        
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                this.uploadedImage = img;
                resolve();
            };
            img.src = canvas.toDataURL();
        });
    }

    generatePuzzle() {
        if (!this.uploadedImage) {
            this.showError('Per favore carica prima un\'immagine');
            return;
        }

        this.showLoading(true);

        // Get settings
        const piecesX = parseInt(document.getElementById('piecesX').value);
        const piecesY = parseInt(document.getElementById('piecesY').value);
        const lineWidth = parseInt(document.getElementById('lineWidth').value);

        // Calculate canvas size (A4 proportions)
        const maxWidth = 800;
        const maxHeight = 1130;
        
        let canvasWidth = this.uploadedImage.width;
        let canvasHeight = this.uploadedImage.height;
        
        // Scale to fit
        if (canvasWidth > maxWidth || canvasHeight > maxHeight) {
            const widthRatio = maxWidth / canvasWidth;
            const heightRatio = maxHeight / canvasHeight;
            const ratio = Math.min(widthRatio, heightRatio);
            
            canvasWidth *= ratio;
            canvasHeight *= ratio;
        }
        
        this.canvas.width = canvasWidth;
        this.canvas.height = canvasHeight;
        
        // Clear canvas
        this.ctx.fillStyle = 'white';
        this.ctx.fillRect(0, 0, canvasWidth, canvasHeight);
        
        // Draw image
        this.ctx.drawImage(this.uploadedImage, 0, 0, canvasWidth, canvasHeight);
        
        // Calculate piece dimensions
        const pieceWidth = canvasWidth / piecesX;
        const pieceHeight = canvasHeight / piecesY;
        
        // Draw puzzle lines
        this.ctx.strokeStyle = '#000000';
        this.ctx.lineWidth = lineWidth;
        this.ctx.setLineDash([10, 5]); // Dashed line pattern
        
        // Draw vertical lines
        for (let i = 1; i < piecesX; i++) {
            const x = i * pieceWidth;
            this.drawPuzzleLine(x, 0, x, canvasHeight, true);
        }
        
        // Draw horizontal lines
        for (let j = 1; j < piecesY; j++) {
            const y = j * pieceHeight;
            this.drawPuzzleLine(0, y, canvasWidth, y, false);
        }
        
        // Draw border
        this.ctx.setLineDash([]);
        this.ctx.strokeRect(0, 0, canvasWidth, canvasHeight);
        
        // Show preview section
        document.getElementById('previewSection').style.display = 'block';
        
        // Scroll to preview
        document.getElementById('previewSection').scrollIntoView({ behavior: 'smooth' });
        
        this.showLoading(false);
        this.showSuccess('Puzzle generato con successo!');
    }

    drawPuzzleLine(x1, y1, x2, y2, isVertical) {
        this.ctx.beginPath();
        
        if (isVertical) {
            // Create wavy vertical line with puzzle tabs
            const segments = 20;
            const segmentHeight = (y2 - y1) / segments;
            
            this.ctx.moveTo(x1, y1);
            
            for (let i = 0; i < segments; i++) {
                const currentY = y1 + i * segmentHeight;
                const nextY = y1 + (i + 1) * segmentHeight;
                const midY = (currentY + nextY) / 2;
                
                // Add some variation to create puzzle-like effect
                if (i % 4 === 1) {
                    // Tab out
                    this.ctx.bezierCurveTo(
                        x1 + 15, currentY,
                        x1 + 15, nextY,
                        x1, nextY
                    );
                } else if (i % 4 === 3) {
                    // Tab in
                    this.ctx.bezierCurveTo(
                        x1 - 15, currentY,
                        x1 - 15, nextY,
                        x1, nextY
                    );
                } else {
                    this.ctx.lineTo(x1, nextY);
                }
            }
        } else {
            // Create wavy horizontal line with puzzle tabs
            const segments = 20;
            const segmentWidth = (x2 - x1) / segments;
            
            this.ctx.moveTo(x1, y1);
            
            for (let i = 0; i < segments; i++) {
                const currentX = x1 + i * segmentWidth;
                const nextX = x1 + (i + 1) * segmentWidth;
                
                // Add some variation to create puzzle-like effect
                if (i % 4 === 1) {
                    // Tab down
                    this.ctx.bezierCurveTo(
                        currentX, y1 + 15,
                        nextX, y1 + 15,
                        nextX, y1
                    );
                } else if (i % 4 === 3) {
                    // Tab up
                    this.ctx.bezierCurveTo(
                        currentX, y1 - 15,
                        nextX, y1 - 15,
                        nextX, y1
                    );
                } else {
                    this.ctx.lineTo(nextX, y1);
                }
            }
        }
        
        this.ctx.stroke();
    }

    downloadPDF() {
        this.showLoading(true);
        
        try {
            const { jsPDF } = window.jspdf;
            
            // Create PDF in A4 format
            const pdf = new jsPDF({
                orientation: this.canvas.width > this.canvas.height ? 'landscape' : 'portrait',
                unit: 'mm',
                format: 'a4'
            });
            
            // Get page dimensions
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            
            // Calculate image dimensions to fit page with margins
            const margin = 10;
            const maxWidth = pageWidth - 2 * margin;
            const maxHeight = pageHeight - 2 * margin;
            
            let imgWidth = maxWidth;
            let imgHeight = (this.canvas.height / this.canvas.width) * maxWidth;
            
            if (imgHeight > maxHeight) {
                imgHeight = maxHeight;
                imgWidth = (this.canvas.width / this.canvas.height) * maxHeight;
            }
            
            // Center image on page
            const x = (pageWidth - imgWidth) / 2;
            const y = (pageHeight - imgHeight) / 2;
            
            // Add image to PDF
            const imgData = this.canvas.toDataURL('image/jpeg', 1.0);
            pdf.addImage(imgData, 'JPEG', x, y, imgWidth, imgHeight);
            
            // Add title
            pdf.setFontSize(12);
            pdf.text('Puzzle da ritagliare', pageWidth / 2, margin / 2, { align: 'center' });
            
            // Save PDF
            const date = new Date().toISOString().slice(0, 10);
            pdf.save(`puzzle_${date}.pdf`);
            
            this.showSuccess('PDF scaricato con successo!');
        } catch (error) {
            this.showError('Errore nella generazione del PDF: ' + error.message);
        } finally {
            this.showLoading(false);
        }
    }

    reset() {
        // Reset all states
        this.uploadedImage = null;
        document.getElementById('fileInput').value = '';
        document.getElementById('controlsSection').style.display = 'none';
        document.getElementById('previewSection').style.display = 'none';
        
        // Reset sliders
        document.getElementById('piecesX').value = 4;
        document.getElementById('piecesY').value = 3;
        document.getElementById('lineWidth').value = 2;
        this.updateSliderValues();
        
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        this.showSuccess('Pronto per un nuovo puzzle!');
    }

    showLoading(show) {
        document.getElementById('loadingIndicator').style.display = show ? 'flex' : 'none';
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showNotification(message, type) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 px-6 py-4 rounded-lg shadow-lg z-50 ${
            type === 'success' ? 'bg-green-500' : 'bg-red-500'
        } text-white font-semibold transform translate-x-full transition-transform duration-300`;
        
        notification.innerHTML = `
            <div class="flex items-center">
                <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'} mr-2"></i>
                ${message}
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new PuzzleMaker();
});