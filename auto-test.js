<script>
(() => {
    'use strict';

    window.cp_tpl = window.cp_tpl || {};

    let initialized = false;

    window.cp_tpl.debug = function () {
        if (initialized) {
            return;
        }

        initialized = true;

        // ==========================================
        // ДАННЫЕ
        // ==========================================

        const operators = [
            { code: '60', name: 'BH Telecom' },
            { code: '61', name: 'BH Telecom' },
            { code: '62', name: 'm:tel' },
            { code: '63', name: 'm:tel' },
            { code: '64', name: 'HT ERONET' },
            { code: '65', name: 'HT ERONET' },
            { code: '66', name: 'm:tel' },
            { code: '67', name: 'BH Telecom' }
        ];

        const randomShit = [
            'jebiga', 'rakija', 'cevapi', 'burek', 'mostar', 'sarajevo',
            'balkan', 'dinamo', 'hajduk', 'zvijezda', 'zmaj', 'vuk',
            'planina', 'rijeka', 'more', 'sunce', 'vjetar', 'kisa',
            'sneg', 'led', 'vatra', 'zemlja', 'zvezda', 'mesec'
        ];

        const names = [
            'Иван', 'Петар', 'Марко', 'Никола',
            'Александар', 'Драган', 'Зоран', 'Деян'
        ];

        const surnames = [
            'Тестович', 'Пробнич', 'Демович',
            'Експертович', 'Корисникович',
            'Клиентович', 'Юзерович'
        ];

        function getRandomElement(arr) {
            return arr[Math.floor(Math.random() * arr.length)];
        }

        // ==========================================
        // ГЕНЕРАЦИЯ ТЕЛЕФОНОВ
        // ==========================================

        function generateApplicationPhone() {
            return '9221996764';
        }

        function generateLeadPhone() {
            const operator = getRandomElement(operators);

            const randomDigits =
                Math.floor(100000 + Math.random() * 900000);

            return `0${operator.code}${randomDigits}`;
        }

        // ==========================================
        // ГЕНЕРАЦИЯ ИМЕНИ И ПОЧТЫ
        // ==========================================

        function generateEmail() {
            const date = new Date();

            const dateStr =
                date.getFullYear() +
                String(date.getMonth() + 1).padStart(2, '0') +
                String(date.getDate()).padStart(2, '0') +
                String(date.getHours()).padStart(2, '0') +
                String(date.getMinutes()).padStart(2, '0') +
                String(date.getSeconds()).padStart(2, '0');

            const randomPart =
                Math.random().toString(36).substring(2, 8);

            const word = getRandomElement(randomShit);

            return `tstprod_${dateStr}_${randomPart}_${word}@test.bih`;
        }

        function generateName() {
            return (
                `${getRandomElement(names)} ` +
                `${getRandomElement(surnames)}`
            );
        }

        function generateData() {
            return {
                name: generateName(),
                email: generateEmail()
            };
        }

        // ==========================================
        // СОСТОЯНИЕ
        // ==========================================

        let currentData = generateData();
        let lastInsertedPhone = '';
        let currentPhoneType = 'application';
        let statusTimer = null;

        // ==========================================
        // ФОРМАТ ТЕЛЕФОНА ДЛЯ ЗАЯВКИ
        // ==========================================

        function formatRuPhone(value) {
            const digits = value
                .replace(/\D/g, '')
                .replace(/^7|^8/, '');

            const visible =
                `(${digits.slice(0, 3)}) ` +
                `${digits.slice(3, 6)}-` +
                `${digits.slice(6, 8)}-` +
                `${digits.slice(8, 10)}`;

            return {
                visible,
                hidden: `+7 ${visible}`
            };
        }

        // ==========================================
        // УСТАНОВКА ЗНАЧЕНИЯ
        // ==========================================

        function setNativeValue(field, value) {
            if (!field) {
                return;
            }

            const prototype =
                field instanceof HTMLTextAreaElement
                    ? window.HTMLTextAreaElement.prototype
                    : window.HTMLInputElement.prototype;

            const descriptor =
                Object.getOwnPropertyDescriptor(prototype, 'value');

            if (descriptor && descriptor.set) {
                descriptor.set.call(field, value);
            } else {
                field.value = value;
            }

            ['input', 'change', 'keyup', 'blur'].forEach(eventName => {
                field.dispatchEvent(
                    new Event(eventName, {
                        bubbles: true
                    })
                );
            });
        }

        // ==========================================
        // ФОРМАТ ТЕЛЕФОНА ДЛЯ ЛИДА
        // ==========================================

        function formatLeadPhone(field, value) {
            let digits = String(value).replace(/\D/g, '');

            const countryCode =
                field.dataset.phonemaskCode || '';

            const countryDigits =
                countryCode.replace(/\D/g, '');

            if (
                countryDigits &&
                digits.startsWith(countryDigits)
            ) {
                digits = digits.slice(countryDigits.length);
            }

            const mask =
                field.dataset.phonemaskWithoutCode || '';

            if (!mask) {
                return {
                    visible: digits,
                    hidden: countryCode + digits
                };
            }

            const maxDigits =
                (mask.match(/0/g) || []).length;

            // Удаляем национальный префикс только тогда,
            // когда он не помещается в маску.
            if (
                digits.startsWith('0') &&
                digits.length > maxDigits
            ) {
                digits = digits.slice(1);
            }

            let visible = '';
            let digitIndex = 0;

            for (
                let maskIndex = 0;
                maskIndex < mask.length &&
                digitIndex < digits.length;
                maskIndex++
            ) {
                if (mask[maskIndex] === '0') {
                    visible += digits[digitIndex++];
                } else {
                    visible += mask[maskIndex];
                }
            }

            return {
                visible,
                hidden:
                    countryCode +
                    (countryCode && visible ? ' ' : '') +
                    visible
            };
        }

        function fillLeadPhoneField(form, fieldNames, value) {
            const resultField = fieldNames
                .map(name =>
                    form.querySelector(
                        'input[type="hidden"]' +
                        '[data-tilda-rule="phone"]' +
                        `[name="${name}"]`
                    )
                )
                .find(Boolean);

            const phoneBlock =
                resultField?.closest('.t-input-block') ||
                form;

            const phoneSelector =
                'input.t-input-phonemask,' +
                'input[type="tel"][name="tildaspec-phone-part[]"]';

            const visiblePhone =
                phoneBlock.querySelector(phoneSelector) ||
                form.querySelector(phoneSelector);

            if (!visiblePhone) {
                return false;
            }

            const phone = formatLeadPhone(visiblePhone, value);

            const maskGroup =
                visiblePhone.closest('.t-input-phonemask__wrap') ||
                phoneBlock;

            // Не прокручиваем страницу к полю.
            visiblePhone.focus({
                preventScroll: true
            });

            visiblePhone.setAttribute(
                'data-phonemask-current',
                phone.visible
            );

            setNativeValue(visiblePhone, phone.visible);

            // Маска Tilda может изменить значение во время input.
            visiblePhone.value = phone.visible;

            visiblePhone.setAttribute(
                'data-phonemask-current',
                phone.visible
            );

            const phoneResult = maskGroup.querySelector(
                'input[type="hidden"]' +
                '.js-phonemask-result' +
                ':not(.js-phonemask-result-iso)'
            );

            const isoResult = maskGroup.querySelector(
                'input[type="hidden"].js-phonemask-result-iso'
            );

            if (phoneResult) {
                setNativeValue(phoneResult, phone.hidden);
            }

            if (isoResult) {
                setNativeValue(
                    isoResult,
                    visiblePhone.dataset.phonemaskCode || ''
                );
            }

            if (resultField && resultField !== phoneResult) {
                setNativeValue(resultField, phone.hidden);
            }

            console.log(
                '[DEBUG] Телефон лида:',
                phone.hidden,
                visiblePhone
            );

            return true;
        }

        // ==========================================
        // ПОИСК И ЗАПОЛНЕНИЕ ПОЛЯ
        // ==========================================

        // function setField(
        //     form,
        //     fieldNames,
        //     value,
        //     phoneType = null
        // ) {
        //     if (
        //         phoneType === 'lead' &&
        //         fillLeadPhoneField(form, fieldNames, value)
        //     ) {
        //         return true;
        //     }

        //     const hiddenPhone = fieldNames
        //         .map(name =>
        //             form.querySelector(
        //                 `input[type="hidden"][name="${name}"]`
        //             )
        //         )
        //         .find(Boolean);

        //     const visiblePhone = form.querySelector(
        //         'input[type="tel"].t-input-phonemask,' +
        //         'input[type="tel"][name="tildaspec-phone-part[]"]'
        //     );

        //     // Обрабатываем маску только при заполнении телефона.
        //     if (phoneType && hiddenPhone && visiblePhone) {
        //         const phone =
        //             phoneType === 'lead'
        //                 ? formatLeadPhone(visiblePhone, value)
        //                 : formatRuPhone(value);

        //         setNativeValue(visiblePhone, phone.visible);
        //         setNativeValue(hiddenPhone, phone.hidden);

        //         return true;
        //     }

        //     const field = fieldNames
        //         .map(name =>
        //             form.querySelector(`[name="${name}"]`)
        //         )
        //         .find(Boolean);

        //     if (!field) {
        //         return false;
        //     }

        //     setNativeValue(field, value);

        //     return true;
        // }
function ensureProcessingConsent(form) {
    form.querySelectorAll(
        'input[type="checkbox"][name="processing_agree"]'
    ).forEach(checkbox => {
        if (!checkbox.checked && !checkbox.matches(':disabled')) {
            checkbox.click();
        }
    });
}

function setField(form, fieldNames, value, phoneType = null) {
    if (phoneType) {
        const maskedPhones = form.querySelectorAll(
            'input.t-input-phonemask,' +
            'input[type="tel"][name="tildaspec-phone-part[]"]'
        );

        if (maskedPhones.length > 0) {
            if (
                typeof window.t_form_phonemask__setValue !== 'function'
            ) {
                console.warn(
                    '[DEBUG] Маска телефона Tilda ещё не загружена'
                );

                return false;
            }

            const iso =
                phoneType === 'lead' ? 'ba' : 'ru';

            const countryCode =
                phoneType === 'lead' ? '+387' : '+7';

            const phone =
                countryCode + String(value).replace(/\D/g, '');

            ensureProcessingConsent(form);

            maskedPhones.forEach(visiblePhone => {
                const group = visiblePhone.closest(
                    '.t-input-phonemask__wrap'
                );

                window.t_form_phonemask__setValue(
                    group,
                    phone,
                    iso,
                    {
                        noFocus: true,
                        silent: true
                    }
                );

                setNativeValue(
                    visiblePhone,
                    visiblePhone.value
                );
            });

            return true;
        }
    }

    const field = fieldNames
        .map(name =>
            form.querySelector(`[name="${name}"]`)
        )
        .find(Boolean);

    if (!field) {
        return false;
    }

    ensureProcessingConsent(form);
    setNativeValue(field, value);

    return true;
}

        // ==========================================
        // ЗАПОЛНЕНИЕ
        // ==========================================

        function fillName(data) {
            let count = 0;

            document.querySelectorAll('form').forEach(form => {
                if (
                    setField(
                        form,
                        ['name', 'parentName'],
                        data.name
                    )
                ) {
                    count++;
                }
            });

            console.log(
                `[DEBUG] Имя: ${data.name}. Полей: ${count}`
            );

            showStatus('Имя заполнено ✓');
        }

        function fillPhone(phone, phoneType) {
            let count = 0;

            document.querySelectorAll('form').forEach(form => {
                if (
                    setField(
                        form,
                        ['phone', 'Phone', 'parentPhone', 'ParentPhone'],
                        phone,
                        phoneType
                    )
                ) {
                    count++;
                }
            });

            console.log(
                `[DEBUG] Номер: ${phone}. Полей: ${count}`
            );

            if (count > 0) {
                lastInsertedPhone = phone;
                showStatus('Номер заполнен ✓');
            } else {
                showStatus('Поле номера не найдено');
            }
        }

        function fillEmail(data) {
            let count = 0;

            document.querySelectorAll('form').forEach(form => {
                if (
                    setField(
                        form,
                        ['email', 'parentEmail'],
                        data.email
                    )
                ) {
                    count++;
                }
            });

            console.log(
                `[DEBUG] Почта: ${data.email}. Полей: ${count}`
            );

            showStatus('Почта заполнена ✓');
        }

        function fillAll(data) {
            const phoneType = currentPhoneType;

            const phone =
                phoneType === 'lead'
                    ? generateLeadPhone()
                    : generateApplicationPhone();

            let filledForms = 0;
            let phoneFilledForms = 0;

            document.querySelectorAll('form').forEach(form => {
                const nameFilled = setField(
                    form,
                    ['name', 'parentName'],
                    data.name
                );

                const emailFilled = setField(
                    form,
                    ['email', 'parentEmail'],
                    data.email
                );

                const phoneFilled = setField(
                    form,
                    ['phone', 'Phone', 'parentPhone', 'ParentPhone'],
                    phone,
                    phoneType
                );

                if (phoneFilled) {
                    phoneFilledForms++;
                }

                if (nameFilled || emailFilled || phoneFilled) {
                    filledForms++;
                }
            });

            if (phoneFilledForms > 0) {
                lastInsertedPhone = phone;
            }

            console.log('[DEBUG] Mock data:', data);

            console.log(
                `[DEBUG] Заполнено форм: ${filledForms}`
            );

            showStatus(
                filledForms > 0
                    ? 'Все поля заполнены ✓'
                    : 'Поля формы не найдены'
            );
        }

        // ==========================================
        // КОПИРОВАНИЕ
        // ==========================================

        async function copyText(text, label) {
            try {
                await navigator.clipboard.writeText(text);

                showStatus(`${label} скопировано ✓`);
            } catch (error) {
                const textarea =
                    document.createElement('textarea');

                textarea.value = text;
                textarea.style.position = 'fixed';
                textarea.style.opacity = '0';

                document.body.appendChild(textarea);

                textarea.select();
                document.execCommand('copy');
                textarea.remove();

                showStatus(`${label} скопировано ✓`);
            }
        }

        function copyName() {
            copyText(currentData.name, 'Имя');
        }

        function copyPhone() {
            if (!lastInsertedPhone) {
                showStatus('Сначала вставьте номер');
                return;
            }

            copyText(lastInsertedPhone, 'Номер');
        }

        function copyEmail() {
            copyText(currentData.email, 'Почта');
        }

        function copyAll() {
            const phoneLine = lastInsertedPhone
                ? `\nНомер: ${lastInsertedPhone}`
                : '';

            const text =
                `Имя: ${currentData.name}${phoneLine}\n` +
                `Почта: ${currentData.email}`;

            copyText(text, 'Все данные');
        }

        // ==========================================
        // СТАТУС И СЦЕНАРИЙ
        // ==========================================

        function showStatus(text) {
            const status =
                document.querySelector('#cp-debug-status');

            if (!status) {
                return;
            }

            status.textContent = text;
            status.classList.add('visible');

            clearTimeout(statusTimer);

            statusTimer = setTimeout(() => {
                status.classList.remove('visible');
            }, 1500);
        }

        function setPhoneType(phoneType) {
            currentPhoneType = phoneType;

            document.querySelectorAll(
                '#cp-debug-panel .cp-phone-row > button:not(.cp-copy)'
            ).forEach(button => {
                const selected =
                    button.dataset.action === `fill-${phoneType}-phone`;

                button.classList.toggle('cp-selected', selected);

                button.setAttribute(
                    'aria-pressed',
                    String(selected)
                );
            });
        }

        // ==========================================
        // ПАНЕЛЬ
        // ==========================================

        function createGUI() {
            if (document.querySelector('#cp-debug-panel')) {
                return;
            }

            const panel = document.createElement('div');

            panel.id = 'cp-debug-panel';

            panel.innerHTML = `
                <div class="cp-debug-title">
                    DEBUG FILLER
                </div>

                <div class="cp-debug-row">
                    <button
                        type="button"
                        data-action="fill-name">
                        Имя
                    </button>

                    <button
                        type="button"
                        class="cp-copy"
                        data-action="copy-name">
                        <img
                            width="16"
                            height="16"
                            src="https://img.icons8.ru/ios-glyphs/30/FFFFFF/copy.png"
                            alt="copy"
                        />
                    </button>
                </div>

                <div class="cp-debug-row cp-phone-row">
                    <button
                        type="button"
                        data-action="fill-lead-phone">
                        Лид
                    </button>

                    <button
                        type="button"
                        data-action="fill-application-phone">
                        Заявка
                    </button>

                    <button
                        type="button"
                        class="cp-copy"
                        data-action="copy-phone">
                        <img
                            width="16"
                            height="16"
                            src="https://img.icons8.ru/ios-glyphs/30/FFFFFF/copy.png"
                            alt="copy"
                        />
                    </button>
                </div>

                <div class="cp-debug-row">
                    <button
                        type="button"
                        data-action="fill-email">
                        Почта
                    </button>

                    <button
                        type="button"
                        class="cp-copy"
                        data-action="copy-email">
                        <img
                            width="16"
                            height="16"
                            src="https://img.icons8.ru/ios-glyphs/30/FFFFFF/copy.png"
                            alt="copy"
                        />
                    </button>
                </div>

                <button
                    type="button"
                    class="cp-debug-all"
                    data-action="fill-all">
                    Заполнить все
                </button>

                <button
                    type="button"
                    class="cp-debug-copy-all"
                    data-action="copy-all">
                    Скопировать всё
                </button>

                <div
                    id="cp-debug-status"
                    class="cp-debug-status">
                </div>
            `;

            document.body.appendChild(panel);

            setPhoneType(currentPhoneType);

            panel.addEventListener('click', event => {
                const button = event.target.closest('button');

                if (!button) {
                    return;
                }

                switch (button.dataset.action) {
                    case 'fill-name':
                        currentData = generateData();
                        fillName(currentData);
                        break;

                    case 'fill-lead-phone':
                        setPhoneType('lead');
                        fillPhone(generateLeadPhone(), 'lead');
                        break;

                    case 'fill-application-phone':
                        setPhoneType('application');
                        fillPhone(
                            generateApplicationPhone(),
                            'application'
                        );
                        break;

                    case 'fill-email':
                        currentData = generateData();
                        fillEmail(currentData);
                        break;

                    case 'fill-all':
                        currentData = generateData();
                        fillAll(currentData);
                        break;

                    case 'copy-name':
                        copyName();
                        break;

                    case 'copy-phone':
                        copyPhone();
                        break;

                    case 'copy-email':
                        copyEmail();
                        break;

                    case 'copy-all':
                        copyAll();
                        break;
                }
            });
        }

        // ==========================================
        // СТИЛИ
        // ==========================================

        function addStyles() {
            if (document.querySelector('#cp-debug-styles')) {
                return;
            }

            const style = document.createElement('style');

            style.id = 'cp-debug-styles';

            style.textContent = `
                #cp-debug-panel {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    z-index: 2147483647;
                    width: 230px;
                    padding: 12px;
                    box-sizing: border-box;
                    background: #171717;
                    color: #fff;
                    border: 1px solid #3a3a3a;
                    border-radius: 10px;
                    box-shadow: 0 8px 30px rgba(0, 0, 0, .35);
                    font-family: Arial, Helvetica, sans-serif;
                }

                .cp-debug-title {
                    margin-bottom: 10px;
                    font-size: 11px;
                    font-weight: 700;
                    letter-spacing: 1px;
                    text-align: center;
                    color: #aaa;
                }

                .cp-debug-row {
                    display: flex;
                    gap: 5px;
                    margin: 6px 0;
                }

                #cp-debug-panel button {
                    box-sizing: border-box;
                    border: 0;
                    border-radius: 6px;
                    background: #2c2c2c;
                    color: #fff;
                    font-size: 13px;
                    font-weight: 600;
                    cursor: pointer;
                    transition:
                        background .15s,
                        transform .08s;
                }

                #cp-debug-panel button:hover {
                    background: #3b3b3b;
                }

                #cp-debug-panel button:active {
                    transform: scale(.97);
                }

                .cp-debug-row > button:first-child {
                    flex: 1;
                    height: 34px;
                }

                .cp-phone-row > button:not(.cp-copy) {
                    flex: 1;
                    height: 34px;
                    font-size: 11px;
                }

                #cp-debug-panel button.cp-selected {
                    background: #2563eb;
                }

                .cp-debug-row .cp-copy {
                    width: 50px;
                    flex: none;
                    font-size: 11px;
                    color: #ccc;
                }

                .cp-debug-all,
                .cp-debug-copy-all {
                    display: block;
                    width: 100%;
                    height: 34px;
                    margin-top: 8px;
                }

                .cp-debug-all {
                    background: #2563eb !important;
                }

                .cp-debug-all:hover {
                    background: #1d4ed8 !important;
                }

                .cp-debug-copy-all {
                    background: #333 !important;
                }

                .cp-debug-status {
                    min-height: 16px;
                    margin-top: 7px;
                    text-align: center;
                    color: #7dd3fc;
                    font-size: 11px;
                    opacity: 0;
                    transition: opacity .2s;
                }

                .cp-debug-status.visible {
                    opacity: 1;
                }
            `;

            document.head.appendChild(style);
        }

        // ==========================================
        // PUBLIC API
        // ==========================================

        window.cp_tpl.mock = function () {
            currentData = generateData();

            fillAll(currentData);

            return currentData;
        };

        // ==========================================
        // ИНИЦИАЛИЗАЦИЯ
        // ==========================================

        function init() {
            addStyles();
            createGUI();

            console.log(
                '%c[DEBUG] cp_tpl.mock() ready',
                'color:#60a5fa;font-weight:bold'
            );
        }

        if (document.readyState === 'loading') {
            document.addEventListener(
                'DOMContentLoaded',
                init,
                { once: true }
            );
        } else {
            init();
        }
    };

    // Автоматическое включение через ?debug=1.
    if (
        new URLSearchParams(window.location.search).get('debug') === '1'
    ) {
        window.cp_tpl.debug();
    }
})();
</script>
