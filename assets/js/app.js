'use strict';

const storageKeys = {
  history: 'kalkulator_nexa_history_v1',
  theme: 'kalkulator_nexa_theme_v1',
  memory: 'kalkulator_nexa_memory_v1',
  angle: 'kalkulator_nexa_angle_v1'
};

const state = {
  expression: '0',
  result: '0',
  history: loadJSON(storageKeys.history, []),
  memory: Number(localStorage.getItem(storageKeys.memory) || 0),
  angleMode: localStorage.getItem(storageKeys.angle) || 'deg'
};

const expressionDisplay = document.getElementById('expressionDisplay');
const resultDisplay = document.getElementById('resultDisplay');
const lastResult = document.getElementById('lastResult');
const historyList = document.getElementById('historyList');
const historyCount = document.getElementById('historyCount');
const pageTitle = document.getElementById('pageTitle');
const themeToggle = document.getElementById('themeToggle');

const pageTitles = {
  calculator: 'Kalkulator Futuristik',
  converter: 'Konverter Satuan',
  bmi: 'Kalkulator BMI',
  loan: 'Kalkulator Pinjaman',
  history: 'Riwayat Perhitungan'
};

const converterUnits = {
  length: {
    base: 'meter',
    units: {
      kilometer: 1000,
      meter: 1,
      centimeter: 0.01,
      millimeter: 0.001,
      inch: 0.0254,
      feet: 0.3048
    }
  },
  mass: {
    base: 'gram',
    units: {
      kilogram: 1000,
      gram: 1,
      milligram: 0.001,
      ons: 100,
      pon: 453.59237
    }
  },
  temperature: {
    base: 'celsius',
    units: {
      celsius: 'celsius',
      fahrenheit: 'fahrenheit',
      kelvin: 'kelvin'
    }
  },
  area: {
    base: 'meter persegi',
    units: {
      'kilometer persegi': 1000000,
      'meter persegi': 1,
      'centimeter persegi': 0.0001,
      hektare: 10000,
      are: 100
    }
  },
  volume: {
    base: 'liter',
    units: {
      liter: 1,
      milliliter: 0.001,
      'meter kubik': 1000,
      galon: 3.785411784
    }
  }
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    console.warn('Gagal membaca data lokal:', error);
    return fallback;
  }
}

function saveHistory() {
  localStorage.setItem(storageKeys.history, JSON.stringify(state.history));
}

function formatNumber(value) {
  if (!Number.isFinite(value)) return 'Tidak terdefinisi';
  if (Object.is(value, -0)) value = 0;
  const absValue = Math.abs(value);
  if ((absValue >= 1e12 || (absValue > 0 && absValue < 1e-8))) {
    return value.toExponential(8).replace(/\.0+e/, 'e').replace(/(\.\d*?)0+e/, '$1e');
  }
  return new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 10
  }).format(value);
}

function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(value || 0);
}

function normalizeExpression(expression) {
  return expression
    .replaceAll('×', '*')
    .replaceAll('÷', '/')
    .replaceAll('−', '-')
    .replaceAll('π', 'pi')
    .replaceAll(',', '.');
}

function displayExpression(expression) {
  return expression
    .replaceAll('*', '×')
    .replaceAll('/', '÷')
    .replaceAll('-', '−')
    .replaceAll('pi', 'π');
}

function updateDisplay() {
  expressionDisplay.textContent = displayExpression(state.expression);
  resultDisplay.textContent = state.result;
  lastResult.textContent = state.result;
  historyCount.textContent = `${state.history.length} riwayat`;
}

function isOperator(token) {
  return ['+', '-', '*', '/', '^'].includes(token);
}

function lastChar() {
  return state.expression[state.expression.length - 1];
}

function appendInput(value) {
  if (!value) return;

  if (state.expression === '0' && /[0-9.]/.test(value)) {
    state.expression = value === '.' ? '0.' : value;
  } else if (state.expression === '0' && ['pi', 'e'].includes(value)) {
    state.expression = value;
  } else if (isOperator(value)) {
    const last = lastChar();
    if (isOperator(last)) {
      state.expression = state.expression.slice(0, -1) + value;
    } else {
      state.expression += value;
    }
  } else if (value === '.' && currentNumberContainsDecimal()) {
    return;
  } else {
    state.expression += value;
  }

  updateLiveResult();
}

function currentNumberContainsDecimal() {
  const parts = state.expression.split(/[+\-*/^()]/);
  const current = parts[parts.length - 1] || '';
  return current.includes('.');
}

function updateLiveResult() {
  try {
    const value = calculate(state.expression);
    state.result = formatNumber(value);
  } catch (error) {
    state.result = '0';
  }
  updateDisplay();
}

function clearCalculator() {
  state.expression = '0';
  state.result = '0';
  updateDisplay();
}

function deleteLast() {
  state.expression = state.expression.length > 1 ? state.expression.slice(0, -1) : '0';
  updateLiveResult();
}

function applyPercent() {
  if (state.expression === '0') return;
  state.expression += '/100';
  updateLiveResult();
}

function calculate(expression) {
  const normalized = normalizeExpression(expression);
  const tokens = tokenize(normalized);
  const rpn = toRPN(tokens);
  return evaluateRPN(rpn);
}

function tokenize(expression) {
  const tokens = [];
  let i = 0;

  while (i < expression.length) {
    const char = expression[i];

    if (/\s/.test(char)) {
      i += 1;
      continue;
    }

    if (/[0-9.]/.test(char)) {
      let number = '';
      while (i < expression.length && /[0-9.]/.test(expression[i])) {
        number += expression[i];
        i += 1;
      }
      if ((number.match(/\./g) || []).length > 1) throw new Error('Angka tidak valid');
      tokens.push({ type: 'number', value: Number(number) });
      continue;
    }

    if (/[a-z]/i.test(char)) {
      let word = '';
      while (i < expression.length && /[a-z]/i.test(expression[i])) {
        word += expression[i];
        i += 1;
      }
      if (word === 'pi' || word === 'e') {
        tokens.push({ type: 'number', value: word === 'pi' ? Math.PI : Math.E });
      } else {
        tokens.push({ type: 'func', value: word.toLowerCase() });
      }
      continue;
    }

    if (char === '(') {
      tokens.push({ type: 'lparen', value: char });
      i += 1;
      continue;
    }

    if (char === ')') {
      tokens.push({ type: 'rparen', value: char });
      i += 1;
      continue;
    }

    if (char === '!') {
      tokens.push({ type: 'op', value: '!' });
      i += 1;
      continue;
    }

    if (['+', '-', '*', '/', '^'].includes(char)) {
      tokens.push({ type: 'op', value: char });
      i += 1;
      continue;
    }

    throw new Error(`Karakter tidak valid: ${char}`);
  }

  return tokens;
}

function toRPN(tokens) {
  const output = [];
  const stack = [];
  const precedence = {
    '+': 2,
    '-': 2,
    '*': 3,
    '/': 3,
    '^': 4,
    'u-': 5,
    '!': 6
  };
  const associativity = {
    '+': 'left',
    '-': 'left',
    '*': 'left',
    '/': 'left',
    '^': 'right',
    'u-': 'right',
    '!': 'left'
  };
  let previous = null;

  tokens.forEach((token) => {
    if (token.type === 'number') {
      output.push(token);
      previous = token;
      return;
    }

    if (token.type === 'func') {
      stack.push(token);
      previous = token;
      return;
    }

    if (token.type === 'lparen') {
      stack.push(token);
      previous = token;
      return;
    }

    if (token.type === 'rparen') {
      while (stack.length && stack[stack.length - 1].type !== 'lparen') {
        output.push(stack.pop());
      }
      if (!stack.length) throw new Error('Tanda kurung tidak seimbang');
      stack.pop();
      if (stack.length && stack[stack.length - 1].type === 'func') {
        output.push(stack.pop());
      }
      previous = token;
      return;
    }

    if (token.type === 'op') {
      let op = token.value;
      const isUnaryMinus = op === '-' && (!previous || previous.type === 'op' || previous.type === 'lparen' || previous.type === 'func');
      if (isUnaryMinus) op = 'u-';
      const operatorToken = { type: 'op', value: op };

      while (stack.length) {
        const top = stack[stack.length - 1];
        const shouldPopFunction = top.type === 'func';
        const shouldPopOperator = top.type === 'op' && (
          precedence[top.value] > precedence[op] ||
          (precedence[top.value] === precedence[op] && associativity[op] === 'left')
        );
        if (shouldPopFunction || shouldPopOperator) {
          output.push(stack.pop());
        } else {
          break;
        }
      }

      stack.push(operatorToken);
      previous = operatorToken;
    }
  });

  while (stack.length) {
    const top = stack.pop();
    if (top.type === 'lparen' || top.type === 'rparen') throw new Error('Tanda kurung tidak seimbang');
    output.push(top);
  }

  return output;
}

function evaluateRPN(rpn) {
  const stack = [];

  rpn.forEach((token) => {
    if (token.type === 'number') {
      stack.push(token.value);
      return;
    }

    if (token.type === 'op') {
      if (token.value === 'u-') {
        if (!stack.length) throw new Error('Operator tidak lengkap');
        stack.push(-stack.pop());
        return;
      }

      if (token.value === '!') {
        if (!stack.length) throw new Error('Operator faktorial tidak lengkap');
        stack.push(factorial(stack.pop()));
        return;
      }

      if (stack.length < 2) throw new Error('Operator tidak lengkap');
      const b = stack.pop();
      const a = stack.pop();
      switch (token.value) {
        case '+': stack.push(a + b); break;
        case '-': stack.push(a - b); break;
        case '*': stack.push(a * b); break;
        case '/':
          if (b === 0) throw new Error('Tidak dapat dibagi nol');
          stack.push(a / b);
          break;
        case '^': stack.push(Math.pow(a, b)); break;
        default: throw new Error('Operator tidak dikenal');
      }
      return;
    }

    if (token.type === 'func') {
      if (!stack.length) throw new Error('Fungsi tidak lengkap');
      const value = stack.pop();
      stack.push(applyFunction(token.value, value));
    }
  });

  if (stack.length !== 1 || !Number.isFinite(stack[0])) throw new Error('Ekspresi tidak valid');
  return stack[0];
}

function applyFunction(name, value) {
  const angle = state.angleMode === 'deg' ? value * Math.PI / 180 : value;
  switch (name) {
    case 'sin': return Math.sin(angle);
    case 'cos': return Math.cos(angle);
    case 'tan': return Math.tan(angle);
    case 'sqrt':
      if (value < 0) throw new Error('Akar negatif tidak didukung');
      return Math.sqrt(value);
    case 'log':
      if (value <= 0) throw new Error('Log tidak valid');
      return Math.log10(value);
    case 'ln':
      if (value <= 0) throw new Error('Ln tidak valid');
      return Math.log(value);
    case 'abs': return Math.abs(value);
    default: throw new Error(`Fungsi tidak dikenal: ${name}`);
  }
}

function factorial(value) {
  if (!Number.isInteger(value) || value < 0) throw new Error('Faktorial hanya untuk bilangan bulat positif');
  if (value > 170) throw new Error('Faktorial terlalu besar');
  let result = 1;
  for (let i = 2; i <= value; i += 1) result *= i;
  return result;
}

function commitResult() {
  try {
    const value = calculate(state.expression);
    const formatted = formatNumber(value);
    state.result = formatted;
    const item = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      expression: displayExpression(state.expression),
      result: formatted,
      rawResult: value,
      createdAt: new Date().toISOString()
    };
    state.history.unshift(item);
    state.history = state.history.slice(0, 100);
    saveHistory();
    state.expression = String(value);
    renderHistory();
    updateDisplay();
  } catch (error) {
    state.result = error.message || 'Ekspresi tidak valid';
    updateDisplay();
  }
}

function memoryAction(command) {
  const current = calculateSafeCurrentResult();
  switch (command) {
    case 'memoryClear':
      state.memory = 0;
      break;
    case 'memoryRecall':
      state.expression = String(state.memory);
      updateLiveResult();
      break;
    case 'memoryAdd':
      state.memory += current;
      break;
    case 'memorySubtract':
      state.memory -= current;
      break;
    default:
      break;
  }
  localStorage.setItem(storageKeys.memory, String(state.memory));
}

function calculateSafeCurrentResult() {
  try {
    return calculate(state.expression);
  } catch (error) {
    return Number(String(state.result).replaceAll('.', '').replace(',', '.')) || 0;
  }
}

function copyResult() {
  navigator.clipboard?.writeText(state.result).catch(() => undefined);
}

function renderHistory() {
  if (!historyList) return;
  historyList.innerHTML = '';

  if (!state.history.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = 'Belum ada riwayat perhitungan.';
    historyList.appendChild(empty);
    historyCount.textContent = '0 riwayat';
    return;
  }

  state.history.forEach((item) => {
    const row = document.createElement('article');
    row.className = 'history-item';
    row.innerHTML = `
      <div>
        <div class="history-expression"></div>
        <div class="history-result"></div>
      </div>
      <div class="history-time"></div>
    `;
    row.querySelector('.history-expression').textContent = item.expression;
    row.querySelector('.history-result').textContent = `= ${item.result}`;
    row.querySelector('.history-time').textContent = new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short'
    }).format(new Date(item.createdAt));
    row.addEventListener('click', () => {
      state.expression = normalizeExpression(item.expression);
      state.result = item.result;
      showTab('calculator');
      updateDisplay();
    });
    historyList.appendChild(row);
  });

  historyCount.textContent = `${state.history.length} riwayat`;
}

function exportHistoryCSV() {
  const header = ['Waktu', 'Ekspresi', 'Hasil'];
  const rows = state.history.map((item) => [item.createdAt, item.expression, item.result]);
  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `riwayat-kalkulator-nexa-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function clearHistory() {
  state.history = [];
  saveHistory();
  renderHistory();
  updateDisplay();
}

function showTab(tabId) {
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === tabId);
  });
  document.querySelectorAll('.nav-link').forEach((button) => {
    button.classList.toggle('active', button.dataset.tab === tabId);
  });
  pageTitle.textContent = pageTitles[tabId] || 'Kalkulator Nexa';
}

function populateConverterUnits() {
  const type = document.getElementById('convertType').value;
  const from = document.getElementById('convertFrom');
  const to = document.getElementById('convertTo');
  const units = Object.keys(converterUnits[type].units);
  from.innerHTML = '';
  to.innerHTML = '';
  units.forEach((unit, index) => {
    const optionA = new Option(unit, unit);
    const optionB = new Option(unit, unit);
    from.add(optionA);
    to.add(optionB);
    if (index === 1) to.value = unit;
  });
  if (type === 'length') {
    from.value = 'meter';
    to.value = 'centimeter';
  }
  if (type === 'temperature') {
    from.value = 'celsius';
    to.value = 'fahrenheit';
  }
  convertUnits();
}

function convertUnits() {
  const type = document.getElementById('convertType').value;
  const value = Number(document.getElementById('convertValue').value);
  const from = document.getElementById('convertFrom').value;
  const to = document.getElementById('convertTo').value;
  const resultEl = document.getElementById('convertResult');
  const detailEl = document.getElementById('convertDetail');

  if (!Number.isFinite(value)) {
    resultEl.textContent = 'Masukkan angka valid';
    return;
  }

  let result;
  if (type === 'temperature') {
    result = convertTemperature(value, from, to);
  } else {
    const fromRatio = converterUnits[type].units[from];
    const toRatio = converterUnits[type].units[to];
    result = value * fromRatio / toRatio;
  }

  resultEl.textContent = `${formatNumber(value)} ${from} = ${formatNumber(result)} ${to}`;
  detailEl.textContent = `Jenis konversi: ${type}. Hasil dihitung otomatis di sisi browser.`;
}

function convertTemperature(value, from, to) {
  let celsius = value;
  if (from === 'fahrenheit') celsius = (value - 32) * 5 / 9;
  if (from === 'kelvin') celsius = value - 273.15;
  if (to === 'celsius') return celsius;
  if (to === 'fahrenheit') return celsius * 9 / 5 + 32;
  if (to === 'kelvin') return celsius + 273.15;
  return value;
}

function calculateBMI() {
  const weight = Number(document.getElementById('weightInput').value);
  const heightCm = Number(document.getElementById('heightInput').value);
  const bmiResult = document.getElementById('bmiResult');
  const bmiCategory = document.getElementById('bmiCategory');
  const bmiBar = document.getElementById('bmiBar');

  if (!weight || !heightCm || weight <= 0 || heightCm <= 0) {
    bmiResult.textContent = 'Data tidak valid';
    bmiCategory.textContent = 'Masukkan berat dan tinggi dengan benar.';
    bmiBar.style.width = '0%';
    return;
  }

  const heightM = heightCm / 100;
  const bmi = weight / (heightM * heightM);
  let category = 'Normal';
  if (bmi < 18.5) category = 'Berat badan kurang';
  else if (bmi < 25) category = 'Normal';
  else if (bmi < 30) category = 'Berat badan berlebih';
  else category = 'Obesitas';

  bmiResult.textContent = bmi.toFixed(2);
  bmiCategory.textContent = `Kategori: ${category}`;
  bmiBar.style.width = `${Math.min(Math.max((bmi / 40) * 100, 4), 100)}%`;
}

function calculateLoan() {
  const principal = Number(document.getElementById('loanPrincipal').value);
  const annualRate = Number(document.getElementById('loanRate').value);
  const months = Number(document.getElementById('loanMonths').value);
  const monthlyEl = document.getElementById('loanMonthly');
  const totalEl = document.getElementById('loanTotal');
  const interestEl = document.getElementById('loanInterest');

  if (!principal || !months || principal <= 0 || months <= 0) {
    monthlyEl.textContent = 'Data tidak valid';
    totalEl.textContent = 'Masukkan jumlah pinjaman dan tenor dengan benar.';
    interestEl.textContent = '';
    return;
  }

  const monthlyRate = annualRate / 100 / 12;
  let monthlyPayment;
  if (monthlyRate === 0) {
    monthlyPayment = principal / months;
  } else {
    monthlyPayment = principal * monthlyRate / (1 - Math.pow(1 + monthlyRate, -months));
  }
  const total = monthlyPayment * months;
  const interest = total - principal;

  monthlyEl.textContent = formatCurrency(monthlyPayment);
  totalEl.textContent = `Total pembayaran: ${formatCurrency(total)}`;
  interestEl.textContent = `Total bunga: ${formatCurrency(interest)}`;
}

function applyTheme() {
  const savedTheme = localStorage.getItem(storageKeys.theme) || 'dark';
  document.body.classList.toggle('light-theme', savedTheme === 'light');
  themeToggle.textContent = savedTheme === 'light' ? '☀' : '☾';
}

function toggleTheme() {
  const isLight = document.body.classList.toggle('light-theme');
  localStorage.setItem(storageKeys.theme, isLight ? 'light' : 'dark');
  themeToggle.textContent = isLight ? '☀' : '☾';
}

function setAngleMode(mode) {
  state.angleMode = mode;
  localStorage.setItem(storageKeys.angle, mode);
  document.querySelectorAll('[data-angle]').forEach((button) => {
    button.classList.toggle('active', button.dataset.angle === mode);
  });
  updateLiveResult();
}

function bindEvents() {
  document.querySelectorAll('[data-input]').forEach((button) => {
    button.addEventListener('click', () => appendInput(button.dataset.input));
  });

  document.querySelectorAll('[data-command]').forEach((button) => {
    button.addEventListener('click', () => {
      const command = button.dataset.command;
      if (command === 'clear') clearCalculator();
      if (command === 'delete') deleteLast();
      if (command === 'percent') applyPercent();
      if (command === 'equals') commitResult();
      if (command === 'copyResult') copyResult();
      if (command.startsWith('memory')) memoryAction(command);
    });
  });

  document.querySelectorAll('[data-formula]').forEach((button) => {
    button.addEventListener('click', () => {
      state.expression = button.dataset.formula;
      updateLiveResult();
    });
  });

  document.querySelectorAll('.nav-link').forEach((button) => {
    button.addEventListener('click', () => showTab(button.dataset.tab));
  });

  document.querySelectorAll('[data-angle]').forEach((button) => {
    button.addEventListener('click', () => setAngleMode(button.dataset.angle));
  });

  document.addEventListener('keydown', (event) => {
    const key = event.key;
    if (/^[0-9.+\-*/^()]$/.test(key)) appendInput(key);
    if (key === 'Enter' || key === '=') {
      event.preventDefault();
      commitResult();
    }
    if (key === 'Backspace') deleteLast();
    if (key === 'Escape') clearCalculator();
    if (key === '%') applyPercent();
  });

  themeToggle.addEventListener('click', toggleTheme);
  document.getElementById('convertType').addEventListener('change', populateConverterUnits);
  document.getElementById('convertValue').addEventListener('input', convertUnits);
  document.getElementById('convertFrom').addEventListener('change', convertUnits);
  document.getElementById('convertTo').addEventListener('change', convertUnits);
  document.getElementById('convertBtn').addEventListener('click', convertUnits);
  document.getElementById('bmiBtn').addEventListener('click', calculateBMI);
  document.getElementById('loanBtn').addEventListener('click', calculateLoan);
  document.getElementById('exportHistory').addEventListener('click', exportHistoryCSV);
  document.getElementById('clearHistory').addEventListener('click', clearHistory);
}

function initializeApp() {
  document.getElementById('year').textContent = new Date().getFullYear();
  applyTheme();
  bindEvents();
  populateConverterUnits();
  calculateBMI();
  calculateLoan();
  setAngleMode(state.angleMode);
  renderHistory();
  updateDisplay();
}

initializeApp();
