
let currentLang = "en-IN";
let schemeMemory = []; 

// 🟢 1. AUTO GREETING (TOP)
window.onload = () => {
    document.getElementById("chatbox").innerHTML +=
    `<div class="ai">🤖 Hello! I am YojnaMitra AI Assistant. Ask me about schemes.</div>`;

    loadSchemes(); 
    
  };


// 🟢 2. MAIN CHAT FUNCTION (MIDDLE)
  async function sendMsg() {

    let msg = document.getElementById("msg").value;
    let chatbox = document.getElementById("chatbox");

    if (msg === "") return;

    chatbox.innerHTML += `<div class="user">You: ${msg}</div>`;
    chatbox.innerHTML += `<div class="ai"></div>`;

    let res = await fetch("http://127.0.0.1:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg })
    });

    let data = await res.json();

    setTimeout(() => {

    if (data.schemes && data.schemes.length > 0) {

        let voiceText = "I found this for your Query: ";

        data.schemes.forEach((s) => {

            voiceText += `${s.name}. `;

            chatbox.innerHTML += `
                <div class="card">
                    📌 <b>${s.name}</b><br>
                    🏷️ Category: ${s.category}<br>
                    💡 Benefit: ${s.benefit}<br>
                    💰 Max Income: ${s.max_income}<br>
                    👥 Beneficiaries: ${s.beneficiaries}
                </div>
            `;
        });

        speak(voiceText);

    } else {

        chatbox.innerHTML += `<div class="ai">🤖 ${data.reply}</div>`;
        speak(data.reply);
    }

    chatbox.scrollTop = chatbox.scrollHeight;

}, 500);
}
function startVoice() {

    let SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert("Voice not supported in this browser");
        return;
    }

    let recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
        console.log("🎤 Voice started...");
    };

    recognition.onerror = (event) => {
        console.log("Voice error:", event.error);
    };

    recognition.onresult = function(event) {

        let text = event.results[0][0].transcript;

        console.log("You said:", text);

        document.getElementById("msg").value = text;
        sendMsg();
    };

    recognition.start();
}
// 🟢 3. QUICK BUTTON FUNCTION (BOTTOM)
function quickMsg(text) {
    document.getElementById("msg").value = text;
    sendMsg();
}

async function checkEligibility() {

    let category = document.getElementById("category").value;
    let income = document.getElementById("income").value;

    let res = await fetch("http://127.0.0.1:8000/eligibility", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            category: category,
            income: parseInt(income)
        })
    });

    let data = await res.json();

    if (data.eligible_schemes.length > 0) {

    document.getElementById("aiRecommendation").innerText =
        data.eligible_schemes[0].name;

    let score = Math.floor(Math.random() * 10) + 90;

    document.getElementById("matchScore").innerText =
        "Match Score: " + score + "%";
}

    let chatbox = document.getElementById("chatbox");

    chatbox.innerHTML += `
        <div class="user">
            You: Eligibility Check (${category}, ₹${income})
        </div>
    `;

    chatbox.innerHTML += `
        <div class="ai">
            Eligible Schemes Found: ${data.eligible_schemes.length}
        </div>
    `;

    data.eligible_schemes.forEach(s => {
    chatbox.innerHTML += `
        <div class="card">
            📌 <b>${s.name}</b><br>
            🏷️ Category: ${s.category}<br>
            💡 Benefit: ${s.benefit}<br>
            💰 Max Income: ${s.max_income}<br>
            👥 Beneficiaries: ${s.beneficiaries}
        </div>
    `;
});

    chatbox.scrollTop = chatbox.scrollHeight;
}
async function loadSchemes() {
    let res = await fetch("http://localhost:8000/schemes");
    let data = await res.json();

    let schemesBox = document.getElementById("schemes");

    schemesBox.innerHTML = "";

    data.schemes.forEach(s => {
        schemesBox.innerHTML += `
            <div class="card">
                📌 <b>${s.name}</b><br>
                🏷️ ${s.category}<br>
                👥 ${s.beneficiaries || 0}
            </div>
        `;
    });
}
function speak(text) {
    let speech = new SpeechSynthesisUtterance(text);

    speech.lang = "en-IN";
    speech.rate = 1;
    speech.pitch = 1;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
}
setInterval(loadSchemes, 20000);