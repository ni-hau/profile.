(function () {
    // คีย์สำหรับจัดเก็บข้อมูลผู้ใช้งานใน localStorage และสถานะการปลดล็อกใน sessionStorage
    const USERS_STORAGE_KEY = 'ji_name_ig_users_v2';
    const ACTIVE_USER_KEY = 'ji_active_user_key_v2';
    const SESSION_UNLOCKED_KEY = 'ji_session_unlocked_user_v2';

    // ข้อมูลบัญชี Admin ที่กำหนดไว้
    const ADMIN_NAME_KEY = 'ji';
    const ADMIN_IG_KEY = 'ni.hau.0';

    const authGate = document.getElementById('auth-gate');
    const authCardBox = document.getElementById('auth-card-box');

    const viewRegister = document.getElementById('view-register');
    const viewLoginPin = document.getElementById('view-login-pin');
    const viewForgotPin = document.getElementById('view-forgot-pin');

    const registerForm = document.getElementById('register-form');
    const regNameInput = document.getElementById('reg-name-input');
    const regIgInput = document.getElementById('reg-ig-input');
    const regPinInput = document.getElementById('reg-pin-input');
    const registerError = document.getElementById('register-error');

    const loginNameDisplay = document.getElementById('login-name-display');
    const loginError = document.getElementById('login-error');
    const pinDots = Array.from(document.querySelectorAll('.pin-dot'));

    const forgotForm = document.getElementById('forgot-form');
    const forgotQueryInput = document.getElementById('forgot-query-input');
    const forgotError = document.getElementById('forgot-error');
    const recoveredPinBox = document.getElementById('recovered-pin-box');
    const recoveredNameLabel = document.getElementById('recovered-name-label');
    const recoveredPinValue = document.getElementById('recovered-pin-value');

    const headerNameBadge = document.getElementById('header-name-badge');
    const welcomeUserGreeting = document.getElementById('welcome-user-greeting');
    const btnLockScreen = document.getElementById('btn-lock-screen');
    const searchIgInput = document.getElementById('search-ig-input');
    const igStalkersList = document.getElementById('ig-stalkers-list');

    let enteredPin = '';
    let currentTargetUserKey = null;

    function normalizeNameKey(raw) {
        if (!raw) return '';
        return raw.trim().replace(/\s+/g, ' ').toLowerCase();
    }

    function normalizeIg(raw) {
        if (!raw) return '';
        return raw.trim().replace(/^@+/, '').toLowerCase();
    }

    function formatDisplayIg(raw) {
        const clean = (raw || '').trim().replace(/^@+/, '');
        return clean ? '@' + clean : '-';
    }

    function isAdminUser(userObj) {
        if (!userObj) return false;
        return normalizeNameKey(userObj.name) === ADMIN_NAME_KEY && normalizeIg(userObj.ig) === ADMIN_IG_KEY;
    }

    function getUsersMap() {
        try {
            const raw = localStorage.getItem(USERS_STORAGE_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch (err) {
            console.error('Failed to read users from localStorage:', err);
            return {};
        }
    }

    function saveUsersMap(map) {
        try {
            localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(map));
        } catch (err) {
            console.error('Failed to save users to localStorage:', err);
        }
    }

    function triggerShake() {
        if (!authCardBox) return;
        authCardBox.classList.remove('animate-shake');
        void authCardBox.offsetWidth;
        authCardBox.classList.add('animate-shake');
    }

    function updateHeaderBadge(userObj) {
        if (!headerNameBadge || !userObj || !userObj.name) return;
        headerNameBadge.textContent = isAdminUser(userObj)
            ? userObj.name + ' (Admin)'
            : userObj.name;
    }

    function switchAuthView(mode, targetUserKey = null) {
        if (!viewRegister || !viewLoginPin || !viewForgotPin) return;

        viewRegister.classList.add('hidden');
        viewLoginPin.classList.add('hidden');
        viewForgotPin.classList.add('hidden');

        registerError.classList.add('hidden');
        loginError.classList.add('hidden');
        forgotError.classList.add('hidden');
        recoveredPinBox.classList.add('hidden');

        const users = getUsersMap();

        if (mode === 'login') {
            const key = targetUserKey || currentTargetUserKey || localStorage.getItem(ACTIVE_USER_KEY);
            if (key && users[key]) {
                currentTargetUserKey = key;
                loginNameDisplay.textContent = users[key].name;
                resetPinInput();
                viewLoginPin.classList.remove('hidden');
            } else {
                viewRegister.classList.remove('hidden');
            }
        } else if (mode === 'forgot') {
            forgotQueryInput.value = '';
            viewForgotPin.classList.remove('hidden');
            setTimeout(() => forgotQueryInput.focus(), 50);
        } else {
            viewRegister.classList.remove('hidden');
            setTimeout(() => regNameInput.focus(), 50);
        }
    }

    function unlockMainPage(userObj, userKey) {
        if (authGate) {
            authGate.classList.add('hidden');
        }
        document.body.classList.remove('overflow-hidden');

        if (userObj && userObj.name) {
            updateHeaderBadge(userObj);
            if (welcomeUserGreeting) {
                const adminSuffix = isAdminUser(userObj) ? ' [Admin]' : '';
                welcomeUserGreeting.textContent = 'สวัสดีคุณ ' + userObj.name + adminSuffix + ', ผมชื่อ';
            }
        }

        if (userKey) {
            try {
                sessionStorage.setItem(SESSION_UNLOCKED_KEY, userKey);
            } catch (e) {}
        }

        if (igStalkersList) {
            renderIgStalkersList(searchIgInput ? searchIgInput.value : '');
        }
    }

    function lockMainPage() {
        try {
            sessionStorage.removeItem(SESSION_UNLOCKED_KEY);
        } catch (e) {}

        if (!authGate) {
            window.location.href = 'index.html';
            return;
        }

        document.body.classList.add('overflow-hidden');
        authGate.classList.remove('hidden');

        const users = getUsersMap();
        const lastActiveKey = localStorage.getItem(ACTIVE_USER_KEY);

        if (lastActiveKey && users[lastActiveKey]) {
            switchAuthView('login', lastActiveKey);
        } else {
            const keys = Object.keys(users);
            if (keys.length > 0) {
                switchAuthView('login', keys[0]);
            } else {
                switchAuthView('register');
            }
        }
    }

    function initAuthGate() {
        const users = getUsersMap();
        let unlockedKey = null;
        try {
            unlockedKey = sessionStorage.getItem(SESSION_UNLOCKED_KEY);
        } catch (e) {}

        if (!authGate && igStalkersList) {
            if (!unlockedKey || !users[unlockedKey]) {
                window.location.replace('index.html');
                return;
            }
            currentTargetUserKey = unlockedKey;
            updateHeaderBadge(users[unlockedKey]);
            renderIgStalkersList(searchIgInput ? searchIgInput.value : '');
            return;
        }

        if (unlockedKey && users[unlockedKey]) {
            currentTargetUserKey = unlockedKey;
            unlockMainPage(users[unlockedKey], unlockedKey);
        } else {
            lockMainPage();
        }
    }

    function renderPinDots() {
        pinDots.forEach((dot, idx) => {
            if (idx < enteredPin.length) {
                dot.classList.remove('bg-transparent', 'border-white/40');
                dot.classList.add('bg-white', 'border-white', 'scale-110');
            } else {
                dot.classList.remove('bg-white', 'border-white', 'scale-110');
                dot.classList.add('bg-transparent', 'border-white/40');
            }
        });
    }

    function resetPinInput() {
        enteredPin = '';
        renderPinDots();
    }

    function verifyEnteredPin() {
        const users = getUsersMap();
        const user = users[currentTargetUserKey];

        if (!user) {
            switchAuthView('register');
            return;
        }

        if (enteredPin === user.pin) {
            loginError.classList.add('hidden');
            try {
                localStorage.setItem(ACTIVE_USER_KEY, currentTargetUserKey);
            } catch (e) {}
            unlockMainPage(user, currentTargetUserKey);
        } else {
            loginError.textContent = 'รหัส PIN 4 หลักไม่ถูกต้อง ลองใหม่อีกครั้ง';
            loginError.classList.remove('hidden');
            triggerShake();
            setTimeout(() => {
                resetPinInput();
            }, 280);
        }
    }

    // ลบข้อมูล IG ออกจากระบบ (เฉพาะ Admin: ชื่อ Ji และ ID ni.hau.0)
    function deleteIgEntry(targetKey) {
        const users = getUsersMap();
        const activeUser = users[currentTargetUserKey];

        if (!isAdminUser(activeUser)) {
            alert('เฉพาะ Admin (ชื่อ Ji, ID: @ni.hau.0) เท่านั้นที่สามารถลบ IG ออกจากระบบได้');
            return;
        }

        const targetUser = users[targetKey];
        if (!targetUser) return;

        const confirmed = confirm(`ยืนยันการลบ IG ${formatDisplayIg(targetUser.ig)} ของ "${targetUser.name}" ออกจากระบบหรือไม่?`);
        if (!confirmed) return;

        delete users[targetKey];
        saveUsersMap(users);

        if (localStorage.getItem(ACTIVE_USER_KEY) === targetKey) {
            localStorage.removeItem(ACTIVE_USER_KEY);
        }

        renderIgStalkersList(searchIgInput ? searchIgInput.value : '');
    }

    // แสดงรายการในหน้า "หา IG คนส่อง"
    function renderIgStalkersList(filterText = '') {
        if (!igStalkersList) return;

        const users = getUsersMap();
        const activeUser = users[currentTargetUserKey];
        const canDeleteIg = isAdminUser(activeUser);

        const query = (filterText || '').trim().toLowerCase().replace(/^@+/, '');
        const entries = Object.entries(users).filter(([, user]) => {
            if (!query) return true;
            const matchName = (user.name || '').toLowerCase().includes(query);
            const matchIg = (user.ig || '').toLowerCase().includes(query);
            return matchName || matchIg;
        });

        igStalkersList.innerHTML = '';

        if (entries.length === 0) {
            const emptyBox = document.createElement('div');
            emptyBox.className = 'col-span-full rounded-2xl bg-white/[0.03] border border-white/[0.08] p-8 text-center text-xs sm:text-sm text-[#86868b]';
            emptyBox.textContent = query
                ? 'ไม่พบรายชื่อหรือ IG ที่ตรงกับคำค้นหา'
                : 'ยังไม่มีรายชื่อคนส่องในระบบ';
            igStalkersList.appendChild(emptyBox);
            return;
        }

        entries.forEach(([key, user]) => {
            const isCurrentUser = key === currentTargetUserKey;
            const cleanIg = (user.ig || '').replace(/^@+/, '');

            const card = document.createElement('div');
            card.className = 'rounded-2xl bg-[#141416] border border-white/[0.1] p-4 sm:p-5 flex items-center justify-between gap-3 hover:border-white/[0.22] transition-colors';

            const leftInfo = document.createElement('div');
            leftInfo.className = 'min-w-0';

            const nameRow = document.createElement('div');
            nameRow.className = 'flex items-center gap-2 flex-wrap';

            const nameTitle = document.createElement('h3');
            nameTitle.className = 'text-sm sm:text-base font-semibold text-white truncate';
            nameTitle.textContent = user.name;
            nameRow.appendChild(nameTitle);

            if (isAdminUser(user)) {
                const adminTag = document.createElement('span');
                adminTag.className = 'px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/30 text-[10px] text-amber-300 font-medium shrink-0';
                adminTag.textContent = 'Admin';
                nameRow.appendChild(adminTag);
            }

            if (isCurrentUser) {
                const youTag = document.createElement('span');
                youTag.className = 'px-2 py-0.5 rounded-full bg-white/10 text-[10px] text-[#a1a1a6] shrink-0';
                youTag.textContent = 'คุณ';
                nameRow.appendChild(youTag);
            }

            const igSub = document.createElement('p');
            igSub.className = 'text-xs text-[#86868b] truncate mt-0.5';
            igSub.textContent = 'IG: ' + formatDisplayIg(cleanIg);

            leftInfo.appendChild(nameRow);
            leftInfo.appendChild(igSub);

            const actionsBox = document.createElement('div');
            actionsBox.className = 'flex items-center gap-2 shrink-0';

            const igLink = document.createElement('a');
            igLink.href = 'https://www.instagram.com/' + encodeURIComponent(cleanIg) + '/';
            igLink.target = '_blank';
            igLink.rel = 'noopener noreferrer';
            igLink.className = 'px-3.5 py-2 rounded-xl bg-white text-black text-xs font-medium hover:bg-[#e5e5ea] transition-colors';
            igLink.textContent = 'เปิด IG ↗';
            actionsBox.appendChild(igLink);

            if (canDeleteIg) {
                const deleteBtn = document.createElement('button');
                deleteBtn.type = 'button';
                deleteBtn.className = 'px-3 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 text-xs font-medium transition-colors cursor-pointer';
                deleteBtn.textContent = 'ลบ IG';
                deleteBtn.addEventListener('click', function () {
                    deleteIgEntry(key);
                });
                actionsBox.appendChild(deleteBtn);
            }

            card.appendChild(leftInfo);
            card.appendChild(actionsBox);
            igStalkersList.appendChild(card);
        });
    }

    if (regPinInput) {
        regPinInput.addEventListener('input', function () {
            this.value = this.value.replace(/\D/g, '').slice(0, 4);
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const rawName = regNameInput.value.trim().replace(/\s+/g, ' ');
            const nameKey = normalizeNameKey(rawName);
            const rawIg = regIgInput.value.trim();
            const igKey = normalizeIg(rawIg);
            const pinValue = regPinInput.value.trim();

            if (!nameKey) {
                registerError.textContent = 'กรุณากรอกชื่อของคุณ (ชื่อหลัก) ก่อนเข้าใช้งาน';
                registerError.classList.remove('hidden');
                regNameInput.focus();
                triggerShake();
                return;
            }

            if (!igKey) {
                registerError.textContent = 'กรุณากรอกชื่อ IG เพื่อนำไปแสดงในหน้าหา IG คนส่อง';
                registerError.classList.remove('hidden');
                regIgInput.focus();
                triggerShake();
                return;
            }

            if (!/^[a-z0-9._]{1,30}$/.test(igKey)) {
                registerError.textContent = 'รูปแบบชื่อ IG ไม่ถูกต้อง ใช้ได้เฉพาะตัวอักษรภาษาอังกฤษ ตัวเลข จุด (.) และขีดล่าง (_)';
                registerError.classList.remove('hidden');
                regIgInput.focus();
                triggerShake();
                return;
            }

            if (!/^\d{4}$/.test(pinValue)) {
                registerError.textContent = 'กรุณาสร้างรหัส PIN เป็นตัวเลข 4 หลัก';
                registerError.classList.remove('hidden');
                regPinInput.focus();
                triggerShake();
                return;
            }

            registerError.classList.add('hidden');

            const users = getUsersMap();
            const displayIgClean = rawIg.replace(/^@+/, '');
            const newUserObj = {
                name: rawName,
                ig: displayIgClean,
                pin: pinValue
            };
            users[nameKey] = newUserObj;

            saveUsersMap(users);
            try {
                localStorage.setItem(ACTIVE_USER_KEY, nameKey);
            } catch (err) {}

            currentTargetUserKey = nameKey;
            regNameInput.value = '';
            regIgInput.value = '';
            regPinInput.value = '';

            unlockMainPage(newUserObj, nameKey);
        });
    }

    document.querySelectorAll('.pin-key[data-digit]').forEach(btn => {
        btn.addEventListener('click', function () {
            if (enteredPin.length >= 4) return;
            loginError.classList.add('hidden');
            enteredPin += this.getAttribute('data-digit');
            renderPinDots();

            if (enteredPin.length === 4) {
                verifyEnteredPin();
            }
        });
    });

    const pinBackspaceBtn = document.getElementById('pin-backspace');
    if (pinBackspaceBtn) {
        pinBackspaceBtn.addEventListener('click', function () {
            if (enteredPin.length === 0) return;
            loginError.classList.add('hidden');
            enteredPin = enteredPin.slice(0, -1);
            renderPinDots();
        });
    }

    const pinClearBtn = document.getElementById('pin-clear');
    if (pinClearBtn) {
        pinClearBtn.addEventListener('click', function () {
            loginError.classList.add('hidden');
            resetPinInput();
        });
    }

    document.addEventListener('keydown', function (e) {
        if (!authGate || !viewLoginPin) return;
        if (authGate.classList.contains('hidden')) return;
        if (viewLoginPin.classList.contains('hidden')) return;

        if (/^\d$/.test(e.key) && enteredPin.length < 4) {
            loginError.classList.add('hidden');
            enteredPin += e.key;
            renderPinDots();
            if (enteredPin.length === 4) {
                verifyEnteredPin();
            }
        } else if (e.key === 'Backspace') {
            e.preventDefault();
            if (enteredPin.length > 0) {
                loginError.classList.add('hidden');
                enteredPin = enteredPin.slice(0, -1);
                renderPinDots();
            }
        }
    });

    if (forgotForm) {
        forgotForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const rawQuery = forgotQueryInput.value.trim();
            const nameQueryKey = normalizeNameKey(rawQuery);
            const igQueryKey = normalizeIg(rawQuery);

            recoveredPinBox.classList.add('hidden');
            forgotError.classList.add('hidden');

            if (!rawQuery) {
                forgotError.textContent = 'กรุณากรอกชื่อหลัก หรือ ชื่อ IG ที่เคยลงทะเบียนไว้';
                forgotError.classList.remove('hidden');
                forgotQueryInput.focus();
                triggerShake();
                return;
            }

            const users = getUsersMap();
            let matchedKey = null;

            if (users[nameQueryKey]) {
                matchedKey = nameQueryKey;
            } else {
                for (const [k, u] of Object.entries(users)) {
                    if (normalizeIg(u.ig) === igQueryKey) {
                        matchedKey = k;
                        break;
                    }
                }
            }

            if (matchedKey && users[matchedKey]) {
                const matchedUser = users[matchedKey];
                currentTargetUserKey = matchedKey;
                recoveredNameLabel.textContent = matchedUser.name + ' (' + formatDisplayIg(matchedUser.ig) + ')';
                recoveredPinValue.textContent = matchedUser.pin;
                recoveredPinBox.classList.remove('hidden');
            } else {
                forgotError.textContent = 'ไม่พบชื่อหลักหรือชื่อ IG นี้ในระบบ';
                forgotError.classList.remove('hidden');
                forgotQueryInput.focus();
                triggerShake();
            }
        });
    }

    const btnUseRecoveredPin = document.getElementById('btn-use-recovered-pin');
    if (btnUseRecoveredPin) {
        btnUseRecoveredPin.addEventListener('click', function () {
            switchAuthView('login', currentTargetUserKey);
        });
    }

    const btnSwitchToLogin = document.getElementById('btn-switch-to-login');
    if (btnSwitchToLogin) {
        btnSwitchToLogin.addEventListener('click', function () {
            const users = getUsersMap();
            const keys = Object.keys(users);
            if (keys.length === 0) {
                registerError.textContent = 'ยังไม่มีรายชื่อที่ลงทะเบียนไว้ในระบบ กรุณากรอกชื่อและสร้าง PIN ก่อน';
                registerError.classList.remove('hidden');
                regNameInput.focus();
                triggerShake();
                return;
            }
            const lastKey = localStorage.getItem(ACTIVE_USER_KEY);
            switchAuthView('login', (lastKey && users[lastKey]) ? lastKey : keys[0]);
        });
    }

    const btnGoForgotFromReg = document.getElementById('btn-go-forgot-from-reg');
    if (btnGoForgotFromReg) {
        btnGoForgotFromReg.addEventListener('click', function () {
            switchAuthView('forgot');
        });
    }

    const btnForgotPin = document.getElementById('btn-forgot-pin');
    if (btnForgotPin) {
        btnForgotPin.addEventListener('click', function () {
            switchAuthView('forgot');
        });
    }

    const btnOtherUser = document.getElementById('btn-other-user');
    if (btnOtherUser) {
        btnOtherUser.addEventListener('click', function () {
            switchAuthView('register');
        });
    }

    const btnBackFromForgot = document.getElementById('btn-back-from-forgot');
    if (btnBackFromForgot) {
        btnBackFromForgot.addEventListener('click', function () {
            switchAuthView('login', currentTargetUserKey);
        });
    }

    const btnGoRegisterFromForgot = document.getElementById('btn-go-register-from-forgot');
    if (btnGoRegisterFromForgot) {
        btnGoRegisterFromForgot.addEventListener('click', function () {
            switchAuthView('register');
        });
    }

    if (btnLockScreen) {
        btnLockScreen.addEventListener('click', function () {
            lockMainPage();
        });
    }

    if (searchIgInput) {
        searchIgInput.addEventListener('input', function () {
            renderIgStalkersList(this.value);
        });
    }

    initAuthGate();
})();