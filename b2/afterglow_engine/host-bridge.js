(function () {
    "use strict";

    var SUCCESS_TEXT = "تم تحميل GoldHEN بنجاح  — بشير للصيانة";
    var ALREADY_TEXT = "تم تحميل GoldHEN بالفعل  — بشير للصيانة";
    var FAILURE_TEXT = "فشل تحميل ملف GoldHEN! يجب عليك إعادة تشغيل جهازك الآن والمحاولة مجدداً.";

    var message = document.getElementById("msgs");
    var liveLog = document.getElementById("liveLog");
    var engineState = document.getElementById("engine-state");

    function paintStatus(status) {
        if (!message) return;
        message.classList.remove("msg-success", "msg-failure", "msg-progress");
        message.classList.add("msg-" + status);
        message.style.color = "";
    }

    function setStatusMessage(text, status) {
        if (!message) return;
        var nextText = String(text == null ? "" : text);
        if (message.textContent !== nextText) {
            message.textContent = nextText;
        }
        paintStatus(status === "success" || status === "failure" ? status : "progress");
    }

    window.setStatusMessage = setStatusMessage;

    function updateFirmwareBadge() {
        var ua = String(navigator.userAgent || "");
        var match = ua.match(/PlayStation\s+4[\/ ](\d{1,2}\.\d{2})\b/i);
        var version = match ? match[1] : "غير معروف";
        var badge = document.getElementById("fwBadge");
        var versionElement = document.getElementById("fwVersion");
        if (versionElement) versionElement.textContent = version;
        if (badge) badge.classList.add("show");
    }

    function normalizeMessage() {
        if (!message) return;
        var current = String(message.textContent || "");

        if (/GoldHEN\s+Loaded|GoldHEN\s+loaded/i.test(current)) {
            setStatusMessage(SUCCESS_TEXT, "success");
            return;
        }

        if (/(فشل|خطأ|تعذر|غير مدعوم|لا يدعم|unsupported|error|failed)/i.test(current)) {
            setStatusMessage(FAILURE_TEXT, "failure");
            return;
        }

        if (/(نجاح|بنجاح|بالفعل|تم تحميل|تم تثبيت|success|loaded)/i.test(current)) {
            paintStatus("success");
        } else {
            paintStatus("progress");
        }
    }

    function handleEngineLog() {
        if (!liveLog) return;
        var log = String(liveLog.textContent || "");

        if (/System is already jailbroken/i.test(log)) {
            setStatusMessage(ALREADY_TEXT, "success");
            return;
        }

        if (/^\[-\]\s|failed|error|unable|exception|unsupported|not supported/i.test(log)) {
            setStatusMessage(FAILURE_TEXT, "failure");
        }
    }

    function handleEngineState() {
        if (!engineState) return;
        var state = String(engineState.textContent || "");
        if (/غير مدرج|غير معروف|تعذر|فشل|غير متاح|إيقاف المحرك/i.test(state)) {
            setStatusMessage(FAILURE_TEXT, "failure");
        }
    }

    updateFirmwareBadge();

    if (message && window.MutationObserver) {
        var messageObserver = new MutationObserver(normalizeMessage);
        messageObserver.observe(message, { childList: true, characterData: true, subtree: true });
        normalizeMessage();
    }

    if (liveLog && window.MutationObserver) {
        var logObserver = new MutationObserver(handleEngineLog);
        logObserver.observe(liveLog, { childList: true, characterData: true, subtree: true });
    }

    if (engineState && window.MutationObserver) {
        var stateObserver = new MutationObserver(handleEngineState);
        stateObserver.observe(engineState, { childList: true, characterData: true, subtree: true });
    }

    window.addEventListener("error", function () {
        setStatusMessage(FAILURE_TEXT, "failure");
    }, true);

    window.addEventListener("unhandledrejection", function () {
        setStatusMessage(FAILURE_TEXT, "failure");
    });

    var engineScript = document.createElement("script");
    engineScript.src = "engine.js";
    engineScript.onload = function () {
        var startButton = document.getElementById("start-engine");
        var state = document.getElementById("engine-state");
        if (startButton && !startButton.disabled) {
            startButton.click();
        } else if (state && state.textContent) {
            handleEngineState();
        } else {
            setStatusMessage(FAILURE_TEXT, "failure");
        }
    };
    engineScript.onerror = function () {
        setStatusMessage(FAILURE_TEXT, "failure");
    };
    document.head.appendChild(engineScript);
}());
