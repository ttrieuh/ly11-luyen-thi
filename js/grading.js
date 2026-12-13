(function () {
  function normalizeText(value) {
    return String(value ?? '').trim().toLowerCase().replace(',', '.').replace(/\s+/g, ' ');
  }

  function firstNumber(value) {
    const match = normalizeText(value).match(/[-+]?\d+(?:\.\d+)?/);
    return match ? Number(match[0]) : null;
  }

  function shortMatches(value, accepted) {
    const normalized = normalizeText(value);
    if (!normalized) return false;
    if (accepted.some(answer => normalizeText(answer) === normalized)) return true;
    const numericValue = firstNumber(value);
    if (!Number.isFinite(numericValue)) return false;
    return accepted.some(answer => {
      const numericAnswer = firstNumber(answer);
      if (!Number.isFinite(numericAnswer)) return false;
      const tolerance = Math.max(0.005, Math.abs(numericAnswer) * 0.005);
      return Math.abs(numericValue - numericAnswer) <= tolerance;
    });
  }

  function trueFalsePoints(correctCount) {
    return [0, 0.1, 0.25, 0.5, 1][correctCount] || 0;
  }

  function roundScore(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  function grade(exam, answers) {
    const mcqs = exam.multipleChoice || [];
    const tfs = exam.trueFalse || [];
    const shorts = exam.shortAnswer || [];
    const maximumRaw = mcqs.length * 0.25 + tfs.length + shorts.length * 0.25;
    const scale = maximumRaw > 0 ? 10 / maximumRaw : 0;
    const details = [];
    let multipleChoiceScore = 0;
    let trueFalseScore = 0;
    let shortAnswerScore = 0;

    mcqs.forEach((question, index) => {
      const selected = answers[question.id];
      const correct = Number(selected) === question.answer;
      const points = correct ? 0.25 * scale : 0;
      multipleChoiceScore += points;
      details.push({
        kind: 'mcq',
        section: 'Phần I',
        number: index + 1,
        question,
        correct,
        userAnswer: selected === undefined ? 'Chưa trả lời' : `${String.fromCharCode(65 + Number(selected))}. ${question.options[Number(selected)]}`,
        correctAnswer: `${String.fromCharCode(65 + question.answer)}. ${question.options[question.answer]}`,
        explanation: question.explanation,
        points: roundScore(points)
      });
    });

    tfs.forEach((question, index) => {
      const selected = answers[question.id] || {};
      let correctCount = 0;
      const statementResults = question.statements.map((statement, statementIndex) => {
        const value = selected[statementIndex];
        const correct = value === question.answers[statementIndex];
        if (correct) correctCount += 1;
        return {
          statement,
          value,
          correct,
          expected: question.answers[statementIndex],
          explanation: question.explanations[statementIndex]
        };
      });
      const points = trueFalsePoints(correctCount) * scale;
      trueFalseScore += points;
      details.push({
        kind: 'tf',
        section: 'Phần II',
        number: index + 1,
        question,
        correct: correctCount === 4,
        correctCount,
        statementResults,
        userAnswer: `${correctCount}/4 ý đúng`,
        correctAnswer: question.answers.map(value => value ? 'Đ' : 'S').join(' – '),
        explanation: question.explanations.join(' '),
        points: roundScore(points)
      });
    });

    shorts.forEach((question, index) => {
      const value = answers[question.id] ?? '';
      const correct = shortMatches(value, question.accepted || []);
      const points = correct ? 0.25 * scale : 0;
      shortAnswerScore += points;
      details.push({
        kind: 'short',
        section: 'Phần III',
        number: index + 1,
        question,
        correct,
        userAnswer: value || 'Chưa trả lời',
        correctAnswer: question.answerLabel,
        explanation: question.explanation,
        points: roundScore(points)
      });
    });

    const lessonCounts = {};
    details.filter(detail => !detail.correct).forEach(detail => {
      const lesson = detail.question.lesson || 0;
      lessonCounts[lesson] = (lessonCounts[lesson] || 0) + 1;
    });
    const weakLessons = Object.entries(lessonCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([lesson, count]) => ({ lesson: Number(lesson), count }));

    const total = roundScore(multipleChoiceScore + trueFalseScore + shortAnswerScore);
    const roundedMultipleChoice = roundScore(multipleChoiceScore);
    const roundedTrueFalse = roundScore(trueFalseScore);
    const roundedShortAnswer = roundScore(shortAnswerScore);
    const roundingAdjustment = roundScore(total - roundedMultipleChoice - roundedTrueFalse - roundedShortAnswer);

    return {
      total,
      parts: {
        multipleChoice: roundedMultipleChoice,
        trueFalse: roundedTrueFalse,
        shortAnswer: roundScore(roundedShortAnswer + roundingAdjustment)
      },
      details,
      incorrect: details.filter(detail => !detail.correct),
      weakLessons
    };
  }

  window.ExamGrading = { grade, trueFalsePoints };
})();
