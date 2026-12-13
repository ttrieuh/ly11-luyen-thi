(function () {
  function escapeHtml(value) {
    return String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  function formatTime(seconds) {
    const safeSeconds = Math.max(0, Math.round(seconds));
    const minutes = Math.floor(safeSeconds / 60);
    const remainder = safeSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
  }

  function showToast(message) {
    const toast = document.querySelector('#toast');
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(showToast.timeout);
    showToast.timeout = setTimeout(() => toast.classList.remove('is-visible'), 2800);
  }

  function renderLessonPicker() {
    const chapters = [
      { number: 2, title: 'CHƯƠNG 2 · SÓNG', lessons: window.PhysicsContent.lessons.filter(item => item.chapter === 2) }
    ];
    document.querySelector('#lesson-picker').innerHTML = chapters.map(chapter => `
      <h3>${chapter.title}</h3>
      ${chapter.lessons.map(lesson => `
        <label>
          <input type="checkbox" name="lesson" value="${lesson.number}" checked>
          <span><b>Bài ${lesson.number}</b><small>${escapeHtml(lesson.title)}</small></span>
        </label>`).join('')}
    `).join('');
  }

  function renderExamGrid() {
    document.querySelector('#exam-grid').innerHTML = window.PhysicsExamData.fixedExams.map((exam, index) => `
      <article class="exam-card">
        <div class="exam-number"><span>MÃ ${escapeHtml(exam.code)}</span><span>${escapeHtml(exam.difficulty)}</span></div>
        <h3>${escapeHtml(exam.title)}</h3>
        <p>${escapeHtml(exam.subtitle)}</p>
        <footer><span>28 câu · 50 phút</span><button type="button" data-start-exam="${exam.id}">Bắt đầu ${String(index + 1).padStart(2, '0')}</button></footer>
      </article>
    `).join('');
  }

  function renderHome() {
    renderLessonPicker();
    renderExamGrid();
    updateMistakeCount();
  }

  function renderKnowledgeList(chapter, activeLesson) {
    const lessons = window.PhysicsContent.lessons.filter(item => item.chapter === chapter);
    document.querySelector('#knowledge-lesson-list').innerHTML = lessons.map(lesson => `
      <button class="${lesson.number === activeLesson ? 'is-active' : ''}" type="button" data-lesson="${lesson.number}"><b>Bài ${lesson.number}</b><br>${escapeHtml(lesson.title)}</button>
    `).join('');
    document.querySelectorAll('[data-chapter]').forEach(button => button.classList.toggle('is-active', Number(button.dataset.chapter) === chapter));
  }

  function renderLesson(lessonNumber) {
    const lesson = window.PhysicsContent.lessons.find(item => item.number === Number(lessonNumber)) || window.PhysicsContent.lessons[0];
    renderKnowledgeList(lesson.chapter, lesson.number);
    document.querySelector('#lesson-content').innerHTML = `
      <header class="lesson-hero">
        <small>CHƯƠNG ${lesson.chapter} · BÀI ${lesson.number}</small>
        <h2>${escapeHtml(lesson.title)}</h2>
        <p>${escapeHtml(lesson.summary)}</p>
      </header>
      <section class="lesson-block">
        <h3>Hiểu trước khi tính</h3>
        <ul class="concept-list">${lesson.concepts.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
      </section>
      <section class="lesson-block">
        <h3>Công thức và điều kiện</h3>
        <div class="formula-grid">${lesson.formulas.map(formula => `
          <article class="formula-card"><strong>${escapeHtml(formula.expr)}</strong><span>${escapeHtml(formula.note)}</span><small>${escapeHtml(formula.unit)}</small></article>
        `).join('')}</div>
      </section>
      <section class="lesson-block">
        <h3>Bẫy thường gặp</h3>
        <ul class="trap-list">${lesson.traps.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
      </section>
      <section class="lesson-block">
        <h3>Móc nhớ</h3>
        <p>${escapeHtml(lesson.tip)}</p>
        <div class="lesson-actions">${lesson.number >= 8 ? `<button class="button button--dark" type="button" data-practice-lesson="${lesson.number}">Luyện riêng Bài ${lesson.number}</button>` : '<span>Chương 1 được giữ làm tài liệu tham khảo; đề kiểm tra chỉ dùng Bài 8–15.</span>'}<button class="button button--ghost" type="button" data-open-tool>Mở bàn tính</button></div>
      </section>
    `;
  }

  function renderChapter(chapter) {
    const first = window.PhysicsContent.lessons.find(item => item.chapter === Number(chapter));
    if (first) renderLesson(first.number);
  }

  function renderStudy() {
    document.querySelector('#study-content').innerHTML = window.PhysicsContent.studyMethods.map(method => `
      <article class="study-card ${method.wide ? 'is-wide' : ''} ${method.dark ? 'is-dark' : ''}">
        <span class="study-index">${method.index}</span>
        <h2>${escapeHtml(method.title)}</h2>
        <p>${escapeHtml(method.text)}</p>
        <ul>${method.items.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
      </article>
    `).join('');
  }

  function updateMistakeCount() {
    const count = window.ExamState.getMistakes().length;
    const target = document.querySelector('#mistake-count-home');
    if (target) target.textContent = `${count} câu đang chờ`;
  }

  function renderHistory() {
    const mistakes = window.ExamState.getMistakes();
    const history = window.ExamState.getHistory();
    document.querySelector('#mistake-list').innerHTML = mistakes.length ? mistakes.map(item => `
      <article class="mistake-row">
        <span>${item.lesson}</span>
        <div><b>${escapeHtml(item.topic || `Bài ${item.lesson}`)}</b><small>Sai ${item.wrongCount} lần · ${escapeHtml(item.question.prompt)}</small></div>
        <button type="button" data-remove-mistake="${escapeHtml(item.key)}" aria-label="Bỏ câu khỏi sổ lỗi">×</button>
      </article>
    `).join('') : '<div class="empty-state">Sổ lỗi đang trống. Hãy làm một đề để hệ thống tìm đúng phần cần ôn.</div>';
    document.querySelector('#history-list').innerHTML = history.length ? history.map(item => `
      <article class="history-row"><span>${numberDisplay(item.score)}</span><div><b>${escapeHtml(item.title)}</b><small>${new Date(item.createdAt).toLocaleString('vi-VN')} · ${item.correct}/${item.totalQuestions} câu · ${formatTime(item.elapsedSeconds)}</small></div></article>
    `).join('') : '<div class="empty-state">Chưa có lượt làm bài nào trên thiết bị này.</div>';
    updateMistakeCount();
  }

  function sectionHeader(label, title, note) {
    return `<header><div><small>${label}</small><h2>${title}</h2></div><span>${note}</span></header>`;
  }

  function renderMcq(question, index, value) {
    return `<article class="question" id="${question.id}">
      <div class="question-title"><span class="question-number">CÂU ${index + 1}</span><span>${escapeHtml(question.prompt)}</span></div>
      <div class="option-grid">${question.options.map((option, optionIndex) => `
        <label><input type="radio" name="${question.id}" value="${optionIndex}" ${Number(value) === optionIndex ? 'checked' : ''}><span class="choice-letter">${String.fromCharCode(65 + optionIndex)}</span><span>${escapeHtml(option)}</span></label>
      `).join('')}</div>
    </article>`;
  }

  function renderTrueFalse(question, index, value = {}) {
    return `<article class="question" id="${question.id}">
      <div class="question-title"><span class="question-number">CÂU ${index + 1}</span><span>${escapeHtml(question.prompt)}</span></div>
      <div class="tf-statements">${question.statements.map((statement, statementIndex) => `
        <div class="tf-row"><span>${String.fromCharCode(97 + statementIndex)}) ${escapeHtml(statement)}</span>
          <label><input type="radio" name="${question.id}-${statementIndex}" value="true" ${value[statementIndex] === true ? 'checked' : ''}>Đúng</label>
          <label><input type="radio" name="${question.id}-${statementIndex}" value="false" ${value[statementIndex] === false ? 'checked' : ''}>Sai</label>
        </div>`).join('')}</div>
    </article>`;
  }

  function renderShort(question, index, value = '') {
    return `<article class="question" id="${question.id}">
      <div class="question-title"><span class="question-number">CÂU ${index + 1}</span><span>${escapeHtml(question.prompt)}</span></div>
      <input class="short-input" type="text" inputmode="decimal" name="${question.id}" value="${escapeHtml(value)}" placeholder="Nhập đáp số">
    </article>`;
  }

  function renderQuestionNavigation(exam) {
    const groups = [['I', exam.multipleChoice || []], ['II', exam.trueFalse || []], ['III', exam.shortAnswer || []]];
    document.querySelector('#question-nav').innerHTML = groups.filter(([, questions]) => questions.length).map(([label, questions]) => `
      <div class="nav-group"><span>Phần ${label}</span><div>${questions.map((question, index) => `<a href="#${question.id}" data-nav-id="${question.id}">${index + 1}</a>`).join('')}</div></div>
    `).join('');
  }

  function renderExam(exam, answers = {}) {
    const mcqs = exam.multipleChoice || [];
    const tfs = exam.trueFalse || [];
    const shorts = exam.shortAnswer || [];
    document.querySelector('#active-exam-code').textContent = `MÃ ${exam.code}`;
    document.querySelector('#active-exam-title').textContent = exam.title;
    document.querySelector('#exam-subtitle').textContent = exam.subtitle;
    document.querySelector('#exam-title').textContent = exam.title;
    document.querySelector('#exam-duration').textContent = `${exam.durationMinutes} phút`;
    document.querySelector('#exam-question-count').textContent = `${mcqs.length + tfs.length + shorts.length} câu`;
    document.querySelector('#exam-atoms').textContent = exam.atoms || '';
    const sections = [];
    if (mcqs.length) sections.push(`<section class="paper-section">${sectionHeader('PHẦN I', 'Trắc nghiệm nhiều lựa chọn', `${mcqs.length} câu · 0,25 điểm/câu trước quy đổi`)}${mcqs.map((question, index) => renderMcq(question, index, answers[question.id])).join('')}</section>`);
    if (tfs.length) sections.push(`<section class="paper-section">${sectionHeader('PHẦN II', 'Trắc nghiệm đúng – sai', `${tfs.length} câu · chấm theo số ý đúng`)}${tfs.map((question, index) => renderTrueFalse(question, index, answers[question.id])).join('')}</section>`);
    if (shorts.length) sections.push(`<section class="paper-section">${sectionHeader('PHẦN III', 'Trả lời ngắn', `${shorts.length} câu · 0,25 điểm/câu trước quy đổi`)}${shorts.map((question, index) => renderShort(question, index, answers[question.id])).join('')}</section>`);
    document.querySelector('#question-sections').innerHTML = sections.join('');
    renderQuestionNavigation(exam);
    updateExamProgress(exam, answers);
  }

  function collectAnswers(exam, form) {
    const answers = {};
    (exam.multipleChoice || []).forEach(question => {
      const checked = form.querySelector(`input[name="${question.id}"]:checked`);
      if (checked) answers[question.id] = Number(checked.value);
    });
    (exam.trueFalse || []).forEach(question => {
      const values = {};
      question.statements.forEach((_, index) => {
        const checked = form.querySelector(`input[name="${question.id}-${index}"]:checked`);
        if (checked) values[index] = checked.value === 'true';
      });
      if (Object.keys(values).length) answers[question.id] = values;
    });
    (exam.shortAnswer || []).forEach(question => {
      const input = form.elements[question.id];
      if (input && input.value.trim()) answers[question.id] = input.value.trim();
    });
    return answers;
  }

  function answeredQuestionIds(exam, answers) {
    const answered = [];
    (exam.multipleChoice || []).forEach(question => { if (answers[question.id] !== undefined) answered.push(question.id); });
    (exam.trueFalse || []).forEach(question => { if (Object.keys(answers[question.id] || {}).length === question.statements.length) answered.push(question.id); });
    (exam.shortAnswer || []).forEach(question => { if (String(answers[question.id] || '').trim()) answered.push(question.id); });
    return answered;
  }

  function updateExamProgress(exam, answers) {
    const total = window.ExamState.examQuestionCount(exam);
    const answered = answeredQuestionIds(exam, answers);
    document.querySelector('#answered-count').textContent = `${answered.length}/${total}`;
    document.querySelector('#answer-progress').style.width = `${total ? answered.length / total * 100 : 0}%`;
    document.querySelectorAll('[data-nav-id]').forEach(link => link.classList.toggle('is-answered', answered.includes(link.dataset.navId)));
  }

  function numberDisplay(value) {
    return new Intl.NumberFormat('vi-VN', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value);
  }

  function renderResult(exam, result, elapsedSeconds) {
    const label = result.total >= 8 ? 'Nắm chắc' : result.total >= 6.5 ? 'Đang tiến bộ' : result.total >= 5 ? 'Cần củng cố' : 'Quay lại nền tảng';
    const weak = result.weakLessons.slice(0, 3);
    document.querySelector('#result-content').innerHTML = `
      <div class="result-summary">
        <div class="score-orbit"><b>${numberDisplay(result.total)}</b><span>/10</span></div>
        <p class="eyebrow">${label.toUpperCase()}</p>
        <h2>${escapeHtml(exam.title)}</h2>
        <p>${result.details.filter(item => item.correct).length}/${result.details.length} câu trọn vẹn · ${formatTime(elapsedSeconds)}</p>
      </div>
      <div class="score-parts">
        <div><b>${numberDisplay(result.parts.multipleChoice)}</b><span>Phần I</span></div>
        <div><b>${numberDisplay(result.parts.trueFalse)}</b><span>Phần II</span></div>
        <div><b>${numberDisplay(result.parts.shortAnswer)}</b><span>Phần III</span></div>
      </div>
      ${weak.length ? `<section><h3>Nên ôn kĩ</h3><p>${weak.map(item => `Bài ${item.lesson} (${item.count} câu chưa đúng)`).join(' · ')}</p><div class="lesson-actions">${weak.map(item => `<button class="button button--ghost" type="button" data-result-lesson="${item.lesson}">Mở Bài ${item.lesson}</button>`).join('')}</div></section>` : '<p>Bạn không có câu sai trong lượt này.</p>'}
      <section class="result-list"><h3>Đối chiếu từng câu</h3>${result.details.map(detail => `
        <article class="result-item ${detail.correct ? 'is-correct' : ''}">
          <b>${detail.section} · Câu ${detail.number} · ${detail.correct ? 'Đúng' : 'Chưa đúng'} · ${numberDisplay(detail.points)} điểm</b>
          <p>Bạn chọn: ${escapeHtml(detail.userAnswer)}</p>
          ${detail.correct ? '' : `<p>Đáp án: ${escapeHtml(detail.correctAnswer)}</p>`}
          <p>${escapeHtml(detail.explanation || '')}</p>
        </article>`).join('')}</section>
      <div class="lesson-actions"><button class="button button--dark" type="button" data-result-home>Về trang luyện</button><button class="button button--signal" type="button" data-result-mistakes>Luyện câu sai</button></div>
    `;
    document.querySelector('#result-dialog').showModal();
  }

  window.ExamUI = {
    escapeHtml,
    formatTime,
    showToast,
    renderHome,
    renderLesson,
    renderChapter,
    renderStudy,
    renderHistory,
    renderExam,
    collectAnswers,
    updateExamProgress,
    renderResult,
    updateMistakeCount
  };
})();
