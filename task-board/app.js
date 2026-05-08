// 任务管理看板 - AI 驱动开发成果
// 使用 Kscc (Claude Code) 自动生成

class TaskBoard {
    constructor() {
        this.tasks = this.loadTasks();
        this.currentStatus = null;
        this.init();
    }

    init() {
        this.renderAllTasks();
        this.setupDragAndDrop();
        this.setupModalEvents();
    }

    // 从本地存储加载任务
    loadTasks() {
        const saved = localStorage.getItem('taskBoard');
        return saved ? JSON.parse(saved) : {
            todo: [],
            progress: [],
            done: []
        };
    }

    // 保存任务到本地存储
    saveTasks() {
        localStorage.setItem('taskBoard', JSON.stringify(this.tasks));
    }

    // 渲染所有任务
    renderAllTasks() {
        this.renderColumn('todo');
        this.renderColumn('progress');
        this.renderColumn('done');
        this.updateCounts();
    }

    // 渲染单个列
    renderColumn(status) {
        const list = document.getElementById(`${status}-list`);
        list.innerHTML = '';

        this.tasks[status].forEach((task, index) => {
            const taskEl = this.createTaskElement(task, status, index);
            list.appendChild(taskEl);
        });
    }

    // 创建任务元素
    createTaskElement(task, status, index) {
        const div = document.createElement('div');
        div.className = 'task';
        div.draggable = true;
        div.dataset.status = status;
        div.dataset.index = index;

        const time = new Date(task.createdAt).toLocaleString('zh-CN');

        div.innerHTML = `
            <div class="task-header">
                <span class="task-title">${this.escapeHtml(task.title)}</span>
                <button class="delete-btn" onclick="taskBoard.deleteTask('${status}', ${index})">&times;</button>
            </div>
            ${task.description ? `<p class="task-desc">${this.escapeHtml(task.description)}</p>` : ''}
            <div class="task-time">${time}</div>
        `;

        // 拖拽事件
        div.addEventListener('dragstart', (e) => this.handleDragStart(e));
        div.addEventListener('dragend', (e) => this.handleDragEnd(e));

        return div;
    }

    // HTML 转义
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // 添加任务
    addTask(status, title, description) {
        const task = {
            id: Date.now(),
            title: title,
            description: description || '',
            createdAt: new Date().toISOString()
        };

        this.tasks[status].push(task);
        this.saveTasks();
        this.renderColumn(status);
        this.updateCounts();
    }

    // 删除任务
    deleteTask(status, index) {
        this.tasks[status].splice(index, 1);
        this.saveTasks();
        this.renderColumn(status);
        this.updateCounts();
    }

    // 移动任务
    moveTask(fromStatus, fromIndex, toStatus) {
        const task = this.tasks[fromStatus].splice(fromIndex, 1)[0];
        this.tasks[toStatus].push(task);
        this.saveTasks();
        this.renderAllTasks();
    }

    // 更新计数
    updateCounts() {
        document.getElementById('todo-count').textContent = this.tasks.todo.length;
        document.getElementById('progress-count').textContent = this.tasks.progress.length;
        document.getElementById('done-count').textContent = this.tasks.done.length;
    }

    // 设置拖拽功能
    setupDragAndDrop() {
        const columns = document.querySelectorAll('.column');

        columns.forEach(column => {
            column.addEventListener('dragover', (e) => {
                e.preventDefault();
                column.classList.add('drag-over');
            });

            column.addEventListener('dragleave', (e) => {
                if (!column.contains(e.relatedTarget)) {
                    column.classList.remove('drag-over');
                }
            });

            column.addEventListener('drop', (e) => {
                e.preventDefault();
                column.classList.remove('drag-over');

                const fromStatus = e.dataTransfer.getData('fromStatus');
                const fromIndex = parseInt(e.dataTransfer.getData('fromIndex'));
                const toStatus = column.dataset.status;

                if (fromStatus !== toStatus) {
                    this.moveTask(fromStatus, fromIndex, toStatus);
                }
            });
        });
    }

    handleDragStart(e) {
        e.target.classList.add('dragging');
        e.dataTransfer.setData('fromStatus', e.target.dataset.status);
        e.dataTransfer.setData('fromIndex', e.target.dataset.index);
    }

    handleDragEnd(e) {
        e.target.classList.remove('dragging');
        document.querySelectorAll('.column').forEach(col => {
            col.classList.remove('drag-over');
        });
    }

    // 设置模态框事件
    setupModalEvents() {
        const modal = document.getElementById('modal');
        const input = document.getElementById('task-title');

        // 点击模态框外部关闭
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });

        // 按 Enter 确认
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                confirmAddTask();
            }
        });
    }
}

// 全局函数
let taskBoard;

function addTask(status) {
    taskBoard.currentStatus = status;
    document.getElementById('modal').classList.add('active');
    document.getElementById('task-title').focus();
}

function closeModal() {
    document.getElementById('modal').classList.remove('active');
    document.getElementById('task-title').value = '';
    document.getElementById('task-desc').value = '';
}

function confirmAddTask() {
    const title = document.getElementById('task-title').value.trim();
    const description = document.getElementById('task-desc').value.trim();

    if (title) {
        taskBoard.addTask(taskBoard.currentStatus, title, description);
        closeModal();
    } else {
        document.getElementById('task-title').focus();
    }
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    taskBoard = new TaskBoard();
});
