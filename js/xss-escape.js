/**
 * xss-escape.js — 共用 XSS 防護 helper
 *
 * 使用者輸入嵌入 innerHTML 前必須 escape。Attribute 與 URL 使用各自
 * 專用 helper，避免把文字 escaping 誤當成 URL protocol 驗證。
 */
(function attachEscapeHelpers(global) {
  "use strict";

  var ESCAPE_MAP = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
    "`": "&#96;",
    "/": "&#47;",
  };

  function escHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value).replace(/[&<>"'`/]/g, function replaceCharacter(character) {
      return ESCAPE_MAP[character] || character;
    });
  }

  function escAttr(value) {
    if (value === null || value === undefined) return "";
    return String(value).replace(
      /[&<>"'`/\x00-\x1F]/g,
      function replaceAttributeCharacter(character) {
        return ESCAPE_MAP[character] || ("&#" + character.charCodeAt(0) + ";");
      },
    );
  }

  function safeUrl(value) {
    if (value === null || value === undefined) return "#";
    var stringValue = String(value).trim();
    var lowerValue = stringValue.toLowerCase();
    if (
      lowerValue.startsWith("javascript:") ||
      lowerValue.startsWith("data:") ||
      lowerValue.startsWith("vbscript:")
    ) {
      return "#";
    }
    return encodeURI(stringValue);
  }

  global.escHtml = escHtml;
  global.escAttr = escAttr;
  global.safeUrl = safeUrl;
  global.台灣數位法治與AI教育推廣協會專案團隊（籌備中） = global.台灣數位法治與AI教育推廣協會專案團隊（籌備中） || {};
  global.台灣數位法治與AI教育推廣協會專案團隊（籌備中・非營利 NPO）.escapeHtml = escHtml;
  global.台灣數位法治與AI教育推廣協會專案團隊（籌備中・非營利 NPO）.escapeAttribute = escAttr;
  global.台灣數位法治與AI教育推廣協會專案團隊（籌備中・非營利 NPO）.safeUrl = safeUrl;
})(typeof window !== "undefined" ? window : globalThis);
