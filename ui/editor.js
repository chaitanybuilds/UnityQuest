// C# Syntax Highlighting & Interactive Editor Controller
(function () {
  const KEYWORDS = new Set([
    "using", "namespace", "class", "struct", "interface", "enum", "public", "private",
    "protected", "internal", "static", "readonly", "const", "virtual", "override",
    "abstract", "sealed", "void", "return", "if", "else", "switch", "case", "default",
    "break", "continue", "for", "foreach", "in", "while", "do", "new", "this", "base",
    "true", "false", "null", "var", "out", "ref", "yield", "async", "await", "where",
    "get", "set", "event", "delegate", "try", "catch", "finally", "throw", "is", "as"
  ]);

  const TYPES = new Set([
    "int", "float", "double", "bool", "string", "char", "object", "byte", "long",
    "MonoBehaviour", "ScriptableObject", "GameObject", "Transform", "Vector2", "Vector3",
    "Quaternion", "Color", "Mathf", "Time", "Input", "Debug", "Random", "Physics2D",
    "RaycastHit2D", "Rigidbody2D", "Collider2D", "Collision2D", "ForceMode2D", "Space",
    "KeyCode", "WaitForSeconds", "Coroutine", "IEnumerator", "UnityEvent", "Action",
    "Func", "List", "Dictionary", "HashSet", "Queue", "Stack", "SerializeField",
    "Header", "Range", "Tooltip", "RequireComponent", "CreateAssetMenu"
  ]);

  function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function highlightCSharp(code) {
    // Tokenizer regex: comments | strings | attributes | numbers | identifiers | other
    const tokenRe = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b\d+(?:\.\d+)?f?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
    let out = "";
    let lastIndex = 0;
    let match;

    while ((match = tokenRe.exec(code)) !== null) {
      if (match.index > lastIndex) {
        out += escapeHtml(code.slice(lastIndex, match.index));
      }
      const tok = match[0];
      if (tok.startsWith("//") || tok.startsWith("/*")) {
        out += `<span class="tok-cmt">${escapeHtml(tok)}</span>`;
      } else if (tok.startsWith('"') || tok.startsWith("'")) {
        out += `<span class="tok-str">${escapeHtml(tok)}</span>`;
      } else if (/^\d/.test(tok)) {
        out += `<span class="tok-num">${escapeHtml(tok)}</span>`;
      } else if (KEYWORDS.has(tok)) {
        out += `<span class="tok-kw">${escapeHtml(tok)}</span>`;
      } else if (TYPES.has(tok)) {
        out += `<span class="tok-type">${escapeHtml(tok)}</span>`;
      } else {
        // Check if followed by '(' -> function/method call
        const nextChar = code[match.index + tok.length];
        if (nextChar === "(") {
          out += `<span class="tok-fn">${escapeHtml(tok)}</span>`;
        } else {
          out += escapeHtml(tok);
        }
      }
      lastIndex = tokenRe.lastIndex;
    }

    if (lastIndex < code.length) {
      out += escapeHtml(code.slice(lastIndex));
    }
    if (code.endsWith("\n")) out += " ";
    return out;
  }

  window.UnityEditor = {
    highlight: highlightCSharp,

    init({ input, highlightEl, lineNumbersEl, onChange, onRun }) {
      const render = () => {
        const val = input.value;
        highlightEl.innerHTML = highlightCSharp(val);
        const lines = val.split("\n").length;
        let nums = "";
        for (let i = 1; i <= lines; i++) nums += i + "\n";
        lineNumbersEl.textContent = nums;
      };

      const syncScroll = () => {
        highlightEl.scrollTop = input.scrollTop;
        highlightEl.scrollLeft = input.scrollLeft;
        lineNumbersEl.scrollTop = input.scrollTop;
      };

      input.addEventListener("input", () => {
        render();
        onChange && onChange(input.value);
      });

      input.addEventListener("scroll", syncScroll);

      input.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
          e.preventDefault();
          onRun && onRun();
          return;
        }

        if (e.key === "Tab") {
          e.preventDefault();
          const start = input.selectionStart;
          const end = input.selectionEnd;
          const val = input.value;
          input.value = val.slice(0, start) + "    " + val.slice(end);
          input.selectionStart = input.selectionEnd = start + 4;
          render();
          onChange && onChange(input.value);
          return;
        }

        if (e.key === "Enter") {
          const start = input.selectionStart;
          const before = input.value.slice(0, start);
          const lineStart = before.lastIndexOf("\n") + 1;
          const currentLine = before.slice(lineStart);
          const indentMatch = currentLine.match(/^\s*/);
          let indent = indentMatch ? indentMatch[0] : "";
          if (currentLine.trimEnd().endsWith("{")) {
            indent += "    ";
          }
          if (indent.length > 0) {
            e.preventDefault();
            const after = input.value.slice(input.selectionEnd);
            input.value = before + "\n" + indent + after;
            const pos = start + 1 + indent.length;
            input.selectionStart = input.selectionEnd = pos;
            render();
            onChange && onChange(input.value);
          }
        }
      });

      return {
        setValue(code) {
          input.value = code || "";
          render();
          syncScroll();
        },
        getValue() {
          return input.value;
        },
        refresh: render
      };
    }
  };
})();
