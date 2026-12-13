(function () {
  const KEYS = {
    session: 'ly11-session-v1',
    history: 'ly11-history-v1',
    mistakes: 'ly11-mistakes-v1',
    seen: 'ly11-seen-v1',
    counter: 'ly11-counter-v1'
  };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function allQuestions(exam) {
    return [...(exam.multipleChoice || []), ...(exam.trueFalse || []), ...(exam.shortAnswer || [])];
  }

  function examQuestionCount(exam) {
    return allQuestions(exam).length;
  }

  function nextCounter() {
    const value = Number(localStorage.getItem(KEYS.counter) || 0) + 1;
    localStorage.setItem(KEYS.counter, String(value));
    return value;
  }

  function overlapWithSeen(exam, seenSet) {
    return allQuestions(exam).filter(question => seenSet.has(question.sourceId || question.id)).length;
  }

  function buildFreshExam() {
    const seenSet = new Set(read(KEYS.seen, []));
    const counter = nextCounter();
    let bestExam = null;
    let bestOverlap = Number.POSITIVE_INFINITY;
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const seed = Date.now() + counter * 1009 + attempt * 7919;
      const exam = window.PhysicsExamData.buildExam({
        seed,
        id: `fresh-${counter}-${attempt}`,
        code: String((seed % 9000) + 1000),
        title: 'Đề luyện mới chống lặp',
        subtitle: 'Ưu tiên câu bạn chưa gặp gần đây',
        kind: 'fresh',
        excludeSourceIds: [...seenSet]
      });
      const overlap = overlapWithSeen(exam, seenSet);
      if (overlap < bestOverlap) {
        bestExam = exam;
        bestOverlap = overlap;
      }
      if (overlap === 0) break;
    }
    return bestExam;
  }

  function buildRoomExam(rawCode) {
    const code = String(rawCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    if (code.length < 4) throw new Error('Mã phòng cần ít nhất 4 chữ hoặc số.');
    return window.PhysicsExamData.buildExam({
      seed: window.PhysicsExamData.hashString(`LY11|${code}`),
      id: `room-${code}`,
      code,
      title: `Phòng cùng mã ${code}`,
      subtitle: 'Cùng mã · cùng câu · cùng thứ tự',
      kind: 'room'
    });
  }

  function buildQuickExam() {
    const counter = nextCounter();
    return window.PhysicsExamData.buildExam({
      seed: Date.now() + counter * 31,
      id: `quick-${counter}`,
      code: 'NHANH',
      title: 'Luyện nhanh 10 câu',
      subtitle: 'Nhận dạng mô hình và kiểm tra đơn vị',
      kind: 'quick',
      mcqCount: 10,
      tfCount: 0,
      shortCount: 0,
      durationMinutes: 15
    });
  }

  function mixedCounts(total) {
    if (total >= 28) return { mcqCount: 18, tfCount: 4, shortCount: 6 };
    if (total >= 20) return { mcqCount: 13, tfCount: 3, shortCount: 4 };
    return { mcqCount: 8, tfCount: 2, shortCount: 2 };
  }

  function buildLessonExam(selectedLessons, options = {}) {
    const lessons = [...new Set(selectedLessons.map(Number))].filter(number => number >= 8 && number <= 15);
    if (!lessons.length) throw new Error('Hãy chọn ít nhất một bài.');
    const total = Number(options.count || 12);
    const mode = options.mode || 'mcq';
    const counts = mode === 'mixed' ? mixedCounts(total) : { mcqCount: total, tfCount: 0, shortCount: 0 };
    const counter = nextCounter();
    const seenSet = new Set(read(KEYS.seen, []));
    let bestExam = null;
    let bestOverlap = Number.POSITIVE_INFINITY;
    for (let attempt = 0; attempt < 18; attempt += 1) {
      const seed = Date.now() + counter * 131 + attempt * 104729;
      const exam = window.PhysicsExamData.buildExam({
        seed,
        id: `lesson-${counter}-${attempt}`,
        code: lessons.join('-'),
        title: `Kiểm tra ${lessons.length} bài đã chọn`,
        subtitle: `Bài ${lessons.join(', ')} · ${mode === 'mixed' ? 'hỗn hợp 3 phần' : 'trắc nghiệm'} · ưu tiên câu mới`,
        kind: 'lesson',
        lessons,
        excludeSourceIds: [...seenSet],
        ...counts,
        durationMinutes: Math.max(15, Math.round(total * 1.8))
      });
      const overlap = overlapWithSeen(exam, seenSet);
      if (overlap < bestOverlap) {
        bestExam = exam;
        bestOverlap = overlap;
      }
      if (overlap === 0) break;
    }
    return bestExam;
  }

  function getMistakes() {
    return read(KEYS.mistakes, []).filter(item => Number(item.lesson) >= 8 && Number(item.lesson) <= 15);
  }

  function removeMistake(key) {
    write(KEYS.mistakes, getMistakes().filter(item => item.key !== key));
  }

  function clearMistakes() {
    localStorage.removeItem(KEYS.mistakes);
  }

  function buildMistakeExam() {
    const mistakes = getMistakes();
    if (!mistakes.length) throw new Error('Sổ lỗi đang trống.');
    const multipleChoice = [];
    const trueFalse = [];
    const shortAnswer = [];
    mistakes.slice(0, 28).forEach((entry, index) => {
      const question = { ...entry.question, id: `mistake-${index + 1}` };
      if (entry.kind === 'mcq') multipleChoice.push(question);
      if (entry.kind === 'tf') trueFalse.push(question);
      if (entry.kind === 'short') shortAnswer.push(question);
    });
    return {
      id: `mistakes-${Date.now()}`,
      code: 'SO-LOI',
      title: 'Luyện lại sổ lỗi',
      subtitle: 'Những câu bạn từng trả lời sai',
      kind: 'mistakes',
      durationMinutes: Math.max(15, Math.round(mistakes.length * 1.8)),
      source: 'Sổ lỗi lưu trên thiết bị này.',
      atoms: 'Lấy π ≈ 3,14; đổi đơn vị về SI trước khi tính.',
      multipleChoice,
      trueFalse,
      shortAnswer
    };
  }

  function getHistory() {
    return read(KEYS.history, []);
  }

  function clearHistory() {
    localStorage.removeItem(KEYS.history);
  }

  function markSeen(exam) {
    const current = read(KEYS.seen, []);
    const merged = [...current, ...allQuestions(exam).map(question => question.sourceId || question.id)];
    write(KEYS.seen, [...new Set(merged)].slice(-300));
  }

  function recordAttempt(exam, result, elapsedSeconds) {
    markSeen(exam);
    const history = getHistory();
    history.unshift({
      id: `${Date.now()}-${exam.id}`,
      title: exam.title,
      code: exam.code,
      score: result.total,
      elapsedSeconds,
      correct: result.details.filter(detail => detail.correct).length,
      totalQuestions: result.details.length,
      createdAt: new Date().toISOString()
    });
    write(KEYS.history, history.slice(0, 30));

    const mistakes = getMistakes();
    const map = new Map(mistakes.map(item => [item.key, item]));
    result.details.filter(detail => !detail.correct).forEach(detail => {
      const sourceId = detail.question.sourceId || detail.question.id;
      const key = `${detail.kind}:${sourceId}`;
      const previous = map.get(key);
      map.set(key, {
        key,
        kind: detail.kind,
        lesson: detail.question.lesson,
        topic: detail.question.topic,
        question: detail.question,
        wrongCount: (previous?.wrongCount || 0) + 1,
        updatedAt: new Date().toISOString()
      });
    });
    result.details.filter(detail => detail.correct).forEach(detail => {
      const key = `${detail.kind}:${detail.question.sourceId || detail.question.id}`;
      if (map.has(key)) map.delete(key);
    });
    write(KEYS.mistakes, [...map.values()].sort((a, b) => b.wrongCount - a.wrongCount).slice(0, 100));
  }

  function saveSession(payload) {
    write(KEYS.session, payload);
  }

  function readSession() {
    return read(KEYS.session, null);
  }

  function clearSession() {
    localStorage.removeItem(KEYS.session);
  }

  window.ExamState = {
    examQuestionCount,
    buildFreshExam,
    buildRoomExam,
    buildQuickExam,
    buildLessonExam,
    buildMistakeExam,
    getMistakes,
    removeMistake,
    clearMistakes,
    getHistory,
    clearHistory,
    recordAttempt,
    saveSession,
    readSession,
    clearSession
  };
})();
