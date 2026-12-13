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

  function numericMcq({ id, lesson, topic, prompt, correct, unit = '', digits = 2, factors, explanation, rng }) {
    const values = [correct, ...factors.map(factor => typeof factor === 'function' ? factor(correct) : correct * factor)]
      .map(value => round(value, digits));
    const unique = [...new Set(values)];
    while (unique.length < 4) unique.push(round(correct + unique.length + 1, digits));
    const correctText = `${numberText(round(correct, digits), digits)}${unit ? ` ${unit}` : ''}`;
    const options = shuffle(unique.slice(0, 4).map(value => `${numberText(value, digits)}${unit ? ` ${unit}` : ''}`), rng);
    return { id, lesson, topic, prompt, options, answer: options.indexOf(correctText), explanation };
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
        const travelsPositive = variant % 2 === 0;
        const sign = travelsPositive ? '−' : '+';
        const options = shuffle(['theo chiều dương Ox', 'theo chiều âm Ox', 'không truyền, chỉ dao động tại chỗ', 'theo phương vuông góc Ox'], rng);
        const correct = travelsPositive ? 'theo chiều dương Ox' : 'theo chiều âm Ox';
        return {
          id, lesson, topic,
          prompt: `Sóng được viết ở dạng u = A cos(ωt ${sign} kx + φ), với ω > 0 và k > 0. Sóng truyền`,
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
        const waveNumberFactor = [0.25, 0.4, 0.5, 0.8, 1][variant % 5];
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
      const options = shuffle(['sóng âm truyền trong không khí', 'sóng trên dây đàn căng', 'sóng trên mặt nước trong mô hình đơn giản', 'sóng điện từ'], rng);
      const correct = 'sóng âm truyền trong không khí';
      return { id, lesson, topic, prompt: 'Ví dụ điển hình của sóng dọc là', options, answer: options.indexOf(correct), explanation: 'Trong không khí, các phần tử dao động theo phương truyền sóng, tạo các vùng nén và dãn.' };
    }
    if (lesson === 10) {
      const cycles = 5 + variant % 5;
      const milliseconds = cycles * (2 + variant % 3);
      const correct = cycles / (milliseconds / 1000);
      return numericMcq({ id, lesson, topic, prompt: `Trên màn hình, ${cycles} chu kì âm chiếm ${milliseconds} ms. Tần số âm là`, correct, unit: 'Hz', digits: 0, factors: [1 / 1000, 1 / 2, 2], explanation: `Đổi ${milliseconds} ms = ${milliseconds / 1000} s; f = N/Δt = ${numberText(correct, 0)} Hz.`, rng });
    }
    if (lesson === 11) {
      const frequencyMHz = 75 + 25 * (variant % 6);
      const correct = 300 / frequencyMHz;
      return numericMcq({ id, lesson, topic, prompt: `Sóng vô tuyến có tần số ${frequencyMHz} MHz trong chân không. Bước sóng bằng`, correct, unit: 'm', digits: 2, factors: [2, 1 / 2, 1000], explanation: `Với c = 3·10⁸ m/s và f tính theo MHz, λ = 300/f(MHz) = ${numberText(correct)} m.`, rng });
    }
    if (lesson === 12) {
      const k = 1 + variant % 4;
      const wavelength = 2 + variant % 3;
      const correct = k * wavelength;
      return numericMcq({ id, lesson, topic, prompt: `Hai nguồn kết hợp đồng pha có λ = ${wavelength} cm. Điểm có hiệu đường đi bằng bao nhiêu sau đây nằm trên cực đại bậc ${k}?`, correct, unit: 'cm', digits: 0, factors: [0.5, 1.5, 2], explanation: `Nguồn đồng pha cho cực đại khi |d₂ − d₁| = kλ = ${correct} cm.`, rng });
    }
    if (lesson === 13) {
      const length = 0.8 + 0.2 * (variant % 4);
      const loops = 2 + variant % 4;
      const speed = 40 + 10 * (variant % 5);
      const correct = loops * speed / (2 * length);
      return numericMcq({ id, lesson, topic, prompt: `Dây dài ${numberText(length, 1)} m, hai đầu cố định, có ${loops} bó sóng. Tốc độ truyền sóng ${speed} m/s. Tần số là`, correct, unit: 'Hz', digits: 1, factors: [1 / 2, 2, 4], explanation: `Với ${loops} bó: L = nλ/2 và f = nv/(2L) = ${numberText(correct, 1)} Hz.`, rng });
    }
    if (lesson === 14) {
      const fraction = [0.25, 0.5, 0.75, 1][variant % 4];
      const correct = TWO_PI * fraction;
      return numericMcq({ id, lesson, topic, prompt: `Hai điểm trên cùng phương truyền sóng cách nhau ${fraction}λ. Độ lệch pha của chúng là`, correct, unit: 'rad', digits: 2, factors: [1 / 2, 2, 1 / TWO_PI], explanation: `Δφ = 2πd/λ = ${numberText(correct)} rad.`, rng });
    }
    const deltaCm = 12 + 2 * (variant % 6);
    const frequency = 400 + 20 * (variant % 5);
    const correct = 2 * (deltaCm / 100) * frequency;
    return numericMcq({ id, lesson, topic, prompt: `Hai vị trí cộng hưởng liên tiếp trong ống khí cách nhau ${deltaCm} cm. Âm có tần số ${frequency} Hz. Tốc độ truyền âm là`, correct, unit: 'm/s', digits: 1, factors: [1 / 2, 2, 100], explanation: `λ = 2Δl = ${2 * deltaCm / 100} m; v = fλ = ${numberText(correct, 1)} m/s.`, rng });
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

  function pickBalanced(pool, lessons, count, rng) {
    const selected = [];
    const grouped = new Map(lessons.map(lesson => [lesson, shuffle(pool.filter(item => item.lesson === lesson), rng)]));
    let cursor = 0;
    while (selected.length < count && cursor < count * lessons.length * 2) {
      const lesson = lessons[cursor % lessons.length];
      const items = grouped.get(lesson) || [];
      if (items.length) selected.push(items.shift());
      cursor += 1;
    }
    return selected;
  }

  function rekey(items, prefix) {
    return items.map((item, index) => ({ ...item, sourceId: item.sourceId || item.id, id: `${prefix}-${index + 1}` }));
  }

  function buildExam({ seed, id, code, title, subtitle, kind = 'fixed', lessons = Array.from({ length: 8 }, (_, index) => index + 8), mcqCount = 18, tfCount = 4, shortCount = 6, durationMinutes = 50 }) {
    const allowedLessons = [...new Set(lessons.map(Number))].filter(lesson => lesson >= 8 && lesson <= 15);
    if (!allowedLessons.length) throw new Error('Đề kiểm tra chỉ hỗ trợ Chương 2, Bài 8–15.');
    const rng = rngFrom(typeof seed === 'number' ? seed : hashString(seed));
    return {
      id, code, title, subtitle, kind, durationMinutes,
      source: 'Cấu trúc tham chiếu từ 8 đề ảnh; câu hỏi được kiểm chứng và tự biên soạn theo cùng dạng.',
      atoms: 'Lấy π ≈ 3,14; tốc độ ánh sáng trong chân không c = 3·10⁸ m/s khi cần.',
      multipleChoice: rekey(pickBalanced(bank.multipleChoice, allowedLessons, mcqCount, rng).map(question => {
        const options = shuffle(question.options.map((text, originalIndex) => ({ text, originalIndex })), rng);
        return { ...question, options: options.map(option => option.text), answer: options.findIndex(option => option.originalIndex === question.answer) };
      }), `${id}-m`),
      trueFalse: rekey(pickBalanced(bank.trueFalse, allowedLessons, tfCount, rng).map(question => {
        const statements = shuffle(question.statements.map((text, index) => ({ text, answer: question.answers[index], explanation: question.explanations[index] })), rng);
        return { ...question, statements: statements.map(item => item.text), answers: statements.map(item => item.answer), explanations: statements.map(item => item.explanation) };
      }), `${id}-t`),
      shortAnswer: rekey(pickBalanced(bank.shortAnswer, allowedLessons, shortCount, rng), `${id}-s`)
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
