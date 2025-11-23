// 丸子的可爱网站 - 交互脚本

// ========== 数据存储模块 ==========
const Storage = {
    get(key) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    },
    set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }
};

// 当前编辑模式
let currentMode = null;
let currentIndex = null;

// ========== 辅助函数 ==========
// 计算距离起始日期的天数
function calculateDays(startDate) {
    if (!startDate) return null;
    const start = new Date(startDate);
    const today = new Date();
    const diffTime = Math.abs(today - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}

// ========== 老公老婆们模块 ==========
function renderIdols() {
    const idols = Storage.get('idols') || [];
    const grid = document.getElementById('idols-grid');
    grid.innerHTML = '';

    idols.forEach((idol, index) => {
        const card = document.createElement('div');
        card.className = 'idol-card';

        // 判断是图片还是emoji
        const imageContent = idol.image
            ? `<img src="${idol.image}" alt="${idol.name}" style="width:100%;height:100%;object-fit:cover;">`
            : idol.emoji;

        // 计算天数
        const days = calculateDays(idol.startDate);
        const daysText = days ? `<p class="idol-days">❤️ 已经爱了 ${days} 天</p>` : '';

        card.innerHTML = `
            <div class="idol-image">${imageContent}</div>
            <div class="idol-info">
                <h3>${idol.name}</h3>
                ${daysText}
                <p class="idol-tags">
                    ${idol.tags.map(tag => `<span class="tag-blue">${tag}</span>`).join('')}
                </p>
                <div style="margin-top:1rem">
                    <button onclick="showIdolDetail(${index})" class="btn-view-small" style="margin-right:0.5rem">查看详情</button>
                    <button onclick="editIdol(${index})" style="margin-right:0.5rem" class="btn-edit-small">编辑</button>
                    <button onclick="deleteIdol(${index})" class="btn-delete-small">删除</button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

// 显示idol详细信息
function showIdolDetail(index) {
    const idols = Storage.get('idols') || [];
    const idol = idols[index];

    const modal = document.getElementById('editor-modal');
    const title = document.getElementById('editor-title');
    const form = document.getElementById('editor-form');

    // 判断是图片还是emoji
    const imageContent = idol.image
        ? `<img src="${idol.image}" alt="${idol.name}" style="max-width:200px;border-radius:15px;margin-bottom:1rem;">`
        : `<div style="font-size:5rem;margin-bottom:1rem;">${idol.emoji}</div>`;

    // 计算天数
    const days = calculateDays(idol.startDate);
    const daysText = days ? `<p style="color:#FFB3D9;font-weight:600;margin-bottom:1rem;">❤️ 已经爱了 ${days} 天</p>` : '';

    title.textContent = `${idol.name} 的详细信息`;

    form.innerHTML = `
        <div style="text-align:center;">
            ${imageContent}
            <h2 style="color:var(--deep-blue);margin-bottom:0.5rem;">${idol.name}</h2>
            ${daysText}
        </div>

        <div style="margin-top:1.5rem;">
            ${idol.birthday ? `
                <div style="margin-bottom:1rem;padding:1rem;background:var(--soft-blue);border-radius:10px;">
                    <strong style="color:var(--deep-blue);">🎂 生日：</strong>
                    <span>${idol.birthday}</span>
                </div>
            ` : ''}

            ${idol.tags && idol.tags.length > 0 ? `
                <div style="margin-bottom:1rem;padding:1rem;background:var(--soft-blue);border-radius:10px;">
                    <strong style="color:var(--deep-blue);">✨ 标签：</strong>
                    ${idol.tags.map(tag => `<span class="tag-blue" style="margin-left:0.5rem;">${tag}</span>`).join('')}
                </div>
            ` : ''}

            ${idol.hobbies ? `
                <div style="margin-bottom:1rem;padding:1rem;background:var(--soft-blue);border-radius:10px;">
                    <strong style="color:var(--deep-blue);">💖 爱好：</strong>
                    <span>${idol.hobbies}</span>
                </div>
            ` : ''}

            ${idol.funFacts ? `
                <div style="margin-bottom:1rem;padding:1rem;background:var(--soft-blue);border-radius:10px;">
                    <strong style="color:var(--deep-blue);">🌟 冷知识：</strong>
                    <p style="margin-top:0.5rem;line-height:1.6;">${idol.funFacts}</p>
                </div>
            ` : ''}

            ${idol.startDate ? `
                <div style="margin-bottom:1rem;padding:1rem;background:var(--soft-blue);border-radius:10px;">
                    <strong style="color:var(--deep-blue);">📅 起始日期：</strong>
                    <span>${idol.startDate}</span>
                </div>
            ` : ''}
        </div>

        <div style="text-align:center;margin-top:1.5rem;">
            <button type="button" onclick="closeEditor()" class="btn-save">关闭</button>
        </div>
    `;

    modal.style.display = 'block';
}

function openIdolEditor(index = null) {
    currentMode = 'idol';
    currentIndex = index;
    const modal = document.getElementById('editor-modal');
    const title = document.getElementById('editor-title');
    const form = document.getElementById('editor-form');

    title.textContent = index !== null ? '编辑墙头' : '添加新墙头';

    const idol = index !== null ? Storage.get('idols')[index] : {
        emoji: '',
        name: '',
        tags: '',
        image: '',
        startDate: '',
        birthday: '',
        hobbies: '',
        funFacts: ''
    };

    form.innerHTML = `
        <div class="form-group">
            <label>选择头像方式</label>
            <div style="display:flex;gap:1rem;margin-bottom:1rem">
                <label style="display:flex;align-items:center;cursor:pointer">
                    <input type="radio" name="avatar-type" value="emoji" ${!idol.image ? 'checked' : ''} onchange="toggleAvatarType()">
                    <span style="margin-left:0.5rem">Emoji</span>
                </label>
                <label style="display:flex;align-items:center;cursor:pointer">
                    <input type="radio" name="avatar-type" value="image" ${idol.image ? 'checked' : ''} onchange="toggleAvatarType()">
                    <span style="margin-left:0.5rem">上传图片</span>
                </label>
            </div>
        </div>

        <div class="form-group" id="emoji-input" style="display:${!idol.image ? 'block' : 'none'}">
            <label>Emoji头像</label>
            <input type="text" id="idol-emoji" value="${idol.emoji}" maxlength="2" placeholder="🌟">
        </div>

        <div class="form-group" id="image-input" style="display:${idol.image ? 'block' : 'none'}">
            <label>上传图片 (建议500KB以内)</label>
            <input type="file" id="idol-image" accept="image/*" onchange="previewImage(this)">
            <div id="image-preview" style="margin-top:1rem">
                ${idol.image ? `<img src="${idol.image}" style="max-width:200px;border-radius:10px;">` : ''}
            </div>
        </div>

        <div class="form-group">
            <label>名字</label>
            <input type="text" id="idol-name" value="${idol.name}" required>
        </div>
        <div class="form-group">
            <label>标签 (逗号分隔)</label>
            <input type="text" id="idol-tags" value="${Array.isArray(idol.tags) ? idol.tags.join(', ') : idol.tags}" placeholder="帅气, 温柔">
        </div>
        <div class="form-group">
            <label>起始日期 (开始爱上的日期)</label>
            <input type="date" id="idol-start-date" value="${idol.startDate || ''}">
        </div>
        <div class="form-group">
            <label>角色生日</label>
            <input type="text" id="idol-birthday" value="${idol.birthday || ''}" placeholder="例如：3月21日">
        </div>
        <div class="form-group">
            <label>爱好 (逗号分隔)</label>
            <input type="text" id="idol-hobbies" value="${idol.hobbies || ''}" placeholder="例如：唱歌, 跳舞, 打篮球">
        </div>
        <div class="form-group">
            <label>冷知识</label>
            <textarea id="idol-fun-facts" rows="3" placeholder="记录一些有趣的小知识...">${idol.funFacts || ''}</textarea>
        </div>
        <button type="submit" class="btn-save">保存</button>
    `;

    modal.style.display = 'block';
}

function editIdol(index) {
    openIdolEditor(index);
}

function deleteIdol(index) {
    if (confirm('确定要删除吗？')) {
        const idols = Storage.get('idols') || [];
        idols.splice(index, 1);
        Storage.set('idols', idols);
        renderIdols();
    }
}

// ========== 足迹模块 ==========
function renderTravels() {
    const travels = Storage.get('travels') || [];
    const grid = document.getElementById('travels-grid');
    grid.innerHTML = '';

    travels.forEach((travel, index) => {
        const card = document.createElement('div');
        card.className = 'travel-card';

        // 显示图片或emoji
        const imageContent = travel.image
            ? `<img src="${travel.image}" alt="${travel.place}" style="width:100%;height:100%;object-fit:cover;">`
            : travel.emoji;

        card.innerHTML = `
            <div class="travel-image">${imageContent}</div>
            <div class="travel-info">
                <h3>${travel.place}</h3>
                <p class="travel-date">${travel.date}</p>
                <p class="travel-desc">${travel.desc}</p>
                <div style="margin-top:1rem">
                    <button onclick="editTravel(${index})" class="btn-edit-small" style="margin-right:0.5rem">编辑</button>
                    <button onclick="deleteTravel(${index})" class="btn-delete-small">删除</button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

function openTravelEditor(index = null) {
    currentMode = 'travel';
    currentIndex = index;
    const modal = document.getElementById('editor-modal');
    const title = document.getElementById('editor-title');
    const form = document.getElementById('editor-form');

    title.textContent = index !== null ? '编辑足迹' : '添加足迹';

    const travel = index !== null ? Storage.get('travels')[index] : { emoji: '', place: '', date: '', desc: '', image: '' };

    form.innerHTML = `
        <div class="form-group">
            <label>上传图片 (建议500KB以内)</label>
            <input type="file" id="travel-image" accept="image/*" onchange="previewTravelImage(this)">
            <div id="travel-image-preview" style="margin-top:1rem">
                ${travel.image ? `<img src="${travel.image}" style="max-width:200px;border-radius:10px;">` : ''}
            </div>
        </div>
        <div class="form-group">
            <label>地点</label>
            <input type="text" id="travel-place" value="${travel.place}" required>
        </div>
        <div class="form-group">
            <label>日期</label>
            <input type="date" id="travel-date" value="${travel.date}" required>
        </div>
        <div class="form-group">
            <label>感想</label>
            <textarea id="travel-desc" rows="4" required>${travel.desc}</textarea>
        </div>
        <button type="submit" class="btn-save">保存</button>
    `;

    modal.style.display = 'block';
}

function editTravel(index) {
    openTravelEditor(index);
}

function deleteTravel(index) {
    if (confirm('确定要删除吗？')) {
        const travels = Storage.get('travels') || [];
        travels.splice(index, 1);
        Storage.set('travels', travels);
        renderTravels();
    }
}

// ========== 美食日记模块 ==========
function renderFood() {
    const foods = Storage.get('foods') || [];
    const diary = document.getElementById('food-diary');
    diary.innerHTML = '';

    foods.forEach((food, index) => {
        const item = document.createElement('div');
        item.className = 'food-item';

        // 显示图片或emoji
        const imageContent = food.image
            ? `<img src="${food.image}" alt="${food.name}" style="width:80px;height:80px;object-fit:cover;border-radius:10px;margin-right:1rem;">`
            : `<span style="font-size:2.5rem;margin-right:1rem;">${food.emoji}</span>`;

        item.innerHTML = `
            <div class="food-header">
                ${imageContent}
                <div style="flex:1;">
                    <span class="food-name">${food.name}</span>
                    <span class="food-date">${food.date}</span>
                </div>
            </div>
            <p class="food-content">${food.content}</p>
            <div style="margin-top:1rem">
                <button onclick="editFood(${index})" class="btn-edit-small" style="margin-right:0.5rem">编辑</button>
                <button onclick="deleteFood(${index})" class="btn-delete-small">删除</button>
            </div>
        `;
        diary.appendChild(item);
    });
}

function openFoodEditor(index = null) {
    currentMode = 'food';
    currentIndex = index;
    const modal = document.getElementById('editor-modal');
    const title = document.getElementById('editor-title');
    const form = document.getElementById('editor-form');

    title.textContent = index !== null ? '编辑美食' : '记录美食';

    const food = index !== null ? Storage.get('foods')[index] : { emoji: '', name: '', date: '', content: '', image: '' };

    form.innerHTML = `
        <div class="form-group">
            <label>上传图片 (建议500KB以内)</label>
            <input type="file" id="food-image" accept="image/*" onchange="previewFoodImage(this)">
            <div id="food-image-preview" style="margin-top:1rem">
                ${food.image ? `<img src="${food.image}" style="max-width:200px;border-radius:10px;">` : ''}
            </div>
        </div>
        <div class="form-group">
            <label>美食名称</label>
            <input type="text" id="food-name" value="${food.name}" required>
        </div>
        <div class="form-group">
            <label>日期</label>
            <input type="date" id="food-date" value="${food.date}" required>
        </div>
        <div class="form-group">
            <label>感想</label>
            <textarea id="food-content" rows="4" required>${food.content}</textarea>
        </div>
        <button type="submit" class="btn-save">保存</button>
    `;

    modal.style.display = 'block';
}

function editFood(index) {
    openFoodEditor(index);
}

function deleteFood(index) {
    if (confirm('确定要删除吗？')) {
        const foods = Storage.get('foods') || [];
        foods.splice(index, 1);
        Storage.set('foods', foods);
        renderFood();
    }
}

// ========== 暖暖模块 ==========
function renderNuan() {
    const nuans = Storage.get('nuans') || [];
    const gallery = document.getElementById('nuan-gallery');
    gallery.innerHTML = '';

    nuans.forEach((nuan, index) => {
        const item = document.createElement('div');
        item.className = 'nuan-item';

        // 显示图片或emoji
        const imageContent = nuan.image
            ? `<img src="${nuan.image}" alt="${nuan.title}" style="width:100%;height:100%;object-fit:cover;">`
            : nuan.emoji;

        item.innerHTML = `
            <div class="nuan-image">${imageContent}</div>
            <div class="nuan-info">
                <h3>${nuan.title}</h3>
                <p>${nuan.desc}</p>
                <div style="margin-top:1rem">
                    <button onclick="editNuan(${index})" class="btn-edit-small" style="margin-right:0.5rem">编辑</button>
                    <button onclick="deleteNuan(${index})" class="btn-delete-small">删除</button>
                </div>
            </div>
        `;
        gallery.appendChild(item);
    });
}

function openNuanEditor(index = null) {
    currentMode = 'nuan';
    currentIndex = index;
    const modal = document.getElementById('editor-modal');
    const title = document.getElementById('editor-title');
    const form = document.getElementById('editor-form');

    title.textContent = index !== null ? '编辑搭配' : '添加搭配';

    const nuan = index !== null ? Storage.get('nuans')[index] : { emoji: '', title: '', desc: '', image: '' };

    form.innerHTML = `
        <div class="form-group">
            <label>上传图片 (建议500KB以内)</label>
            <input type="file" id="nuan-image" accept="image/*" onchange="previewNuanImage(this)">
            <div id="nuan-image-preview" style="margin-top:1rem">
                ${nuan.image ? `<img src="${nuan.image}" style="max-width:200px;border-radius:10px;">` : ''}
            </div>
        </div>
        <div class="form-group">
            <label>标题</label>
            <input type="text" id="nuan-title" value="${nuan.title}" required>
        </div>
        <div class="form-group">
            <label>描述</label>
            <textarea id="nuan-desc" rows="3" required>${nuan.desc}</textarea>
        </div>
        <button type="submit" class="btn-save">保存</button>
    `;

    modal.style.display = 'block';
}

function editNuan(index) {
    openNuanEditor(index);
}

function deleteNuan(index) {
    if (confirm('确定要删除吗？')) {
        const nuans = Storage.get('nuans') || [];
        nuans.splice(index, 1);
        Storage.set('nuans', nuans);
        renderNuan();
    }
}

// ========== 动态模块 ==========
function renderMoments() {
    const moments = Storage.get('moments') || [];
    const grid = document.getElementById('moments-grid');
    grid.innerHTML = '';

    moments.forEach((moment, index) => {
        const card = document.createElement('div');
        card.className = 'moment-card';

        // 显示图片或emoji
        const imageContent = moment.image
            ? `<img src="${moment.image}" alt="${moment.content}" style="width:60px;height:60px;object-fit:cover;border-radius:10px;margin-bottom:1rem;">`
            : `<div class="moment-emoji">${moment.emoji}</div>`;

        card.innerHTML = `
            ${imageContent}
            <div class="moment-header">
                <span class="moment-date">${moment.date}</span>
            </div>
            <p class="moment-content">${moment.content}</p>
            <div style="margin-top:1rem">
                <button onclick="editMoment(${index})" class="btn-edit-small" style="margin-right:0.5rem">编辑</button>
                <button onclick="deleteMoment(${index})" class="btn-delete-small">删除</button>
            </div>
        `;
        grid.appendChild(card);
    });
}

function openMomentEditor(index = null) {
    currentMode = 'moment';
    currentIndex = index;
    const modal = document.getElementById('editor-modal');
    const title = document.getElementById('editor-title');
    const form = document.getElementById('editor-form');

    title.textContent = index !== null ? '编辑动态' : '发布动态';

    const moment = index !== null ? Storage.get('moments')[index] : { emoji: '', date: '', content: '', image: '' };

    form.innerHTML = `
        <div class="form-group">
            <label>上传图片 (建议500KB以内, 可选)</label>
            <input type="file" id="moment-image" accept="image/*" onchange="previewMomentImage(this)">
            <div id="moment-image-preview" style="margin-top:1rem">
                ${moment.image ? `<img src="${moment.image}" style="max-width:200px;border-radius:10px;">` : ''}
            </div>
        </div>
        <div class="form-group">
            <label>日期</label>
            <input type="date" id="moment-date" value="${moment.date}" required>
        </div>
        <div class="form-group">
            <label>内容</label>
            <textarea id="moment-content" rows="4" required>${moment.content}</textarea>
        </div>
        <button type="submit" class="btn-save">保存</button>
    `;

    modal.style.display = 'block';
}

function editMoment(index) {
    openMomentEditor(index);
}

function deleteMoment(index) {
    if (confirm('确定要删除吗？')) {
        const moments = Storage.get('moments') || [];
        moments.splice(index, 1);
        Storage.set('moments', moments);
        renderMoments();
    }
}

// ========== 图片上传辅助功能 ==========
// 切换emoji和图片输入方式
function toggleAvatarType() {
    const avatarType = document.querySelector('input[name="avatar-type"]:checked').value;
    document.getElementById('emoji-input').style.display = avatarType === 'emoji' ? 'block' : 'none';
    document.getElementById('image-input').style.display = avatarType === 'image' ? 'block' : 'none';
}

// 预览上传的图片
function previewImage(input) {
    const preview = document.getElementById('image-preview');
    if (input.files && input.files[0]) {
        const file = input.files[0];

        // 检查文件大小（建议500KB以内）
        if (file.size > 500 * 1024) {
            alert('图片文件过大，建议选择500KB以内的图片');
            return;
        }

        const reader = new FileReader();
        reader.onload = function(e) {
            preview.innerHTML = `<img src="${e.target.result}" style="max-width:200px;border-radius:10px;">`;
        };
        reader.readAsDataURL(file);
    }
}

// 预览足迹图片
function previewTravelImage(input) {
    const preview = document.getElementById('travel-image-preview');
    if (input.files && input.files[0]) {
        const file = input.files[0];
        if (file.size > 500 * 1024) {
            alert('图片文件过大，建议选择500KB以内的图片');
            return;
        }
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.innerHTML = `<img src="${e.target.result}" style="max-width:200px;border-radius:10px;">`;
        };
        reader.readAsDataURL(file);
    }
}

// 预览美食图片
function previewFoodImage(input) {
    const preview = document.getElementById('food-image-preview');
    if (input.files && input.files[0]) {
        const file = input.files[0];
        if (file.size > 500 * 1024) {
            alert('图片文件过大，建议选择500KB以内的图片');
            return;
        }
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.innerHTML = `<img src="${e.target.result}" style="max-width:200px;border-radius:10px;">`;
        };
        reader.readAsDataURL(file);
    }
}

// 预览暖暖图片
function previewNuanImage(input) {
    const preview = document.getElementById('nuan-image-preview');
    if (input.files && input.files[0]) {
        const file = input.files[0];
        if (file.size > 500 * 1024) {
            alert('图片文件过大，建议选择500KB以内的图片');
            return;
        }
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.innerHTML = `<img src="${e.target.result}" style="max-width:200px;border-radius:10px;">`;
        };
        reader.readAsDataURL(file);
    }
}

// 预览动态图片
function previewMomentImage(input) {
    const preview = document.getElementById('moment-image-preview');
    if (input.files && input.files[0]) {
        const file = input.files[0];
        if (file.size > 500 * 1024) {
            alert('图片文件过大，建议选择500KB以内的图片');
            return;
        }
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.innerHTML = `<img src="${e.target.result}" style="max-width:200px;border-radius:10px;">`;
        };
        reader.readAsDataURL(file);
    }
}

// ========== 通用保存功能 ==========
function saveData(event) {
    event.preventDefault();

    if (currentMode === 'idol') {
        const idols = Storage.get('idols') || [];
        const avatarType = document.querySelector('input[name="avatar-type"]:checked')?.value || 'emoji';
        const imageInput = document.getElementById('idol-image');

        const processIdol = (imageData = null) => {
            const newIdol = {
                emoji: avatarType === 'emoji' ? document.getElementById('idol-emoji').value : '',
                name: document.getElementById('idol-name').value,
                tags: document.getElementById('idol-tags').value.split(',').map(t => t.trim()).filter(t => t),
                image: avatarType === 'image' ? imageData : '',
                startDate: document.getElementById('idol-start-date').value,
                birthday: document.getElementById('idol-birthday').value,
                hobbies: document.getElementById('idol-hobbies').value,
                funFacts: document.getElementById('idol-fun-facts').value
            };

            if (currentIndex !== null) {
                idols[currentIndex] = newIdol;
            } else {
                idols.push(newIdol);
            }

            Storage.set('idols', idols);
            renderIdols();
            closeEditor();
        };

        // 如果选择了图片上传且有文件
        if (avatarType === 'image' && imageInput?.files && imageInput.files[0]) {
            const reader = new FileReader();
            reader.onload = function(e) {
                processIdol(e.target.result);
            };
            reader.readAsDataURL(imageInput.files[0]);
            return; // 等待异步读取完成
        } else if (avatarType === 'image' && currentIndex !== null) {
            // 编辑模式下，如果没有选择新文件，保留原有图片
            const oldIdol = idols[currentIndex];
            processIdol(oldIdol.image);
            return;
        } else {
            processIdol();
            return;
        }
    } else if (currentMode === 'travel') {
        const travels = Storage.get('travels') || [];
        const imageInput = document.getElementById('travel-image');

        const processTravel = (imageData = null) => {
            const newTravel = {
                emoji: '',
                place: document.getElementById('travel-place').value,
                date: document.getElementById('travel-date').value,
                desc: document.getElementById('travel-desc').value,
                image: imageData || ''
            };

            if (currentIndex !== null) {
                travels[currentIndex] = newTravel;
            } else {
                travels.push(newTravel);
            }

            Storage.set('travels', travels);
            renderTravels();
            closeEditor();
        };

        // 如果有上传新图片
        if (imageInput?.files && imageInput.files[0]) {
            const reader = new FileReader();
            reader.onload = function(e) {
                processTravel(e.target.result);
            };
            reader.readAsDataURL(imageInput.files[0]);
            return;
        } else if (currentIndex !== null) {
            // 编辑模式下，保留原有图片
            const oldTravel = travels[currentIndex];
            processTravel(oldTravel.image);
            return;
        } else {
            processTravel();
            return;
        }
    } else if (currentMode === 'food') {
        const foods = Storage.get('foods') || [];
        const imageInput = document.getElementById('food-image');

        const processFood = (imageData = null) => {
            const newFood = {
                emoji: '',
                name: document.getElementById('food-name').value,
                date: document.getElementById('food-date').value,
                content: document.getElementById('food-content').value,
                image: imageData || ''
            };

            if (currentIndex !== null) {
                foods[currentIndex] = newFood;
            } else {
                foods.unshift(newFood);
            }

            Storage.set('foods', foods);
            renderFood();
            closeEditor();
        };

        // 如果有上传新图片
        if (imageInput?.files && imageInput.files[0]) {
            const reader = new FileReader();
            reader.onload = function(e) {
                processFood(e.target.result);
            };
            reader.readAsDataURL(imageInput.files[0]);
            return;
        } else if (currentIndex !== null) {
            // 编辑模式下，保留原有图片
            const oldFood = foods[currentIndex];
            processFood(oldFood.image);
            return;
        } else {
            processFood();
            return;
        }
    } else if (currentMode === 'nuan') {
        const nuans = Storage.get('nuans') || [];
        const imageInput = document.getElementById('nuan-image');

        const processNuan = (imageData = null) => {
            const newNuan = {
                emoji: '',
                title: document.getElementById('nuan-title').value,
                desc: document.getElementById('nuan-desc').value,
                image: imageData || ''
            };

            if (currentIndex !== null) {
                nuans[currentIndex] = newNuan;
            } else {
                nuans.push(newNuan);
            }

            Storage.set('nuans', nuans);
            renderNuan();
            closeEditor();
        };

        // 如果有上传新图片
        if (imageInput?.files && imageInput.files[0]) {
            const reader = new FileReader();
            reader.onload = function(e) {
                processNuan(e.target.result);
            };
            reader.readAsDataURL(imageInput.files[0]);
            return;
        } else if (currentIndex !== null) {
            // 编辑模式下，保留原有图片
            const oldNuan = nuans[currentIndex];
            processNuan(oldNuan.image);
            return;
        } else {
            processNuan();
            return;
        }
    } else if (currentMode === 'moment') {
        const moments = Storage.get('moments') || [];
        const imageInput = document.getElementById('moment-image');

        const processMoment = (imageData = null) => {
            const newMoment = {
                emoji: '',
                date: document.getElementById('moment-date').value,
                content: document.getElementById('moment-content').value,
                image: imageData || ''
            };

            if (currentIndex !== null) {
                moments[currentIndex] = newMoment;
            } else {
                moments.unshift(newMoment);
            }

            Storage.set('moments', moments);
            renderMoments();
            closeEditor();
        };

        // 如果有上传新图片
        if (imageInput?.files && imageInput.files[0]) {
            const reader = new FileReader();
            reader.onload = function(e) {
                processMoment(e.target.result);
            };
            reader.readAsDataURL(imageInput.files[0]);
            return;
        } else if (currentIndex !== null) {
            // 编辑模式下，保留原有图片
            const oldMoment = moments[currentIndex];
            processMoment(oldMoment.image);
            return;
        } else {
            processMoment();
            return;
        }
    }
}

// 关闭编辑器
function closeEditor() {
    document.getElementById('editor-modal').style.display = 'none';
    currentMode = null;
    currentIndex = null;
}

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', () => {
    renderIdols();
    renderTravels();
    renderFood();
    renderNuan();
    renderMoments();

    // 点击模态框外部关闭
    document.getElementById('editor-modal').addEventListener('click', (e) => {
        if (e.target.id === 'editor-modal') {
            closeEditor();
        }
    });

    // ESC键关闭
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeEditor();
        }
    });

    // 平滑滚动
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
});

// 添加按钮样式
const style = document.createElement('style');
style.textContent = `
    .btn-edit-small, .btn-delete-small, .btn-view-small {
        padding: 6px 12px;
        border: none;
        border-radius: 12px;
        font-size: 0.85rem;
        cursor: pointer;
        transition: all 0.3s ease;
    }
    .btn-view-small {
        background-color: var(--deep-blue);
        color: white;
    }
    .btn-view-small:hover {
        background-color: var(--primary-blue);
    }
    .btn-edit-small {
        background-color: var(--light-blue);
        color: white;
    }
    .btn-edit-small:hover {
        background-color: var(--primary-blue);
    }
    .btn-delete-small {
        background-color: #FFE0E0;
        color: #FF6B6B;
    }
    .btn-delete-small:hover {
        background-color: #FF6B6B;
        color: white;
    }
`;
document.head.appendChild(style);
