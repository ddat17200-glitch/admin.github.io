// ================= 1. CẤU HÌNH & KHỞI TẠO DỮ LIỆU =================
let currentUser = JSON.parse(sessionStorage.getItem('currentUser')) || null;

// Lấy danh sách tài khoản
function getUsers() {
    return JSON.parse(localStorage.getItem('users')) || [];
}

// Lưu tài khoản mới
function saveUsers(users) {
    localStorage.setItem('users', JSON.stringify(users));
}

// Lấy danh sách lịch trình
function getUserSchedules() {
    const key = currentUser ? `schedule_${currentUser.username}` : 'schedule_guest_temp';
    const schedules = JSON.parse(localStorage.getItem(key)) || [];
    return schedules.sort((a, b) => a.time.localeCompare(b.time));
}

// Lưu danh sách lịch trình
function saveUserSchedules(schedules) {
    const key = currentUser ? `schedule_${currentUser.username}` : 'schedule_guest_temp';
    localStorage.setItem(key, JSON.stringify(schedules));
    renderAll();
}

// Lấy danh sách lịch sử bấm giờ tập trung (Part 5)
function getFocusHistory() {
    const key = currentUser ? `focus_history_${currentUser.username}` : 'focus_history_guest_temp';
    return JSON.parse(localStorage.getItem(key)) || [];
}

// Lưu danh sách lịch sử bấm giờ tập trung
function saveFocusHistory(history) {
    const key = currentUser ? `focus_history_${currentUser.username}` : 'focus_history_guest_temp';
    localStorage.setItem(key, JSON.stringify(history));
    renderFocusHistory();
}


// ================= 2. ĐIỀU KHIỂN POP-UP ĐĂNG NHẬP / ĐĂNG KÝ (MODAL) =================
const authModal = document.getElementById('auth-modal');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const btnShowLogin = document.getElementById('btn-show-login');
const btnShowRegister = document.getElementById('btn-show-register');

function openAuthModal(mode = 'login') {
    authModal.classList.remove('hidden');
    if (mode === 'login') {
        showLoginForm();
    } else {
        showRegisterForm();
    }
}

function closeAuthModal() {
    authModal.classList.add('hidden');
}

function showLoginForm() {
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
    btnShowLogin.className = "text-lg font-bold text-blue-500 focus:outline-none";
    btnShowRegister.className = "text-lg font-bold text-gray-400 hover:text-blue-400 focus:outline-none";
}

function showRegisterForm() {
    registerForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
    btnShowRegister.className = "text-lg font-bold text-blue-500 focus:outline-none";
    btnShowLogin.className = "text-lg font-bold text-gray-400 hover:text-blue-400 focus:outline-none";
}

btnShowLogin.addEventListener('click', showLoginForm);
btnShowRegister.addEventListener('click', showRegisterForm);


// ================= 3. ĐĂNG KÝ, ĐĂNG NHẬP, ĐĂNG XUẤT =================
registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('reg-username').value.trim();
    const phone = document.getElementById('reg-phone').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const users = getUsers();

    if (users.find(u => u.username === username)) {
        alert('Tên tài khoản này đã tồn tại!');
        return;
    }

    users.push({ username, phone, email, password });
    saveUsers(users);
    alert('Đăng ký thành công! Hãy thực hiện Đăng Nhập.');
    registerForm.reset();
    showLoginForm();
});

loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    const users = getUsers();

    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
        currentUser = user;
        sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
        closeAuthModal();
        updateUserUI();
        renderAll();
    } else {
        alert('Tài khoản hoặc mật khẩu không chính xác!');
    }
});

document.getElementById('btn-logout').addEventListener('click', () => {
    currentUser = null;
    sessionStorage.removeItem('currentUser');
    localStorage.removeItem('schedule_guest_temp');
    localStorage.removeItem('focus_history_guest_temp');
    location.reload();
});

function updateUserUI() {
    const guestZone = document.getElementById('guest-zone');
    const userZone = document.getElementById('user-zone');
    const loginTip = document.getElementById('login-tip');

    if (currentUser) {
        guestZone.classList.add('hidden');
        userZone.classList.remove('hidden');
        loginTip.classList.add('hidden');
        document.getElementById('user-display').textContent = currentUser.username;
    } else {
        guestZone.classList.remove('hidden');
        userZone.classList.add('hidden');
        loginTip.classList.remove('hidden');
    }
}


// ================= 4. ĐIỀU HƯỚNG TAB CHỨC NĂNG =================
function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.replace('text-blue-500', 'text-gray-400');
    });

    document.getElementById(tabId).classList.add('active');
    const activeBtn = document.getElementById(`tab-${tabId}`);
    activeBtn.classList.replace('text-gray-400', 'text-blue-500');
}


// ================= 5. LOGIC THÊM, XỬ LÝ LỊCH TRÌNH =================
document.getElementById('schedule-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('task-name').value.trim();
    const time = document.getElementById('task-time').value;

    const schedules = getUserSchedules();
    const newSchedule = {
        id: Date.now().toString(),
        name,
        time,
        completed: false,
        alarmTriggered: false
    };

    schedules.push(newSchedule);
    saveUserSchedules(schedules);
    document.getElementById('schedule-form').reset();
});

function toggleComplete(id) {
    let schedules = getUserSchedules();
    schedules = schedules.map(item => {
        if (item.id === id) item.completed = !item.completed;
        return item;
    });
    saveUserSchedules(schedules);
}

function deleteSchedule(id) {
    if (confirm("Bạn có chắc chắn muốn xóa công việc này?")) {
        let schedules = getUserSchedules();
        schedules = schedules.filter(item => item.id !== id);
        saveUserSchedules(schedules);
    }
}


// ================= 6. VẼ GIAO DIỆN (RENDER) =================
function renderAll() {
    renderPart1();
    renderPart2();
    renderPart3();
    renderFocusHistory();
}

function renderPart1() {
    const listContainer = document.getElementById('schedule-list');
    const schedules = getUserSchedules();

    if (schedules.length === 0) {
        listContainer.innerHTML = `<p class="text-gray-500 text-center py-6">Chưa có lịch trình nào được tạo cho hôm nay.</p>`;
        return;
    }

    listContainer.innerHTML = schedules.map(item => `
        <div class="flex items-center justify-between py-4 ${item.completed ? 'opacity-60' : ''}">
            <div class="flex items-center gap-4">
                <button onclick="toggleComplete('${item.id}')" class="focus:outline-none">
                    <i class="fa-regular ${item.completed ? 'fa-circle-check text-green-500' : 'fa-circle text-gray-400'} text-2xl hover:scale-110 transition-transform"></i>
                </button>
                <div>
                    <span class="text-sm font-bold text-blue-400 font-mono bg-blue-950/40 px-2.5 py-1 rounded-md border border-blue-800">${item.time}</span>
                    <span class="ml-3 font-semibold ${item.completed ? 'line-through text-gray-500' : 'text-gray-100'}">${item.name}</span>
                </div>
            </div>
            <button onclick="deleteSchedule('${item.id}')" class="text-gray-500 hover:text-red-500 transition duration-150">
                <i class="fa-solid fa-trash-can text-lg"></i>
            </button>
        </div>
    `).join('');
}

function renderPart2() {
    const alarmList = document.getElementById('alarm-list');
    const schedules = getUserSchedules();

    if (schedules.length === 0) {
        alarmList.innerHTML = `<p class="text-gray-500 text-sm">Chưa cài đặt lịch trình nào để thiết lập báo thức.</p>`;
        return;
    }

    alarmList.innerHTML = schedules.map(item => `
        <div class="flex justify-between items-center bg-gray-700/30 px-4 py-3 rounded-lg border border-gray-700">
            <span class="font-semibold text-gray-200">${item.name} <span class="text-sm text-gray-400">(${item.time})</span></span>
            <span class="text-xs font-semibold px-2.5 py-1 rounded-full ${item.alarmTriggered ? 'bg-green-950 text-green-400 border border-green-800' : 'bg-yellow-950 text-yellow-400 border border-yellow-800 animate-pulse'}">
                ${item.alarmTriggered ? 'Đã báo chuông' : 'Đang chờ đến giờ'}
            </span>
        </div>
    `).join('');
}

function renderPart3() {
    const schedules = getUserSchedules();
    const completed = schedules.filter(i => i.completed).length;
    const pending = schedules.length - completed;

    document.getElementById('cnt-completed').textContent = completed;
    document.getElementById('cnt-pending').textContent = pending;

    const tbody = document.getElementById('stats-table-body');
    if (schedules.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" class="text-center py-6 text-gray-500">Chưa có dữ liệu thống kê.</td></tr>`;
        return;
    }

    tbody.innerHTML = schedules.map(item => `
        <tr class="border-b border-gray-800 hover:bg-gray-800/30">
            <td class="py-3.5 font-mono text-sm text-blue-400 font-bold">${item.time}</td>
            <td class="py-3.5 text-gray-200 font-medium">${item.name}</td>
            <td class="py-3.5">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${item.completed ? 'bg-green-950 text-green-400 border border-green-800' : 'bg-red-950 text-red-400 border border-red-800'}">
                    <span class="w-1.5 h-1.5 rounded-full ${item.completed ? 'bg-green-400' : 'bg-red-400'}"></span>
                    ${item.completed ? 'Đã hoàn thành' : 'Chưa hoàn thành'}
                </span>
            </td>
        </tr>
    `).join('');
}

// VẼ LỊCH SỬ PHIÊN HỌC TẬP TRUNG (PART 5)
function renderFocusHistory() {
    const history = getFocusHistory();
    const tbody = document.getElementById('focus-history-table-body');
    const clearBtn = document.getElementById('btn-clear-history');

    if (history.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-center py-6 text-gray-500">Chưa ghi nhận phiên học tập trung nào.</td></tr>`;
        clearBtn.classList.add('hidden');
        return;
    }

    clearBtn.classList.remove('hidden');
    tbody.innerHTML = history.map(item => `
        <tr class="border-b border-gray-800 hover:bg-gray-800/30">
            <td class="py-3 font-medium text-gray-300">${item.date}</td>
            <td class="py-3 font-mono text-xs text-gray-400">${item.startTime} - ${item.endTime}</td>
            <td class="py-3 font-mono font-bold text-emerald-400">${item.duration}</td>
            <td class="py-3 text-right">
                <button onclick="deleteFocusHistoryItem('${item.id}')" class="text-gray-500 hover:text-rose-500 transition-colors p-1" title="Xóa mốc lịch sử này">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            </td>
        </tr>
    `).join('');
}


// ================= 7. HỆ THỐNG ĐỒNG HỒ, BÁO THỨC & TỰ ĐỘNG KHÓA =================
const liveClock = document.getElementById('live-clock');
const audio = document.getElementById('alarm-audio');

// Biến quản lý chế độ tự động khóa (Part 4)
let isStudyScheduleActive = false;
let studyStartTime = "";
let studyEndTime = "";

// Biến quản lý chế độ bấm giờ (Part 5)
let stopwatchInterval = null;
let stopwatchSeconds = 0;
let isStopwatchRunning = false;
let startFocusTimeStr = ""; // Lưu giờ bắt đầu học thực tế


function updateClockAndCheckAlarms() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const currentTimeStr = `${hours}:${minutes}`;

    if (liveClock) {
        liveClock.textContent = `${hours}:${minutes}:${seconds}`;
    }

    // --- LOGIC HẸN GIỜ KHÓA TỰ ĐỘNG (PART 4) ---
    if (isStudyScheduleActive && studyStartTime && studyEndTime) {
        if (isCurrentTimeInLockRange(currentTimeStr, studyStartTime, studyEndTime)) {
            if (document.getElementById('focus-lock-screen').classList.contains('hidden')) {
                activateLockScreen("schedule");
            }
            document.getElementById('lock-screen-timer').textContent = `${hours}:${minutes}:${seconds}`;
        } else {
            if (!isStopwatchRunning) { 
                deactivateLockScreen();
            }
        }
    }

    // --- KIỂM TRA BÁO THỨC LỊCH TRÌNH ---
    if (seconds === "00") {
        let schedules = getUserSchedules();
        let hasChange = false;

        schedules.forEach(item => {
            if (item.time === currentTimeStr && !item.alarmTriggered && !item.completed) {
                triggerAlarm(item.name);
                item.alarmTriggered = true;
                hasChange = true;
            }
        });

        if (hasChange) {
            saveUserSchedules(schedules);
        }
    }
}

// Hàm phụ: Kiểm tra thời gian trong khoảng khóa
function isCurrentTimeInLockRange(now, start, end) {
    if (start < end) {
        return now >= start && now < end;
    } else { 
        return now >= start || now < end;
    }
}

// Kích hoạt hẹn giờ học tập (Part 4)
function toggleStudyModeSchedule() {
    const startInput = document.getElementById('lock-start-time').value;
    const endInput = document.getElementById('lock-end-time').value;

    if (!startInput || !endInput) {
        alert("Vui lòng thiết lập đầy đủ thời gian KHÓA và MỞ KHÓA!");
        return;
    }

    isStudyScheduleActive = !isStudyScheduleActive;
    const statusText = document.getElementById('study-mode-status');
    const btn = document.getElementById('btn-toggle-study-schedule');

    if (isStudyScheduleActive) {
        studyStartTime = startInput;
        studyEndTime = endInput;
        statusText.innerHTML = `<span class="text-emerald-500 font-bold"><i class="fa-solid fa-lock animate-pulse mr-1.5"></i>Đang bảo vệ (Hẹn giờ: ${startInput} - ${endInput})</span>`;
        btn.textContent = "Hủy hẹn giờ";
        btn.className = "px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition duration-150";
        alert(`Đã bật chế độ tự động khóa! Hệ thống sẽ khóa toàn bộ web từ ${startInput} đến ${endInput}.`);
    } else {
        statusText.innerHTML = `<span class="text-yellow-500"><i class="fa-solid fa-circle-notch animate-spin mr-1.5"></i>Chế độ học tập đang tắt</span>`;
        btn.textContent = "Kích hoạt hẹn giờ";
        btn.className = "px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition duration-150";
        deactivateLockScreen();
    }
}


// --- LOGIC BẤM GIỜ TẬP TRUNG (PART 5) ---
function startStopwatchFocus() {
    if (isStopwatchRunning) return;

    isStopwatchRunning = true;
    stopwatchSeconds = 0;
    
    // Ghi nhận thời điểm bắt đầu
    const now = new Date();
    startFocusTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    
    document.getElementById('btn-stop-focus').classList.remove('hidden');
    activateLockScreen("stopwatch");

    stopwatchInterval = setInterval(() => {
        stopwatchSeconds++;
        const hrs = String(Math.floor(stopwatchSeconds / 3600)).padStart(2, '0');
        const mins = String(Math.floor((stopwatchSeconds % 3600) / 60)).padStart(2, '0');
        const secs = String(stopwatchSeconds % 60).padStart(2, '0');
        
        const formattedTime = `${hrs}:${mins}:${secs}`;
        document.getElementById('stopwatch-display').textContent = formattedTime;
        document.getElementById('lock-screen-timer').textContent = formattedTime;
    }, 1000);
}

function stopStopwatchFocus() {
    if (!isStopwatchRunning) return;

    clearInterval(stopwatchInterval);
    isStopwatchRunning = false;
    
    const totalDurationStr = document.getElementById('stopwatch-display').textContent;
    
    // Ghi nhận thời điểm kết thúc
    const now = new Date();
    const endFocusTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;

    // Lưu mốc lịch sử mới vào mảng
    const historyItem = {
        id: Date.now().toString(),
        date: dateStr,
        startTime: startFocusTimeStr,
        endTime: endFocusTimeStr,
        duration: totalDurationStr
    };

    const history = getFocusHistory();
    history.unshift(historyItem); // Thêm mốc mới lên trên cùng
    saveFocusHistory(history);

    alert(`Chúc mừng! Bạn đã hoàn thành phiên học tập trung kéo dài: ${totalDurationStr}`);
    
    document.getElementById('stopwatch-display').textContent = "00:00:00";
    document.getElementById('btn-stop-focus').classList.add('hidden');
    
    deactivateLockScreen();
}


// --- XỬ LÝ LỊCH SỬ BẤM GIỜ TẬP TRUNG ---
function deleteFocusHistoryItem(id) {
    if (confirm("Bạn có muốn xóa mốc lịch sử học này không?")) {
        let history = getFocusHistory();
        history = history.filter(item => item.id !== id);
        saveFocusHistory(history);
    }
}

function clearAllFocusHistory() {
    if (confirm("Bạn có chắc chắn muốn xóa TOÀN BỘ lịch sử các phiên học tập trung không? Hành động này không thể hoàn tác!")) {
        saveFocusHistory([]);
    }
}


// --- ĐIỀU KHIỂN MÀN HÌNH KHÓA ---
function activateLockScreen(mode) {
    const lockScreen = document.getElementById('focus-lock-screen');
    const scheduleInfo = document.getElementById('lock-schedule-info');
    lockScreen.classList.remove('hidden');

    if (mode === "schedule") {
        scheduleInfo.classList.remove('hidden');
        document.getElementById('unlock-time-display').textContent = studyEndTime;
        document.getElementById('btn-stop-focus').classList.add('hidden');
    } else {
        scheduleInfo.classList.add('hidden');
        document.getElementById('btn-stop-focus').classList.remove('hidden');
    }
}

function deactivateLockScreen() {
    const now = new Date();
    const currentTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const isScheduleActiveNow = isStudyScheduleActive && isCurrentTimeInLockRange(currentTimeStr, studyStartTime, studyEndTime);
    
    if (!isStopwatchRunning && !isScheduleActiveNow) {
        document.getElementById('focus-lock-screen').classList.add('hidden');
    }
}


// --- GIẢ LẬP ĐIỆN THOẠI KHẨN CẤP ---
function openFakePhoneApp() {
    document.getElementById('fake-phone-modal').classList.remove('hidden');
}

function closeFakePhoneApp() {
    document.getElementById('fake-phone-modal').classList.add('hidden');
}


// ================= 8. CHUÔNG BÁO THỨC TRUYỀN THỐNG =================
function triggerAlarm(taskName) {
    audio.play().catch(e => console.log("Hệ thống chặn âm thanh tự động: ", e));
    
    setTimeout(() => {
        alert(`⏰ [ĐÃ ĐẾN GIỜ LÀM VIỆC]:\nCông việc: "${taskName}"!`);
        audio.pause();
        audio.currentTime = 0;
    }, 100);
}

function testAlarm() {
    audio.play();
    setTimeout(() => {
        audio.pause();
        audio.currentTime = 0;
    }, 3000);
}

// Khởi chạy đồng hồ hệ thống mỗi giây
setInterval(updateClockAndCheckAlarms, 1000);

window.onload = () => {
    updateUserUI();
    renderAll();
};