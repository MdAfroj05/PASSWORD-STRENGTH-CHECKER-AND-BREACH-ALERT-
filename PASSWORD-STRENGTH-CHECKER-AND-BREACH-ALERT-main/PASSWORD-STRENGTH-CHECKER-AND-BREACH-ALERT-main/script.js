// HTML se elements
const input = document.getElementById('password');
const strengthText = document.getElementById('strength');
const breachText = document.getElementById('breach');
const breachBtn = document.getElementById('breach-btn');

// ---------------------
// 1) Password Strength
// ---------------------
input.addEventListener('input', () => {
    const pwd = input.value;
    let strength = "Very Weak";

    if (pwd.length >= 8) strength = "Weak";
    if (pwd.length >= 8 && /[A-Z]/.test(pwd)) strength = "Medium";
    if (pwd.length >= 10 && /[A-Z]/.test(pwd) && /\d/.test(pwd)) strength = "Strong";
    if (pwd.length >= 12 && /[A-Z]/.test(pwd) && /\d/.test(pwd) && /\W/.test(pwd))
        strength = "Very Strong";

    strengthText.textContent = "Strength: " + strength;
});

// ---------------------
// 2) SHA-1 Hash function
// ---------------------
async function sha1(message) {
    const encoder = new TextEncoder();
    const data = encoder.encode(message);
    const hashBuffer = await crypto.subtle.digest("SHA-1", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray
        .map(b => b.toString(16).padStart(2, "0"))
        .join("");
    return hashHex.toUpperCase();
}

// ---------------------
// 3) Breach check (HaveIBeenPwned style)
// ---------------------
async function checkBreach() {
    const pwd = input.value;

    if (!pwd) {
        breachText.textContent = "Please enter a password first.";
        return;
    }

    breachText.textContent = "Checking breach status...";

    try {
        const hash = await sha1(pwd);
        const prefix = hash.slice(0, 5);
        const suffix = hash.slice(5);

        const res = await fetch("https://api.pwnedpasswords.com/range/" + prefix);
        const text = await res.text();

        const lines = text.split("\n");
        let found = false;
        let count = 0;

        for (const line of lines) {
            const [hashSuffix, cnt] = line.trim().split(":");
            if (hashSuffix === suffix) {
                found = true;
                count = parseInt(cnt);
                break;
            }
        }

        if (found) {
            breachText.textContent = `⚠ This password was seen ${count} times in data breaches. Do NOT use it!`;
        } else {
            breachText.textContent = "✅ This password was NOT found in known breaches. (Still keep it strong!)";
        }
    } catch (err) {
        console.error(err);
        breachText.textContent = "Error while checking breach. Maybe no internet?";
    }
}

// Button click se breach check
breachBtn.addEventListener("click", () => {
    checkBreach();
});


