(function () {
  const views = [...document.querySelectorAll('[data-view-panel]')];
  let currentView = 'home';
  let currentExam = null;
  let currentAnswers = {};
  let examStartedAt = 0;
  let remainingSeconds = 0;
  let timerId = null;

  function showView(name) {
    currentView = name;
    document.body.classList.toggle('is-exam-active', name === 'exam');
    views.forEach(view => { view.hidden = view.dataset.viewPanel !== name; });
    document.querySelectorAll('[data-view]').forEach(button => button.classList.toggle('is-active', button.dataset.view === name));
    if (name === 'history') window.ExamUI.renderHistory();
    if (name === 'study') window.ExamUI.renderStudy();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateTimer() {
    const timer = document.querySelector('#exam-timer');
    timer.textContent = window.ExamUI.formatTime(remainingSeconds);
    timer.style.background = remainingSeconds <= 300 ? 'var(--signal)' : 'var(--cyan)';
    if (remainingSeconds <= 0) {
      clearInterval(timerId);
      timerId = null;
      submitExam(true);
      return;
    }
    remainingSeconds -= 1;
  }

  function startTimer() {
    clearInterval(timerId);
    updateTimer();
    timerId = setInterval(updateTimer, 1000);
  }

  function saveSession() {
    if (!currentExam) return;
    window.ExamState.saveSession({
      exam: currentExam,
      answers: currentAnswers,
      remainingSeconds,
      examStartedAt
    });
  }

  function startExam(exam, options = {}) {
    currentExam = exam;
    currentAnswers = options.answers || {};
    examStartedAt = options.examStartedAt || Date.now();
    remainingSeconds = Number.isFinite(options.remainingSeconds) ? options.remainingSeconds : exam.durationMinutes * 60;
    window.ExamUI.renderExam(exam, currentAnswers);
    showView('exam');
    startTimer();
    saveSession();
  }

  function exitExam() {
    if (!currentExam) { showView('home'); return; }
    currentAnswers = window.ExamUI.collectAnswers(currentExam, document.querySelector('#exam-form'));
    saveSession();
    clearInterval(timerId);
    timerId = null;
    showView('home');
    renderResumeBanner();
    window.ExamUI.showToast('Đã lưu bài đang làm trên thiết bị này.');
  }

  function elapsedSeconds() {
    return currentExam ? Math.max(0, currentExam.durationMinutes * 60 - remainingSeconds) : 0;
  }

  function submitExam(fromTimer = false) {
    if (!currentExam) return;
    const form = document.querySelector('#exam-form');
    currentAnswers = window.ExamUI.collectAnswers(currentExam, form);
    const total = window.ExamState.examQuestionCount(currentExam);
    const answered = Object.keys(currentAnswers).length;
    if (!fromTimer && answered < total && !window.confirm(`Bạn mới trả lời ${answered}/${total} câu. Vẫn nộp bài?`)) return;
    clearInterval(timerId);
    timerId = null;
    const spent = elapsedSeconds();
    const result = window.ExamGrading.grade(currentExam, currentAnswers);
    window.ExamState.recordAttempt(currentExam, result, spent);
    window.ExamState.clearSession();
    window.ExamUI.renderResult(currentExam, result, spent);
    window.ExamUI.updateMistakeCount();
  }

  function selectedLessons() {
    return [...document.querySelectorAll('input[name="lesson"]:checked')].map(input => Number(input.value));
  }

  function updateBuilderSummary() {
    const selected = selectedLessons();
    const target = document.querySelector('#builder-summary');
    if (!selected.length) target.textContent = 'Chưa chọn bài nào';
    else if (selected.length === 8) target.textContent = 'Đang chọn cả 8 bài Sóng';
    else target.textContent = `Đang chọn Bài ${selected.join(', ')}`;
  }

  function buildSelection() {
    try {
      const count = Number(document.querySelector('input[name="question-count"]:checked')?.value || 12);
      const mode = document.querySelector('input[name="exam-mode"]:checked')?.value || 'mcq';
      startExam(window.ExamState.buildLessonExam(selectedLessons(), { count, mode }));
    } catch (error) {
      window.ExamUI.showToast(error.message);
    }
  }

  function renderResumeBanner() {
    document.querySelector('#resume-banner')?.remove();
    const saved = window.ExamState.readSession();
    if (!saved?.exam) return;
    const banner = document.createElement('section');
    banner.id = 'resume-banner';
    banner.className = 'shell';
    banner.innerHTML = `<div class="builder-panel" style="position:static;margin-top:1.25rem;color:white"><b>Bài đang làm: ${window.ExamUI.escapeHtml(saved.exam.title)}</b><p style="margin:.35rem 0 1rem;color:#b7c7cb">Còn ${window.ExamUI.formatTime(saved.remainingSeconds)} · đáp án đã lưu trên máy</p><div class="hero-actions"><button class="button button--signal" type="button" data-resume-exam>Tiếp tục</button><button class="button button--ghost" type="button" data-discard-session>Bỏ bản lưu</button></div></div>`;
    document.querySelector('.command-strip').before(banner);
  }

  function closeDialog(target) {
    const dialog = target.closest('dialog');
    if (dialog?.open) dialog.close();
  }

  function handleClick(event) {
    window.PhysicsTools.handleClick(event);
    const viewButton = event.target.closest('[data-view]');
    if (viewButton) { showView(viewButton.dataset.view); return; }
    if (event.target.closest('[data-go="home"]')) { showView('home'); return; }
    const fixed = event.target.closest('[data-start-exam]');
    if (fixed) {
      const exam = window.PhysicsExamData.fixedExams.find(item => item.id === fixed.dataset.startExam);
      if (exam) startExam(exam);
      return;
    }
    if (event.target.closest('[data-start-fresh]')) { startExam(window.ExamState.buildFreshExam()); return; }
    if (event.target.closest('[data-start-quick]')) { startExam(window.ExamState.buildQuickExam()); return; }
    if (event.target.closest('[data-build-selection]')) { buildSelection(); return; }
    if (event.target.closest('[data-open-room]')) { document.querySelector('#room-dialog').showModal(); return; }
    if (event.target.closest('[data-start-room]')) {
      try {
        const exam = window.ExamState.buildRoomExam(document.querySelector('#room-code').value);
        document.querySelector('#room-dialog').close();
        startExam(exam);
      } catch (error) { window.ExamUI.showToast(error.message); }
      return;
    }
    if (event.target.closest('[data-open-tool]')) { document.querySelector('#tool-dialog').showModal(); return; }
    if (event.target.closest('[data-open-help]')) { document.querySelector('#help-dialog').showModal(); return; }
    if (event.target.closest('[data-close-dialog]')) { closeDialog(event.target); return; }
    if (event.target.closest('[data-exit-exam]')) { exitExam(); return; }
    if (event.target.closest('[data-submit-exam]')) { submitExam(); return; }
    if (event.target.closest('[data-review-mistakes]')) {
      try { startExam(window.ExamState.buildMistakeExam()); } catch (error) { window.ExamUI.showToast(error.message); }
      return;
    }
    const chapter = event.target.closest('[data-chapter]');
    if (chapter) { window.ExamUI.renderChapter(Number(chapter.dataset.chapter)); return; }
    const lesson = event.target.closest('[data-lesson]');
    if (lesson) { window.ExamUI.renderLesson(Number(lesson.dataset.lesson)); return; }
    const practice = event.target.closest('[data-practice-lesson]');
    if (practice) { startExam(window.ExamState.buildLessonExam([Number(practice.dataset.practiceLesson)], { count: 12, mode: 'mixed' })); return; }
    const remove = event.target.closest('[data-remove-mistake]');
    if (remove) { window.ExamState.removeMistake(remove.dataset.removeMistake); window.ExamUI.renderHistory(); return; }
    if (event.target.closest('[data-clear-mistakes]')) { window.ExamState.clearMistakes(); window.ExamUI.renderHistory(); return; }
    if (event.target.closest('[data-clear-history]')) { window.ExamState.clearHistory(); window.ExamUI.renderHistory(); return; }
    if (event.target.closest('[data-resume-exam]')) {
      const saved = window.ExamState.readSession();
      if (saved?.exam) startExam(saved.exam, saved);
      return;
    }
    if (event.target.closest('[data-discard-session]')) { window.ExamState.clearSession(); renderResumeBanner(); return; }
    if (event.target.closest('[data-close-result]')) { document.querySelector('#result-dialog').close(); return; }
    if (event.target.closest('[data-result-home]')) { document.querySelector('#result-dialog').close(); showView('home'); return; }
    if (event.target.closest('[data-result-mistakes]')) {
      document.querySelector('#result-dialog').close();
      try { startExam(window.ExamState.buildMistakeExam()); } catch (error) { window.ExamUI.showToast(error.message); }
      return;
    }
    const weakLesson = event.target.closest('[data-result-lesson]');
    if (weakLesson) { document.querySelector('#result-dialog').close(); window.ExamUI.renderLesson(Number(weakLesson.dataset.resultLesson)); showView('knowledge'); }
  }

  function handleFormChange(event) {
    if (event.target.matches('input[name="lesson"]')) updateBuilderSummary();
    if (!currentExam || !event.target.closest('#exam-form')) return;
    currentAnswers = window.ExamUI.collectAnswers(currentExam, document.querySelector('#exam-form'));
    window.ExamUI.updateExamProgress(currentExam, currentAnswers);
    saveSession();
  }

  function initialize() {
    window.ExamUI.renderHome();
    window.ExamUI.renderLesson(8);
    window.ExamUI.renderStudy();
    window.ExamUI.renderHistory();
    window.PhysicsTools.render();
    updateBuilderSummary();
    renderResumeBanner();
    document.addEventListener('click', handleClick);
    document.addEventListener('change', handleFormChange);
    document.addEventListener('input', handleFormChange);
    document.querySelector('#exam-form').addEventListener('submit', event => { event.preventDefault(); submitExam(); });
    window.addEventListener('beforeunload', saveSession);
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  initialize();
})();
