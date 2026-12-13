(function () {
  const TWO_PI = 2 * Math.PI;

  function hashString(value) {
    let hash = 2166136261;
    for (const char of String(value)) {
      hash ^= char.charCodeAt(0);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function rngFrom(seed) {
    let state = seed >>> 0;
    return function () {
      state += 0x6d2b79f5;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(items, rng) {
    const result = [...items];
    for (let index = result.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(rng() * (index + 1));
      [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
    }
    return result;
  }

  function round(value, digits = 2) {
    const power = 10 ** digits;
    return Math.round((value + Number.EPSILON) * power) / power;
  }

  function numberText(value, digits = 2) {
    return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: digits }).format(round(value, digits));
  }

  function answerForms(value, digits = 2) {
    const raw = String(round(value, digits));
    const fixed = round(value, digits).toFixed(digits).replace(/0+$/, '').replace(/\.$/, '');
    return [...new Set([raw, fixed, raw.replace('.', ','), fixed.replace('.', ',')])];
  }

  function numericMcq({ id, lesson, topic, prompt, correct, unit = '', digits = 2, factors, explanation, rng, family }) {
    const values = [correct, ...factors.map(factor => typeof factor === 'function' ? factor(correct) : correct * factor)]
      .map(value => round(value, digits));
    const unique = [...new Set(values)];
    while (unique.length < 4) unique.push(round(correct + unique.length + 1, digits));
    const correctText = `${numberText(round(correct, digits), digits)}${unit ? ` ${unit}` : ''}`;
    const options = shuffle(unique.slice(0, 4).map(value => `${numberText(value, digits)}${unit ? ` ${unit}` : ''}`), rng);
    return { id, lesson, topic, prompt, options, answer: options.indexOf(correctText), explanation, family };
  }

  function textMcq({ id, lesson, topic, prompt, correct, distractors, explanation, rng, family }) {
    const options = shuffle([correct, ...distractors], rng);
    return { id, lesson, topic, prompt, options, answer: options.indexOf(correct), explanation, family };
  }

  function mcqForLesson(lesson, variant, rng) {
    const id = `m-${lesson}-${variant}`;
    const topic = window.PhysicsContent.lessons.find(item => item.number === lesson).topic;
    if (lesson === 1) {
      const f = 2 + variant % 5;
      const correct = 1 / f;
      return numericMcq({ id, lesson, topic, prompt: `Một vật dao động điều hoà với tần số ${f} Hz. Chu kì dao động bằng`, correct, unit: 's', digits: 3, factors: [2, 1 / TWO_PI, TWO_PI], explanation: `Dùng T = 1/f = 1/${f} = ${numberText(correct, 3)} s.`, rng });
    }
    if (lesson === 2) {
      const cycles = 4 + variant % 5;
      const duration = 2 + (variant % 3);
      const correct = cycles / duration;
      return numericMcq({ id, lesson, topic, prompt: `Trên đồ thị x–t, vật thực hiện ${cycles} dao động toàn phần trong ${duration} s. Tần số là`, correct, unit: 'Hz', digits: 2, factors: [1 / 2, 2, TWO_PI], explanation: `Tần số là số dao động trong một giây: f = N/Δt = ${cycles}/${duration} = ${numberText(correct)} Hz.`, rng });
    }
    if (lesson === 3) {
      const amplitude = 4 + variant % 5;
      const frequency = 1 + variant % 3;
      const correct = TWO_PI * frequency * amplitude;
      return numericMcq({ id, lesson, topic, prompt: `Vật dao động điều hoà có A = ${amplitude} cm và f = ${frequency} Hz. Tốc độ cực đại gần nhất với`, correct, unit: 'cm/s', digits: 1, factors: [1 / TWO_PI, 1 / 2, 2], explanation: `vₘₐₓ = ωA = 2πfA ≈ ${numberText(correct, 1)} cm/s.`, rng });
    }
    if (lesson === 4) {
      const period = 0.8 + (variant % 5) * 0.2;
      const correct = period / 4;
      return numericMcq({ id, lesson, topic, prompt: `Vật bắt đầu ở biên dương. Thời gian ngắn nhất để vật tới vị trí cân bằng là bao nhiêu nếu T = ${numberText(period, 1)} s?`, correct, unit: 's', digits: 2, factors: [2, 4, 1 / 2], explanation: `Từ biên đến vị trí cân bằng ứng với một phần tư chu kì: Δt = T/4 = ${numberText(correct)} s.`, rng });
    }
    if (lesson === 5) {
      const ratio = variant % 2 === 0 ? 0.5 : Math.SQRT1_2;
      const correct = ratio ** 2 * 100;
      return numericMcq({ id, lesson, topic, prompt: `Khi vật có |x| = ${variant % 2 === 0 ? 'A/2' : 'A/√2'}, thế năng chiếm bao nhiêu phần trăm cơ năng?`, correct, unit: '%', digits: 0, factors: [2, 1 / 2, 4], explanation: `Wₜ/W = x²/A², nên tỉ lệ bằng ${numberText(correct, 0)}%.`, rng });
    }
    if (lesson === 6) {
      const options = shuffle(['tần số của ngoại lực tuần hoàn', 'tần số riêng của hệ trong mọi trường hợp', 'tổng hai tần số', 'hiệu hai tần số'], rng);
      const correct = 'tần số của ngoại lực tuần hoàn';
      return { id, lesson, topic, prompt: 'Ở trạng thái ổn định, tần số của dao động cưỡng bức bằng', options, answer: options.indexOf(correct), explanation: 'Ngoại lực tuần hoàn quyết định tần số của dao động cưỡng bức; tần số riêng ảnh hưởng mạnh tới biên độ.' };
    }
    if (lesson === 7) {
      const spring = 40 + 10 * (variant % 5);
      const amplitudeCm = 4 + variant % 4;
      const correct = 0.5 * spring * (amplitudeCm / 100) ** 2;
      return numericMcq({ id, lesson, topic, prompt: `Con lắc lò xo có k = ${spring} N/m, biên độ ${amplitudeCm} cm. Cơ năng bằng`, correct, unit: 'J', digits: 3, factors: [2, 4, 100], explanation: `Đổi A = ${amplitudeCm / 100} m rồi dùng W = ½kA² = ${numberText(correct, 3)} J.`, rng });
    }
    if (lesson === 8) {
      const equationType = variant % 10;
      if (equationType === 0) {
        const speed = 12 + 3 * (variant % 7);
        const frequency = 3 + variant % 6;
        const correct = speed / frequency;
        return numericMcq({ id, lesson, topic, prompt: `Sóng truyền với tốc độ ${speed} m/s và tần số ${frequency} Hz. Bước sóng là`, correct, unit: 'm', digits: 2, factors: [2, 1 / 2, TWO_PI], explanation: `λ = v/f = ${speed}/${frequency} = ${numberText(correct)} m.`, rng });
      }
      if (equationType === 1) {
        const spatialFactor = [0.01, 0.02, 0.025, 0.04, 0.05][Math.floor(variant / 10) % 5];
        const timeFactor = variant === 11 ? 2 : 2 + 2 * (variant % 4);
        const correct = 2 / spatialFactor;
        return numericMcq({
          id, lesson, topic,
          prompt: `Một sóng có phương trình u = A cos π(${numberText(spatialFactor, 3)}x − ${timeFactor}t), trong đó x và u tính bằng cm, t tính bằng s. Bước sóng bằng`,
          correct, unit: 'cm', digits: 0, factors: [2, 1 / 2, timeFactor / 2],
          explanation: `Khai triển pha: k = ${numberText(spatialFactor, 3)}π rad/cm. Do λ = 2π/k nên λ = 2/${numberText(spatialFactor, 3)} = ${numberText(correct, 0)} cm.`, rng
        });
      }
      if (equationType === 2) {
        const omegaFactor = variant === 2 ? 20 : 10 + 2 * (variant % 8);
        const spaceFactor = variant === 2 ? 1 : [0.2, 0.25, 0.5, 1][variant % 4];
        const spaceTerm = spaceFactor === 1 ? 'x' : `${numberText(spaceFactor, 2)}x`;
        const correct = omegaFactor / 2;
        return numericMcq({
          id, lesson, topic,
          prompt: `Sóng cơ có phương trình u = A cos ${omegaFactor}π(t − ${spaceTerm}) (cm), với t tính bằng s. Tần số của sóng bằng`,
          correct, unit: 'Hz', digits: 1, factors: [2, 1 / 2, TWO_PI],
          explanation: `Hệ số của t là ω = ${omegaFactor}π rad/s. Suy ra f = ω/(2π) = ${numberText(correct, 1)} Hz.`, rng
        });
      }
      if (equationType === 3) {
        const omega = 8 + 2 * (variant % 7);
        const waveNumber = 2 + variant % 5;
        const correct = omega / waveNumber;
        return numericMcq({
          id, lesson, topic,
          prompt: `Phương trình sóng có dạng u = 4 cos(${omega}t − ${waveNumber}x + π/3) (cm), với x tính bằng m, t bằng s. Tốc độ truyền sóng là`,
          correct, unit: 'm/s', digits: 2, factors: [2, 1 / 2, TWO_PI],
          explanation: `Đọc ω = ${omega} rad/s và k = ${waveNumber} rad/m. Tốc độ v = ω/k = ${numberText(correct)} m/s.`, rng
        });
      }
      if (equationType === 4) {
        const group = Math.floor(variant / 10);
        const travelsPositive = group % 2 === 0;
        const sign = travelsPositive ? '−' : '+';
        const omegaFactor = 4 + 2 * group;
        const waveFactor = 1 + group;
        const options = shuffle(['theo chiều dương Ox', 'theo chiều âm Ox', 'không truyền, chỉ dao động tại chỗ', 'theo phương vuông góc Ox'], rng);
        const correct = travelsPositive ? 'theo chiều dương Ox' : 'theo chiều âm Ox';
        return {
          id, lesson, topic,
          prompt: `Sóng có phương trình u = A cos(${omegaFactor}πt ${sign} ${waveFactor}πx + φ), với x tăng theo trục Ox. Sóng truyền`,
          options, answer: options.indexOf(correct),
          explanation: `Dạng ωt − kx + φ truyền theo chiều dương Ox; dạng ωt + kx + φ truyền theo chiều âm Ox.`
        };
      }
      if (equationType === 5) {
        const amplitude = 2 + variant % 7;
        return numericMcq({
          id, lesson, topic,
          prompt: `Sóng có phương trình u = ${amplitude} cos(12πt − 0,4πx) (cm). Biên độ sóng bằng`,
          correct: amplitude, unit: 'cm', digits: 0, factors: [2, 1 / 2, 12],
          explanation: `Biên độ là hệ số đứng trước hàm cos, nên A = ${amplitude} cm.`, rng
        });
      }
      if (equationType === 6) {
        const omegaFactor = 4 + 2 * (variant % 7);
        const correct = 2 / omegaFactor;
        return numericMcq({
          id, lesson, topic,
          prompt: `Trong phương trình u = A cos(${omegaFactor}πt − 2πx), t tính bằng s. Chu kì của sóng bằng`,
          correct, unit: 's', digits: 3, factors: [2, 1 / 2, omegaFactor],
          explanation: `ω = ${omegaFactor}π rad/s; T = 2π/ω = 2/${omegaFactor} = ${numberText(correct, 3)} s.`, rng
        });
      }
      if (equationType === 7) {
        const waveNumberFactor = [0.25, 0.4, 0.5, 0.8, 1][Math.floor(variant / 10) % 5];
        const correct = 2 / waveNumberFactor;
        return numericMcq({
          id, lesson, topic,
          prompt: `Phương trình u = A cos(8πt − ${numberText(waveNumberFactor, 2)}πx), với x tính bằng m. Bước sóng bằng`,
          correct, unit: 'm', digits: 2, factors: [2, 1 / 2, 8],
          explanation: `k = ${numberText(waveNumberFactor, 2)}π rad/m; λ = 2π/k = ${numberText(correct)} m.`, rng
        });
      }
      if (equationType === 8) {
        const waveNumberFactor = [0.5, 1, 1.5, 2][variant % 4];
        const distance = [0.25, 0.5, 0.75, 1][Math.floor(variant / 4) % 4];
        const correct = Math.PI * waveNumberFactor * distance;
        return numericMcq({
          id, lesson, topic,
          prompt: `Sóng u = A cos(10πt − ${numberText(waveNumberFactor, 1)}πx), x tính bằng m. Hai điểm cách nhau ${numberText(distance, 2)} m có độ lệch pha bằng`,
          correct, unit: 'rad', digits: 2, factors: [2, 1 / 2, 1 / Math.PI],
          explanation: `Δφ = kΔx = ${numberText(waveNumberFactor, 1)}π·${numberText(distance, 2)} = ${numberText(correct)} rad.`, rng
        });
      }
      const spaceFactor = [0.1, 0.2, 0.25, 0.5][variant % 4];
      const omegaFactor = 12 + 2 * (variant % 6);
      const correct = 1 / spaceFactor;
      return numericMcq({
        id, lesson, topic,
        prompt: `Sóng có phương trình u = A cos ${omegaFactor}π(t − ${numberText(spaceFactor, 2)}x), x tính bằng m, t bằng s. Tốc độ truyền sóng là`,
        correct, unit: 'm/s', digits: 2, factors: [2, 1 / 2, omegaFactor / 2],
        explanation: `Khai triển cho ω = ${omegaFactor}π và k = ${omegaFactor}π·${numberText(spaceFactor, 2)}. Vì v = ω/k nên v = 1/${numberText(spaceFactor, 2)} = ${numberText(correct)} m/s.`, rng
      });
    }
    if (lesson === 9) {
      const type = variant % 10;
      const group = Math.floor((variant - 1) / 10);
      if (type === 0) return textMcq({ id, lesson, topic, family: 'longitudinal-example', prompt: ['Trường hợp nào là sóng dọc?', 'Dao động nào tạo ra sóng dọc?', 'Ví dụ nào có phương dao động trùng phương truyền?'][group], correct: ['sóng âm trong không khí', 'sóng nén truyền dọc một lò xo', 'sóng âm trong nước'][group], distractors: ['sóng trên dây căng', 'sóng điện từ', 'sóng ánh sáng'], explanation: 'Sóng dọc có phần tử môi trường dao động theo phương truyền sóng.', rng });
      if (type === 1) return textMcq({ id, lesson, topic, family: 'transverse-example', prompt: ['Ví dụ điển hình của sóng ngang là', 'Trường hợp nào có phương dao động vuông góc phương truyền?', 'Trong các hiện tượng sau, đâu là sóng ngang?'][group], correct: ['sóng trên sợi dây căng', 'sóng điện từ', 'sóng trên dây khi đầu dây dao động vuông góc dây'][group], distractors: ['sóng âm trong không khí', 'sóng nén trong lò xo', 'sóng âm trong nước'], explanation: 'Sóng ngang có phương dao động vuông góc phương truyền.', rng });
      if (type === 2) return textMcq({ id, lesson, topic, family: 'mechanical-medium', prompt: ['Sóng cơ không truyền được trong', 'Môi trường nào không thể truyền sóng cơ?', 'Khi bỏ nguồn âm vào môi trường nào thì âm không truyền đi?'][group], correct: 'chân không', distractors: ['chất rắn', 'chất lỏng', 'chất khí'], explanation: 'Sóng cơ cần môi trường vật chất để truyền.', rng });
      if (type === 3) return textMcq({ id, lesson, topic, family: 'particle-motion', prompt: ['Một chiếc phao chỉ nhô lên hạ xuống khi sóng nước đi qua. Điều này chứng tỏ', 'Khi âm truyền từ loa tới tai, các phần tử không khí', 'Trong quá trình truyền sóng cơ, vật chất của môi trường'], correct: ['phần tử môi trường dao động quanh vị trí cân bằng, còn trạng thái và năng lượng truyền đi', 'chỉ dao động quanh vị trí cân bằng, không đi theo sóng tới tai', 'không bị chuyển dời theo sóng mà chỉ dao động cục bộ'][group], distractors: ['các phần tử đi cùng sóng', 'môi trường không nhận năng lượng', 'tốc độ phần tử luôn bằng tốc độ sóng'], explanation: 'Sóng truyền trạng thái dao động và năng lượng; phần tử chỉ dao động quanh vị trí cân bằng.', rng });
      if (type === 4) return textMcq({ id, lesson, topic, family: 'wave-speed-meaning', prompt: ['Tốc độ truyền sóng là', 'Đại lượng nào mô tả tốc độ lan truyền pha dao động?', 'Trong một môi trường, v của sóng cho biết'], correct: ['tốc độ lan truyền trạng thái dao động trong môi trường', 'tốc độ truyền pha của sóng', 'quãng đường trạng thái sóng truyền được trong một đơn vị thời gian'][group], distractors: ['tốc độ cực đại của phần tử', 'tốc độ chuyển động của nguồn', 'độ biến thiên biên độ'], explanation: 'Không đồng nhất tốc độ truyền sóng với tốc độ dao động của phần tử.', rng });
      if (type === 5) {
        const multiples = [1, 2, 3][group];
        return textMcq({ id, lesson, topic, family: 'same-phase', prompt: `Hai điểm trên cùng phương truyền cách nhau ${multiples}λ dao động`, correct: 'cùng pha', distractors: ['ngược pha', 'vuông pha', 'lệch pha π/4'], explanation: `Δφ = 2πd/λ = ${2 * multiples}π nên hai điểm cùng pha.`, rng });
      }
      if (type === 6) {
        const numerator = [1, 3, 5][group];
        return textMcq({ id, lesson, topic, family: 'opposite-phase', prompt: `Hai điểm trên cùng phương truyền cách nhau ${numerator}λ/2 dao động`, correct: 'ngược pha', distractors: ['cùng pha', 'vuông pha', 'không có liên hệ pha'], explanation: 'Khoảng cách bằng một số lẻ lần λ/2 cho độ lệch pha là số lẻ lần π.', rng });
      }
      if (type === 7) {
        const distance = 12 + 6 * group;
        const speed = 3 + group;
        return numericMcq({ id, lesson, topic, family: 'travel-time', prompt: `Sóng truyền quãng đường ${distance} m với tốc độ ${speed} m/s. Thời gian truyền là`, correct: distance / speed, unit: 's', digits: 1, factors: [2, 1 / 2, speed], explanation: 'Dùng t = s/v.', rng });
      }
      if (type === 8) {
        const speed = 18 + 6 * group;
        const frequency = 6 + 2 * group;
        return numericMcq({ id, lesson, topic, family: 'wavelength-basic', prompt: `Sóng cơ có v = ${speed} m/s và f = ${frequency} Hz. Bước sóng là`, correct: speed / frequency, unit: 'm', digits: 2, factors: [2, 1 / 2, frequency], explanation: 'λ = v/f.', rng });
      }
      return textMcq({ id, lesson, topic, family: 'medium-change', prompt: ['Khi sóng đi sang môi trường khác, đại lượng nào do nguồn giữ nguyên?', 'Một sóng truyền qua mặt phân cách. Đại lượng không đổi là', 'Đổi môi trường truyền nhưng giữ nguyên nguồn, đại lượng nào không đổi?'][group], correct: 'tần số', distractors: ['tốc độ', 'bước sóng', 'cả tốc độ và bước sóng'], explanation: 'Tần số do nguồn quyết định; v và λ có thể thay đổi.', rng });
    }
    if (lesson === 10) {
      const type = variant % 8;
      const occurrence = Math.floor((variant - 1) / 8);
      const boxes = 2 + (variant + occurrence) % 5;
      const timeDiv = [0.2, 0.5, 1][(variant + occurrence) % 3];
      if (type === 0) { const periodMs = boxes * timeDiv; return numericMcq({ id, lesson, topic, family: 'scope-grid', prompt: `Trên dao động kí, một chu kì chiếm ${boxes} ô; TIME/DIV = ${numberText(timeDiv, 1)} ms/ô. Tần số âm là`, correct: 1000 / periodMs, unit: 'Hz', digits: 0, factors: [2, 1 / 2, 1000], explanation: `T = ${boxes}·${numberText(timeDiv, 1)} = ${numberText(periodMs, 1)} ms; f = 1000/T(ms).`, rng }); }
      if (type === 1) { const cycles = 4 + (variant + occurrence) % 6; const durationMs = cycles * (2 + (variant + occurrence) % 4); return numericMcq({ id, lesson, topic, family: 'cycles-time', prompt: `Dao động kí ghi được ${cycles} chu kì trong ${durationMs} ms. Tần số tín hiệu bằng`, correct: cycles * 1000 / durationMs, unit: 'Hz', digits: 0, factors: [2, 1 / 2, 1000], explanation: 'f = N/Δt, nhớ đổi ms sang s.', rng }); }
      if (type === 2) { const frequency = 200 + 100 * (variant % 7); return numericMcq({ id, lesson, topic, family: 'period-from-frequency', prompt: `Âm có tần số ${frequency} Hz. Chu kì hiển thị trên dao động kí là`, correct: 1000 / frequency, unit: 'ms', digits: 2, factors: [2, 1 / 2, 1000], explanation: 'T(ms) = 1000/f(Hz).', rng }); }
      if (type === 3) return textMcq({ id, lesson, topic, family: 'scope-principle', prompt: ['Muốn đo tần số âm bằng dao động kí, trước hết cần xác định', 'Cơ sở để suy ra tần số từ màn hình dao động kí là hệ thức', 'Sau khi đo được chu kì T trên màn hình, tần số được tính bằng', 'Để giảm sai số khi đọc dao động kí, nên đo thời gian của'][occurrence], correct: ['thời gian của một chu kì', 'f = 1/T', 'f = 1/T', 'nhiều chu kì rồi chia cho số chu kì'][occurrence], distractors: ['biên độ cực đại', 'f = 2πT', 'v = f/T'], explanation: 'Đo chu kì theo trục thời gian rồi dùng f = 1/T.', rng });
      if (type === 4) { const frames = 8 + variant % 7; const duration = 0.01 * (2 + variant % 4); return numericMcq({ id, lesson, topic, family: 'sample-count', prompt: `Tín hiệu lặp lại ${frames} lần trong ${numberText(duration, 2)} s. Tần số gần nhất là`, correct: frames / duration, unit: 'Hz', digits: 0, factors: [2, 1 / 2, 10], explanation: 'f = N/Δt.', rng }); }
      if (type === 5) { const cycles = 3 + variant % 5; return textMcq({ id, lesson, topic, family: 'peak-count', prompt: `Một đoạn đồ thị từ đỉnh thứ nhất đến đỉnh thứ ${cycles + 1} chứa bao nhiêu chu kì?`, correct: `${cycles} chu kì`, distractors: [`${cycles + 1} chu kì`, `${cycles - 1} chu kì`, `${cycles + 2} chu kì`], explanation: 'N+1 đỉnh liên tiếp tạo N khoảng đỉnh–đỉnh, tức N chu kì.', rng }); }
      if (type === 6) { const wavelength = 0.4 + 0.1 * (variant % 5); const period = 0.1 + 0.05 * (variant % 4); return numericMcq({ id, lesson, topic, family: 'two-graphs-speed', prompt: `Từ đồ thị u–x đọc được λ = ${numberText(wavelength, 1)} m, từ đồ thị u–t đọc được T = ${numberText(period, 2)} s. Tốc độ sóng là`, correct: wavelength / period, unit: 'm/s', digits: 2, factors: [2, 1 / 2, period], explanation: 'v = λ/T.', rng }); }
      const durationMs = 1 + 0.5 * (variant % 6); return numericMcq({ id, lesson, topic, family: 'milliseconds', prompt: `Khoảng thời gian giữa hai đỉnh liên tiếp là ${numberText(durationMs, 1)} ms. Tần số âm bằng`, correct: 1000 / durationMs, unit: 'Hz', digits: 1, factors: [2, 1 / 2, 1000], explanation: 'Hai đỉnh liên tiếp cách nhau một chu kì.', rng });
    }
    if (lesson === 11) {
      const type = variant % 10;
      const group = Math.floor((variant - 1) / 10);
      if (type === 0) { const frequencyMHz = 80 + 20 * variant; return numericMcq({ id, lesson, topic, family: 'em-wavelength', prompt: `Sóng vô tuyến có f = ${frequencyMHz} MHz trong chân không. Bước sóng là`, correct: 300 / frequencyMHz, unit: 'm', digits: 2, factors: [2, 1 / 2, 1000], explanation: 'λ(m) = 300/f(MHz).', rng }); }
      if (type === 1) { const wavelength = [0.5, 0.6, 0.75][group]; return numericMcq({ id, lesson, topic, family: 'em-frequency', prompt: `Bức xạ điện từ trong chân không có λ = ${numberText(wavelength, 2)} m. Tần số bằng`, correct: 300 / wavelength, unit: 'MHz', digits: 0, factors: [2, 1 / 2, 1000], explanation: 'f(MHz) = 300/λ(m).', rng }); }
      if (type === 2) return textMcq({ id, lesson, topic, family: 'em-spectrum-order', prompt: ['Thứ tự bước sóng giảm dần đúng là', 'Xếp theo tần số tăng dần, thứ tự đúng là', 'Bức xạ nào có bước sóng lớn hơn ánh sáng nhìn thấy?'][group], correct: ['sóng vô tuyến → hồng ngoại → ánh sáng nhìn thấy → tử ngoại → tia X → gamma', 'sóng vô tuyến → hồng ngoại → ánh sáng nhìn thấy → tử ngoại → tia X → gamma', 'tia hồng ngoại'][group], distractors: ['gamma → tia X → tử ngoại → ánh sáng nhìn thấy → hồng ngoại → vô tuyến', 'tử ngoại → hồng ngoại → vô tuyến → tia X', 'tia gamma'], explanation: 'Trong chân không c = fλ; tần số tăng thì bước sóng giảm.', rng });
      if (type === 3) return textMcq({ id, lesson, topic, family: 'em-property', prompt: ['Phát biểu đúng về sóng điện từ là', 'Trong chân không, mọi sóng điện từ', 'Sóng điện từ có thể xảy ra hiện tượng nào?'][group], correct: ['là sóng ngang và truyền được trong chân không', 'truyền với cùng tốc độ c', 'phản xạ và khúc xạ'][group], distractors: ['là sóng dọc', 'không mang năng lượng', 'chỉ truyền trong vật chất'], explanation: 'Sóng điện từ là sóng ngang, mang năng lượng, truyền được trong chân không và có thể phản xạ, khúc xạ.', rng });
      if (type === 4) return textMcq({ id, lesson, topic, family: 'em-application', prompt: ['Bức xạ nổi bật với tác dụng nhiệt, dùng trong điều khiển từ xa là', 'Bức xạ dùng chụp X-quang là', 'Bức xạ thường dùng khử trùng là'][group], correct: ['tia hồng ngoại', 'tia X', 'tia tử ngoại'][group], distractors: ['sóng âm', 'sóng nước', 'tia gamma'], explanation: 'Mỗi vùng phổ có ứng dụng đặc trưng.', rng });
      if (type === 5) { const heightKm = 30000 + 3000 * variant; return numericMcq({ id, lesson, topic, family: 'satellite-roundtrip', prompt: `Tín hiệu vô tuyến truyền thẳng tới vệ tinh cao ${heightKm} km rồi phản xạ về. Thời gian khứ hồi gần nhất là`, correct: 2 * heightKm * 1000 / 3e8, unit: 's', digits: 3, factors: [1 / 2, 2, 1000], explanation: 'Tổng đường đi là 2h; t = 2h/c.', rng }); }
      if (type === 6) return textMcq({ id, lesson, topic, family: 'visible-range', prompt: `Bức xạ có bước sóng ${[0.45, 0.55, 0.65][group]} μm thuộc vùng`, correct: 'ánh sáng nhìn thấy', distractors: ['tia X', 'sóng vô tuyến', 'tia gamma'], explanation: 'Vùng nhìn thấy xấp xỉ 0,38–0,76 μm.', rng });
      if (type === 7) return textMcq({ id, lesson, topic, family: 'laser', prompt: ['Đặc điểm nổi bật của chùm laser là', 'So với ánh sáng thường, laser có', 'Trong các nhận định sau, nhận định đúng về laser là'][group], correct: ['tính đơn sắc, định hướng và kết hợp cao', 'độ định hướng cao và mật độ năng lượng lớn', 'chùm sáng hẹp, gần đơn sắc'][group], distractors: ['luôn an toàn cho mắt', 'là sóng âm', 'chỉ truyền trong chân không'], explanation: 'Laser có tính đơn sắc, kết hợp và định hướng cao.', rng });
      if (type === 8) return textMcq({ id, lesson, topic, family: 'em-transverse-vectors', prompt: ['Trong sóng điện từ, vectơ điện trường và từ trường', 'Sóng điện từ là sóng ngang vì', 'Ba phương E, B và phương truyền sóng'], correct: ['vuông góc nhau và cùng vuông góc phương truyền', 'E và B dao động vuông góc phương truyền', 'đôi một vuông góc'][group], distractors: ['luôn song song', 'cùng phương truyền', 'không có liên hệ'], explanation: 'E ⟂ B và cả hai vuông góc phương truyền.', rng });
      return textMcq({ id, lesson, topic, family: 'vacuum-speed', prompt: ['Tốc độ sóng điện từ trong chân không gần bằng', 'Đại lượng c trong hệ thức c = fλ có giá trị', 'Sóng FM và tia X trong chân không có'][group], correct: ['3·10⁸ m/s', '3·10⁸ m/s', 'cùng tốc độ 3·10⁸ m/s'][group], distractors: ['340 m/s', '3·10⁶ m/s', 'tốc độ phụ thuộc tần số'], explanation: 'Mọi sóng điện từ truyền trong chân không với tốc độ c.', rng });
    }
    if (lesson === 12) {
      const type = variant % 10;
      const group = Math.floor((variant - 1) / 10);
      const k = 1 + (variant + group) % 5;
      const wavelength = 1 + 0.5 * ((variant + 2 * group) % 5);
      if (type === 0) return textMcq({ id, lesson, topic, family: 'coherent-sources', prompt: ['Hai nguồn kết hợp phải', 'Điều kiện để giao thoa ổn định là hai nguồn', 'Nguồn kết hợp là hai nguồn có'][group], correct: 'cùng tần số và có độ lệch pha không đổi theo thời gian', distractors: ['cùng biên độ bất kì', 'cùng vị trí', 'khác tần số'], explanation: 'Nguồn kết hợp có cùng tần số và hiệu pha không đổi.', rng });
      if (type === 1) return numericMcq({ id, lesson, topic, family: 'water-maximum', prompt: `Hai nguồn đồng pha có λ = ${numberText(wavelength, 1)} cm. Hiệu đường đi của cực đại bậc ${k} là`, correct: k * wavelength, unit: 'cm', digits: 1, factors: [0.5, 1.5, 2], explanation: '|d₂ − d₁| = kλ.', rng });
      if (type === 2) return numericMcq({ id, lesson, topic, family: 'water-minimum', prompt: `Hai nguồn đồng pha có λ = ${numberText(wavelength, 1)} cm. Hiệu đường đi của cực tiểu thứ ${k} là`, correct: (k - 0.5) * wavelength, unit: 'cm', digits: 2, factors: [0.5, 1.5, 2], explanation: 'Cực tiểu thứ k: |d₂ − d₁| = (k − 1/2)λ.', rng });
      if (type === 3) { const diff = k * wavelength; return textMcq({ id, lesson, topic, family: 'classify-fringe', prompt: `Hai nguồn đồng pha, λ = ${numberText(wavelength, 1)} cm. Điểm M có |d₂ − d₁| = ${numberText(diff, 1)} cm nằm trên`, correct: `cực đại bậc ${k}`, distractors: [`cực tiểu thứ ${k}`, `cực đại bậc ${k + 1}`, 'đường trung trực duy nhất'], explanation: '|d₂ − d₁|/λ là số nguyên k nên M thuộc cực đại bậc k.', rng }); }
      if (type === 4) { const lambdaUm = 0.4 + 0.05 * (variant % 6); const D = 1.2 + 0.2 * (variant % 5); const a = 0.8 + 0.1 * (variant % 4); const i = lambdaUm * D / a; return numericMcq({ id, lesson, topic, family: 'young-spacing', prompt: `Young: λ = ${numberText(lambdaUm, 2)} μm, D = ${numberText(D, 1)} m, a = ${numberText(a, 1)} mm. Khoảng vân là`, correct: i, unit: 'mm', digits: 2, factors: [2, 1 / 2, a], explanation: 'i(mm) = λ(μm)D(m)/a(mm).', rng }); }
      if (type === 5) { const intervals = 4 + variant % 5; const span = 4.5 + 0.9 * (variant % 4); const a = 0.8 + 0.1 * (variant % 3); const D = 1.5 + 0.1 * (variant % 4); const spacing = span / intervals; return numericMcq({ id, lesson, topic, family: 'young-wavelength', prompt: `Young: khoảng cách giữa ${intervals + 1} vân sáng liên tiếp là ${numberText(span, 1)} mm, a = ${numberText(a, 1)} mm, D = ${numberText(D, 1)} m. λ bằng`, correct: spacing * a / D, unit: 'μm', digits: 2, factors: [intervals, 1 / intervals, 2], explanation: `Có ${intervals} khoảng vân; λ = ia/D.`, rng }); }
      if (type === 6) { const spacing = 0.8 + 0.2 * (variant % 5); return numericMcq({ id, lesson, topic, family: 'bright-position', prompt: `Trong thí nghiệm Young có khoảng vân i = ${numberText(spacing, 1)} mm. Vân sáng bậc ${k} cách vân trung tâm`, correct: k * spacing, unit: 'mm', digits: 1, factors: [0.5, 1.5, 2], explanation: 'xₛ = ki.', rng }); }
      if (type === 7) { const spacing = 0.6 + 0.2 * (variant % 5); return numericMcq({ id, lesson, topic, family: 'dark-position', prompt: `Young có i = ${numberText(spacing, 1)} mm. Vân tối thứ ${k} cách vân trung tâm`, correct: (k - 0.5) * spacing, unit: 'mm', digits: 1, factors: [0.5, 1.5, 2], explanation: 'xₜ = (k − 1/2)i.', rng }); }
      if (type === 8) return textMcq({ id, lesson, topic, family: 'young-change', prompt: ['Nếu tăng D hai lần, giữ a và λ thì khoảng vân', 'Nếu tăng a hai lần, giữ D và λ thì khoảng vân', 'Nếu đồng thời D giảm hai lần và a tăng hai lần thì khoảng vân'][group], correct: ['tăng hai lần', 'giảm hai lần', 'giảm bốn lần'][group], distractors: ['không đổi', 'tăng bốn lần', 'giảm tám lần'], explanation: 'i = λD/a.', rng });
      return textMcq({ id, lesson, topic, family: 'wave-evidence', prompt: ['Giao thoa ánh sáng chứng tỏ ánh sáng', 'Các vân sáng tối xen kẽ trong thí nghiệm Young là bằng chứng của', 'Hiện tượng giao thoa tuân theo'][group], correct: ['có tính chất sóng', 'tính chất sóng của ánh sáng', 'nguyên lí chồng chất sóng'][group], distractors: ['chỉ có tính hạt', 'là sóng dọc', 'không mang năng lượng'], explanation: 'Giao thoa là hiện tượng đặc trưng của sóng.', rng });
    }
    if (lesson === 13) {
      const type = variant % 10;
      const loops = 2 + variant % 6;
      const length = 0.8 + 0.2 * (variant % 5);
      const speed = 40 + 10 * (variant % 6);
      if (type === 0) return textMcq({ id, lesson, topic, family: 'node-distance', prompt: ['Khoảng cách giữa hai nút liên tiếp bằng', 'Khoảng cách giữa hai bụng liên tiếp bằng', 'Khoảng cách từ một nút tới bụng gần nhất bằng'][Math.floor((variant - 1) / 10)], correct: ['λ/2', 'λ/2', 'λ/4'][Math.floor((variant - 1) / 10)], distractors: ['λ', '2λ', '3λ/4'], explanation: 'Nút–nút và bụng–bụng là λ/2; nút–bụng gần nhất là λ/4.', rng });
      if (type === 1) return numericMcq({ id, lesson, topic, family: 'fixed-fixed-frequency', prompt: `Dây hai đầu cố định dài ${numberText(length, 1)} m có ${loops} bó, v = ${speed} m/s. Tần số là`, correct: loops * speed / (2 * length), unit: 'Hz', digits: 1, factors: [0.5, 2, loops], explanation: 'L = nλ/2; f = nv/(2L).', rng });
      if (type === 2) return numericMcq({ id, lesson, topic, family: 'wavelength-from-loops', prompt: `Dây hai đầu cố định dài ${numberText(length, 1)} m hình thành ${loops} bó sóng. Bước sóng bằng`, correct: 2 * length / loops, unit: 'm', digits: 2, factors: [0.5, 2, loops], explanation: 'L = nλ/2 nên λ = 2L/n.', rng });
      if (type === 3) return textMcq({ id, lesson, topic, family: 'count-nodes', prompt: `Dây hai đầu cố định có ${loops} bụng. Số nút kể cả hai đầu là`, correct: `${loops + 1} nút`, distractors: [`${loops} nút`, `${loops - 1} nút`, `${loops + 2} nút`], explanation: 'n bó (n bụng) có n + 1 nút.', rng });
      if (type === 4) return textMcq({ id, lesson, topic, family: 'standing-origin', prompt: ['Sóng dừng trên dây hình thành do', 'Hai sóng tạo sóng dừng phải', 'Hiện tượng tạo nút và bụng cố định là kết quả của'][Math.floor((variant - 1) / 10)], correct: ['giao thoa giữa sóng tới và sóng phản xạ truyền ngược chiều', 'cùng tần số, cùng phương và truyền ngược chiều', 'giao thoa của hai sóng ngược chiều'][Math.floor((variant - 1) / 10)], distractors: ['hai sóng khác tần số', 'khúc xạ', 'sóng chỉ truyền một chiều'], explanation: 'Sóng dừng là giao thoa của hai sóng cùng tần số truyền ngược chiều.', rng });
      if (type === 5) return textMcq({ id, lesson, topic, family: 'boundary-condition', prompt: ['Điều kiện sóng dừng với hai đầu cố định là', 'Với một đầu cố định, một đầu tự do, chiều dài dây thỏa', 'Đầu cố định của dây là'][Math.floor((variant - 1) / 10)], correct: ['L = nλ/2', 'L = (2n + 1)λ/4', 'một nút sóng'][Math.floor((variant - 1) / 10)], distractors: ['L = nλ', 'đầu cố định là bụng', 'L = (2n + 1)λ/2'], explanation: 'Điều kiện biên quyết định dãy mode đứng.', rng });
      if (type === 6) { const fundamental = 10 + 2 * variant; return numericMcq({ id, lesson, topic, family: 'successive-resonance-string', prompt: `Hai tần số cộng hưởng liên tiếp của dây hai đầu cố định là ${fundamental * 3} Hz và ${fundamental * 4} Hz. Tần số cơ bản bằng`, correct: fundamental, unit: 'Hz', digits: 0, factors: [2, 3, 4], explanation: 'Các mode liên tiếp cách nhau đúng f₁.', rng }); }
      if (type === 7) return numericMcq({ id, lesson, topic, family: 'speed-from-nodes', prompt: `Dây dài ${numberText(length, 1)} m có ${loops + 1} nút kể cả hai đầu, dao động ở f = ${Math.round(speed * loops / (2 * length))} Hz. Tốc độ sóng gần nhất là`, correct: speed, unit: 'm/s', digits: 0, factors: [0.5, 2, loops], explanation: `Có ${loops} bó; v = 2Lf/n.`, rng });
      if (type === 8) return textMcq({ id, lesson, topic, family: 'point-identification', prompt: ['Điểm luôn đứng yên trên dây có sóng dừng gọi là', 'Điểm dao động với biên độ cực đại gọi là', 'Đầu tự do lí tưởng là'][Math.floor((variant - 1) / 10)], correct: ['nút sóng', 'bụng sóng', 'bụng sóng'][Math.floor((variant - 1) / 10)], distractors: ['cực đại giao thoa', 'điểm phản xạ', 'nguồn kết hợp'], explanation: 'Nút có biên độ bằng 0; bụng có biên độ cực đại.', rng });
      const nextLoops = loops + 1; return numericMcq({ id, lesson, topic, family: 'next-mode', prompt: `Dây hai đầu cố định đang có ${loops} bó ở tần số ${loops * 20} Hz. Giữ v và L, tần số để có ${nextLoops} bó là`, correct: nextLoops * 20, unit: 'Hz', digits: 0, factors: [0.5, 2, loops], explanation: 'Với v và L cố định, fₙ tỉ lệ với số bó n.', rng });
    }
    if (lesson === 14) {
      const type = variant % 8;
      const occurrence = Math.floor((variant - 1) / 8);
      const fraction = [0.25, 0.5, 0.75, 1][(variant + occurrence) % 4];
      if (type === 0) return numericMcq({ id, lesson, topic, family: 'phase-distance', prompt: `Hai điểm trên cùng phương truyền cách nhau ${fraction}λ. Độ lệch pha là`, correct: TWO_PI * fraction, unit: 'rad', digits: 2, factors: [0.5, 2, 1 / TWO_PI], explanation: 'Δφ = 2πd/λ.', rng });
      if (type === 1) { const speed = 1.2 + 0.3 * (variant % 5); const period = 0.2 + 0.1 * (variant % 4); return numericMcq({ id, lesson, topic, family: 'graph-speed', prompt: `Từ đồ thị đọc được λ = ${numberText(speed * period, 2)} m và T = ${numberText(period, 1)} s. Tốc độ sóng bằng`, correct: speed, unit: 'm/s', digits: 1, factors: [0.5, 2, period], explanation: 'v = λ/T.', rng }); }
      if (type === 2) { const distance = 12 + 3 * (variant % 7); const wavelength = 3 + variant % 4; return numericMcq({ id, lesson, topic, family: 'period-count', prompt: `Sóng truyền từ M đến N cách nhau ${distance} m, λ = ${wavelength} m. Thời gian truyền bằng bao nhiêu chu kì?`, correct: distance / wavelength, unit: 'T', digits: 1, factors: [0.5, 2, wavelength], explanation: 'Trong một chu kì sóng truyền được một bước sóng, nên số chu kì là d/λ.', rng }); }
      if (type === 3) { const lambdaUm = 0.45 + 0.05 * (variant % 5); const a = 0.8 + 0.1 * (variant % 4); const D = 1.4 + 0.2 * (variant % 4); const intervals = 5 + variant % 5; const span = intervals * lambdaUm * D / a; return numericMcq({ id, lesson, topic, family: 'young-from-span', prompt: `Young: ${intervals + 1} vân sáng liên tiếp trải trên ${numberText(span, 2)} mm, a = ${numberText(a, 1)} mm, D = ${numberText(D, 1)} m. λ bằng`, correct: lambdaUm, unit: 'μm', digits: 2, factors: [0.5, 2, intervals], explanation: `Có ${intervals} khoảng vân; λ = ia/D.`, rng }); }
      if (type === 4) { const initialOrder = 3 + (variant + occurrence) % 4; const finalOrder = initialOrder - 1; const deltaD = 0.4 + 0.1 * ((variant + occurrence) % 3); const initialD = finalOrder * deltaD / (initialOrder - finalOrder); return numericMcq({ id, lesson, topic, family: 'moving-screen', prompt: `Tại M ban đầu là vân sáng bậc ${initialOrder}. Dịch màn ra xa thêm ${numberText(deltaD, 1)} m, M thành vân sáng bậc ${finalOrder}. Khoảng cách ban đầu D là`, correct: initialD, unit: 'm', digits: 2, factors: [0.5, 2, initialOrder], explanation: 'Tại M cố định: kD không đổi; kD = k′(D + ΔD).', rng }); }
      if (type === 5) { const length = 0.8 + 0.1 * ((variant + occurrence) % 6); const nodes = 5 + (variant + occurrence) % 4; const frequency = 40 + 5 * ((variant + occurrence) % 6); const loops = nodes - 1; return numericMcq({ id, lesson, topic, family: 'standing-speed', prompt: `Dây dài ${numberText(length, 1)} m có ${nodes} nút kể cả hai đầu, f = ${frequency} Hz. Tốc độ truyền sóng là`, correct: 2 * length * frequency / loops, unit: 'm/s', digits: 1, factors: [0.5, 2, loops], explanation: `Có ${loops} bó; v = 2Lf/n.`, rng }); }
      if (type === 6) return textMcq({ id, lesson, topic, family: 'reflection-phase', prompt: ['Sóng phản xạ tại đầu cố định', 'Sóng phản xạ tại đầu tự do lí tưởng', 'Tại nút sóng, hai sóng thành phần', 'Tại bụng sóng, hai sóng thành phần'][occurrence], correct: ['ngược pha với sóng tới tại điểm phản xạ', 'cùng pha với sóng tới tại điểm phản xạ', 'luôn triệt tiêu nhau', 'luôn tăng cường nhau'][occurrence], distractors: ['luôn vuông pha', 'khác tần số', 'không có giao thoa'], explanation: 'Phản xạ ở đầu cố định đổi pha π; đầu tự do không đổi pha.', rng });
      const wavelength = 0.8 + 0.2 * (variant % 5); return numericMcq({ id, lesson, topic, family: 'nearest-opposite-phase', prompt: `Sóng có λ = ${numberText(wavelength, 1)} m. Khoảng cách ngắn nhất giữa hai điểm ngược pha trên cùng phương truyền là`, correct: wavelength / 2, unit: 'm', digits: 2, factors: [0.5, 2, 4], explanation: 'Hai điểm ngược pha gần nhất cách nhau λ/2.', rng });
    }
    const type = variant % 8;
    const occurrence = Math.floor((variant - 1) / 8);
    const deltaCm = 12 + 2 * (variant % 7);
    const frequency = 400 + 20 * (variant % 6);
    if (type === 0) return numericMcq({ id, lesson, topic, family: 'resonance-speed', prompt: `Hai vị trí cộng hưởng liên tiếp cách nhau ${deltaCm} cm; f = ${frequency} Hz. Tốc độ âm là`, correct: 2 * deltaCm / 100 * frequency, unit: 'm/s', digits: 1, factors: [0.5, 2, 100], explanation: 'λ = 2Δl; v = fλ.', rng });
    if (type === 1) { const speed = 340; const time = 0.2 + 0.02 * ((variant + occurrence) % 8); return numericMcq({ id, lesson, topic, family: 'echo-distance', prompt: `Nghe tiếng vang sau ${numberText(time, 2)} s, lấy v = ${speed} m/s. Khoảng cách tới vật phản xạ là`, correct: speed * time / 2, unit: 'm', digits: 1, factors: [0.5, 2, speed], explanation: 'Âm đi và về nên d = vt/2.', rng }); }
    if (type === 2) { const depth = 150 + 20 * ((variant + occurrence) % 8); const time = 2 * depth / 1500; return numericMcq({ id, lesson, topic, family: 'sonar-depth', prompt: `Tín hiệu sonar trở lại sau ${numberText(time, 3)} s, tốc độ âm trong nước 1500 m/s. Độ sâu là`, correct: depth, unit: 'm', digits: 0, factors: [0.5, 2, 1500], explanation: 'h = vt/2.', rng }); }
    if (type === 3) return textMcq({ id, lesson, topic, family: 'resonance-principle', prompt: ['Trong ống cộng hưởng một đầu kín, hai vị trí cộng hưởng liên tiếp cách nhau', 'Cơ sở đo tốc độ âm bằng ống cộng hưởng là', 'Đầu kín của cột khí là', 'Đầu hở của cột khí gần đúng là'][occurrence], correct: ['λ/2', 'v = fλ và Δl = λ/2', 'nút dao động', 'bụng dao động'][occurrence], distractors: ['λ/4', '2λ', 'không có dao động'], explanation: 'Ống một đầu kín có các chiều dài cộng hưởng cách nhau λ/2.', rng });
    if (type === 4) { const f1 = 150 + 20 * (variant % 5); const f2 = f1 + 100; return numericMcq({ id, lesson, topic, family: 'closed-tube-fundamental', prompt: `Ống khí một đầu kín có hai tần số cộng hưởng liên tiếp ${f1} Hz và ${f2} Hz. Tần số cơ bản là`, correct: (f2 - f1) / 2, unit: 'Hz', digits: 0, factors: [2, 0.5, 4], explanation: 'Ống một đầu kín có các mode lẻ; hai mode liên tiếp cách nhau 2f₀.', rng }); }
    if (type === 5) { const length = 0.6 + 0.1 * (variant % 6); const speed = 330 + 5 * (variant % 5); return numericMcq({ id, lesson, topic, family: 'closed-tube-basic', prompt: `Ống một đầu kín dài ${numberText(length, 1)} m, tốc độ âm ${speed} m/s. Tần số cơ bản gần nhất là`, correct: speed / (4 * length), unit: 'Hz', digits: 1, factors: [2, 0.5, 4], explanation: 'Mode cơ bản ống kín–hở: L = λ/4, f = v/(4L).', rng }); }
    if (type === 6) return textMcq({ id, lesson, topic, family: 'experiment-error', prompt: ['Đo nhiều lần rồi lấy trung bình nhằm', 'Khi tính v theo m/s từ chiều dài đo bằng cm cần', 'Hai lần cộng hưởng liên tiếp giúp xác định', 'Đại lượng nên giữ cố định trong một loạt đo cộng hưởng là'][occurrence], correct: ['giảm ảnh hưởng sai số ngẫu nhiên', 'đổi cm sang m', 'λ = 2(l₂ − l₁)', 'tần số của nguồn âm'][occurrence], distractors: ['loại bỏ mọi sai số', 'giữ nguyên cm', 'thay đổi đồng thời mọi đại lượng'], explanation: 'Thực hành cần đúng đơn vị và xử lí số liệu lặp.', rng });
    const wavelength = 0.6 + 0.1 * (variant % 6); return numericMcq({ id, lesson, topic, family: 'resonance-gap', prompt: `Bước sóng âm trong ống là ${numberText(wavelength, 1)} m. Khoảng cách giữa hai vị trí cộng hưởng liên tiếp là`, correct: wavelength / 2, unit: 'm', digits: 2, factors: [0.5, 2, 4], explanation: 'Δl = λ/2.', rng });
  }

  function tfForLesson(lesson, variant) {
    const id = `t-${lesson}-${variant}`;
    const topic = window.PhysicsContent.lessons.find(item => item.number === lesson).topic;
    const sets = {
      1: [['Biên độ luôn là đại lượng không âm.', 'Pha chỉ cho biết li độ, không cho biết chiều chuyển động.', 'Tần số là số dao động trong một giây.', 'ω = 2πf.'], [true, false, true, true]],
      2: [['Khoảng thời gian giữa hai đỉnh liên tiếp trên đồ thị x–t là T.', 'Độ dốc đồ thị x–t cho dấu của vận tốc.', 'Hai thời điểm cùng li độ luôn cùng pha.', 'Sau một chu kì trạng thái lặp lại.'], [true, true, false, true]],
      3: [['Ở vị trí cân bằng, tốc độ cực đại.', 'Gia tốc luôn cùng dấu với li độ.', 'Ở biên, vận tốc bằng 0.', 'a = −ω²x.'], [true, false, true, true]],
      4: [['Từ biên tới vị trí cân bằng mất T/4.', 'Quãng đường luôn bằng độ lớn độ dời.', 'Điều kiện chiều chuyển động giúp chọn pha.', 'Trong một chu kì vật đi quãng đường 4A.'], [true, false, true, true]],
      5: [['Ở biên, thế năng cực đại.', 'Ở vị trí cân bằng, động năng bằng 0.', 'Cơ năng tỉ lệ A².', 'Động năng và thế năng biến thiên với tần số 2f.'], [true, false, true, true]],
      6: [['Dao động tắt dần mất cơ năng.', 'Tần số cưỡng bức ổn định bằng tần số ngoại lực.', 'Cộng hưởng chỉ có hại.', 'Lực cản lớn thường làm cộng hưởng kém sắc nét.'], [true, true, false, true]],
      7: [['Có thể dùng Wđ/W = 1 − x²/A².', 'Bảo toàn cơ năng dùng được khi ma sát đáng kể.', 'Tại x = A/√2, Wđ = Wt.', 'Kiểm tra x = 0 và x = A giúp phát hiện sai công thức.'], [true, false, true, true]],
      8: [['Bước sóng là quãng đường sóng truyền trong một chu kì.', 'Khi đổi môi trường, tần số do nguồn phát giữ nguyên.', 'Phần tử môi trường đi từ nguồn tới nơi nhận.', 'Hai điểm cách nhau λ trên cùng phương truyền thì cùng pha.'], [true, true, false, true]],
      9: [['Sóng âm trong không khí là sóng dọc.', 'Sóng ngang có phương dao động vuông góc phương truyền.', 'Tốc độ truyền sóng là tốc độ dao động của phần tử.', 'Sóng mang năng lượng.'], [true, true, false, true]],
      10: [['N đỉnh liên tiếp luôn tạo N chu kì.', 'Đo nhiều chu kì giúp giảm sai số tương đối.', '1 ms = 10⁻³ s.', 'f = N/Δt nếu Δt chứa N chu kì.'], [false, true, true, true]],
      11: [['Sóng điện từ truyền được trong chân không.', 'Trong chân không, mọi sóng điện từ có cùng tốc độ c.', 'Bước sóng tăng khi tần số tăng.', 'Ánh sáng nhìn thấy thuộc phổ điện từ.'], [true, true, false, true]],
      12: [['Nguồn kết hợp có độ lệch pha không đổi.', 'Với hai nguồn đồng pha, cực đại có hiệu đường đi kλ.', 'Giao thoa vi phạm nguyên lí chồng chất.', 'Khoảng vân Young tỉ lệ với bước sóng.'], [true, true, false, true]],
      13: [['Hai nút kề nhau cách λ/2.', 'Nút và bụng kề nhau cách λ/4.', 'Đầu cố định là bụng.', 'Dây hai đầu cố định có L = nλ/2.'], [true, true, false, true]],
      14: [['Hai điểm cách nhau λ/2 trên cùng phương truyền thì ngược pha.', 'Δφ = 2πd/λ.', 'Mọi khoảng cách d đều là hiệu đường đi trong giao thoa hai nguồn.', 'Điều kiện biên phải được xác định trước khi đếm bó sóng.'], [true, true, false, true]],
      15: [['Hai cộng hưởng liên tiếp trong ống một đầu kín cách nhau λ/2.', 'v = 2f(l₂ − l₁) cho hai cộng hưởng liên tiếp.', 'Có thể bỏ đổi cm sang m khi tính v theo m/s.', 'Đo lặp và lấy trung bình giúp đánh giá độ phân tán.'], [true, true, false, true]]
    };
    let [statements, answers] = sets[lesson];
    if (lesson === 8 && variant % 2 === 0) {
      statements = [
        'Trong u = A cos(ωt − kx + φ), đại lượng k có đơn vị rad trên đơn vị chiều dài của x.',
        'Từ phương trình sóng, tần số được tính bằng f = 2πω.',
        'Dạng u = A cos(ωt − kx + φ) biểu diễn sóng truyền theo chiều dương Ox.',
        'Tốc độ truyền sóng có thể tính bằng v = ω/k.'
      ];
      answers = [true, false, true, true];
    }
    return {
      id, lesson, topic,
      prompt: `Xét các nhận định về ${topic.toLowerCase()}:`,
      statements,
      answers,
      explanations: statements.map((statement, index) => `${answers[index] ? 'Đúng' : 'Sai'}: ${statement}`)
    };
  }

  function shortForLesson(lesson, variant) {
    const id = `s-${lesson}-${variant}`;
    const topic = window.PhysicsContent.lessons.find(item => item.number === lesson).topic;
    let prompt; let value; let unit; let explanation; let digits = 2;
    if (lesson === 1) { const f = 2 + variant % 6; prompt = `Vật dao động với f = ${f} Hz. Tính chu kì theo giây.`; value = 1 / f; unit = 's'; digits = 3; explanation = 'T = 1/f.'; }
    else if (lesson === 2) { const cycles = 3 + variant % 5; const t = 1.5 + 0.5 * (variant % 4); prompt = `${cycles} dao động diễn ra trong ${numberText(t, 1)} s. Tính tần số (Hz).`; value = cycles / t; unit = 'Hz'; explanation = 'f = N/Δt.'; }
    else if (lesson === 3) { const a = 5 + variant % 5; const f = 1 + variant % 3; prompt = `A = ${a} cm, f = ${f} Hz. Tính vₘₐₓ theo cm/s.`; value = TWO_PI * f * a; unit = 'cm/s'; digits = 1; explanation = 'vₘₐₓ = 2πfA.'; }
    else if (lesson === 4) { const t = 0.8 + 0.2 * (variant % 5); prompt = `Chu kì T = ${numberText(t, 1)} s. Tính thời gian từ biên đến vị trí cân bằng (s).`; value = t / 4; unit = 's'; explanation = 'Δt = T/4.'; }
    else if (lesson === 5) { const ratio = variant % 2 ? 0.5 : Math.SQRT1_2; prompt = `Khi |x| = ${variant % 2 ? 'A/2' : 'A/√2'}, thế năng chiếm bao nhiêu % cơ năng?`; value = ratio ** 2 * 100; unit = '%'; digits = 0; explanation = 'Wₜ/W = x²/A².'; }
    else if (lesson === 6) { prompt = 'Điền tỉ số f/f₀ tại cộng hưởng lí tưởng.'; value = 1; unit = ''; digits = 0; explanation = 'Cộng hưởng xảy ra khi f ≈ f₀.'; }
    else if (lesson === 7) { const k = 50 + 10 * (variant % 4); const a = 4 + variant % 4; prompt = `k = ${k} N/m, A = ${a} cm. Tính cơ năng (J).`; value = .5 * k * (a / 100) ** 2; unit = 'J'; digits = 3; explanation = 'Đổi A sang m; W = ½kA².'; }
    else if (lesson === 8) {
      const equationType = variant % 6;
      if (equationType === 0) {
        const spatialFactor = [0.01, 0.02, 0.025, 0.04][Math.floor(variant / 6) % 4];
        const timeFactor = 2 + 2 * (variant % 4);
        prompt = `Cho u = A cos π(${numberText(spatialFactor, 3)}x − ${timeFactor}t), x tính bằng cm. Tính bước sóng λ (cm).`;
        value = 2 / spatialFactor;
        unit = 'cm';
        digits = 0;
        explanation = `k = ${numberText(spatialFactor, 3)}π rad/cm nên λ = 2π/k = 2/${numberText(spatialFactor, 3)}.`;
      } else if (equationType === 1) {
        const omegaFactor = 10 + 2 * (variant % 8);
        const spaceFactor = [0.2, 0.5, 1][variant % 3];
        prompt = `Cho u = A cos ${omegaFactor}π(t − ${numberText(spaceFactor, 1)}x), t tính bằng s. Tính tần số f (Hz).`;
        value = omegaFactor / 2;
        unit = 'Hz';
        digits = 1;
        explanation = `ω = ${omegaFactor}π rad/s nên f = ω/(2π).`;
      } else if (equationType === 2) {
        const omega = 12 + 2 * (variant % 6);
        const waveNumber = 2 + variant % 5;
        prompt = `Cho u = 5 cos(${omega}t − ${waveNumber}x) (cm), x tính bằng m. Tính tốc độ truyền sóng (m/s).`;
        value = omega / waveNumber;
        unit = 'm/s';
        explanation = 'v = ω/k.';
      } else if (equationType === 3) {
        const omegaFactor = 4 + 2 * (variant % 7);
        prompt = `Cho u = A cos(${omegaFactor}πt − 0,5πx). Tính chu kì T (s).`;
        value = 2 / omegaFactor;
        unit = 's';
        digits = 3;
        explanation = `T = 2π/ω = 2/${omegaFactor}.`;
      } else if (equationType === 4) {
        const wavelength = 2 + variant % 7;
        prompt = `Một sóng có bước sóng λ = ${wavelength} m. Tính số sóng k (rad/m), làm tròn hai chữ số thập phân.`;
        value = TWO_PI / wavelength;
        unit = 'rad/m';
        explanation = 'k = 2π/λ.';
      } else {
        const speed = 12 + 3 * (variant % 7);
        const frequency = 3 + variant % 6;
        prompt = `Sóng truyền với v = ${speed} m/s, f = ${frequency} Hz. Tính λ (m).`;
        value = speed / frequency;
        unit = 'm';
        explanation = 'λ = v/f.';
      }
    }
    else if (lesson === 9) { const distance = 30 + 10 * (variant % 4); const speed = 10 + 5 * (variant % 3); prompt = `Sóng truyền ${distance} m với tốc độ ${speed} m/s. Tính thời gian truyền (s).`; value = distance / speed; unit = 's'; explanation = 't = s/v.'; }
    else if (lesson === 10) { const n = 5 + variant % 4; const ms = n * (2 + variant % 3); prompt = `${n} chu kì chiếm ${ms} ms. Tính tần số (Hz).`; value = n / (ms / 1000); unit = 'Hz'; digits = 0; explanation = 'Đổi ms sang s; f = N/Δt.'; }
    else if (lesson === 11) { const mhz = 75 + 25 * (variant % 6); prompt = `Sóng điện từ có f = ${mhz} MHz trong chân không. Tính λ (m).`; value = 300 / mhz; unit = 'm'; explanation = 'λ = 300/f(MHz).'; }
    else if (lesson === 12) { const lambda = 1.5 + .5 * (variant % 4); const k = 2 + variant % 3; prompt = `Hai nguồn đồng pha có λ = ${numberText(lambda, 1)} cm. Tính hiệu đường đi của cực đại bậc ${k} (cm).`; value = lambda * k; unit = 'cm'; explanation = '|d₂ − d₁| = kλ.'; }
    else if (lesson === 13) { const l = .8 + .2 * (variant % 4); const n = 2 + variant % 4; const v = 40 + 10 * (variant % 4); prompt = `Dây hai đầu cố định dài ${numberText(l, 1)} m có ${n} bó sóng, v = ${v} m/s. Tính f (Hz).`; value = n * v / (2 * l); unit = 'Hz'; digits = 1; explanation = 'f = nv/(2L).'; }
    else if (lesson === 14) { const fraction = [.25, .5, .75, 1][variant % 4]; prompt = `Hai điểm cách nhau ${fraction}λ trên cùng phương truyền. Tính độ lệch pha (rad).`; value = TWO_PI * fraction; unit = 'rad'; explanation = 'Δφ = 2πd/λ.'; }
    else { const delta = 14 + 2 * (variant % 5); const f = 400 + 20 * (variant % 5); prompt = `Hai cộng hưởng liên tiếp cách nhau ${delta} cm, f = ${f} Hz. Tính tốc độ âm (m/s).`; value = 2 * delta / 100 * f; unit = 'm/s'; digits = 1; explanation = 'v = 2fΔl, với Δl đổi sang m.'; }
    return { id, lesson, topic, prompt, accepted: answerForms(value, digits), answerLabel: `${numberText(value, digits)}${unit ? ` ${unit}` : ''}`, explanation };
  }

  function buildBank() {
    const rng = rngFrom(202611);
    const multipleChoice = [];
    const trueFalse = [];
    const shortAnswer = [];
    for (let lesson = 8; lesson <= 15; lesson += 1) {
      for (let variant = 1; variant <= 30; variant += 1) multipleChoice.push(mcqForLesson(lesson, variant, rng));
      for (let variant = 1; variant <= 8; variant += 1) trueFalse.push(tfForLesson(lesson, variant));
      for (let variant = 1; variant <= 12; variant += 1) shortAnswer.push(shortForLesson(lesson, variant));
    }
    return { multipleChoice, trueFalse, shortAnswer };
  }

  const bank = buildBank();

  function pickBalanced(pool, lessons, count, rng, excludedSourceIds = new Set()) {
    const selected = [];
    const grouped = new Map(lessons.map(lesson => [lesson, shuffle(pool.filter(item => item.lesson === lesson && !excludedSourceIds.has(item.sourceId || item.id)), rng)]));
    const fallback = new Map(lessons.map(lesson => [lesson, shuffle(pool.filter(item => item.lesson === lesson && excludedSourceIds.has(item.sourceId || item.id)), rng)]));
    let cursor = 0;
    while (selected.length < count && cursor < count * lessons.length * 2) {
      const lesson = lessons[cursor % lessons.length];
      const items = grouped.get(lesson) || [];
      const repeatedItems = fallback.get(lesson) || [];
      if (items.length) selected.push(items.shift());
      else if (repeatedItems.length) selected.push(repeatedItems.shift());
      cursor += 1;
    }
    return selected;
  }

  function rekey(items, prefix) {
    return items.map((item, index) => ({ ...item, sourceId: item.sourceId || item.id, id: `${prefix}-${index + 1}` }));
  }

  function buildExam({ seed, id, code, title, subtitle, kind = 'fixed', lessons = Array.from({ length: 8 }, (_, index) => index + 8), mcqCount = 18, tfCount = 4, shortCount = 6, durationMinutes = 50, excludeSourceIds = [] }) {
    const allowedLessons = [...new Set(lessons.map(Number))].filter(lesson => lesson >= 8 && lesson <= 15);
    if (!allowedLessons.length) throw new Error('Đề kiểm tra chỉ hỗ trợ Chương 2, Bài 8–15.');
    const rng = rngFrom(typeof seed === 'number' ? seed : hashString(seed));
    const excluded = new Set(excludeSourceIds);
    return {
      id, code, title, subtitle, kind, durationMinutes,
      source: 'Cấu trúc tham chiếu từ 8 đề ảnh; câu hỏi được kiểm chứng và tự biên soạn theo cùng dạng.',
      atoms: 'Lấy π ≈ 3,14; tốc độ ánh sáng trong chân không c = 3·10⁸ m/s khi cần.',
      multipleChoice: rekey(pickBalanced(bank.multipleChoice, allowedLessons, mcqCount, rng, excluded).map(question => {
        const options = shuffle(question.options.map((text, originalIndex) => ({ text, originalIndex })), rng);
        return { ...question, options: options.map(option => option.text), answer: options.findIndex(option => option.originalIndex === question.answer) };
      }), `${id}-m`),
      trueFalse: rekey(pickBalanced(bank.trueFalse, allowedLessons, tfCount, rng, excluded).map(question => {
        const statements = shuffle(question.statements.map((text, index) => ({ text, answer: question.answers[index], explanation: question.explanations[index] })), rng);
        return { ...question, statements: statements.map(item => item.text), answers: statements.map(item => item.answer), explanations: statements.map(item => item.explanation) };
      }), `${id}-t`),
      shortAnswer: rekey(pickBalanced(bank.shortAnswer, allowedLessons, shortCount, rng, excluded), `${id}-s`)
    };
  }

  const profiles = [
    ['Đề số 01', 'Đại lượng đặc trưng của sóng', 'Cơ bản'],
    ['Đề số 02', 'Đồ thị, pha và bước sóng', 'Cơ bản'],
    ['Đề số 03', 'Truyền năng lượng và sóng điện từ', 'Trung bình'],
    ['Đề số 04', 'Giao thoa và sóng dừng', 'Trung bình'],
    ['Đề số 05', 'Đổi đơn vị và câu hỏi đồ thị', 'Trung bình'],
    ['Đề số 06', 'Tổng hợp định lượng', 'Nâng cao'],
    ['Đề số 07', 'Thực hành và sai số', 'Trung bình'],
    ['Đề số 08', 'Thi thử tổng hợp Chương Sóng', 'Nâng cao']
  ];

  const fixedExams = profiles.map((profile, index) => buildExam({
    seed: 1101 + index * 97,
    id: `exam-${index + 1}`,
    code: String(1101 + index * 113).padStart(4, '0'),
    title: profile[0],
    subtitle: profile[1],
    kind: 'fixed'
  }));
  fixedExams.forEach((exam, index) => { exam.difficulty = profiles[index][2]; });

  window.PhysicsExamData = { bank, fixedExams, buildExam, hashString, rngFrom, shuffle, pickBalanced };
})();
