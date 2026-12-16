(function () {
    const USERS_STORAGE_KEY = 'ji_name_ig_users_v2';
    const SESSION_UNLOCKED_KEY = 'ji_session_unlocked_user_v2';
    const ADMIN_HANDLE = 'ni.hau.0';

    const headerNameBadge = document.getElementById('header-name-badge');
    const adminStatusBadge = document.getElementById('admin-status-badge');
    const heroAdminPill = document.getElementById('hero-admin-pill');
    const directorySubtitle = document.getElementById('directory-subtitle');
    const statusBanner = document.getElementById('status-banner');
    const btnLockScreen = document.getElementById('btn-lock-screen');
    const searchIgInput = document.getElementById('search-ig-input');
    const igStalkersList = document.getElementById('ig-stalkers-list');

    // องค์ประกอบโมดอลยืนยันการลบ
    const deleteModal = document.getElementById('delete-confirm-modal');
    const deleteModalDesc = document.getElementById('delete-modal-desc');
    const btnCancelDelete = document.getElementById('btn-cancel-delete');
    const btnConfirmDelete = document.getElementById('btn-confirm-delete');

    let currentUserKey = null;
    let isCurrentUserAdmin = false;
    let pendingDeleteKey = null;

    function normalizeHandle(raw) {
        return (raw || '').trim().replace(/^@+/, '').toLowerCase();
    }

    function formatDisplayIg(raw) {
        const clean = (raw || '').trim().replace(/^@+/, '');
        return clean ? '@' + clean : '-';
    }

    // ตรวจสอบว่าผู้ใช้ปัจจุบันเป็น admin (ni.hau.0) หรือไม่
    function checkIsAdmin(userKey, userObj) {
        const normalizedKey = normalizeHandle(userKey);
        const normalizedName = normalizeHandle(userObj && userObj.name);
        const normalizedIg = normalizeHandle(userObj && userObj.ig);

        return (
            normalizedKey === ADMIN_HANDLE ||
            normalizedName === ADMIN_HANDLE ||
            normalizedIg === ADMIN_HANDLE
        );
    }

    function showBanner(message, type = 'info') {
        statusBanner.textContent = message;

        statusBanner.classList.remove(
            'hidden',
            'bg-emerald-500/10',
            'border-emerald-400/30',
            'text-emerald-200',
            'bg-rose-500/10',
            'border-rose-400/30',
            'text-rose-200',
            'bg-white/[0.05]',
            'border-white/[0.12]',
            'text-[#f5f5f7]'
        );

        if (type === 'success') {
            statusBanner.classList.add(
                'bg-emerald-500/10',
                'border-emerald-400/30',
                'text-emerald-200'
            );
        } else if (type === 'error') {
            statusBanner.classList.add(
                'bg-rose-500/10',
                'border-rose-400/30',
                'text-rose-200'
            );
        } else {
            statusBanner.classList.add(
                'bg-white/[0.05]',
                'border-white/[0.12]',
                'text-[#f5f5f7]'
            );
        }
    }

    function getUsersMap() {
        try {
            const raw = localStorage.getItem(USERS_STORAGE_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch (err) {
            console.error('Failed to read users from localStorage:', err);
            showBanner('ไม่สามารถอ่านข้อมูลรายชื่อจากเบราว์เซอร์ได้', 'error');
            return {};
        }
    }

    function saveUsersMap(usersObj) {
        try {
            localStorage.setItem(
                USERS_STORAGE_KEY,
                JSON.stringify(usersObj)
            );
            return true;
        } catch (err) {
            console.error('Failed to save users to localStorage:', err);
            showBanner('เกิดข้อผิดพลาดในการบันทึกการเปลี่ยนแปลง', 'error');
            return false;
        }
    }

    // ตรวจสอบสิทธิ์การเข้าถึง หากยังไม่ปลดล็อก PIN ให้ส่งกลับไปหน้า index.html
    function checkAuthAccess() {
        const users = getUsersMap();
        let unlockedKey = null;

        try {
            unlockedKey = sessionStorage.getItem(SESSION_UNLOCKED_KEY);
        } catch (e) {}

        if (!unlockedKey || !users[unlockedKey]) {
            window.location.replace('index.html');
            return false;
        }

        currentUserKey = unlockedKey;
        const activeUser = users[unlockedKey];

        headerNameBadge.textContent = activeUser.name;

        isCurrentUserAdmin = checkIsAdmin(unlockedKey, activeUser);

        if (isCurrentUserAdmin) {
            adminStatusBadge.classList.remove('hidden');
            adminStatusBadge.classList.add('inline-flex');

            heroAdminPill.classList.remove('hidden');
            heroAdminPill.classList.add('inline-flex');

            directorySubtitle.textContent =
                'คุณเข้าสู่ระบบในฐานะ Admin (ni.hau.0) — สามารถลบรายชื่อ IG ของคนอื่นออกจากหน้านี้ได้';
        }

        return true;
    }

    // เปิดโมดอลยืนยันการลบ IG คนอื่น
    function openDeleteModal(targetKey, targetUser) {
        if (!isCurrentUserAdmin) {
            showBanner(
                'เฉพาะผู้ดูแลระบบ (ni.hau.0) เท่านั้นที่สามารถลบ IG คนอื่นได้',
                'error'
            );
            return;
        }

        // ป้องกันไม่ให้ลบบัญชีของตัวเองผ่านปุ่มลบคนอื่น
        if (targetKey === currentUserKey) {
            showBanner(
                'ไม่สามารถลบบัญชีของตัวเองออกจากรายการได้',
                'error'
            );
            return;
        }

        pendingDeleteKey = targetKey;

        const displayIg = formatDisplayIg(
            targetUser && targetUser.ig
        );

        deleteModalDesc.textContent =
            `ยืนยันการลบ "${targetUser.name}" (${displayIg}) ออกจากหน้าหา IG คนส่องใช่หรือไม่?`;

        deleteModal.classList.remove('hidden');
        deleteModal.classList.add('flex');
    }

    function closeDeleteModal() {
        pendingDeleteKey = null;

        deleteModal.classList.add('hidden');
        deleteModal.classList.remove('flex');
    }

    // ดำเนินการลบรายชื่อ IG คนอื่นเมื่อยืนยัน
    function executeDeleteTargetUser() {
        if (!isCurrentUserAdmin || !pendingDeleteKey) {
            closeDeleteModal();
            return;
        }

        if (pendingDeleteKey === currentUserKey) {
            closeDeleteModal();
            showBanner('ไม่สามารถลบบัญชีของตัวเองได้', 'error');
            return;
        }

        const users = getUsersMap();
        const removedUser = users[pendingDeleteKey];

        if (!removedUser) {
            closeDeleteModal();
            renderIgStalkersList(searchIgInput.value);
            return;
        }

        const removedLabel =
            `${removedUser.name} (${formatDisplayIg(removedUser.ig)})`;

        delete users[pendingDeleteKey];

        if (saveUsersMap(users)) {
            closeDeleteModal();

            renderIgStalkersList(searchIgInput.value);

            showBanner(
                `ลบ ${removedLabel} ออกจากหน้าหา IG คนส่องเรียบร้อยแล้ว`,
                'success'
            );
        }
    }

    // แสดงรายการในหน้า "หา IG คนส่อง"
    function renderIgStalkersList(filterText = '') {
        const users = getUsersMap();

        const query = filterText
            .trim()
            .toLowerCase()
            .replace(/^@+/, '');

        const entries = Object.entries(users).filter(([, user]) => {
            if (!query) return true;

            const matchName = (user.name || '')
                .toLowerCase()
                .includes(query);

            const matchIg = (user.ig || '')
                .toLowerCase()
                .includes(query);

            return matchName || matchIg;
        });

        igStalkersList.innerHTML = '';

        if (entries.length === 0) {
            const emptyBox = document.createElement('div');

            emptyBox.className =
                'col-span-full rounded-2xl bg-white/[0.03] border border-white/[0.08] p-8 text-center text-xs sm:text-sm text-[#86868b]';

            emptyBox.textContent = query
                ? 'ไม่พบรายชื่อหรือ IG ที่ตรงกับคำค้นหา'
                : 'ยังไม่มีรายชื่อคนส่องในระบบ';

            igStalkersList.appendChild(emptyBox);
            return;
        }

        entries.forEach(([key, user]) => {
            const isCurrentUser = key === currentUserKey;
            const entryIsAdmin = checkIsAdmin(key, user);
            const cleanIg = (user.ig || '').replace(/^@+/, '');

            const card = document.createElement('div');

            card.className =
                'rounded-2xl bg-[#141416] border border-white/[0.1] p-4 sm:p-5 flex items-center justify-between gap-3 hover:border-white/[0.22] transition-colors';

            const leftInfo = document.createElement('div');
            leftInfo.className = 'min-w-0';

            const nameRow = document.createElement('div');
            nameRow.className = 'flex items-center gap-1.5 flex-wrap';

            const nameTitle = document.createElement('h3');

            nameTitle.className =
                'text-sm sm:text-base font-semibold text-white truncate';

            nameTitle.textContent = user.name;
            nameRow.appendChild(nameTitle);

            if (entryIsAdmin) {
                const adminTag = document.createElement('span');

                adminTag.className =
                    'px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-300/30 text-[10px] font-medium text-amber-200 shrink-0';

                adminTag.textContent = 'Admin';
                nameRow.appendChild(adminTag);
            }

            if (isCurrentUser) {
                const youTag = document.createElement('span');

                youTag.className =
                    'px-2 py-0.5 rounded-full bg-white/10 text-[10px] text-[#a1a1a6] shrink-0';

                youTag.textContent = 'คุณ';
                nameRow.appendChild(youTag);
            }

            const igSub = document.createElement('p');

            igSub.className =
                'text-xs text-[#86868b] truncate mt-0.5';

            igSub.textContent =
                'IG: ' + formatDisplayIg(cleanIg);

            leftInfo.appendChild(nameRow);
            leftInfo.appendChild(igSub);

            const actionGroup = document.createElement('div');
            actionGroup.className =
                'flex items-center gap-2 shrink-0';

            // เฉพาะ admin (ni.hau.0) เท่านั้นที่เห็นปุ่มลบสำหรับรายชื่อคนอื่น
            if (isCurrentUserAdmin && !isCurrentUser) {
                const deleteBtn = document.createElement('button');

                deleteBtn.type = 'button';

                deleteBtn.className =
                    'px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-rose-200 text-xs font-medium transition-colors cursor-pointer';

                deleteBtn.textContent = 'ลบ';
                deleteBtn.title = `ลบ IG ของ ${user.name}`;

                deleteBtn.addEventListener('click', function () {
                    openDeleteModal(key, user);
                });

                actionGroup.appendChild(deleteBtn);
            }

            const igLink = document.createElement('a');

            igLink.href =
                'https://www.instagram.com/' +
                encodeURIComponent(cleanIg) + '/';

            igLink.target = '_blank';
            igLink.rel = 'noopener noreferrer';

            igLink.className =
                'px-3.5 py-2 rounded-xl bg-white text-black text-xs font-medium hover:bg-[#e5e5ea] transition-colors';

            igLink.textContent = 'เปิด IG ↗';

            actionGroup.appendChild(igLink);

            card.appendChild(leftInfo);
            card.appendChild(actionGroup);

            igStalkersList.appendChild(card);
        });
    }

    btnCancelDelete.addEventListener(
        'click',
        closeDeleteModal
    );

    btnConfirmDelete.addEventListener(
        'click',
        executeDeleteTargetUser
    );

    // ปิดโมดอลเมื่อคลิกพื้นที่ด้านนอกกล่อง
    deleteModal.addEventListener('click', function (event) {
        if (event.target === deleteModal) {
            closeDeleteModal();
        }
    });

    // ปุ่มล็อก PIN
    btnLockScreen.addEventListener('click', function () {
        try {
            sessionStorage.removeItem(SESSION_UNLOCKED_KEY);
        } catch (e) {}

        window.location.href = 'index.html';
    });

    searchIgInput.addEventListener('input', function () {
        renderIgStalkersList(this.value);
    });

    if (checkAuthAccess()) {
        renderIgStalkersList();
    }
})();