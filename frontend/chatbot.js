// ==========================================
// 1. HTML ELEMENTS
// ==========================================

const authView = document.getElementById("auth-view");
const chatView = document.getElementById("chat-view");
const headerActions = document.getElementById("header-actions");
const userName = document.getElementById("user-name");
const userAvatar = document.getElementById("user-avatar");
const newChatBtn = document.getElementById("new-chat-btn");
const logoutBtn = document.getElementById("logout-btn");
const themeBtn = document.getElementById("theme-btn");

const appBody = document.getElementById("app-body");
const sidebarNewBtn = document.getElementById("sidebar-new-chat");

const historyBtn = document.getElementById("history-btn");
const historyPanel = document.getElementById("history-panel");
const historyOverlay = document.getElementById("history-overlay");
const historyList = document.getElementById("history-list");
const historyClose = document.getElementById("history-close");

const guestActions = document.getElementById("guest-actions");
const guestLogin = document.getElementById("guest-login");
const guestSignup = document.getElementById("guest-signup");

const authOverlay = document.getElementById("auth-overlay");
const authClose = document.getElementById("auth-close");
const authTitle = document.getElementById("auth-title");
const authSub = document.getElementById("auth-sub");
const authUsername = document.getElementById("auth-username");
const authEmail = document.getElementById("auth-email");
const authCode = document.getElementById("auth-code");
const authPassword = document.getElementById("auth-password");
const authConfirm = document.getElementById("auth-confirm");
const authEye = document.getElementById("auth-eye");
const emailGroup = document.getElementById("email-group");
const codeGroup = document.getElementById("code-group");
const passwordGroup = document.getElementById("password-group");
const confirmGroup = document.getElementById("confirm-group");
const forgotLink = document.getElementById("forgot-link");
const resendLink = document.getElementById("resend-link");
const authError = document.getElementById("auth-error");
const authInfo = document.getElementById("auth-info");
const authSubmit = document.getElementById("auth-submit");
const authSwitchText = document.getElementById("auth-switch-text");
const authSwitchLink = document.getElementById("auth-switch-link");
const bdWelcome = document.getElementById("bd-welcome");
const bdComposer = document.getElementById("bd-composer");

const chatBox = document.getElementById("chat-box");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const scrollDownBtn = document.getElementById("scroll-down");

let token = localStorage.getItem("token");
let sessionId = null;
let mode = "login";     // "login", "register", "forgot" or "reset"

// All icons come from the sprite at the top of chatbot.html
function icon(name, size) {
    const s = size || 18;
    return '<svg class="icon" width="' + s + '" height="' + s + '" aria-hidden="true">' +
        '<use href="#i-' + name + '"></use></svg>';
}

// Cards shown on the welcome screen (edit the text to match your tools)
const SUGGESTIONS = [
    { icon: "building",    tone: "teal",   title: "Signitives",       text: "What services does Signitives offer?" },
    { icon: "trending-up", tone: "green",  title: "Live stock price", text: "What is the Reliance share price?" },
    { icon: "globe",       tone: "sky",    title: "Latest news",      text: "Give me the latest technology news" },
    { icon: "scale",       tone: "violet", title: "LawVyn",           text: "Tell me about LawVyn and its features" }
];


// ==========================================
// 2. SHOW LOGIN OR CHAT
// ==========================================

function showAuth() {
    authView.classList.remove("hidden");
    chatView.classList.add("hidden");
    headerActions.classList.add("hidden");
    historyBtn.classList.add("hidden");
    historyPanel.classList.add("hidden");
    historyOverlay.classList.add("hidden");
    guestActions.classList.remove("hidden");
    setSidebar(false, false);
    openAuthModal();
}

function showChat() {
    const name = localStorage.getItem("username") || "";
    authView.classList.add("hidden");
    chatView.classList.remove("hidden");
    headerActions.classList.remove("hidden");
    guestActions.classList.add("hidden");
    historyBtn.classList.remove("hidden");
    historyPanel.classList.remove("hidden");
    historyOverlay.classList.remove("hidden");
    userName.textContent = name;
    userAvatar.textContent = name ? name.charAt(0).toUpperCase() : "?";
    applyDefaultSidebar();
}

function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    token = null;
    sessionId = null;
    chatBox.innerHTML = "";
    historyList.innerHTML = "";
    setMode("login");
    showAuth();
}

logoutBtn.addEventListener("click", logout);


// ==========================================
// 2b. LIGHT / DARK THEME
// ==========================================

themeBtn.addEventListener("click", function () {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
        localStorage.setItem("theme", next);
    } catch (error) {
        console.error("Could not save theme:", error);
    }
});


// ==========================================
// 3. LOGIN POP-UP: log in, sign up, forgot password, reset password
// ==========================================

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MODES = {
    login: {
        title: "Log in",
        sub: "Welcome back! Enter your details to continue.",
        button: "Continue",
        user: "Username",
        switchText: "Don't have an account?",
        switchLink: "Sign up",
        switchTo: "register"
    },
    register: {
        title: "Create your account",
        sub: "Sign up to start chatting with MK AI.",
        button: "Create account",
        user: "Username",
        switchText: "Already have an account?",
        switchLink: "Log in",
        switchTo: "login"
    },
    forgot: {
        title: "Reset your password",
        sub: "Enter your username or email and we will send you a 6-digit reset code.",
        button: "Send reset code",
        user: "Username or email",
        switchText: "Remembered it?",
        switchLink: "Back to log in",
        switchTo: "login"
    },
    reset: {
        title: "Enter your code",
        sub: "Type the 6-digit code we sent, then choose a new password.",
        button: "Reset password",
        user: "Username or email",
        switchText: "Remembered it?",
        switchLink: "Back to log in",
        switchTo: "login"
    }
};

function setMessages(error, info) {
    authError.textContent = error || "";
    authInfo.textContent = info || "";
}

function setPasswordVisible(visible) {
    const type = visible ? "text" : "password";
    authPassword.type = type;
    authConfirm.type = type;
    authEye.innerHTML = icon(visible ? "eye-off" : "eye", 20);
    authEye.setAttribute("aria-label", visible ? "Hide password" : "Show password");
    authEye.title = visible ? "Hide password" : "Show password";
}

function setMode(newMode) {
    mode = newMode;
    const cfg = MODES[mode];

    authTitle.textContent = cfg.title;
    authSub.textContent = cfg.sub;
    authSubmit.textContent = cfg.button;
    authSwitchText.textContent = cfg.switchText;
    authSwitchLink.textContent = cfg.switchLink;

    authUsername.placeholder = cfg.user;
    authUsername.setAttribute("aria-label", cfg.user);

    // which fields show in which mode
    emailGroup.classList.toggle("hidden", mode !== "register");
    codeGroup.classList.toggle("hidden", mode !== "reset");
    passwordGroup.classList.toggle("hidden", mode === "forgot");
    confirmGroup.classList.toggle("hidden", mode !== "register" && mode !== "reset");
    forgotLink.classList.toggle("hidden", mode !== "login");
    resendLink.classList.toggle("hidden", mode !== "reset");

    const isReset = mode === "reset";
    authPassword.placeholder = isReset ? "New password" : "Password";
    authPassword.setAttribute("aria-label", authPassword.placeholder);
    authConfirm.placeholder = isReset ? "Confirm new password" : "Confirm password";
    authConfirm.setAttribute("aria-label", authConfirm.placeholder);
    authPassword.autocomplete = (mode === "login") ? "current-password" : "new-password";

    authPassword.value = "";
    authConfirm.value = "";
    authCode.value = "";
    setPasswordVisible(false);
    setMessages("", "");
}

function openAuthModal(startMode) {
    if (startMode) {
        setMode(startMode);
    }
    authOverlay.classList.remove("closed");
    setTimeout(() => authUsername.focus(), 50);
}

function closeAuthModal() {
    authOverlay.classList.add("closed");
}

authClose.addEventListener("click", closeAuthModal);
authOverlay.addEventListener("click", function (event) {
    if (event.target === authOverlay) {
        closeAuthModal();
    }
});

guestLogin.addEventListener("click", () => openAuthModal("login"));
guestSignup.addEventListener("click", () => openAuthModal("register"));
bdComposer.addEventListener("click", () => openAuthModal("login"));

authSwitchLink.addEventListener("click", function (event) {
    event.preventDefault();
    setMode(MODES[mode].switchTo);
});

forgotLink.addEventListener("click", function (event) {
    event.preventDefault();
    const typed = authUsername.value;
    setMode("forgot");
    authUsername.value = typed;
    authUsername.focus();
});

authEye.addEventListener("click", function () {
    setPasswordVisible(authPassword.type === "password");
});

async function postJson(path, body) {
    const res = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    });
    let data = {};
    try {
        data = await res.json();
    } catch (error) {
        data = {};
    }
    return { ok: res.ok, data };
}

function errorText(data, fallback) {
    return typeof data.detail === "string" ? data.detail : fallback;
}

// step 1 of "forgot password": ask the server to send a code
async function requestResetCode(isResend) {
    const identifier = authUsername.value.trim();
    if (!identifier) {
        setMessages("Enter your username or email.", "");
        return;
    }

    authSubmit.disabled = true;
    try {
        const { ok, data } = await postJson("/auth/forgot-password", { identifier });
        if (!ok) {
            setMessages(errorText(data, "Could not send the code. Please try again."), "");
            return;
        }

        const note = data.delivery === "console"
            ? "Email is not set up on this server yet, so the code was printed in the server terminal (testing mode)."
            : "If that account exists, we sent a 6-digit code. It is valid for 15 minutes.";

        if (!isResend) {
            setMode("reset");
        }
        setMessages("", isResend ? "A new code was requested. " + note : note);
        authCode.focus();

    } catch (error) {
        setMessages("Could not reach the server.", "");
    } finally {
        authSubmit.disabled = false;
    }
}

// step 2: code + new password
async function submitReset() {
    const identifier = authUsername.value.trim();
    const code = authCode.value.trim();
    const password = authPassword.value;

    if (!identifier) {
        setMessages("Enter your username or email.", "");
        return;
    }
    if (!/^\d{6}$/.test(code)) {
        setMessages("Enter the 6-digit code from your email.", "");
        return;
    }
    if (password.length < 6) {
        setMessages("Password must be at least 6 characters.", "");
        return;
    }
    if (password !== authConfirm.value) {
        setMessages("Passwords do not match.", "");
        return;
    }

    authSubmit.disabled = true;
    try {
        const { ok, data } = await postJson("/auth/reset-password", {
            identifier, code, new_password: password
        });
        if (!ok) {
            setMessages(errorText(data, "Could not reset the password."), "");
            return;
        }

        setMode("login");
        setMessages("", "Password updated. Please log in with your new password.");
        authPassword.focus();

    } catch (error) {
        setMessages("Could not reach the server.", "");
    } finally {
        authSubmit.disabled = false;
    }
}

// log in or sign up
async function submitLoginOrRegister() {
    const username = authUsername.value.trim();
    const password = authPassword.value;
    const email = authEmail.value.trim();

    if (username.length < 3) {
        setMessages("Username must be at least 3 characters.", "");
        return;
    }
    if (!/^[A-Za-z0-9_.-]+$/.test(username)) {
        setMessages("Username can use letters, numbers, . _ and - only.", "");
        return;
    }
    if (mode === "register" && !EMAIL_PATTERN.test(email)) {
        setMessages("Enter a valid email address.", "");
        return;
    }
    if (password.length < 6) {
        setMessages("Password must be at least 6 characters.", "");
        return;
    }
    if (mode === "register" && password !== authConfirm.value) {
        setMessages("Passwords do not match.", "");
        return;
    }

    authSubmit.disabled = true;

    try {
        const payload = mode === "register"
            ? { username, email, password }
            : { username, password };
        const { ok, data } = await postJson("/auth/" + mode, payload);

        if (!ok) {
            setMessages(errorText(data, "Please check your username and password."), "");
            return;
        }

        token = data.token;
        localStorage.setItem("token", data.token);
        localStorage.setItem("username", data.username);

        authUsername.value = "";
        authEmail.value = "";
        authPassword.value = "";
        authConfirm.value = "";

        closeAuthModal();
        showChat();
        await loadLatestChat();

    } catch (error) {
        setMessages("Could not reach the server.", "");
    } finally {
        authSubmit.disabled = false;
    }
}

async function submitAuth() {
    if (authSubmit.disabled) {
        return;
    }
    setMessages("", "");

    if (mode === "forgot") {
        await requestResetCode(false);
    } else if (mode === "reset") {
        await submitReset();
    } else {
        await submitLoginOrRegister();
    }
}

authSubmit.addEventListener("click", submitAuth);

resendLink.addEventListener("click", function (event) {
    event.preventDefault();
    requestResetCode(true);
});

[authUsername, authEmail, authCode, authPassword, authConfirm].forEach(input => {
    input.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            submitAuth();
        }
    });
});

// only digits in the code box
authCode.addEventListener("input", function () {
    authCode.value = authCode.value.replace(/\D/g, "").slice(0, 6);
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !authOverlay.classList.contains("closed")) {
        closeAuthModal();
    }
});


// ==========================================
// 4. API HELPER (adds the JWT token)
// ==========================================

async function api(path, options = {}) {
    const res = await fetch(path, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token,
            ...(options.headers || {})
        }
    });

    if (res.status === 401) {
        logout();
        authError.textContent = "Session expired. Please log in again.";
        throw new Error("Session expired. Please log in again.");
    }
    return res;
}


// ==========================================
// 5. FORMAT MESSAGES (small markdown renderer)
//    supports: **bold**, *italic*, `code`, ``` code blocks ```,
//    # headings, - lists, 1. lists, | tables |, [links](https://...)
// ==========================================

function escapeHtml(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function inlineFormat(text) {
    let t = escapeHtml(text);
    t = t.replace(/`([^`]+)`/g, "<code>$1</code>");
    t = t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    t = t.replace(/(^|[^*])\*([^*\s][^*]*)\*(?!\*)/g, "$1<em>$2</em>");
    t = t.replace(
        /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
        '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
    );
    t = t.replace(
        /(^|[\s(])(https?:\/\/[^\s<)]+)/g,
        '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>'
    );
    return t;
}

function splitTableRow(row) {
    return row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map(c => c.trim());
}

function renderTable(rows) {
    const header = splitTableRow(rows[0]);
    const body = rows.slice(2).map(splitTableRow);

    let html = '<div class="table-wrap"><table><thead><tr>';
    header.forEach(h => { html += "<th>" + inlineFormat(h) + "</th>"; });
    html += "</tr></thead><tbody>";
    body.forEach(cells => {
        html += "<tr>";
        cells.forEach(c => { html += "<td>" + inlineFormat(c) + "</td>"; });
        html += "</tr>";
    });
    html += "</tbody></table></div>";
    return html;
}

function formatBlocks(text) {
    const lines = text.split("\n");
    let html = "";
    let paragraph = [];
    let listType = null;

    const flushParagraph = () => {
        if (paragraph.length) {
            html += "<p>" + paragraph.map(inlineFormat).join("<br>") + "</p>";
            paragraph = [];
        }
    };
    const closeList = () => {
        if (listType) {
            html += "</" + listType + ">";
            listType = null;
        }
    };
    const openList = (type) => {
        if (listType !== type) {
            closeList();
            html += "<" + type + ">";
            listType = type;
        }
    };

    for (let i = 0; i < lines.length; i++) {
        const trimmed = lines[i].trim();

        if (!trimmed) {
            flushParagraph();
            closeList();
            continue;
        }

        // table: a header row followed by a |---|---| separator row
        if (
            trimmed.startsWith("|") &&
            i + 1 < lines.length &&
            lines[i + 1].includes("-") &&
            /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[i + 1])
        ) {
            flushParagraph();
            closeList();
            const rows = [];
            let j = i;
            while (j < lines.length && lines[j].trim().startsWith("|")) {
                rows.push(lines[j]);
                j++;
            }
            html += renderTable(rows);
            i = j - 1;
            continue;
        }

        const heading = trimmed.match(/^#{1,4}\s+(.*)$/);
        if (heading) {
            flushParagraph();
            closeList();
            html += "<h4>" + inlineFormat(heading[1]) + "</h4>";
            continue;
        }

        const bullet = trimmed.match(/^[-*\u2022]\s+(.*)$/);
        if (bullet) {
            flushParagraph();
            openList("ul");
            html += "<li>" + inlineFormat(bullet[1]) + "</li>";
            continue;
        }

        const numbered = trimmed.match(/^\d+[.)]\s+(.*)$/);
        if (numbered) {
            flushParagraph();
            openList("ol");
            html += "<li>" + inlineFormat(numbered[1]) + "</li>";
            continue;
        }

        closeList();
        paragraph.push(trimmed);
    }

    flushParagraph();
    closeList();
    return html;
}

function formatMessage(message) {
    const text = String(message).replace(/\r\n/g, "\n");
    const parts = text.split("```");
    let html = "";

    parts.forEach((part, index) => {
        if (index % 2 === 1) {
            // code block: the first line may be the language name
            const match = part.match(/^([a-zA-Z0-9_+#-]*)\n/);
            const lang = match ? match[1] : "";
            const code = part.replace(/^[a-zA-Z0-9_+#-]*\n/, "").replace(/\n$/, "");
            html += '<div class="code-block"><div class="code-head"><span>' +
                escapeHtml(lang || "code") + '</span>' +
                '<button type="button" class="code-copy">' + icon("copy", 14) + '<span>Copy</span></button></div>' +
                "<pre><code>" + escapeHtml(code) + "</code></pre></div>";
        } else {
            html += formatBlocks(part);
        }
    });

    return html;
}


// ==========================================
// 5b. DISPLAY MESSAGES
// ==========================================

function removeWelcome() {
    const welcome = chatBox.querySelector(".welcome");
    if (welcome) {
        welcome.remove();
    }
}

function createAvatar(isUser) {
    const avatar = document.createElement("div");
    if (isUser) {
        const name = localStorage.getItem("username") || "?";
        avatar.className = "avatar me";
        avatar.textContent = name.charAt(0).toUpperCase();
    } else {
        avatar.className = "avatar";
        avatar.innerHTML = icon("sparkles", 18);
    }
    return avatar;
}

function createSender(text) {
    const sender = document.createElement("div");
    sender.className = "sender";
    sender.textContent = text;
    return sender;
}

// Fold very long messages (for example pasted code) behind "Show more"
function makeCollapsible(bubble, body) {
    bubble.classList.add("collapsed");

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "expand-btn";
    btn.innerHTML = icon("chevron-down", 14) + "<span>Show more</span>";
    btn.addEventListener("click", function () {
        const folded = bubble.classList.toggle("collapsed");
        btn.classList.toggle("open", !folded);
        btn.querySelector("span").textContent = folded ? "Show more" : "Show less";
    });
    body.appendChild(btn);
}

function displayMessage(message, className) {
    removeWelcome();

    const isBot = className === "bot-message";
    const row = document.createElement("div");
    row.className = "msg-row " + (isBot ? "bot" : "user");

    const body = document.createElement("div");
    body.className = "msg-body";

    let bubble;

    if (isBot) {
        bubble = document.createElement("div");
        bubble.className = "message bot-message";
        bubble.innerHTML = formatMessage(message);
        if (/^Error:/i.test(String(message))) {
            bubble.classList.add("is-error");
        }

        const actions = document.createElement("div");
        actions.className = "msg-actions";

        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "copy-btn";
        copyBtn.innerHTML = icon("copy", 14) + "<span>Copy</span>";
        copyBtn.addEventListener("click", async function () {
            try {
                await navigator.clipboard.writeText(String(message));
                copyBtn.innerHTML = icon("check", 14) + "<span>Copied</span>";
                setTimeout(() => {
                    copyBtn.innerHTML = icon("copy", 14) + "<span>Copy</span>";
                }, 1500);
            } catch (error) {
                console.error("Copy failed:", error);
            }
        });

        actions.appendChild(copyBtn);
        body.appendChild(createSender("MK AI"));
        body.appendChild(bubble);
        body.appendChild(actions);
        row.appendChild(createAvatar(false));
        row.appendChild(body);
    } else {
        bubble = document.createElement("div");
        bubble.className = "message user-message";
        bubble.textContent = message;

        body.appendChild(createSender("You"));
        body.appendChild(bubble);
        row.appendChild(body);
        row.appendChild(createAvatar(true));
    }

    chatBox.appendChild(row);

    // measure after it is on the page
    if (!isBot && bubble.scrollHeight > 260) {
        makeCollapsible(bubble, body);
    }

    chatBox.scrollTop = chatBox.scrollHeight;
    return row;
}

function showLoadingMessage() {
    removeWelcome();

    const row = document.createElement("div");
    row.className = "msg-row bot";

    const body = document.createElement("div");
    body.className = "msg-body";
    body.appendChild(createSender("MK AI"));

    const bubble = document.createElement("div");
    bubble.className = "message bot-message";
    bubble.innerHTML = '<div class="typing" aria-label="Thinking"><span></span><span></span><span></span></div>';
    body.appendChild(bubble);

    row.appendChild(createAvatar(false));
    row.appendChild(body);
    chatBox.appendChild(row);
    chatBox.scrollTop = chatBox.scrollHeight;
    return row;
}

function buildWelcome(name, onPick) {
    const welcome = document.createElement("div");
    welcome.className = "welcome";

    const logo = document.createElement("div");
    logo.className = "welcome-logo";
    logo.innerHTML = icon("sparkles", 30);

    const title = document.createElement("h2");
    title.textContent = name ? "Welcome, " + name : "Welcome to MK AI";

    const sub = document.createElement("p");
    sub.textContent = "Your assistant for company information, live market prices and the latest from the web.";

    const chips = document.createElement("div");
    chips.className = "chips";

    SUGGESTIONS.forEach(item => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "chip tone-" + item.tone;

        const tile = document.createElement("span");
        tile.className = "chip-icon";
        tile.innerHTML = icon(item.icon, 22);

        const text = document.createElement("span");
        text.className = "chip-text";
        const chipTitle = document.createElement("strong");
        chipTitle.textContent = item.title;
        const chipQuestion = document.createElement("span");
        chipQuestion.textContent = item.text;
        text.appendChild(chipTitle);
        text.appendChild(chipQuestion);

        const arrow = document.createElement("span");
        arrow.className = "chip-arrow";
        arrow.innerHTML = icon("arrow-up-right", 16);

        chip.appendChild(tile);
        chip.appendChild(text);
        chip.appendChild(arrow);
        chip.addEventListener("click", function () {
            onPick(item.text);
        });
        chips.appendChild(chip);
    });

    welcome.appendChild(logo);
    welcome.appendChild(title);
    welcome.appendChild(sub);
    welcome.appendChild(chips);
    return welcome;
}

function showGreeting() {
    chatBox.innerHTML = "";
    const name = localStorage.getItem("username") || "";
    chatBox.appendChild(buildWelcome(name, function (text) {
        userInput.value = text;
        sendMessage();
    }));
}


// ==========================================
// 6. OPEN A CHAT / START A NEW CHAT
// ==========================================

async function openChat(id) {
    sessionId = id;
    chatBox.innerHTML = "";

    const res = await api("/history/" + encodeURIComponent(id));
    const messages = await res.json();

    if (id !== sessionId) {
        return;     // user switched chats while loading
    }

    if (messages.length === 0) {
        showGreeting();
        return;
    }

    messages.forEach(m => {
        displayMessage(m.content, m.role === "user" ? "user-message" : "bot-message");
    });
}

async function loadLatestChat() {
    const res = await api("/conversations");
    const chats = await res.json();

    if (chats.length === 0) {
        sessionId = crypto.randomUUID();
        showGreeting();
        refreshHistory();
        return;
    }

    await openChat(chats[0].session_id);
    refreshHistory();
}

function startNewChat() {
    sessionId = crypto.randomUUID();
    showGreeting();
    userInput.focus();
    refreshHistory();
}

newChatBtn.addEventListener("click", startNewChat);
sidebarNewBtn.addEventListener("click", function () {
    startNewChat();
    if (!isDesktop()) {
        closeHistory();
    }
});


// ==========================================
// 7. PREVIOUS CHATS SIDEBAR
//    Desktop: docked on the left, open by default, can be hidden.
//    Phone / tablet: slides over the chat.
// ==========================================

const desktopQuery = window.matchMedia("(min-width: 901px)");

function isDesktop() {
    return desktopQuery.matches;
}

function isSidebarOpen() {
    return !appBody.classList.contains("sidebar-closed");
}

function setSidebar(open, remember) {
    appBody.classList.toggle("sidebar-closed", !open);
    document.querySelector(".chat-container").classList.toggle("sidebar-open", open);

    // remember the choice (desktop only) so it is the same next time
    if (remember && isDesktop()) {
        try {
            localStorage.setItem("sidebarOpen", open ? "1" : "0");
        } catch (error) {
            console.error("Could not save sidebar state:", error);
        }
    }
}

function applyDefaultSidebar() {
    const open = isDesktop() && localStorage.getItem("sidebarOpen") !== "0";
    setSidebar(open, false);
    if (open) {
        renderHistory(true);
    }
}

function openHistory() {
    setSidebar(true, true);
    renderHistory(true);
}

function closeHistory() {
    setSidebar(false, true);
}

function toggleHistory() {
    if (isSidebarOpen()) {
        closeHistory();
    } else {
        openHistory();
    }
}

// Re-draw the list (for example after a new chat is saved)
function refreshHistory() {
    if (isSidebarOpen() && !historyPanel.classList.contains("hidden")) {
        renderHistory(false);
    }
}

async function renderHistory(showLoading) {
    if (showLoading) {
        historyList.innerHTML = '<div class="history-empty">Loading...</div>';
    }

    try {
        const res = await api("/conversations");
        const chats = await res.json();

        historyList.innerHTML = "";

        // the chat you are in but have not sent a message to yet
        const saved = chats.some(chat => chat.session_id === sessionId);
        if (sessionId && !saved) {
            const draft = document.createElement("div");
            draft.className = "history-item active";
            const draftIcon = document.createElement("span");
            draftIcon.className = "h-icon";
            draftIcon.innerHTML = icon("message", 16);
            const draftTitle = document.createElement("span");
            draftTitle.className = "h-title";
            draftTitle.textContent = "New chat";
            draft.appendChild(draftIcon);
            draft.appendChild(draftTitle);
            historyList.appendChild(draft);
        }

        if (chats.length === 0 && saved === false && sessionId) {
            return;
        }

        if (chats.length === 0) {
            historyList.innerHTML = '<div class="history-empty">No previous chats yet.</div>';
            return;
        }

        chats.forEach(chat => {
            const item = document.createElement("div");
            item.className = "history-item" + (chat.session_id === sessionId ? " active" : "");

            const itemIcon = document.createElement("span");
            itemIcon.className = "h-icon";
            itemIcon.innerHTML = icon("message", 16);

            const title = document.createElement("span");
            title.className = "h-title";
            title.textContent = chat.title;

            const del = document.createElement("button");
            del.className = "h-delete";
            del.innerHTML = icon("trash", 15);
            del.title = "Delete chat";
            del.setAttribute("aria-label", "Delete chat");
            del.addEventListener("click", function (event) {
                event.stopPropagation();
                deleteChat(chat.session_id);
            });

            item.appendChild(itemIcon);
            item.appendChild(title);
            item.appendChild(del);
            item.addEventListener("click", async function () {
                if (!isDesktop()) {
                    closeHistory();
                }
                if (chat.session_id === sessionId) {
                    return;
                }
                try {
                    await openChat(chat.session_id);
                    renderHistory(false);
                } catch (error) {
                    console.error("Could not open chat:", error);
                }
            });

            historyList.appendChild(item);
        });

    } catch (error) {
        historyList.innerHTML = '<div class="history-empty">Could not load chats.</div>';
        console.error("History error:", error);
    }
}

async function deleteChat(id) {
    if (!confirm("Delete this chat?")) {
        return;
    }

    try {
        await api("/conversations/" + encodeURIComponent(id), { method: "DELETE" });

        if (id === sessionId) {
            startNewChat();
        }
        await renderHistory(false);

    } catch (error) {
        console.error("Delete failed:", error);
    }
}

historyBtn.addEventListener("click", toggleHistory);
historyClose.addEventListener("click", closeHistory);
historyOverlay.addEventListener("click", closeHistory);

// Esc closes the sidebar when it is sliding over the chat (phone / tablet)
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !isDesktop()) {
        closeHistory();
    }
});

// Screen size changed (for example rotating a tablet): pick the right mode
desktopQuery.addEventListener("change", function () {
    if (!chatView.classList.contains("hidden")) {
        applyDefaultSidebar();
    }
});


// ==========================================
// 8. SEND MESSAGE
// ==========================================

function autosizeInput() {
    userInput.style.height = "auto";
    userInput.style.height = Math.min(userInput.scrollHeight, 160) + "px";
}

async function sendMessage() {
    const message = userInput.value.trim();

    if (!message || sendBtn.disabled || !sessionId) {
        return;
    }

    displayMessage(message, "user-message");
    userInput.value = "";
    autosizeInput();
    sendBtn.disabled = true;

    const loadingMessage = showLoadingMessage();

    try {
        const response = await api("/chat", {
            method: "POST",
            body: JSON.stringify({
                message: message,
                session_id: sessionId
            })
        });

        const data = await response.json();
        loadingMessage.remove();

        if (!response.ok) {
            throw new Error(data.detail || "Something went wrong");
        }

        displayMessage(data.response, "bot-message");

    } catch (error) {
        loadingMessage.remove();
        if (token) {
            displayMessage("Error: " + error.message, "bot-message");
        }
        console.error("Chat error:", error);

    } finally {
        sendBtn.disabled = false;
        userInput.focus();
        refreshHistory();
    }
}

sendBtn.addEventListener("click", sendMessage);
userInput.addEventListener("input", autosizeInput);

// Enter sends, Shift+Enter adds a new line
userInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        sendMessage();
    }
});


// ==========================================
// 8b. CODE COPY BUTTONS + "JUMP TO LATEST" BUTTON
// ==========================================

chatBox.addEventListener("click", async function (event) {
    const btn = event.target.closest(".code-copy");
    if (!btn) {
        return;
    }

    const code = btn.closest(".code-block").querySelector("code").textContent;
    try {
        await navigator.clipboard.writeText(code);
        btn.innerHTML = icon("check", 14) + "<span>Copied</span>";
        setTimeout(() => {
            btn.innerHTML = icon("copy", 14) + "<span>Copy</span>";
        }, 1500);
    } catch (error) {
        console.error("Copy failed:", error);
    }
});

function updateScrollButton() {
    const distance = chatBox.scrollHeight - chatBox.scrollTop - chatBox.clientHeight;
    scrollDownBtn.classList.toggle("visible", distance > 160);
}

chatBox.addEventListener("scroll", updateScrollButton);
scrollDownBtn.addEventListener("click", function () {
    chatBox.scrollTo({ top: chatBox.scrollHeight, behavior: "smooth" });
});


// The chatbot preview shown behind the login pop-up
bdWelcome.appendChild(buildWelcome("", function () {
    openAuthModal("login");
}));


// ==========================================
// 9. START
// ==========================================

async function start() {
    if (!token) {
        setMode("login");
        showAuth();
        return;
    }

    try {
        const res = await api("/auth/me");
        const data = await res.json();
        localStorage.setItem("username", data.username);

        showChat();
        await loadLatestChat();
    } catch (error) {
        if (token) {
            console.error("Start failed:", error);
            setMode("login");
            showAuth();
            authError.textContent = "Could not reach the server.";
        }
    }
}

start();