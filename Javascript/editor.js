// Get the source image to be edited
let image = document.getElementById('sourceImage');

// Get the canvas for the edited image
let canvas = document.getElementById('canvas');

// Get the 2D context of the image
let context = canvas.getContext('2d');

// Get all the sliders of the image
let brightnessSlider = document.getElementById("brightnessSlider");
let contrastSlider = document.getElementById("contrastSlider");
let grayscaleSlider = document.getElementById("grayscaleSlider");
let hueRotateSlider = document.getElementById("hueRotateSlider");
let saturateSlider = document.getElementById("saturationSlider");
let sepiaSlider = document.getElementById("sepiaSlider");
let blurSlider = document.getElementById("blurSlider");

// Image transformation states
let rotation = 0;
let flipHorizontal = 1;
let flipVertical = 1;
let scale = 1;

// History for undo/redo
let history = [];
let historyStep = -1;
const MAX_HISTORY = 20;

// Display slider values
function updateSliderValue(sliderId, value) {
    const valueDisplay = document.getElementById(sliderId + 'Value');
    if (valueDisplay) {
        if (sliderId === 'blurSlider') {
            valueDisplay.textContent = value + 'px';
        } else if (sliderId === 'hueRotateSlider') {
            valueDisplay.textContent = value + '°';
        } else {
            valueDisplay.textContent = value + '%';
        }
    }
}

function uploadImage(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
        alert('Please upload a valid image file');
        return;
    }

    // Display filename
    const fileInfo = document.getElementById('fileInfo');
    if (fileInfo) {
        fileInfo.textContent = file.name;
        fileInfo.classList.add('uploaded');
    }

    // Read the file and convert to base64 for storage
    const reader = new FileReader();
    reader.onload = function(e) {
        const imageData = e.target.result;
        
        // Save to localStorage
        localStorage.setItem('savedImage', imageData);
        localStorage.setItem('savedImageName', file.name);
        
        // Load the image
        loadImageFromData(imageData, file.name);
    };
    reader.readAsDataURL(file);
}

function loadImageFromData(imageData, fileName) {
    // Set the source of the image
    image.src = imageData;

    image.onload = function () {
        // Set the canvas the same width and height of the image
        canvas.width = this.width;
        canvas.height = this.height;
        canvas.crossOrigin = "anonymous";
        
        // Reset transformations
        rotation = 0;
        flipHorizontal = 1;
        flipVertical = 1;
        scale = 1;
        
        // Clear history
        history = [];
        historyStep = -1;
        
        applyFilter();
        saveToHistory();
        
        // Add fade-in animation
        canvas.classList.add('fade-in');
        setTimeout(() => {
            canvas.classList.add('show');
        }, 10);
        
        // Display filename
        const fileInfo = document.getElementById('fileInfo');
        if (fileInfo && fileName) {
            fileInfo.textContent = fileName;
            fileInfo.classList.add('uploaded');
        }
    };

    // Show the image editor controls and hide the help text
    document.querySelector('.help-text').style.display = "none";
    document.querySelector('.image-preview').style.display = "flex";
    document.querySelector('.image-save').style.display = "flex";
    document.querySelector('.image-controls').style.display = "block";
    document.querySelector('.preset-filters').style.display = "block";
    document.querySelector('.transform-controls').style.display = "block";
    document.querySelector('.history-controls').style.display = "flex";
}

// Restore image on page load
function restoreImage() {
    const savedImage = localStorage.getItem('savedImage');
    const savedImageName = localStorage.getItem('savedImageName');
    
    if (savedImage) {
        loadImageFromData(savedImage, savedImageName);
    }
}

function applyFilter() {
    // Save the current context state
    context.save();
    
    // Clear the canvas
    context.clearRect(0, 0, canvas.width, canvas.height);
    
    // Create a string that will contain all the filters
    let filterString =
        "brightness(" + brightnessSlider.value + "%" +
        ") contrast(" + contrastSlider.value + "%" +
        ") grayscale(" + grayscaleSlider.value + "%" +
        ") saturate(" + saturateSlider.value + "%" +
        ") sepia(" + sepiaSlider.value + "%" +
        ") hue-rotate(" + hueRotateSlider.value + "deg" +
        ") blur(" + blurSlider.value + "px)";

    // Apply the filter to the image
    context.filter = filterString;
    
    // Apply transformations
    context.translate(canvas.width / 2, canvas.height / 2);
    context.rotate(rotation * Math.PI / 180);
    context.scale(flipHorizontal * scale, flipVertical * scale);
    context.translate(-canvas.width / 2, -canvas.height / 2);

    // Draw the edited image to canvas
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    
    // Restore the context state
    context.restore();
    
    // Update slider value displays
    updateSliderValue('brightnessSlider', brightnessSlider.value);
    updateSliderValue('contrastSlider', contrastSlider.value);
    updateSliderValue('grayscaleSlider', grayscaleSlider.value);
    updateSliderValue('saturationSlider', saturateSlider.value);
    updateSliderValue('sepiaSlider', sepiaSlider.value);
    updateSliderValue('hueRotateSlider', hueRotateSlider.value);
    updateSliderValue('blurSlider', blurSlider.value);
}

function brightenFilter() {
    resetImage();
    brightnessSlider.value = 130;
    contrastSlider.value = 120;
    saturateSlider.value = 120;
    applyFilter();
    saveToHistory();
    scrollToSection('.preset-filters');
}

function bwFilter() {
    resetImage();
    grayscaleSlider.value = 100;
    brightnessSlider.value = 120;
    contrastSlider.value = 120;
    applyFilter();
    saveToHistory();
    scrollToSection('.preset-filters');
}

function funkyFilter() {
    resetImage();
    hueRotateSlider.value = Math.floor(Math.random() * 360) + 1;
    contrastSlider.value = 120;
    applyFilter();
    saveToHistory();
    scrollToSection('.preset-filters');
}

function vintageFilter() {
    resetImage();
    brightnessSlider.value = 120;
    saturateSlider.value = 120;
    sepiaSlider.value = 150;
    applyFilter();
    saveToHistory();
    scrollToSection('.preset-filters');
}

function coolFilter() {
    resetImage();
    hueRotateSlider.value = 180;
    saturateSlider.value = 150;
    contrastSlider.value = 110;
    applyFilter();
    saveToHistory();
    scrollToSection('.preset-filters');
}

function warmFilter() {
    resetImage();
    hueRotateSlider.value = 30;
    saturateSlider.value = 130;
    brightnessSlider.value = 110;
    applyFilter();
    saveToHistory();
    scrollToSection('.preset-filters');
}

function resetImage() {
    brightnessSlider.value = 100;
    contrastSlider.value = 100;
    grayscaleSlider.value = 0;
    hueRotateSlider.value = 0;
    saturateSlider.value = 100;
    sepiaSlider.value = 0;
    blurSlider.value = 0;
    rotation = 0;
    flipHorizontal = 1;
    flipVertical = 1;
    scale = 1;
    applyFilter();
    saveToHistory();
}

// Clear saved image from localStorage
function clearSavedImage() {
    localStorage.removeItem('savedImage');
    localStorage.removeItem('savedImageName');
    
    // Hide controls and show help text
    document.querySelector('.help-text').style.display = "block";
    document.querySelector('.image-preview').style.display = "none";
    document.querySelector('.image-save').style.display = "none";
    document.querySelector('.image-controls').style.display = "none";
    document.querySelector('.preset-filters').style.display = "none";
    document.querySelector('.transform-controls').style.display = "none";
    document.querySelector('.history-controls').style.display = "none";
    
    // Reset file input
    const fileInput = document.getElementById('fileInput');
    if (fileInput) fileInput.value = '';
    
    // Reset file info
    const fileInfo = document.getElementById('fileInfo');
    if (fileInfo) {
        fileInfo.textContent = 'No file selected';
        fileInfo.classList.remove('uploaded');
    }
    
    // Clear canvas
    canvas.width = 0;
    canvas.height = 0;
    
    showNotification('Image cleared!');
}

function saveImage() {
    let linkElement = document.getElementById('link');
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    linkElement.setAttribute('download', `edited_image_${timestamp}.png`);

    let canvasData = canvas.toDataURL("image/png", 1.0);

    linkElement.setAttribute('href', canvasData);

    linkElement.click();
    
    showNotification('Image saved successfully!');
}

function rotateLeft() {
    rotation -= 90;
    applyFilter();
    saveToHistory();
    scrollToSection('.transform-controls');
}

function rotateRight() {
    rotation += 90;
    applyFilter();
    saveToHistory();
    scrollToSection('.transform-controls');
}

function flipHorizontalFunc() {
    flipHorizontal *= -1;
    applyFilter();
    saveToHistory();
    scrollToSection('.transform-controls');
}

function flipVerticalFunc() {
    flipVertical *= -1;
    applyFilter();
    saveToHistory();
    scrollToSection('.transform-controls');
}

function zoomIn() {
    scale = Math.min(scale + 0.1, 3);
    applyFilter();
    scrollToSection('.transform-controls');
}

function zoomOut() {
    scale = Math.max(scale - 0.1, 0.1);
    applyFilter();
    scrollToSection('.transform-controls');
}

function resetZoom() {
    scale = 1;
    applyFilter();
    scrollToSection('.transform-controls');
}

function saveToHistory() {
    history = history.slice(0, historyStep + 1);
    
    const state = {
        brightness: brightnessSlider.value,
        contrast: contrastSlider.value,
        grayscale: grayscaleSlider.value,
        hueRotate: hueRotateSlider.value,
        saturate: saturateSlider.value,
        sepia: sepiaSlider.value,
        blur: blurSlider.value,
        rotation: rotation,
        flipH: flipHorizontal,
        flipV: flipVertical,
        scale: scale
    };
    
    history.push(state);
    
    if (history.length > MAX_HISTORY) {
        history.shift();
    } else {
        historyStep++;
    }
    
    updateHistoryButtons();
}

function undo() {
    if (historyStep > 0) {
        historyStep--;
        restoreState(history[historyStep]);
        updateHistoryButtons();
    }
}

function redo() {
    if (historyStep < history.length - 1) {
        historyStep++;
        restoreState(history[historyStep]);
        updateHistoryButtons();
    }
}

function restoreState(state) {
    brightnessSlider.value = state.brightness;
    contrastSlider.value = state.contrast;
    grayscaleSlider.value = state.grayscale;
    hueRotateSlider.value = state.hueRotate;
    saturateSlider.value = state.saturate;
    sepiaSlider.value = state.sepia;
    blurSlider.value = state.blur;
    rotation = state.rotation;
    flipHorizontal = state.flipH;
    flipVertical = state.flipV;
    scale = state.scale;
    applyFilter();
}

function updateHistoryButtons() {
    const undoBtn = document.getElementById('undoBtn');
    const redoBtn = document.getElementById('redoBtn');
    
    if (undoBtn) undoBtn.disabled = historyStep <= 0;
    if (redoBtn) redoBtn.disabled = historyStep >= history.length - 1;
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 2000);
}

function scrollToSection(sectionClass) {
    const section = document.querySelector(sectionClass);
    const sidebar = document.querySelector('.sidebar-left');
    
    if (section && sidebar) {
        // Scroll the sidebar to show the section
        const sectionTop = section.offsetTop;
        sidebar.scrollTo({
            top: sectionTop - 20,
            behavior: 'smooth'
        });
        
        // Add visual highlight to active section
        highlightActiveSection(sectionClass);
    }
}

function highlightActiveSection(sectionClass) {
    // Remove previous highlights
    document.querySelectorAll('.image-controls, .transform-controls, .preset-filters').forEach(el => {
        el.classList.remove('active-section');
    });
    
    // Add highlight to current section
    const section = document.querySelector(sectionClass);
    if (section) {
        section.classList.add('active-section');
        setTimeout(() => {
            section.classList.remove('active-section');
        }, 2000);
    }
}

function setupSliderListeners() {
    const sliders = [brightnessSlider, contrastSlider, grayscaleSlider, 
                     hueRotateSlider, saturateSlider, sepiaSlider, blurSlider];
    
    sliders.forEach(slider => {
        if (slider) {
            slider.addEventListener('mouseup', saveToHistory);
            slider.addEventListener('touchend', saveToHistory);
            
            // Scroll to image controls when user starts adjusting sliders
            slider.addEventListener('mousedown', () => {
                scrollToSection('.image-controls');
            });
            slider.addEventListener('touchstart', () => {
                scrollToSection('.image-controls');
            });
        }
    });
}


window.addEventListener('DOMContentLoaded', () => {
    setupSliderListeners();
    updateHistoryButtons();
    restoreImage(); // Restore saved image on page load
});