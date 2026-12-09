(function () {
  "use strict";

  var statusEl = document.getElementById("engine-state");
  var firmwareEl = document.getElementById("firmware-check");
  var startButton = document.getElementById("start-engine");
  var backButton = document.getElementById("back-home");
  var liveLog = document.getElementById("liveLog");
  var started = false;

  // The uploaded implementation has offset groups for these released targets.
  // Keep the route list explicit; do not guess a nearest firmware for unknown versions.
  var supportedCodes = [
    1150, 1152,
    1200, 1202, 1250, 1252,
    1300, 1302, 1304, 1350, 1352,
    1400, 1402
  ];

  function readFirmware() {
    var ua = navigator.userAgent || "";
    var match = ua.match(/PlayStation\s+4(?:\/|\s)(\d+)\.(\d+)/i);
    if (!match) return null;
    var major = parseInt(match[1], 10);
    var minorText = match[2].slice(0, 2);
    if (minorText.length === 1) minorText += "0";
    var minor = parseInt(minorText, 10);
    if (isNaN(major) || isNaN(minor)) return null;
    return { major: major, minor: minor, code: major * 100 + minor, label: major + "." + minorText };
  }

  var fw = readFirmware();
  if (!fw) {
    firmwareEl.textContent = "تعذر قراءة إصدار PS4 من بيانات المتصفح.";
    statusEl.textContent = "تم إيقاف المحرك وقائياً.";
    startButton.textContent = "الإصدار غير معروف";
    return;
  }

  firmwareEl.textContent = "الإصدار المكتشف: " + fw.label;
  if (supportedCodes.indexOf(fw.code) === -1) {
    statusEl.textContent = "هذا الإصدار غير مدرج في قائمة تشغيل هذا الفرع.";
    startButton.textContent = "المحرك غير متاح لهذا الإصدار";
    return;
  }

  statusEl.textContent = "تم العثور على تعريف إصدار داخل مصدر المحرك. التشغيل اليدوي متاح.";
  statusEl.className = "detail-text";
  startButton.disabled = false;
  startButton.textContent = "تشغيل Wobkot / Afterglow";

  backButton.addEventListener("click", function () {
    window.location.href = "../index.html";
  });

  startButton.addEventListener("click", function () {
    if (started || startButton.disabled) return;
    started = true;
    startButton.disabled = true;
    startButton.textContent = "جارٍ تشغيل المحرك…";
    statusEl.textContent = "بدأ تحميل ملفات المحرك. لا تغلق المتصفح أثناء التنفيذ.";
    liveLog.textContent = "Loading Wobkot / Afterglow source…";

    // The supplied kernel source writes to the element named `msgs` on success.
    window.msgs = document.getElementById("msgs");

    var script = document.createElement("script");
    script.src = "src/main.js";
    script.onload = function () {
      liveLog.textContent = "تم تحميل نقطة الدخول. تابع سجل المحرك.";
    };
    script.onerror = function () {
      liveLog.textContent = "تعذر تحميل src/main.js. تحقق من الكاش ومسارات الملفات.";
      statusEl.textContent = "فشل تحميل أحد ملفات المحرك.";
      startButton.disabled = false;
      startButton.textContent = "إعادة المحاولة";
      started = false;
    };
    document.head.appendChild(script);
  });
}());
