import React, { useState, useRef, useContext, createContext, useEffect } from 'react';
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

// --- Internationalization (i18n) & Theming Setup ---
const translations = {
    en: {
        lang_name: "English",
        header_title: "Smart Insurance Helper",
        footer_text: "This tool helps you check your insurance claims quickly and easily.",
        step1_title: "Step 1: Upload Your Documents",
        step1_subtitle: "Add your insurance papers here. Don't worry - we accept any type of file!",
        step1_dropzone: "Click Here to Add Your Files",
        step1_supported: "You can upload ANY type of file - photos, PDFs, Word documents, anything!",
        step1_no_docs: "No files added yet. Click above to start!",
        step1_process_button: "✓ I'm Done Adding Files - Let's Continue",
        step1_processing: "Reading your documents...",
        step2_title: "Step 2: Tell Us About Your Situation",
        step2_subtitle: "Describe what happened and what you need help with.",
        step2_helper_button: "🤔 Not sure what to write? Click here for help!",
        step2_adjudicate_button: "🔍 Check My Insurance Coverage",
        step2_back_button: "← Go Back to Add More Files",
        step3_title: "Step 3: Your Insurance Decision",
        step3_subtitle: "Here's what we found about your claim.",
        step3_back_button: "← Check Another Situation",
        query_helper_title: "Tell us what happened:",
        query_helper_placeholder: "For example: I'm 65 years old and live in Mumbai. I had heart surgery last month. I got my insurance 2 years ago. Will it be covered?",
        query_helper_cancel: "Never Mind",
        query_helper_generate: "Write It For Me",
        query_helper_generating: "Writing your message...",
        decision_card_status: "RESULT",
        decision_card_findings: "IMPORTANT POINTS",
        decision_card_coverage: "WHAT'S COVERED",
        decision_card_financials: "MONEY DETAILS",
        decision_card_next_steps: "WHAT TO DO NEXT",
        decision_card_parsed: "YOUR DETAILS",
        decision_card_justification: "WHY THIS DECISION",
        decision_card_explain_button: "📝 Explain This in Simple Words",
        decision_card_explaining: "Preparing explanation...",
        decision_card_simple_explanation: "EASY EXPLANATION",
        ai_thinking_text: "Reading your documents and checking your coverage...",
        error_query_empty: "Please tell us what happened first.",
        error_no_docs: "Please add your insurance documents first.",
        error_generation_failed: "Sorry, couldn't write it automatically. Please try typing it yourself.",
        error_explanation_failed: "Sorry, couldn't create a simple explanation right now.",
        error_adjudication_failed: "Something went wrong. Please try again.",
        error_api_key: "API key not configured. Please check your Gemini API key.",
        error_api_connection: "Cannot connect to AI service. Please check your internet connection.",
        error_api_quota: "API quota exceeded. Please try again later.",
        error_api_invalid: "Invalid API response. Please try again.",
        sidebar_progress_title: "Your Progress",
        sidebar_help_title: "Need Help?",
        sidebar_docs_title: "Your Documents",
        sidebar_tips_title: "Quick Tips",
        progress_step1: "Upload Files",
        progress_step2: "Describe Situation", 
        progress_step3: "Get Results",
        help_step1_tip: "Add all your insurance documents - we accept any file type!",
        help_step2_tip: "Describe what happened in simple words. Our AI will help you.",
        help_step3_tip: "Review the decision and ask for a simple explanation if needed.",
        tips_insurance: "💡 Keep your insurance documents safe and accessible",
        tips_claims: "📋 Document everything related to your medical treatment",
        tips_waiting: "⏰ Some treatments have waiting periods - check your policy",
        tips_contact: "📞 Contact your insurance company if you need clarification",
        docs_no_files: "No files uploaded yet",
        docs_files_ready: "files ready for analysis",
        sidebar_collapse: "Hide Panel",
        sidebar_expand: "Show Help Panel"
    },
    hi: {
        lang_name: "हिन्दी",
        header_title: "बुद्धिमान दस्तावेज़ अधिनिर्णायक",
        footer_text: "यह उपकरण आपके दस्तावेज़ों के आधार पर एआई-संचालित दावा प्रक्रिया का अनुकरण करता है।",
        step1_title: "ज्ञान आधार अपलोड करें",
        step1_subtitle: "एआई के विश्लेषण के लिए पॉलिसी दस्तावेज़ जोड़ें।",
        step1_dropzone: "फ़ाइलें चुनने के लिए खींचें और छोड़ें या क्लिक करें - कोई भी फ़ाइल",
        step1_supported: "सभी फ़ाइल प्रकार समर्थित - आपके पास जो भी दस्तावेज़ हैं अपलोड करें",
        step1_no_docs: "कोई दस्तावेज़ नहीं चुना गया।",
        step1_process_button: "फ़ाइलें संसाधित करें और संदर्भ बनाएँ",
        step1_processing: "संसाधित हो रहा है...",
        step2_title: "दावा क्वेरी दर्ज करें",
        step2_subtitle: "विश्लेषण के लिए दावे का विवरण प्रदान करें।",
        step2_helper_button: "✨ अपनी क्वेरी लिखने में मदद चाहिए?",
        step2_adjudicate_button: "दावे का अधिनिर्णय करें",
        step2_back_button: "← अपलोड पर वापस जाएं",
        step3_title: "एआई का निर्णय",
        step3_subtitle: "मॉडल से संरचित प्रतिक्रिया।",
        step3_back_button: "← दूसरी क्वेरी का अधिनिर्णय करें",
        query_helper_title: "अपनी स्थिति का वर्णन करें:",
        query_helper_placeholder: "जैसे, मैं पुणे का एक 46 वर्षीय पुरुष हूं, मेरी घुटने की सर्जरी हुई थी...",
        query_helper_cancel: "रद्द करें",
        query_helper_generate: "क्वेरी उत्पन्न करें",
        query_helper_generating: "उत्पन्न हो रहा है...",
        decision_card_status: "स्थिति",
        decision_card_findings: "मुख्य निष्कर्ष",
        decision_card_coverage: "पॉलिसी कवरेज",
        decision_card_financials: "वित्तीय विवरण",
        decision_card_next_steps: "अगले कदम",
        decision_card_parsed: "विश्लेषित विवरण",
        decision_card_justification: "औचित्य",
        decision_card_explain_button: "✨ इस निर्णय की व्याख्या करें",
        decision_card_explaining: "सोच रहा है...",
        decision_card_simple_explanation: "सरल व्याख्या",
        ai_thinking_text: "एआई आपके दस्तावेज़ों का विश्लेषण कर रहा है...",
        error_query_empty: "क्वेरी खाली नहीं हो सकती।",
        error_no_docs: "कृपया पहले दस्तावेज़ अपलोड और संसाधित करें।",
        error_generation_failed: "क्षमा करें, क्वेरी उत्पन्न नहीं की जा सकी। कृपया मैन्युअल रूप से लिखने का प्रयास करें।",
        error_explanation_failed: "क्षमा करें, मैं इस समय स्पष्टीकरण नहीं दे सका।",
        error_adjudication_failed: "एआई से निर्णय प्राप्त करने में विफल। कृपया पुन: प्रयास करें।",
        sidebar_progress_title: "आपकी प्रगति",
        sidebar_help_title: "सहायता चाहिए?",
        sidebar_docs_title: "आपके दस्तावेज़",
        sidebar_tips_title: "त्वरित सुझाव",
        progress_step1: "फ़ाइलें अपलोड करें",
        progress_step2: "स्थिति बताएं",
        progress_step3: "परिणाम देखें",
        help_step1_tip: "अपने सभी बीमा दस्तावेज़ जोड़ें - हम किसी भी फ़ाइल प्रकार को स्वीकार करते हैं!",
        help_step2_tip: "सरल शब्दों में बताएं कि क्या हुआ था। हमारा AI आपकी मदद करेगा।",
        help_step3_tip: "निर्णय की समीक्षा करें और यदि आवश्यक हो तो सरल स्पष्टीकरण मांगें।",
        tips_insurance: "💡 अपने बीमा दस्तावेज़ों को सुरक्षित और सुलभ रखें",
        tips_claims: "📋 अपने चिकित्सा उपचार से संबंधित सब कुछ का दस्तावेजीकरण करें",
        tips_waiting: "⏰ कुछ उपचारों की प्रतीक्षा अवधि होती है - अपनी पॉलिसी जांचें",
        tips_contact: "📞 अपनी बीमा कंपनी से संपर्क करें यदि आपको स्पष्टीकरण की आवश्यकता है",
        docs_no_files: "अभी तक कोई फ़ाइल अपलोड नहीं की गई",
        docs_files_ready: "फ़ाइलें विश्लेषण के लिए तैयार",
        sidebar_collapse: "पैनल छुपाएं",
        sidebar_expand: "सहायता पैनल दिखाएं"
    },
    kn: {
        lang_name: "ಕನ್ನಡ",
        header_title: "ಬುದ್ಧಿವಂತ ಡಾಕ್ಯುಮೆಂಟ್ ನಿರ್ಣಯಕಾರ",
        footer_text: "ಈ ಉಪಕರಣವು ನಿಮ್ಮ ಡಾಕ್ಯುಮೆಂಟ್‌ಗಳ ಆಧಾರದ ಮೇಲೆ AI-ಚಾಲಿತ ಕ್ಲೈಮ್ ಪ್ರಕ್ರಿಯೆಯನ್ನು ಅನುಕರಿಸುತ್ತದೆ.",
        step1_title: "ಜ್ಞಾನದ ಮೂಲವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
        step1_subtitle: "AI ವಿಶ್ಲೇಷಣೆಗಾಗಿ ಪಾಲಿಸಿ ಡಾಕ್ಯುಮೆಂಟ್‌ಗಳನ್ನು ಸೇರಿಸಿ.",
        step1_dropzone: "ಫೈಲ್‌ಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಲು ಎಳೆದು ಹಾಕಿ ಅಥವಾ ಕ್ಲಿಕ್ ಮಾಡಿ - ಯಾವುದೇ ಫೈಲ್",
        step1_supported: "ಎಲ್ಲಾ ಫೈಲ್ ಪ್ರಕಾರಗಳು ಬೆಂಬಲಿತವಾಗಿದೆ - ನಿಮ್ಮ ಬಳಿ ಇರುವ ಯಾವುದೇ ಡಾಕ್ಯುಮೆಂಟ್‌ಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
        step1_no_docs: "ಯಾವುದೇ ಡಾಕ್ಯುಮೆಂಟ್‌ಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಲಾಗಿಲ್ಲ.",
        step1_process_button: "ಫೈಲ್‌ಗಳನ್ನು ಪ್ರಕ್ರಿಯೆಗೊಳಿಸಿ ಮತ್ತು ಸಂದರ್ಭವನ್ನು ರಚಿಸಿ",
        step1_processing: "ಪ್ರಕ್ರಿಯೆಗೊಳಿಸಲಾಗುತ್ತಿದೆ...",
        step2_title: "ಕ್ಲೈಮ್ ಪ್ರಶ್ನೆಯನ್ನು ನಮೂದಿಸಿ",
        step2_subtitle: "ವಿಶ್ಲೇಷಣೆಗಾಗಿ ಕ್ಲೈಮ್‌ನ ವಿವರಗಳನ್ನು ಒದಗಿಸಿ.",
        step2_helper_button: "✨ ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಬರೆಯಲು ಸಹಾಯ ಬೇಕೇ?",
        step2_adjudicate_button: "ಕ್ಲೈಮ್ ನಿರ್ಣಯಿಸಿ",
        step2_back_button: "← ಅಪ್‌ಲೋಡ್‌ಗೆ ಹಿಂತಿರುಗಿ",
        step3_title: "AI ನಿರ್ಧಾರ",
        step3_subtitle: "ಮಾದರಿಯಿಂದ ರಚನಾತ್ಮಕ ಪ್ರತಿಕ್ರಿಯೆ.",
        step3_back_button: "← ಇನ್ನೊಂದು ಪ್ರಶ್ನೆಯನ್ನು ನಿರ್ಣಯಿಸಿ",
        query_helper_title: "ನಿಮ್ಮ ಪರಿಸ್ಥಿತಿಯನ್ನು ವಿವರಿಸಿ:",
        query_helper_placeholder: "ಉದಾಹರಣೆಗೆ, ನಾನು ಪುಣೆಯ 46 ವರ್ಷದ ವ್ಯಕ್ತಿ, ನನಗೆ ಮೊಣಕಾಲಿನ ಶಸ್ತ್ರಚಿಕಿತ್ಸೆ ಮಾಡಿಸಿಕೊಂಡಿದ್ದೇನೆ...",
        query_helper_cancel: "ರದ್ದುಮಾಡಿ",
        query_helper_generate: "ಪ್ರಶ್ನೆ ರಚಿಸಿ",
        query_helper_generating: "ರಚಿಸಲಾಗುತ್ತಿದೆ...",
        decision_card_status: "ಸ್ಥಿತಿ",
        decision_card_findings: "ಪ್ರಮುಖ ಕಂಡುಬರುವಿಕೆಗಳು",
        decision_card_coverage: "ಪಾಲಿಸಿ ವ್ಯಾಪ್ತಿ",
        decision_card_financials: "ಹಣಕಾಸು ವಿವರ",
        decision_card_next_steps: "ಮುಂದಿನ ಹಂತಗಳು",
        decision_card_justification: "ಸಮರ್ಥನೆ",
        decision_card_explain_button: "✨ ಈ ನಿರ್ಧಾರವನ್ನು ವಿವರಿಸಿ",
        decision_card_explaining: "ಯೋಚಿಸುತ್ತಿದೆ...",
        decision_card_simple_explanation: "ಸರಳ ವಿವರಣೆ",
        ai_thinking_text: "AI ನಿಮ್ಮ ಡಾಕ್ಯುಮೆಂಟ್‌ಗಳನ್ನು ವಿಶ್ಲೇಷಿಸುತ್ತಿದೆ...",
        error_query_empty: "ಪ್ರಶ್ನೆ ಖಾಲಿಯಾಗಿರಲು ಸಾಧ್ಯವಿಲ್ಲ.",
        error_no_docs: "ದಯವಿಟ್ಟು ಮೊದಲು ಡಾಕ್ಯುಮೆಂಟ್‌ಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಮತ್ತು ಪ್ರಕ್ರಿಯೆಗೊಳಿಸಿ.",
        error_generation_failed: "ಕ್ಷಮಿಸಿ, ಪ್ರಶ್ನೆಯನ್ನು ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೈಯಾರೆ ಬರೆಯಲು ಪ್ರಯತ್ನಿಸಿ.",
        error_explanation_failed: "ಕ್ಷಮಿಸಿ, ಈ ಸಮಯದಲ್ಲಿ ನಾನು ವಿವರಣೆಯನ್ನು ನೀಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
        error_adjudication_failed: "AI ನಿಂದ ನಿರ್ಧಾರವನ್ನು ಪಡೆಯಲು ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
        sidebar_progress_title: "ನಿಮ್ಮ ಪ್ರಗತಿ",
        sidebar_help_title: "ಸಹಾಯ ಬೇಕೇ?",
        sidebar_docs_title: "ನಿಮ್ಮ ಡಾಕ್ಯುಮೆಂಟ್‌ಗಳು",
        sidebar_tips_title: "ತ್ವರಿತ ಸಲಹೆಗಳು",
        progress_step1: "ಫೈಲ್‌ಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
        progress_step2: "ಪರಿಸ್ಥಿತಿಯನ್ನು ವಿವರಿಸಿ",
        progress_step3: "ಫಲಿತಾಂಶಗಳನ್ನು ಪಡೆಯಿರಿ",
        help_step1_tip: "ನಿಮ್ಮ ಎಲ್ಲಾ ವಿಮಾ ಡಾಕ್ಯುಮೆಂಟ್‌ಗಳನ್ನು ಸೇರಿಸಿ - ನಾವು ಯಾವುದೇ ಫೈಲ್ ಪ್ರಕಾರವನ್ನು ಸ್ವೀಕರಿಸುತ್ತೇವೆ!",
        help_step2_tip: "ಏನಾಯಿತು ಎಂಬುದನ್ನು ಸರಳ ಪದಗಳಲ್ಲಿ ವಿವರಿಸಿ. ನಮ್ಮ AI ನಿಮಗೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ.",
        help_step3_tip: "ನಿರ್ಧಾರವನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಅಗತ್ಯವಿದ್ದರೆ ಸರಳ ವಿವರಣೆಯನ್ನು ಕೇಳಿ.",
        tips_insurance: "💡 ನಿಮ್ಮ ವಿಮಾ ಡಾಕ್ಯುಮೆಂಟ್‌ಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಮತ್ತು ಪ್ರವೇಶಿಸಬಹುದಾದಂತೆ ಇರಿಸಿ",
        tips_claims: "📋 ನಿಮ್ಮ ವೈದ್ಯಕೀಯ ಚಿಕಿತ್ಸೆಗೆ ಸಂಬಂಧಿಸಿದ ಎಲ್ಲವನ್ನೂ ದಾಖಲಿಸಿ",
        tips_waiting: "⏰ ಕೆಲವು ಚಿಕಿತ್ಸೆಗಳಿಗೆ ಕಾಯುವ ಅವಧಿಗಳಿವೆ - ನಿಮ್ಮ ಪಾಲಿಸಿಯನ್ನು ಪರಿಶೀಲಿಸಿ",
        tips_contact: "📞 ನಿಮಗೆ ಸ್ಪಷ್ಟೀಕರಣದ ಅಗತ್ಯವಿದ್ದರೆ ನಿಮ್ಮ ವಿಮಾ ಕಂಪನಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ",
        docs_no_files: "ಇನ್ನೂ ಯಾವುದೇ ಫೈಲ್‌ಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಲಾಗಿಲ್ಲ",
        docs_files_ready: "ವಿಶ್ಲೇಷಣೆಗೆ ಫೈಲ್‌ಗಳು ಸಿದ್ಧ",
        sidebar_collapse: "ಫಲಕವನ್ನು ಮರೆಮಾಡಿ",
        sidebar_expand: "ಸಹಾಯ ಫಲಕವನ್ನು ತೋರಿಸಿ"
    }
};

const SIMULATED_FILE_CONTENT = {
    "5.pdf": `- Clause 12 (Base Co-payment): This policy will be subject to 50% base co-payment... He/She shall be liable to pay 50% of admissible claim amount of each and every claim. (Source: 5.pdf, Page 8)
- Clause 15 (Sub-limits): Treatment for breakage of long bones/Joint replacements for a 10L sum insured has a sub-limit of ₹3,50,000. (Source: 5.pdf, Page 10)
- Clause 2 (Specified disease/procedure waiting period): Expenses related to the treatment of the listed Conditions, surgeries/treatments shall be excluded until the expiry of 24 months of continuous coverage... This exclusion shall not be applicable for claims arising due to an accident. (Source: 5.pdf, Page 17)
- List of specific Illness and Surgical Procedures: Orthopaedic -> Surgeries for joint replacements. (Source: 5.pdf, Page 18)`,
    "4.pdf": `- Clause C.1.i (30-day waiting period): Expenses related to the treatment of any illness within 30 days from the first policy commencement date shall be excluded except claims arising due to an accident. (Source: 4.pdf, Page 15)`
};

const AppContext = createContext();

// --- Quantum Particle Swarm with Canvas ---
const QuantumParticleSwarm = () => {
    const canvasRef = useRef(null);
    const particlesRef = useRef([]);
    const mouseRef = useRef({ x: 0, y: 0 });

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const colors = ['#a855f7', '#8b5cf6', '#6366f1', '#3b82f6', '#06b6d4'];
        let animationId;

        const setCanvasSize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        setCanvasSize();
        window.addEventListener('resize', setCanvasSize);

        // Initialize particles
        const createParticles = () => {
            particlesRef.current = [];
            for (let i = 0; i < 40; i++) {
                particlesRef.current.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    radius: Math.random() * 2 + 1,
                    vx: (Math.random() - 0.5) * 0.8,
                    vy: (Math.random() - 0.5) * 0.8,
                    color: colors[Math.floor(Math.random() * colors.length)],
                    alpha: Math.random() * 0.5 + 0.3,
                    trail: []
                });
            }
        };

        const handleMouseMove = (e) => {
            mouseRef.current = { x: e.clientX, y: e.clientY };
        };

        window.addEventListener('mousemove', handleMouseMove);

        const draw = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            particlesRef.current.forEach(p => {
                // Update trail
                p.trail.push({ x: p.x, y: p.y });
                if (p.trail.length > 10) p.trail.shift();

                // Mouse interaction
                const dx = mouseRef.current.x - p.x;
                const dy = mouseRef.current.y - p.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 150) {
                    const force = (150 - dist) / 150;
                    p.vx -= (dx / dist) * force * 0.2;
                    p.vy -= (dy / dist) * force * 0.2;
                }

                // Update velocity
                p.vx += (Math.random() - 0.5) * 0.1;
                p.vy += (Math.random() - 0.5) * 0.1;
                p.vx *= 0.98;
                p.vy *= 0.98;

                // Update position
                p.x += p.vx;
                p.y += p.vy;

                // Wrap around
                if (p.x < 0) p.x = canvas.width;
                if (p.x > canvas.width) p.x = 0;
                if (p.y < 0) p.y = canvas.height;
                if (p.y > canvas.height) p.y = 0;

                // Draw trail
                p.trail.forEach((point, index) => {
                    const opacity = (index / p.trail.length) * p.alpha;
                    ctx.beginPath();
                    ctx.arc(point.x, point.y, (index / p.trail.length) * p.radius, 0, Math.PI * 2);
                    ctx.fillStyle = `${p.color}${Math.floor(opacity * 255).toString(16).padStart(2, '0')}`;
                    ctx.fill();
                });

                // Draw particle
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fillStyle = `${p.color}${Math.floor(p.alpha * 255).toString(16).padStart(2, '0')}`;
                ctx.fill();

                // Glow effect
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius * 3, 0, Math.PI * 2);
                ctx.fillStyle = `${p.color}10`;
                ctx.fill();
            });

            animationId = requestAnimationFrame(draw);
        };

        createParticles();
        draw();

        return () => {
            window.removeEventListener('resize', setCanvasSize);
            window.removeEventListener('mousemove', handleMouseMove);
            if (animationId) cancelAnimationFrame(animationId);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 z-0 pointer-events-none"
            style={{ background: '#0f172a' }}
        />
    );
};

// --- Rest of Components (unchanged from your code) ---
const AiThinkingAnimation = ({ text }) => (
    <div className="relative text-center p-6 space-y-4 animate-fade-in rounded-2xl bg-white/70 dark:bg-slate-900/60 backdrop-blur-md shadow-xl border border-slate-200 dark:border-slate-700">
        <div className="flex justify-center">
            <div className="professional-ai-orb w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 via-purple-500 to-pink-500 animate-pulse shadow-[0_0_20px_rgba(139,92,246,0.4)]" />
        </div>
        <p className="professional-ai-text text-base font-semibold text-slate-800 dark:text-white tracking-wide">
            {text}
        </p>
        <div className="text-sm space-y-3">
            <div className="professional-step-text flex items-center justify-center gap-2 text-slate-700 dark:text-slate-300 animate-fade-in delay-[0ms]">
                <div className="ai-indicator-dot w-2 h-2 bg-blue-500 rounded-full shadow-sm animate-pulse" />
                <span className="font-medium">1. Parsing query entities...</span>
            </div>
            <div className="professional-step-text flex items-center justify-center gap-2 text-slate-700 dark:text-slate-300 animate-fade-in delay-[300ms]">
                <div className="ai-indicator-dot w-2 h-2 bg-green-500 rounded-full shadow-sm animate-pulse" />
                <span className="font-medium">2. Retrieving relevant clauses...</span>
            </div>
            <div className="professional-step-text flex items-center justify-center gap-2 text-slate-700 dark:text-slate-300 animate-fade-in delay-[600ms]">
                <div className="ai-indicator-dot w-2 h-2 bg-purple-500 rounded-full shadow-sm animate-pulse" />
                <span className="font-medium">3. Evaluating against policy rules...</span>
            </div>
        </div>
        <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-blue-400 rounded-full opacity-60 animate-ping" />
        <div className="absolute bottom-2 left-2 w-1.5 h-1.5 bg-purple-400 rounded-full opacity-60 animate-ping delay-[1000ms]" />
    </div>
);

const Sidebar = ({ currentStep, setCurrentStep, files, policyContext, isCollapsed, setIsCollapsed, apiConnectionStatus }) => {
    const { t } = useContext(AppContext);
    const sidebarRef = useRef(null);
    const steps = [
        { number: 1, title: t('progress_step1'), icon: '📄' },
        { number: 2, title: t('progress_step2'), icon: '✏️' },
        { number: 3, title: t('progress_step3'), icon: '🔍' }
    ];
    const getStepStatus = (stepNumber) => {
        if (stepNumber < currentStep) return 'completed';
        if (stepNumber === currentStep) return 'active';
        return 'pending';
    };
    const getStepColor = (status) => {
        switch (status) {
            case 'completed': return 'bg-green-500 text-white border-green-500';
            case 'active': return 'bg-blue-500 text-white border-blue-500';
            default: return 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-400 border-slate-300 dark:border-slate-600';
        }
    };
    const getCurrentHelp = () => {
        switch (currentStep) {
            case 1: return t('help_step1_tip');
            case 2: return t('help_step2_tip');
            case 3: return t('help_step3_tip');
            default: return '';
        }
    };
    const tips = [
        t('tips_insurance'),
        t('tips_claims'),
        t('tips_waiting'),
        t('tips_contact')
    ];

    // Add click outside functionality
    useEffect(() => {
        const handleClickOutside = (event) => {
            // Only handle clicks when sidebar is open
            if (!isCollapsed && sidebarRef.current && !sidebarRef.current.contains(event.target)) {
                // Check if the click is not on the expand button (when collapsed)
                const expandButton = document.querySelector('[data-expand-button]');
                if (!expandButton || !expandButton.contains(event.target)) {
                    setIsCollapsed(true);
                }
            }
        };

        // Add event listener when sidebar is open
        if (!isCollapsed) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        // Cleanup
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isCollapsed, setIsCollapsed]);

    if (isCollapsed) {
        return (
            <div className="fixed right-4 bottom-4 z-30">
                <button
                    data-expand-button
                    onClick={() => setIsCollapsed(false)}
                    className="p-3 rounded-lg shadow-lg flex items-center gap-2 group bg-gradient-to-r from-indigo-500 to-blue-500 text-white hover:scale-105 transition-transform duration-200"
                >
                    <span className="text-base">▶</span>
                    <div className="flex flex-col items-start">
                        <span className="text-xs font-semibold">{t('sidebar_expand')}</span>
                        <span className="text-xs opacity-80">Dashboard & Help</span>
                    </div>
                </button>
            </div>
        );
    }

    return (
        <div 
            ref={sidebarRef}
            className="fixed left-0 top-16 bottom-0 w-72 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-r border-blue-200 dark:border-blue-700 shadow-lg z-20 overflow-y-auto animate-slide-in-left"
        >
            <div className="p-4 space-y-4">
                <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-black dark:text-white">📊 Dashboard</h2>
                    <button
                        onClick={() => setIsCollapsed(true)}
                        className="p-1 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors duration-200"
                        title={t('sidebar_collapse')}
                    >
                        ◀
                    </button>
                </div>
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-700">
                    <h3 className="text-base font-semibold text-black dark:text-slate-300 mb-3 flex items-center gap-2">
                        🎯 {t('sidebar_progress_title')}
                    </h3>
                    <div className="space-y-2">
                        {steps.map((step, index) => {
                            const status = getStepStatus(step.number);
                            const isClickable = step.number < currentStep || (step.number === 2 && policyContext);
                            return (
                                <div key={step.number} className="flex items-center gap-2">
                                    <button
                                        onClick={() => isClickable && setCurrentStep(step.number)}
                                        disabled={!isClickable}
                                        className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-semibold transition-all duration-200 ease-in-out hover:scale-105 ${getStepColor(status)} ${isClickable ? 'cursor-pointer' : 'cursor-default'}`}
                                    >
                                        {status === 'completed' ? '✓' : step.number}
                                    </button>
                                    <div className="flex-1">
                                        <p className={`text-xs font-medium ${status === 'active' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-800 dark:text-slate-400'}`}>
                                            {step.icon} {step.title}
                                        </p>
                                        {index < steps.length - 1 && (
                                            <div className={`w-px h-3 ml-4 mt-1 ${status === 'completed' ? 'bg-green-300' : 'bg-slate-300 dark:bg-slate-600'}`}></div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-3 rounded-lg border border-green-200 dark:border-green-700">
                    <h3 className="text-base font-semibold text-black dark:text-slate-300 mb-2 flex items-center gap-2">
                        📁 {t('sidebar_docs_title')}
                    </h3>
                    <div className="space-y-2">
                        {files.length === 0 ? (
                            <p className="text-slate-800 dark:text-slate-400 text-xs italic">{t('docs_no_files')}</p>
                        ) : (
                            <>
                                <div className="flex items-center gap-2 bg-white dark:bg-slate-800 p-2 rounded-lg hover:scale-[1.01] transition-transform duration-200">
                                    <div className="text-lg">📊</div>
                                    <div>
                                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                                            {files.length} {t('docs_files_ready')}
                                        </p>
                                        <p className="text-xs text-slate-800 dark:text-slate-400">
                                            {files.map(f => f.icon).join(' ')}
                                        </p>
                                    </div>
                                </div>
                                {policyContext && (
                                    <div className="flex items-center gap-2 bg-green-100 dark:bg-green-900/20 p-2 rounded-md">
                                        <div className="text-sm">✅</div>
                                        <p className="text-xs text-green-700 dark:text-green-300 font-medium">
                                            Documents processed successfully!
                                        </p>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
                <div className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 p-3 rounded-lg border border-yellow-200 dark:border-yellow-700">
                    <h3 className="text-base font-semibold text-black dark:text-slate-300 mb-2 flex items-center gap-2">
                        💡 {t('sidebar_help_title')}
                    </h3>
                    <div className="bg-white dark:bg-slate-800 p-2 rounded-lg hover:scale-[1.01] transition-transform duration-200">
                        <p className="text-xs text-slate-800 dark:text-slate-300 font-medium mb-1">Current Step:</p>
                        <p className="text-xs text-slate-800 dark:text-slate-400">{getCurrentHelp()}</p>
                    </div>
                </div>
                <div className="bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-900/20 dark:to-blue-900/20 p-3 rounded-lg border border-cyan-200 dark:border-cyan-700">
                    <h3 className="text-base font-semibold text-black dark:text-slate-300 mb-2 flex items-center gap-2">
                        🤖 AI Service Status
                    </h3>
                    <div className="bg-white dark:bg-slate-800 p-2 rounded-lg">
                        <div className="flex items-center gap-2">
                            <span className="text-sm">
                                {apiConnectionStatus === 'connected' ? '🟢' :
                                    apiConnectionStatus === 'disconnected' ? '🔴' : '🟡'}
                            </span>
                            <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                                {apiConnectionStatus === 'connected' ? 'AI Connected' :
                                    apiConnectionStatus === 'disconnected' ? 'AI Disconnected' : 'AI Connecting...'}
                            </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                            {apiConnectionStatus === 'connected' ? '✅ Ready to process your requests' :
                                apiConnectionStatus === 'disconnected' ? '❌ Cannot connect to AI service' : '⏳ Testing connection...'}
                        </p>
                        {apiConnectionStatus === 'disconnected' && (
                            <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/20 rounded border border-red-200 dark:border-red-700">
                                <p className="text-xs font-medium text-red-700 dark:text-red-300 mb-1">Need a new API key?</p>
                                <a
                                    href="https://aistudio.google.com/app/apikey"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-blue-600 dark:text-blue-400 underline hover:text-blue-800 dark:hover:text-blue-200"
                                >
                                    🔗 Get API Key from Google AI Studio
                                </a>
                            </div>
                        )}
                    </div>
                </div>
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-3 rounded-lg border border-purple-200 dark:border-purple-700">
                    <h3 className="text-base font-semibold text-black dark:text-slate-300 mb-2 flex items-center gap-2">
                        ⚡ {t('sidebar_tips_title')}
                    </h3>
                    <div className="space-y-1">
                        {tips.map((tip, index) => (
                            <div key={index} className="bg-white dark:bg-slate-800 p-2 rounded-lg hover:scale-[1.01] transition-transform duration-200">
                                <p className="text-xs text-slate-800 dark:text-slate-400">{tip}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const DecisionDisplay = ({ data }) => {
    const { t } = useContext(AppContext);
    if (!data) return null;
    const { claim_status, key_findings, coverage_summary, financial_breakdown, next_steps, justification, parsed_entities } = data;
    const [explanation, setExplanation] = useState('');
    const [isExplaining, setIsExplaining] = useState(false);

    const getExplanation = async () => {
        setIsExplaining(true);
        setExplanation('');
        const explanationPrompt = `You are a helpful and empathetic insurance assistant. Explain the following insurance claim decision to a customer in simple, easy-to-understand terms, in ${t('lang_name')}. Do not use jargon. Start by addressing the customer directly. Decision Details: - Status: ${claim_status} - Reasoning: ${justification.reasoning} - Next Steps: ${next_steps}`;
        try {
            const payload = {
                contents: [{ role: "user", parts: [{ text: explanationPrompt }] }],
                generationConfig: { temperature: 0.7, maxOutputTokens: 1000 }
            };
            const resultText = await retryApiCall(
                () => makeGeminiApiCall(payload, "explanation generation"),
                3,
                1000
            );
            setExplanation(resultText);
        } catch (e) {
            console.error('Explanation generation error:', e);
            const errorMessage = handleApiError(e, e.response);
            setExplanation(errorMessage);
        } finally {
            setIsExplaining(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'APPROVED': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-2 border-green-300 dark:border-green-600 shadow-lg';
            case 'REJECTED': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-2 border-red-300 dark:border-red-600 shadow-lg';
            default: return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border-2 border-yellow-300 dark:border-yellow-600 shadow-lg';
        }
    };

    const renderList = (items) => {
        if (typeof items !== 'string' && !Array.isArray(items)) {
            return <li className="text-red-500 dark:text-red-400 text-sm">Invalid data format.</li>;
        }
        const listItems = Array.isArray(items) ? items : items.split('\n');
        return listItems.map((item, index) => {
            if (typeof item === 'string' && item.trim()) {
                return <li key={index} className="text-black dark:text-slate-200 text-base font-semibold">{item.replace(/^- /, '')}</li>;
            }
            return null;
        });
    };

    return (
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg p-4 animate-fade-in space-y-4 shadow-md glass-effect">
            <div className="text-center">
                <h3 className="text-base font-semibold text-black dark:text-slate-300 mb-2 tracking-wide">{t('decision_card_status')}</h3>
                <div className="flex items-center justify-center gap-2">
                    <span className="text-2xl">
                        {claim_status === 'APPROVED' ? '✅' : claim_status === 'REJECTED' ? '❌' : '⏳'}
                    </span>
                    <span className={`inline-block px-3 py-1 text-base font-semibold rounded-lg ${getStatusColor(claim_status)}`}>
                        {claim_status}
                    </span>
                </div>
            </div>

            {parsed_entities && (
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-700 glass-effect">
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-base">👤</span>
                        <h3 className="text-base font-semibold text-black dark:text-slate-300">{t('decision_card_parsed')}</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <div className="bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-600 glass-effect hover-lift">
                            <p className="text-gray-900 dark:text-slate-400 text-xs font-semibold">Age:</p>
                            <p className="text-black dark:text-white text-sm font-bold">{parsed_entities.age || 'Not specified'}</p>
                        </div>
                        <div className="bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-600 glass-effect hover-lift">
                            <p className="text-gray-900 dark:text-slate-400 text-xs font-semibold">Procedure:</p>
                            <p className="text-black dark:text-white text-sm font-bold">{parsed_entities.procedure || 'Not specified'}</p>
                        </div>
                        <div className="bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-600 glass-effect hover-lift">
                            <p className="text-gray-900 dark:text-slate-400 text-xs font-semibold">Location:</p>
                            <p className="text-black dark:text-white text-sm font-bold">{parsed_entities.location || 'Not specified'}</p>
                        </div>
                        <div className="bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-600 glass-effect hover-lift">
                            <p className="text-gray-900 dark:text-slate-400 text-xs font-semibold">Policy Age:</p>
                            <p className="text-black dark:text-white text-sm font-bold">{parsed_entities.policy_duration || 'Not specified'}</p>
                        </div>
                    </div>
                </div>
            )}

            <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-3 rounded-lg border border-green-200 dark:border-green-700 animate-slide-in-right glass-effect">
                <div className="flex items-center gap-2 mb-2">
                    <span className="text-base animate-float">📋</span>
                    <h3 className="text-base font-semibold text-black dark:text-slate-300">{t('decision_card_findings')}</h3>
                </div>
                <div className="bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-600 glass-effect">
                    <ul className="list-disc list-inside space-y-1 text-sm">{renderList(key_findings)}</ul>
                </div>
            </div>

            <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-3 rounded-lg border border-purple-200 dark:border-purple-700 animate-slide-in-left glass-effect">
                <div className="flex items-center gap-2 mb-2">
                    <span className="text-base animate-float">🛡️</span>
                    <h3 className="text-base font-semibold text-black dark:text-slate-300">{t('decision_card_coverage')}</h3>
                </div>
                <div className="bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-600 glass-effect">
                    <p className="text-black dark:text-slate-200 text-sm leading-relaxed font-semibold">{coverage_summary}</p>
                </div>
            </div>

            <div className="bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 p-3 rounded-lg border border-yellow-200 dark:border-yellow-700 animate-slide-in-right glass-effect">
                <div className="flex items-center gap-2 mb-2">
                    <span className="text-base animate-float">💰</span>
                    <h3 className="text-base font-semibold text-black dark:text-slate-300">{t('decision_card_financials')}</h3>
                </div>
                <div className="bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-600 glass-effect">
                    <ul className="list-disc list-inside space-y-1 text-sm">{renderList(financial_breakdown)}</ul>
                </div>
            </div>

            <div className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 p-3 rounded-lg border border-orange-200 dark:border-orange-700 animate-slide-in-left glass-effect">
                <div className="flex items-center gap-2 mb-2">
                    <span className="text-base animate-float">⚖️</span>
                    <h3 className="text-base font-semibold text-black dark:text-slate-300">{t('decision_card_justification')}</h3>
                </div>
                <div className="bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-600 space-y-2 glass-effect">
                    <p className="text-black dark:text-slate-200 text-sm leading-relaxed font-semibold">{justification?.reasoning || 'No reasoning provided.'}</p>
                    {justification?.source_clause && (
                        <div className="pt-2 border-t border-slate-300 dark:border-slate-600">
                            <p className="text-xs text-gray-900 dark:text-slate-400">
                                Source: <span className="font-mono text-blue-600 dark:text-blue-300 text-xs">{justification.source_clause}</span>
                            </p>
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 p-3 rounded-lg border border-indigo-200 dark:border-indigo-700 animate-slide-in-right glass-effect">
                <div className="flex items-center gap-2 mb-2">
                    <span className="text-base animate-float">📝</span>
                    <h3 className="text-base font-semibold text-black dark:text-slate-300">{t('decision_card_next_steps')}</h3>
                </div>
                <div className="bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-600 glass-effect">
                    <ul className="list-disc list-inside space-y-1 text-sm">{renderList(next_steps)}</ul>
                </div>
            </div>

            {!explanation && (
                <button
                    onClick={getExplanation}
                    disabled={isExplaining}
                    className={`btn-2025 btn-neon-2025 btn-magnetic-2025 w-full py-2 px-4 rounded-lg text-sm shadow-md ${isExplaining ? 'btn-loading-2025' : ''} disabled:opacity-50`}
                >
                    {isExplaining ? (
                        <div className="flex items-center justify-center gap-2">
                            <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                            {t('decision_card_explaining')}
                        </div>
                    ) : (
                        t('decision_card_explain_button')
                    )}
                </button>
            )}

            {explanation && (
                <div className="bg-gradient-to-r from-teal-50 to-cyan-50 dark:from-teal-900/20 dark:to-cyan-900/20 p-3 rounded-lg border border-teal-200 dark:border-teal-700 animate-scale-in glass-effect">
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-base animate-float">💡</span>
                        <h3 className="text-base font-semibold text-black dark:text-slate-300">{t('decision_card_simple_explanation')}</h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-600 text-black dark:text-slate-200 text-sm leading-relaxed animate-fade-in glass-effect font-semibold">
                        {explanation}
                    </div>
                </div>
            )}
        </div>
    );
};

const KnowledgeBaseManager = ({ onProcessingComplete, onFilesChange }) => {
    const { t } = useContext(AppContext);
    const [files, setFiles] = useState([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isDragOver, setIsDragOver] = useState(false);
    const fileInputRef = useRef(null);

    const handleFileChange = (event) => {
        const selectedFiles = Array.from(event.target.files);
        const newFiles = selectedFiles.map(file => ({
            name: file.name,
            type: file.type,
            size: file.size,
            icon: getFileIcon(file.type, file.name)
        })).filter(file => !files.some(f => f.name === file.name));
        const updatedFiles = [...files, ...newFiles];
        setFiles(updatedFiles);
        if (onFilesChange) onFilesChange(updatedFiles);
    };

    const handleDrop = (event) => {
        event.preventDefault();
        setIsDragOver(false);
        const droppedFiles = Array.from(event.dataTransfer.files);
        const newFiles = droppedFiles.map(file => ({
            name: file.name,
            type: file.type,
            size: file.size,
            icon: getFileIcon(file.type, file.name)
        })).filter(file => !files.some(f => f.name === file.name));
        const updatedFiles = [...files, ...newFiles];
        setFiles(updatedFiles);
        if (onFilesChange) onFilesChange(updatedFiles);
    };

    const handleDragOver = (event) => {
        event.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (event) => {
        event.preventDefault();
        setIsDragOver(false);
    };

    const formatFileSize = (bytes) => {
        if (!bytes) return 'Unknown size';
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
        return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
    };

    const processFiles = () => {
        setIsProcessing(true);
        const newContext = files.map(file => SIMULATED_FILE_CONTENT[file.name] || `- Content from ${file.name} is being processed.`).join('\n');
        setTimeout(() => {
            setIsProcessing(false);
            onProcessingComplete(newContext);
        }, 800);
    };

    const getFileIcon = (fileType, fileName) => {
        const extension = fileName?.split('.').pop()?.toLowerCase() || '';
        const type = fileType?.toLowerCase() || '';
        if (type.includes('pdf') || extension === 'pdf') return '📄';
        if (type.includes('word') || type.includes('msword') || extension === 'doc' || extension === 'docx') return '📘';
        if (type.includes('excel') || type.includes('spreadsheet') || extension === 'xls' || extension === 'xlsx') return '📊';
        if (type.includes('powerpoint') || type.includes('presentation') || extension === 'ppt' || extension === 'pptx') return '📈';
        if (type.includes('text') || extension === 'txt' || extension === 'rtf') return '📝';
        if (type.includes('image') || ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp'].includes(extension)) return '🖼️';
        if (['zip', 'rar', '7z', 'tar', 'gz'].includes(extension)) return '📦';
        if (extension === 'eml' || extension === 'msg' || type.includes('email')) return '📧';
        if (type.includes('video') || ['mp4', 'avi', 'mov', 'wmv', 'flv', 'mkv'].includes(extension)) return '🎥';
        if (type.includes('audio') || ['mp3', 'wav', 'flac', 'aac', 'm4a'].includes(extension)) return '🎵';
        if (['html', 'css', 'js', 'jsx', 'ts', 'tsx', 'py', 'java', 'cpp', 'c'].includes(extension)) return '💻';
        if (['json', 'xml', 'csv', 'sql'].includes(extension)) return '📋';
        return '📁';
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="text-center bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-900/20 dark:to-green-900/20 p-3 rounded-xl shadow-sm">
                <div className="bg-blue-500 text-white w-8 h-8 rounded-full mx-auto flex items-center justify-center text-sm font-bold mb-2 shadow">1</div>
                <h2 className="text-lg font-bold text-black dark:text-white mb-1">{t('step1_title')}</h2>
                <p className="text-sm text-gray-900 dark:text-slate-300">{t('step1_subtitle')}</p>
            </div>
            <div
                onClick={() => fileInputRef.current.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                className={`transition-all duration-300 ease-in-out bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-800 dark:to-slate-700 border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer hover:shadow-lg hover:scale-[1.01] ${
                    isDragOver
                        ? 'border-green-500 bg-green-50 dark:bg-green-900/20 shadow-2xl scale-[1.02]'
                        : 'border-blue-400 dark:border-blue-500'
                }`}
            >
                <input type="file" multiple ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                <div className="space-y-2">
                    <div className="text-4xl mb-2">📄</div>
                    <p className="text-base text-slate-700 dark:text-slate-200 font-semibold">{t('step1_dropzone')}</p>
                    <p className="text-xs text-slate-800 dark:text-slate-400 max-w-md mx-auto">{t('step1_supported')}</p>
                    {isDragOver && <p className="text-green-600 dark:text-green-400 text-sm font-semibold">Drop your files here!</p>}
                </div>
            </div>
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl p-4 space-y-3 min-h-[100px] shadow-md backdrop-blur-md">
                {files.length === 0 ? (
                    <div className="text-center py-6">
                        <div className="text-3xl mb-2">📂</div>
                        <p className="text-slate-800 dark:text-white text-base">{t('step1_no_docs')}</p>
                    </div>
                ) : (
                    <>
                        <div className="flex justify-between items-center mb-3 bg-blue-50 dark:bg-blue-900/20 p-2 rounded-md">
                            <div className="flex items-center gap-2">
                                <div className="text-base">✅</div>
                                <p className="text-slate-900 dark:text-slate-300 text-sm font-semibold">
                                    {files.length} file{files.length !== 1 ? 's' : ''} ready to check
                                </p>
                            </div>
                            <button
                                onClick={() => {
                                    setFiles([]);
                                    if (onFilesChange) onFilesChange([]);
                                }}
                                className="btn-2025 btn-danger-2025 btn-magnetic-2025 text-xs font-semibold px-3 py-1 rounded-md hover:scale-105 transition-transform"
                            >
                                Remove All
                            </button>
                        </div>
                        {files.map((file, index) => (
                            <div key={index} className="flex items-center gap-3 bg-gradient-to-r from-slate-50 to-blue-50 dark:from-slate-700 dark:to-slate-600 p-3 rounded-xl border border-slate-200 dark:border-slate-500 hover:shadow-md transition-all">
                                <span className="text-xl">{file.icon}</span>
                                <div className="flex-1 min-w-0">
                                    <span className="text-slate-800 dark:text-slate-200 text-sm font-medium block truncate" title={file.name}>{file.name}</span>
                                    <span className="text-slate-800 dark:text-slate-400 text-xs font-medium">
                                        {formatFileSize(file.size)}
                                    </span>
                                </div>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        const updatedFiles = files.filter((_, i) => i !== index);
                                        setFiles(updatedFiles);
                                        if (onFilesChange) onFilesChange(updatedFiles);
                                    }}
                                    className="btn-2025 btn-danger-2025 btn-magnetic-2025 text-sm font-bold w-6 h-6 rounded-full flex items-center justify-center hover:scale-110 transition-transform"
                                >
                                    ✕
                                </button>
                            </div>
                        ))}
                    </>
                )}
            </div>
            <button
                onClick={processFiles}
                disabled={files.length === 0 || isProcessing}
                className={`btn-2025 btn-gradient-2025 btn-magnetic-2025 w-full py-2 px-4 rounded-lg text-sm shadow-md transition-opacity duration-200 ${
                    isProcessing ? 'btn-loading-2025' : ''
                } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
                {isProcessing ? (
                    <div className="flex items-center justify-center gap-2">
                        <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                        {t('step1_processing')}
                    </div>
                ) : (
                    t('step1_process_button')
                )}
            </button>
        </div>
    );
};

const QueryEngine = ({ onAdjudicate, onBack, setQuery, query }) => {
    const { t } = useContext(AppContext);
    const [showHelper, setShowHelper] = useState(false);
    const [description, setDescription] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    const generateQuery = async () => {
        if (!description.trim()) return;
        setIsGenerating(true);
        const generationPrompt = `Analyze the following user's situation and convert it into a concise, one-sentence query suitable for an insurance claim system, in ${t('lang_name')}. The query should extract key entities like age, procedure, location, and policy duration. Example for English: User Situation: "Hi, I'm a 46 year old man and I live in Pune. I had to get a surgery on my knee last week. I think I got my insurance policy about 3 months ago. I want to know if it's covered." Generated Query: "46-year-old male, knee surgery in Pune, 3-month-old insurance policy". User Situation: "${description}" Generated Query:`;
        try {
            const payload = {
                contents: [{ role: "user", parts: [{ text: generationPrompt }] }],
                generationConfig: { temperature: 0.7, maxOutputTokens: 500 }
            };
            const resultText = await retryApiCall(
                () => makeGeminiApiCall(payload, "query generation"),
                3,
                1000
            );
            setQuery(resultText.trim());
            setShowHelper(false);
        } catch (e) {
            console.error('Query generation error:', e);
            const errorMessage = handleApiError(e, e.response);
            alert(errorMessage);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="space-y-4 animate-fade-in">
            <div className="text-center bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 p-3 rounded-lg">
                <div className="bg-green-500 text-white w-8 h-8 rounded-full mx-auto flex items-center justify-center text-sm font-bold mb-2 shadow-md">2</div>
                <h2 className="text-lg font-bold text-black dark:text-white mb-1">{t('step2_title')}</h2>
                <p className="text-sm text-gray-900 dark:text-slate-300">{t('step2_subtitle')}</p>
            </div>
            {showHelper ? (
                <div className="bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-600 p-3 rounded-lg space-y-2 shadow-md glass-effect">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="text-base">💡</div>
                        <label className="text-base font-semibold text-black dark:text-slate-300">{t('query_helper_title')}</label>
                    </div>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder={t('query_helper_placeholder')}
                        className="w-full h-24 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg p-2 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none smooth-transition text-sm"
                    />
                    <div className="flex gap-3">
                        <button
                            onClick={() => setShowHelper(false)}
                            className="btn-2025 btn-glass-2025 btn-magnetic-2025 flex-1 py-2 px-3 rounded-lg text-sm text-black"
                        >
                            {t('query_helper_cancel')}
                        </button>
                        <button
                            onClick={generateQuery}
                            disabled={isGenerating}
                            className={`btn-2025 btn-primary-2025 btn-magnetic-2025 flex-1 py-2 px-3 rounded-lg text-sm ${isGenerating ? 'btn-loading-2025' : ''} disabled:opacity-50`}
                        >
                            {isGenerating ? (
                                <div className="flex items-center justify-center gap-1">
                                    <div className="animate-spin w-3 h-3 border border-white border-t-transparent rounded-full"></div>
                                    {t('query_helper_generating')}
                                </div>
                            ) : (
                                t('query_helper_generate')
                            )}
                        </button>
                    </div>
                </div>
            ) : (
                <button
                    onClick={() => setShowHelper(true)}
                    className="btn-2025 btn-warning-2025 btn-neon-2025 btn-magnetic-2025 w-full py-2 px-4 rounded-lg text-sm shadow-md"
                >
                    {t('step2_helper_button')}
                </button>
            )}
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg p-3 shadow-md glass-effect">
                <div className="flex items-center gap-2 mb-2">
                    <div className="text-base">✏️</div>
                    <label className="text-base font-semibold text-black dark:text-slate-300">Tell us what happened:</label>
                </div>
                <textarea
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full h-24 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg p-2 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none smooth-transition text-sm"
                    placeholder="Type here what you want to check with your insurance..."
                />
            </div>
            <button
                onClick={() => onAdjudicate(query)}
                className="btn-2025 btn-success-2025 btn-magnetic-2025 w-full py-2 px-4 rounded-lg text-sm shadow-md"
            >
                {t('step2_adjudicate_button')}
            </button>
            <button
                onClick={onBack}
                className="btn-2025 btn-glass-2025 btn-magnetic-2025 w-full text-sm font-medium py-1 text-black"
            >
                {t('step2_back_button')}
            </button>
        </div>
    );
};

const NavBar = ({ apiConnectionStatus, onLogout }) => {
    const { t, theme, toggleTheme, setLanguage, language } = useContext(AppContext);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const languages = ['en', 'hi', 'kn'];

    const getConnectionStatusIcon = () => {
        switch (apiConnectionStatus) {
            case 'connected': return '🟢';
            case 'disconnected': return '🔴';
            default: return '🟡';
        }
    };
    const getConnectionStatusText = () => {
        switch (apiConnectionStatus) {
            case 'connected': return 'AI Connected';
            case 'disconnected': return 'AI Disconnected';
            default: return 'AI Connecting...';
        }
    };

    return (
        <nav className="fixed top-0 left-0 right-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-b border-blue-200 dark:border-blue-700 shadow-md">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex-shrink-0 flex items-center gap-2">
                        <div className="text-xl">🛡️</div>
                        <span className="text-lg font-semibold text-slate-800 dark:text-white">{t('header_title')}</span>
                    </div>
                    <div className="flex items-center gap-3 relative">
                        <div className="flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400">
                            <span>{getConnectionStatusIcon()}</span>
                            <span>{getConnectionStatusText()}</span>
                        </div>
                        <button
                            onClick={toggleTheme}
                            className="btn-2025 nav-btn-2025 btn-magnetic-2025 text-black h-8 w-8 flex items-center justify-center rounded-lg text-base transition-transform duration-300 hover:scale-110"
                        >
                            {theme === 'dark' ? '🌙' : '☀️'}
                        </button>
                        <div className="relative">
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setDropdownOpen(!dropdownOpen);
                                }}
                                className="btn-2025 nav-btn-2025 btn-magnetic-2025 text-black h-8 px-2 flex items-center justify-center rounded-lg font-semibold text-sm transition-transform duration-300 hover:scale-105"
                            >
                                🌍 {translations[language].lang_name}
                            </button>
                            {dropdownOpen && (
                                <div
                                    role="menu"
                                    aria-label="Language selector"
                                    className="absolute right-0 mt-2 w-44 min-w-max bg-white/90 dark:bg-slate-800/90 backdrop-blur-md border border-slate-300 dark:border-slate-700 rounded-xl shadow-2xl z-50 animate-fade-slide"
                                >
                                    {languages.map((lang) => (
                                        <button
                                            key={lang}
                                            onClick={() => {
                                                setLanguage(lang);
                                                setDropdownOpen(false);
                                            }}
                                            type="button"
                                            role="menuitem"
                                            className="flex items-center gap-3 w-full px-4 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100/60 dark:hover:bg-slate-700/50 hover:text-blue-700 dark:hover:text-blue-300 active:scale-[0.98] focus:outline-none"
                                        >
                                            <span className="text-lg">
                                                {{ en: "🇬🇧", hi: "🇮🇳", kn: "🌾" }[lang]}
                                            </span>
                                            <span>{translations[lang]?.lang_name}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                        <button
                            onClick={onLogout}
                            className="btn-2025 nav-btn-2025 btn-magnetic-2025 text-black h-8 px-3 flex items-center justify-center rounded-lg font-semibold text-sm transition-transform duration-300 hover:scale-105"
                            title="Logout"
                        >
                            🚪 Logout
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

// --- Combined Login/Signup Component ---
const LoginSignupPage = ({ onLogin }) => {
    const [activeTab, setActiveTab] = useState('login');
    const [loginForm, setLoginForm] = useState({ username: '', password: '' });
    const [signupForm, setSignupForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setSuccess('');

        setTimeout(() => {
            if (loginForm.username === 'Bitsync_4' && loginForm.password === '11012005') {
                onLogin();
            } else {
                setError('Invalid username or password. Please try again.');
            }
            setIsLoading(false);
        }, 800);
    };

    const handleSignup = (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setSuccess('');

        setTimeout(() => {
            if (signupForm.password !== signupForm.confirmPassword) {
                setError('Passwords do not match.');
                setIsLoading(false);
                return;
            }
            if (signupForm.password.length < 6) {
                setError('Password must be at least 6 characters long.');
                setIsLoading(false);
                return;
            }
            
            // Simulate successful signup
            setSuccess('Account created successfully! You can now login.');
            setSignupForm({ username: '', email: '', password: '', confirmPassword: '' });
            setTimeout(() => {
                setActiveTab('login');
                setSuccess('');
            }, 2000);
            setIsLoading(false);
        }, 800);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
            <QuantumParticleSwarm />
            
            <div className="relative z-10 w-full max-w-md">
                <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8 shadow-2xl">
                    <div className="text-center mb-8">
                        <div className="text-6xl mb-4">🛡️</div>
                        <h1 className="text-3xl font-bold text-white mb-2">Smart Insurance</h1>
                        <p className="text-blue-200">Secure Access Portal</p>
                    </div>

                    {/* Tab Navigation */}
                    <div className="flex mb-6 bg-white/5 rounded-lg p-1">
                        <button
                            onClick={() => setActiveTab('login')}
                            className={`flex-1 py-2 px-4 rounded-md text-sm font-semibold transition-all duration-200 ${
                                activeTab === 'login'
                                    ? 'bg-blue-500 text-white shadow-lg'
                                    : 'text-blue-200 hover:text-white'
                            }`}
                        >
                            Login
                        </button>
                        <button
                            onClick={() => setActiveTab('signup')}
                            className={`flex-1 py-2 px-4 rounded-md text-sm font-semibold transition-all duration-200 ${
                                activeTab === 'signup'
                                    ? 'bg-purple-500 text-white shadow-lg'
                                    : 'text-blue-200 hover:text-white'
                            }`}
                        >
                            Sign Up
                        </button>
                    </div>

                    {/* Login Form */}
                    {activeTab === 'login' && (
                        <form onSubmit={handleLogin} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-blue-200 mb-2">
                                    Username
                                </label>
                                <input
                                    type="text"
                                    value={loginForm.username}
                                    onChange={(e) => setLoginForm({...loginForm, username: e.target.value})}
                                    className="w-full px-4 py-3 bg-white/10 border border-white/30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200"
                                    placeholder="Enter your username"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-blue-200 mb-2">
                                    Password
                                </label>
                                <input
                                    type="password"
                                    value={loginForm.password}
                                    onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                                    className="w-full px-4 py-3 bg-white/10 border border-white/30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200"
                                    placeholder="Enter your password"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className={`w-full py-3 px-6 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg shadow-lg hover:from-blue-600 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-transparent transition-all duration-200 transform hover:scale-[1.02] ${
                                    isLoading ? 'opacity-70 cursor-not-allowed' : ''
                                }`}
                            >
                                {isLoading ? (
                                    <div className="flex items-center justify-center gap-2">
                                        <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                                        <span>Authenticating...</span>
                                    </div>
                                ) : (
                                    'Sign In'
                                )}
                            </button>
                        </form>
                    )}

                    {/* Signup Form */}
                    {activeTab === 'signup' && (
                        <form onSubmit={handleSignup} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-blue-200 mb-2">
                                    Username
                                </label>
                                <input
                                    type="text"
                                    value={signupForm.username}
                                    onChange={(e) => setSignupForm({...signupForm, username: e.target.value})}
                                    className="w-full px-4 py-3 bg-white/10 border border-white/30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all duration-200"
                                    placeholder="Choose a username"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-blue-200 mb-2">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    value={signupForm.email}
                                    onChange={(e) => setSignupForm({...signupForm, email: e.target.value})}
                                    className="w-full px-4 py-3 bg-white/10 border border-white/30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all duration-200"
                                    placeholder="Enter your email"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-blue-200 mb-2">
                                    Password
                                </label>
                                <input
                                    type="password"
                                    value={signupForm.password}
                                    onChange={(e) => setSignupForm({...signupForm, password: e.target.value})}
                                    className="w-full px-4 py-3 bg-white/10 border border-white/30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all duration-200"
                                    placeholder="Create a password"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-blue-200 mb-2">
                                    Confirm Password
                                </label>
                                <input
                                    type="password"
                                    value={signupForm.confirmPassword}
                                    onChange={(e) => setSignupForm({...signupForm, confirmPassword: e.target.value})}
                                    className="w-full px-4 py-3 bg-white/10 border border-white/30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all duration-200"
                                    placeholder="Confirm your password"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className={`w-full py-3 px-6 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:from-purple-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2 focus:ring-offset-transparent transition-all duration-200 transform hover:scale-[1.02] ${
                                    isLoading ? 'opacity-70 cursor-not-allowed' : ''
                                }`}
                            >
                                {isLoading ? (
                                    <div className="flex items-center justify-center gap-2">
                                        <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                                        <span>Creating Account...</span>
                                    </div>
                                ) : (
                                    'Create Account'
                                )}
                            </button>
                        </form>
                    )}

                    {/* Error/Success Messages */}
                    {error && (
                        <div className="mt-4 bg-red-500/20 border border-red-400 rounded-lg p-3 animate-shake">
                            <p className="text-red-200 text-sm text-center">{error}</p>
                        </div>
                    )}

                    {success && (
                        <div className="mt-4 bg-green-500/20 border border-green-400 rounded-lg p-3 animate-bounce">
                            <p className="text-green-200 text-sm text-center">{success}</p>
                        </div>
                    )}

                    <div className="mt-8 text-center">
                        <p className="text-blue-200 text-xs">
                            🔒 Secure access to your insurance dashboard
                        </p>
                    </div>
                </div>

                {/* Demo credentials hint */}
                <div className="mt-6 bg-yellow-500/20 border border-yellow-400 rounded-lg p-3">
                    <p className="text-yellow-200 text-xs text-center">
                        <strong>Demo Login:</strong><br />
                        Username: Bitsync_4<br />
                        Password: 11012005
                    </p>
                </div>
            </div>
        </div>
    );
};

export default function App() {
    const [isAuthenticated, setIsAuthenticated] = useState(() => {
        // Check localStorage for login state only if it exists
        return localStorage.getItem('smartInsurance_isLoggedIn') === 'true';
    });
    const [theme, setTheme] = useState('dark');
    const [language, setLanguage] = useState('en');
    const [currentStep, setCurrentStep] = useState(1);
    const [policyContext, setPolicyContext] = useState('');
    const [query, setQuery] = useState("I am 65 years old and live in Delhi. I had heart surgery last month. I have had my insurance policy for 2 years. Will my surgery be covered?");
    const [response, setResponse] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [files, setFiles] = useState([]);
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
    const [apiConnectionStatus, setApiConnectionStatus] = useState('unknown');

    const t = (key) => translations[language][key] || key;

    const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');

    const handleLogin = () => {
        setIsAuthenticated(true);
        localStorage.setItem('smartInsurance_isLoggedIn', 'true');
    };

    const handleLogout = () => {
        setIsAuthenticated(false);
        localStorage.removeItem('smartInsurance_isLoggedIn');
        // Reset app state on logout
        setCurrentStep(1);
        setPolicyContext('');
        setResponse(null);
        setError(null);
        setFiles([]);
        setIsSidebarCollapsed(true);
    };

    // Combined layout with login and main app

    useEffect(() => {
        document.documentElement.className = theme;
    }, [theme]);

    // Clear authentication on new session (first visit)
    useEffect(() => {
        // Check if this is a new session (no session storage item)
        if (!sessionStorage.getItem('smartInsurance_sessionStarted')) {
            // This is a new session, clear any persistent login
            localStorage.removeItem('smartInsurance_isLoggedIn');
            setIsAuthenticated(false);
            // Mark that session has started
            sessionStorage.setItem('smartInsurance_sessionStarted', 'true');
        }
    }, []);

    // Test API connection
    const testApiConnection = async () => {
        if (!API_KEY || API_KEY.length < 30) {
            setApiConnectionStatus('disconnected');
            return false;
        }
        try {
            const testPayload = {
                contents: [{ role: "user", parts: [{ text: "Say 'Hello'" }] }],
                generationConfig: { temperature: 0.1, maxOutputTokens: 10 }
            };
            const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${API_KEY}`;
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(testPayload)
            });
            if (response.ok) {
                setApiConnectionStatus('connected');
                return true;
            } else {
                setApiConnectionStatus('disconnected');
                return false;
            }
        } catch (error) {
            setApiConnectionStatus('disconnected');
            return false;
        }
    };

    useEffect(() => {
        if (API_KEY && API_KEY !== "" && API_KEY !== "YOUR_GEMINI_API_KEY") {
            testApiConnection();
        }
    }, []);

    const retryApiCall = async (apiCallFunction, maxRetries = 3, delay = 1000) => {
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                return await apiCallFunction();
            } catch (error) {
                if (attempt === maxRetries) throw error;
                const waitTime = delay * Math.pow(2, attempt - 1);
                await new Promise(resolve => setTimeout(resolve, waitTime));
            }
        }
    };

    const makeGeminiApiCall = async (payload, purpose = "API call") => {
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${API_KEY}`;
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!response.ok) {
            const errorText = await response.text();
            const error = new Error(`API Error: ${response.status} - ${errorText}`);
            error.response = response;
            throw error;
        }
        const result = await response.json();
        if (result.candidates && result.candidates[0]?.content?.parts?.[0]) {
            return result.candidates[0].content.parts[0].text;
        } else {
            throw new Error(`Invalid response structure from API`);
        }
    };

    const handleApiError = (error, response) => {
        if (!API_KEY) return t('error_api_key');
        if (response?.status === 401) return t('error_api_key');
        if (response?.status === 429) return t('error_api_quota');
        if (error.message.includes('fetch')) return t('error_api_connection');
        return t('error_adjudication_failed');
    };

    const handleContextReady = (context) => {
        setPolicyContext(context);
        setCurrentStep(2);
    };

    const getAiDecision = async (userQuery) => {
        if (!userQuery.trim()) { setError(t('error_query_empty')); return; }
        if (!policyContext.trim()) { setError(t('error_no_docs')); return; }
        setIsLoading(true); setError(null); setResponse(null); setCurrentStep(3);
        const masterPrompt = `You are an expert Insurance Claims Adjudicator. Analyze the provided insurance policy clauses and the user's query to determine claim eligibility. Respond in JSON format with these keys:
- claim_status: APPROVED, REJECTED, or PENDING
- key_findings: array of key policy findings
- coverage_summary: string, 1-2 sentences on coverage
- financial_breakdown: array of financial details
- next_steps: array of recommended actions
- parsed_entities: object with age, procedure, location, policy_duration
- justification: object with reasoning and source_clause

User Query: ${query}
Policy Context: ${policyContext}`;
        try {
            const payload = { contents: [{ role: "user", parts: [{ text: masterPrompt }] }], generationConfig: { temperature: 0.3, maxOutputTokens: 2000 } };
            const resultText = await retryApiCall(() => makeGeminiApiCall(payload, "decision generation"), 3, 2000);
            const cleanedJsonText = resultText.replace(/```json/g, '').replace(/```/g, '').trim();
            const parsedResponse = JSON.parse(cleanedJsonText);
            setResponse(parsedResponse);
        } catch (e) {
            console.error('Decision generation error:', e);
            const errorMessage = handleApiError(e, e.response);
            setError(errorMessage);
            setResponse(null);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AppContext.Provider value={{ t, language, theme, toggleTheme, setLanguage }}>
            <div className={`${theme} font-sans antialiased`}>
                <div className="bg-white dark:bg-slate-900 min-h-screen">
                    <QuantumParticleSwarm />
                    
                    {/* Combined Layout */}
                    {!isAuthenticated ? (
                        <LoginSignupPage onLogin={handleLogin} />
                    ) : (
                        /* Main App - Full Screen when authenticated */
                        <>
                            <NavBar apiConnectionStatus={apiConnectionStatus} onLogout={handleLogout} />
                            <Sidebar
                                currentStep={currentStep}
                                setCurrentStep={setCurrentStep}
                                files={files}
                                policyContext={policyContext}
                                isCollapsed={isSidebarCollapsed}
                                setIsCollapsed={setIsSidebarCollapsed}
                                apiConnectionStatus={apiConnectionStatus}
                            />
                            <main className={`relative z-10 min-h-screen transition-all duration-300 ${isSidebarCollapsed ? 'ml-0' : 'ml-72'}`}>
                                <div className="flex items-center justify-center min-h-screen p-3 sm:p-4 pt-20">
                                    <div className="w-full max-w-4xl mx-auto">
                                        <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-md border border-white/50 dark:border-slate-700/50 rounded-2xl p-4 sm:p-6 lg:p-8 shadow-xl shadow-blue-500/10 glass-effect animate-fade-in">
                                            {currentStep === 1 && <KnowledgeBaseManager onProcessingComplete={handleContextReady} onFilesChange={setFiles} />}
                                            {currentStep === 2 && <QueryEngine onAdjudicate={getAiDecision} onBack={() => setCurrentStep(1)} setQuery={setQuery} query={query} />}
                                            {currentStep === 3 && (
                                                <div className="animate-fade-in">
                                                    <div className="text-center bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-3 rounded-lg mb-4">
                                                        <div className="bg-purple-500 text-white w-8 h-8 rounded-full mx-auto flex items-center justify-center text-sm font-bold mb-2 shadow-md">3</div>
                                                        <h2 className="text-lg font-bold text-black dark:text-white mb-1">{t('step3_title')}</h2>
                                                        <p className="text-sm text-gray-900 dark:text-slate-300">{t('step3_subtitle')}</p>
                                                    </div>
                                                    {isLoading && <AiThinkingAnimation text={t('ai_thinking_text')} />}
                                                    {error && (
                                                        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 p-3 rounded-lg text-center">
                                                            <div className="text-2xl mb-2">⚠️</div>
                                                            <p className="text-red-700 dark:text-red-300 text-base font-semibold">{error}</p>
                                                        </div>
                                                    )}
                                                    {response && !isLoading && <DecisionDisplay data={response} />}
                                                    <button
                                                        onClick={() => { setCurrentStep(2); setResponse(null); setError(null); }}
                                                        className="w-full text-black dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition mt-4 text-sm font-medium py-1"
                                                    >
                                                        {t('step3_back_button')}
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                        <footer className="text-center mt-4">
                                            <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-lg p-2 sm:p-3 shadow-md glass-effect hover-lift">
                                                <div className="text-lg mb-1">💡</div>
                                                <p className="text-black dark:text-slate-400 text-xs sm:text-sm font-medium">{t('footer_text')}</p>
                                            </div>
                                        </footer>
                                    </div>
                                </div>
                            </main>
                        </>
                    )}
                </div>
            </div>
        </AppContext.Provider>
    );
}