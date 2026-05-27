/*
  ****************************************************
  *  Author: Armin Silatani
  *  Date: 2026-05-23
  *  Version: 1.0.0
  ****************************************************
*/

/* =========================== DATE CONVERTER APPLICATION ============================ */

document.addEventListener('DOMContentLoaded', () => {

    /* ------------------------- MONTH NAMES ------------------------- */
    const persianMonths = [
        'فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور',
        'مهر','آبان','آذر','دی','بهمن','اسفند'
    ];
    const arabicMonths = [
        'محرم','صفر','ربیع الأول','ربیع الثانی','جمادى الأولى',
        'جمادى الثانیة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'
    ];
    const englishMonths = [
        'January','February','March','April','May','June',
        'July','August','September','October','November','December'
    ];
    const turkishMonths = [
        'Ocak','Şubat','Mart','Nisan','Mayıs','Haziran',
        'Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'
    ];
    const germanMonths = [
        'Januar','Februar','März','April','Mai','Juni',
        'Juli','August','September','Oktober','November','Dezember'
    ];
    const italianMonths = [
        'gennaio','febbraio','marzo','aprile','maggio','giugno',
        'luglio','agosto','settembre','ottobre','novembre','dicembre'
    ];

    /* ------------------------- SOURCE CALENDAR CONFIGURATION ------------------------- */
    const sources = [
        { value: 'gregorian-en', label: 'English (Gregorian)', type: 'gregorian', lang: 'en' },
        { value: 'gregorian-tr', label: 'Turkish (Gregorian)', type: 'gregorian', lang: 'tr' },
        { value: 'gregorian-de', label: 'German (Gregorian)', type: 'gregorian', lang: 'de' },
        { value: 'gregorian-it', label: 'Italian (Gregorian)', type: 'gregorian', lang: 'it' },
        { value: 'persian', label: 'Persian (Solar Hijri)', type: 'persian' },
        { value: 'hijri', label: 'Arabic (Hijri)', type: 'hijri' }
    ];

    /* ------------------------- DOM REFERENCES ------------------------- */
    const sourceSelect = document.getElementById('source-calendar');
    const monthSelect = document.getElementById('month-select');
    const daySelect = document.getElementById('day-select');
    const yearInput = document.getElementById('year-input');
    const convertBtn = document.getElementById('convert-btn');
    const todayBtn = document.getElementById('today-btn');
    const errorMsg = document.getElementById('error-msg');
    const outputPanel = document.getElementById('output-panel');

    /* ------------------------- FUNCTION: MONTH & DAY POPULATION ------------------------- */
    function getMonthNamesBySource(value) {
        const src = sources.find(s => s.value === value);
        if (!src) return englishMonths;
        if (src.type === 'gregorian') {
            if (src.lang === 'en') return englishMonths;
            if (src.lang === 'tr') return turkishMonths;
            if (src.lang === 'de') return germanMonths;
            if (src.lang === 'it') return italianMonths;
            return englishMonths;
        }
        if (src.type === 'persian') return persianMonths;
        if (src.type === 'hijri') return arabicMonths;
        return englishMonths;
    }

    function populateMonths(sourceValue) {
        const months = getMonthNamesBySource(sourceValue);
        monthSelect.innerHTML = '';
        months.forEach((name, idx) => {
            const option = document.createElement('option');
            option.value = idx;
            option.textContent = name;
            monthSelect.appendChild(option);
        });
    }

    function populateDays() {
        daySelect.innerHTML = '';
        for (let d = 1; d <= 31; d++) {
            const option = document.createElement('option');
            option.value = d;
            option.textContent = d;
            daySelect.appendChild(option);
        }
    }

    /* ------------------------- FUNCTION: DATE CONVERSION ALGORITHMS ------------------------- */
    function gregorianToJalali(gy, gm, gd) {
        const gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
        let gy2 = (gm > 2) ? gy + 1 : gy;
        let days = 355666 + 365 * gy + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) + gd + gdm[gm - 1];
        let jy = -1595 + 33 * Math.floor(days / 12053);
        days %= 12053;
        jy += 4 * Math.floor(days / 1461);
        days %= 1461;
        if (days > 365) {
            jy += Math.floor((days - 1) / 365);
            days = (days - 1) % 365;
        }
        let jm, jd;
        if (days < 186) {
            jm = 1 + Math.floor(days / 31);
            jd = 1 + (days % 31);
        } else {
            jm = 7 + Math.floor((days - 186) / 30);
            jd = 1 + ((days - 186) % 30);
        }
        return { jy, jm, jd };
    }

    function jalaliToGregorian(jy, jm, jd) {
        let jy2 = jy - 979;
        let days = 365 * jy2 + Math.floor(jy2 / 33) * 8 + Math.floor(((jy2 % 33) + 3) / 4) + 78 + jd + ((jm < 7) ? (jm - 1) * 31 : ((jm - 7) * 30 + 186));
        let gy = 400 * Math.floor(days / 146097);
        days %= 146097;
        if (days > 36524) {
            gy += 100 * Math.floor(--days / 36524);
            days %= 36524;
            if (days >= 365) days++;
        }
        gy += 4 * Math.floor(days / 1461);
        days %= 1461;
        if (days > 365) {
            gy += Math.floor((days - 1) / 365);
            days = (days - 1) % 365;
        }
        let gd = days + 1;
        const sal_a = [0, 31, ((gy % 4 === 0 && gy % 100 !== 0) || (gy % 400 === 0)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
        let gm;
        for (gm = 1; gm <= 12; gm++) {
            if (gd <= sal_a[gm]) break;
            gd -= sal_a[gm];
        }
        return { gy, gm, gd };
    }

    function gregorianToHijri(gy, gm, gd) {
        let jd = Math.floor((1461 * (gy + 4800 + Math.floor((gm - 14) / 12))) / 4) +
                 Math.floor((367 * (gm - 2 - 12 * Math.floor((gm - 14) / 12))) / 12) -
                 Math.floor((3 * Math.floor((gy + 4900 + Math.floor((gm - 14) / 12)) / 100)) / 4) +
                 gd - 32075;
        let l = jd - 1948440 + 10632;
        let n = Math.floor((l - 1) / 10631);
        l = l - 10631 * n + 354;
        let j = Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
                Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
        l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
                Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
        let hm = Math.floor((24 * l) / 709);
        let hd = l - Math.floor((709 * hm) / 24);
        let hy = 30 * n + j - 30;
        return { hy, hm, hd };
    }

    function hijriToGregorian(hy, hm, hd) {
        let jd = Math.floor((11 * hy + 3) / 30) + 354 * hy + 30 * hm -
                 Math.floor((hm - 1) / 2) + hd + 1948440 - 385;
        let l = jd + 68569;
        let n = Math.floor((4 * l) / 146097);
        l = l - Math.floor((146097 * n + 3) / 4);
        let i = Math.floor((4000 * (l + 1)) / 1461001);
        l = l - Math.floor((1461 * i) / 4) + 31;
        let j = Math.floor((80 * l) / 2447);
        let gd = l - Math.floor((2447 * j) / 80);
        l = Math.floor(j / 11);
        let gm = j + 2 - 12 * l;
        let gy = 100 * (n - 49) + i + l;
        return { gy, gm, gd };
    }

    /* ------------------------- FUNCTION: UTILITY ------------------------- */
    function isValidGregorian(y, m, d) {
        const date = new Date(y, m - 1, d);
        return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
    }

    function setInputValues(year, monthIndex, day) {
        yearInput.value = year;
        monthSelect.value = monthIndex;
        daySelect.value = day;
    }

    /* ------------------------- FUNCTION: COPY TO CLIPBOARD ------------------------- */
    function copyTextToClipboard(text) {
        return new Promise((resolve, reject) => {
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(text).then(resolve, reject);
            } else {
                try {
                    const textarea = document.createElement('textarea');
                    textarea.value = text;
                    textarea.style.position = 'fixed';
                    textarea.style.opacity = '0';
                    document.body.appendChild(textarea);
                    textarea.select();
                    const success = document.execCommand('copy');
                    document.body.removeChild(textarea);
                    if (success) {
                        resolve();
                    } else {
                        reject(new Error('execCommand failed'));
                    }
                } catch (err) {
                    reject(err);
                }
            }
        });
    }

    /* ------------------------- FUNCTION: CONVERT ------------------------- */
    function convert() {
        errorMsg.textContent = '';
        const sourceVal = sourceSelect.value;
        const src = sources.find(s => s.value === sourceVal);
        if (!src) return;

        const monthIdx = parseInt(monthSelect.value, 10);
        const day = parseInt(daySelect.value, 10);
        const year = parseInt(yearInput.value, 10);

        if (isNaN(monthIdx) || isNaN(day) || isNaN(year) || year < 1 || year > 9999) {
            errorMsg.textContent = 'Please enter a valid year (1-9999).';
            return;
        }

        let gregorianDate;
        if (src.type === 'gregorian') {
            const m = monthIdx + 1;
            if (!isValidGregorian(year, m, day)) {
                errorMsg.textContent = 'Invalid date for this calendar.';
                return;
            }
            gregorianDate = { gy: year, gm: m, gd: day };
        } else if (src.type === 'persian') {
            const jy = year;
            const jm = monthIdx + 1;
            const jd = day;
            try {
                const g = jalaliToGregorian(jy, jm, jd);
                if (!isValidGregorian(g.gy, g.gm, g.gd)) {
                    errorMsg.textContent = 'Invalid Persian date.';
                    return;
                }
                const back = gregorianToJalali(g.gy, g.gm, g.gd);
                if (back.jy !== jy || back.jm !== jm || back.jd !== jd) {
                    errorMsg.textContent = 'Invalid Persian date.';
                    return;
                }
                gregorianDate = g;
            } catch (e) {
                errorMsg.textContent = 'Conversion error.';
                return;
            }
        } else if (src.type === 'hijri') {
            const hy = year;
            const hm = monthIdx + 1;
            const hd = day;
            try {
                const g = hijriToGregorian(hy, hm, hd);
                if (!isValidGregorian(g.gy, g.gm, g.gd)) {
                    errorMsg.textContent = 'Invalid Hijri date.';
                    return;
                }
                const back = gregorianToHijri(g.gy, g.gm, g.gd);
                if (back.hy !== hy || back.hm !== hm || back.hd !== hd) {
                    errorMsg.textContent = 'Invalid Hijri date.';
                    return;
                }
                gregorianDate = g;
            } catch (e) {
                errorMsg.textContent = 'Conversion error.';
                return;
            }
        }

        if (!gregorianDate) return;

        const g = gregorianDate;
        const persian = gregorianToJalali(g.gy, g.gm, g.gd);
        const hijri = gregorianToHijri(g.gy, g.gm, g.gd);

        const persianStr = `${persian.jd} ${persianMonths[persian.jm - 1]} ${persian.jy}`;
        const arabicStr = `${hijri.hd} ${arabicMonths[hijri.hm - 1]} ${hijri.hy}`;
        const englishStr = `${englishMonths[g.gm - 1]} ${String(g.gd).padStart(2,'0')}, ${g.gy}`;
        const turkishStr = `${g.gd} ${turkishMonths[g.gm - 1]} ${g.gy}`;
        const germanStr = `${String(g.gd).padStart(2,'0')}. ${germanMonths[g.gm - 1]} ${g.gy}`;
        const italianStr = `${g.gd} ${italianMonths[g.gm - 1][0].toUpperCase() + italianMonths[g.gm - 1].slice(1)} ${g.gy}`;

        const results = [
            { label: 'Persian', date: persianStr },
            { label: 'Arabic', date: arabicStr },
            { label: 'English', date: englishStr },
            { label: 'Turkish', date: turkishStr },
            { label: 'German', date: germanStr },
            { label: 'Italian', date: italianStr }
        ];

        outputPanel.innerHTML = results.map(r => `
            <div class="date-card" data-date="${r.date.replace(/"/g, '&quot;')}">
                <span class="card-label">${r.label}</span>
                <span class="card-date">${r.date}</span>
                <span class="copy-indicator">Copied</span>
            </div>
        `).join('');
    }

    /* ------------------------- EVENT HANDLERS & INITIALIZATION ------------------------- */
    // Populate source select and initial month/day values
    sources.forEach(src => {
        const option = document.createElement('option');
        option.value = src.value;
        option.textContent = src.label;
        sourceSelect.appendChild(option);
    });

    sourceSelect.value = 'gregorian-en';
    populateMonths('gregorian-en');
    populateDays();

    const today = new Date();
    yearInput.value = today.getFullYear();
    monthSelect.value = today.getMonth();
    daySelect.value = today.getDate();

    sourceSelect.addEventListener('change', () => {
        populateMonths(sourceSelect.value);
    });

    outputPanel.addEventListener('click', (e) => {
        const card = e.target.closest('.date-card');
        if (!card) return;
        const dateText = card.querySelector('.card-date').textContent.trim();
        if (!dateText) return;

        copyTextToClipboard(dateText).then(() => {
            const indicator = card.querySelector('.copy-indicator');
            if (indicator) {
                indicator.classList.add('visible');
                setTimeout(() => {
                    indicator.classList.remove('visible');
                }, 1500);
            }
        }).catch(() => {});
    });

    convertBtn.addEventListener('click', convert);
    todayBtn.addEventListener('click', resetToToday);

    function resetToToday() {
        const now = new Date();
        const gy = now.getFullYear();
        const gm = now.getMonth() + 1;
        const gd = now.getDate();

        const sourceVal = sourceSelect.value;
        const src = sources.find(s => s.value === sourceVal);
        if (!src) return;

        if (src.type === 'gregorian') {
            setInputValues(gy, now.getMonth(), gd);
        } else if (src.type === 'persian') {
            try {
                const j = gregorianToJalali(gy, gm, gd);
                setInputValues(j.jy, j.jm - 1, j.jd);
            } catch (e) {
                setInputValues(gy, now.getMonth(), gd);
            }
        } else if (src.type === 'hijri') {
            try {
                const h = gregorianToHijri(gy, gm, gd);
                setInputValues(h.hy, h.hm - 1, h.hd);
            } catch (e) {
                setInputValues(gy, now.getMonth(), gd);
            }
        }

        convert();
    }

    // Perform initial conversion on page load
    convert();
});