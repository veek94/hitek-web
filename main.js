/**
 * HITEK Auto Solutions - Main JavaScript
 * Handles Navigation, Animations, AI Logic, and Data Fetching
 */

// 1. INITIALIZATION & ANIMATIONS
document.addEventListener('DOMContentLoaded', () => {
    // Check if AOS is loaded before initializing
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            easing: 'ease-out-cubic',
            once: true,
            offset: 50
        });
    } else {
        // Fallback: If AOS fails to load, make sure content is visible
        // We remove the data-aos attribute which causes the CSS to hide elements
        document.querySelectorAll('[data-aos]').forEach(el => {
            el.removeAttribute('data-aos');
            el.style.opacity = '1';
            el.style.transform = 'none';
        });
    }

    // Mobile Menu Toggle
    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    
    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
            const icon = menuBtn.querySelector('i');
            if (mobileMenu.classList.contains('hidden')) {
                icon.classList.remove('fa-xmark');
                icon.classList.add('fa-bars');
            } else {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-xmark');
            }
        });
    }

    // Sticky Header Logic
    const nav = document.querySelector('nav');
    if (nav) { // Check if nav exists to avoid errors on pages without it
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                nav.classList.add('shadow-md', 'py-2');
                nav.classList.remove('py-4');
            } else {
                nav.classList.remove('shadow-md', 'py-2');
                nav.classList.add('py-4');
            }
        });
    }
});

// 2. GEMINI AI INTEGRATION (Used on AI Hub Page)
const apiKey = "AIzaSyBxK_GsgKKf8lH1DD_AJbrKJIb1PyK5_34"; // API Key injected by environment

async function callGemini(mode) {
    let inputId, resultId, loadingId, contentId, systemPrompt;

    if (mode === 'mechanic') {
        inputId = 'ai-mechanic-input';
        resultId = 'ai-mechanic-result';
        loadingId = 'ai-mechanic-loading';
        contentId = 'ai-mechanic-content';
        systemPrompt = "You are a senior automotive technician at HITEK Auto Solutions. \n" +
                       "1. Identify 3 potential causes for the described symptoms.\n" +
                       "2. Estimate urgency (Low/Medium/High).\n" +
                       "3. Recommend one of these specific HITEK services: [Vehicle Diagnostic & Repair, EV Diagnostics, Auto CNG Conversion, Roadside Assistance].\n" +
                       "4. Keep it concise, friendly, and professional. Use markdown for formatting (bold, lists).";
    } else {
        inputId = 'ai-advisor-input';
        resultId = 'ai-advisor-result';
        loadingId = 'ai-advisor-loading';
        contentId = 'ai-advisor-content';
        systemPrompt = "You are a car sales consultant at HITEK Auto Solutions.\n" +
                       "Based on the user's driving habits, recommend whether they should buy a: Petrol Car, CNG Converted Car, or Electric Vehicle.\n" +
                       "Analyze fuel cost savings and suitability for Nigerian roads.\n" +
                       "Keep it concise and helpful. Use markdown for formatting.";
    }

    const inputEl = document.getElementById(inputId);
    if (!inputEl || !inputEl.value.trim()) return alert("Please enter some details first.");
    
    const userInput = inputEl.value;

    // UI State: Loading
    document.getElementById(resultId).classList.remove('hidden');
    document.getElementById(loadingId).classList.remove('hidden');
    document.getElementById(loadingId).classList.add('flex');
    document.getElementById(contentId).innerHTML = "";

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: userInput }] }],
                systemInstruction: { parts: [{ text: systemPrompt }] }
            })
        });

        if (!response.ok) throw new Error('API Error');

        const data = await response.json();
        const aiText = data.candidates[0].content.parts[0].text;

        // Render Markdown safely
        const contentContainer = document.getElementById(contentId);
        if (typeof marked !== 'undefined') {
            contentContainer.innerHTML = marked.parse(aiText);
        } else {
            // Fallback if marked library is missing
            contentContainer.innerText = aiText;
        }

    } catch (error) {
        console.error(error);
        document.getElementById(contentId).innerHTML = "<p class='text-red-600'>Sorry, our AI expert is currently busy. Please try again later or book a manual consultation.</p>";
    } finally {
        document.getElementById(loadingId).classList.add('hidden');
        document.getElementById(loadingId).classList.remove('flex');
    }
}

// 3. VEHICLE FILTERING (Used on Sales Page)
function filterVehicles() {
    const makeInput = document.getElementById('filter-make');
    const typeInput = document.getElementById('filter-type');

    if (!makeInput || !typeInput) return; // Safety check

    const make = makeInput.value.toLowerCase();
    const type = typeInput.value.toLowerCase();
    
    const cards = document.querySelectorAll('.vehicle-card');
    
    cards.forEach(card => {
        const cardMake = card.dataset.make.toLowerCase();
        const cardType = card.dataset.type.toLowerCase();
        
        let matchesMake = (make === 'all' || cardMake.includes(make));
        let matchesType = (type === 'all' || cardType === type);
        
        if (matchesMake && matchesType) {
            card.style.display = 'block';
            card.classList.remove('aos-animate'); // Reset animation state
            setTimeout(() => card.classList.add('aos-animate'), 10); // Re-trigger
        } else {
            card.style.display = 'none';
        }
    });
}