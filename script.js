document.addEventListener('DOMContentLoaded', () => {
    const taskCreationSection = document.getElementById('task-creation');
    const tasksListContainer = document.getElementById('tasks-list-container');
    const taskDetailContainer = document.getElementById('task-detail-container');

    const addTaskBtn = document.getElementById('add-task-btn');
    const taskNameInput = document.getElementById('task-name');
    const tasksList = document.getElementById('tasks-list');

    const backToListBtn = document.getElementById('back-to-list-btn');
    const detailTaskName = document.getElementById('detail-task-name');
    const totalTimeEl = document.getElementById('total-time');
    const startStopBtn = document.getElementById('start-stop-btn');
    const currentTimerEl = document.getElementById('current-timer');
    const timeLogList = document.getElementById('time-log-list');

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let selectedTaskId = null;
    let timerInterval = null;
    let startTime = null;

    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    function formatTime(seconds) {
        const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
        const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
        const s = Math.floor(seconds % 60).toString().padStart(2, '0');
        return `${h}:${m}:${s}`;
    }

    function calculateTotalTime(task) {
        return task.timeLogs.reduce((total, log) => {
            const start = new Date(log.startTime);
            const end = new Date(log.endTime);
            return total + (end - start) / 1000;
        }, 0);
    }

    function renderTasks() {
        tasksList.innerHTML = '';
        tasks.forEach(task => {
            const li = document.createElement('li');
            li.textContent = task.name;
            li.dataset.taskId = task.id;
            li.addEventListener('click', () => showTaskDetail(task.id));
            tasksList.appendChild(li);
        });
    }

    function showTaskDetail(taskId) {
        selectedTaskId = taskId;
        const task = tasks.find(t => t.id === taskId);
        if (!task) return;

        taskCreationSection.classList.add('hidden');
        tasksListContainer.classList.add('hidden');
        taskDetailContainer.classList.remove('hidden');

        detailTaskName.textContent = task.name;
        updateTaskDetailView(task);
    }

    function updateTaskDetailView(task) {
        const totalSeconds = calculateTotalTime(task);
        totalTimeEl.textContent = formatTime(totalSeconds);

        timeLogList.innerHTML = '';
        task.timeLogs.forEach(log => {
            const li = document.createElement('li');
            const startDate = new Date(log.startTime);
            const endDate = new Date(log.endTime);
            const duration = formatTime((endDate - startDate) / 1000);
            li.textContent = `${startDate.toLocaleString()} - ${endDate.toLocaleString()} (${duration})`;
            timeLogList.appendChild(li);
        });
    }


    function showListView() {
        selectedTaskId = null;
        taskCreationSection.classList.remove('hidden');
        tasksListContainer.classList.remove('hidden');
        taskDetailContainer.classList.add('hidden');
        renderTasks();
    }

    function addTask() {
        const taskName = taskNameInput.value.trim();
        if (taskName) {
            const newTask = {
                id: Date.now(),
                name: taskName,
                timeLogs: []
            };
            tasks.push(newTask);
            saveTasks();
            renderTasks();
            taskNameInput.value = '';
        }
    }

    function startTimer() {
        startTime = new Date();
        timerInterval = setInterval(updateTimerDisplay, 1000);
        startStopBtn.textContent = 'Стоп';
        startStopBtn.classList.add('running');
    }

    function stopTimer() {
        clearInterval(timerInterval);
        timerInterval = null;
        const endTime = new Date();
        const task = tasks.find(t => t.id === selectedTaskId);
        if (task && startTime) {
            task.timeLogs.push({ startTime: startTime.toISOString(), endTime: endTime.toISOString() });
            saveTasks();
            updateTaskDetailView(task);
        }
        startTime = null;
        currentTimerEl.textContent = '00:00:00';
        startStopBtn.textContent = 'Старт';
        startStopBtn.classList.remove('running');
    }

    function updateTimerDisplay() {
        if (!startTime) return;
        const now = new Date();
        const seconds = (now - startTime) / 1000;
        currentTimerEl.textContent = formatTime(seconds);
    }

    function handleStartStopClick() {
        if (timerInterval) {
            stopTimer();
        } else {
            startTimer();
        }
    }

    addTaskBtn.addEventListener('click', addTask);
    backToListBtn.addEventListener('click', showListView);
    startStopBtn.addEventListener('click', handleStartStopClick);

    // Initial render
    renderTasks();
});
