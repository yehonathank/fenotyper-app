/* Markdown renderer for FenotyperQuery templates and the committed
   A–H phenotype.md examples. Escapes HTML, then turns headings, tables,
   lists, quotes, links, and code into readable HTML. */
(function () {
  var linkBase = "";

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isJsonHref(href) {
    var path = String(href || "").split("#")[0].split("?")[0];
    return /\.json$/i.test(path);
  }

  function resolveHref(href) {
    var value = String(href || "").trim();
    if (!value || /^(javascript|data):/i.test(value)) return "";
    if (/^https?:\/\//i.test(value) || value.charAt(0) === "#") return value;
    var joined = (linkBase || "") + value;
    var parts = joined.split("/");
    var out = [];
    parts.forEach(function (part) {
      if (!part || part === ".") return;
      if (part === "..") out.pop();
      else out.push(part);
    });
    return out.join("/");
  }

  function renderInline(text) {
    var placeholders = [];
    function stash(html) {
      placeholders.push(html);
      return "\u0000" + (placeholders.length - 1) + "\u0000";
    }
    var raw = String(text).replace(/`([^`]+)`/g, function (_, code) {
      return stash("<code>" + escapeHtml(code) + "</code>");
    });
    raw = raw.replace(/\[([^\]]+)\]\(([^)]+)\)/g, function (_, label, href) {
      var resolved = resolveHref(href);
      if (!resolved) return label;
      var attrs = " href=\"" + escapeHtml(resolved) + "\"";
      if (isJsonHref(resolved)) attrs += " target=\"_blank\" rel=\"noopener noreferrer\"";
      return stash("<a" + attrs + ">" + escapeHtml(label) + "</a>");
    });
    var escaped = escapeHtml(raw);
    escaped = escaped.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    escaped = escaped.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1<em>$2</em>");
    var restored = escaped;
    var guard = 0;
    while (/\u0000\d+\u0000/.test(restored) && guard < 20) {
      restored = restored.replace(/\u0000(\d+)\u0000/g, function (_, index) {
        return placeholders[Number(index)] || "";
      });
      guard += 1;
    }
    return restored;
  }

  function splitTableRow(line) {
    var trimmed = String(line || "").trim();
    if (trimmed.charAt(0) === "|") trimmed = trimmed.slice(1);
    if (trimmed.charAt(trimmed.length - 1) === "|") trimmed = trimmed.slice(0, -1);
    return trimmed.split("|").map(function (cell) {
      return cell.trim();
    });
  }

  function isTableSeparator(line) {
    var cells = splitTableRow(line);
    return cells.length > 0 && cells.every(function (cell) {
      return /^:?-{3,}:?$/.test(cell);
    });
  }

  function isTableRow(line) {
    return /^\s*\|.+\|\s*$/.test(line);
  }

  function renderTable(lines) {
    var header = splitTableRow(lines[0]);
    var body = lines.slice(2).map(splitTableRow);
    var html = ["<div class=\"md-table-wrap\"><table class=\"md-table\"><thead><tr>"];
    header.forEach(function (cell) {
      html.push("<th>" + renderInline(cell) + "</th>");
    });
    html.push("</tr></thead><tbody>");
    body.forEach(function (row) {
      html.push("<tr>");
      header.forEach(function (cell, index) {
        var label = String(cell || "").replace(/[`*_]/g, "").trim();
        html.push("<td data-label=\"" + escapeHtml(label) + "\">" + renderInline(row[index] || "") + "</td>");
      });
      html.push("</tr>");
    });
    html.push("</tbody></table></div>");
    return html.join("");
  }

  function renderList(lines) {
    var html = ["<ul>"];
    lines.forEach(function (line) {
      html.push("<li>" + renderInline(line.replace(/^\s*[-*]\s+/, "")) + "</li>");
    });
    html.push("</ul>");
    return html.join("");
  }

  function renderBlocks(markdown) {
    var lines = String(markdown || "").replace(/\r\n/g, "\n").split("\n");
    var html = [];
    var i = 0;

    while (i < lines.length) {
      var line = lines[i];

      if (!line.trim()) {
        i += 1;
        continue;
      }

      if (/^```/.test(line.trim())) {
        var fence = [];
        i += 1;
        while (i < lines.length && !/^```/.test(lines[i].trim())) {
          fence.push(lines[i]);
          i += 1;
        }
        if (i < lines.length) i += 1;
        html.push("<pre><code>" + escapeHtml(fence.join("\n")) + "</code></pre>");
        continue;
      }

      if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
        html.push("<hr>");
        i += 1;
        continue;
      }

      var heading = line.match(/^(#{1,3})\s+(.+)$/);
      if (heading) {
        var level = heading[1].length;
        html.push("<h" + level + ">" + renderInline(heading[2]) + "</h" + level + ">");
        i += 1;
        continue;
      }

      if (/^\s*>\s?/.test(line)) {
        var quote = [];
        while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
          quote.push(lines[i].replace(/^\s*>\s?/, ""));
          i += 1;
        }
        html.push("<blockquote>" + renderInline(quote.join(" ")) + "</blockquote>");
        continue;
      }

      if (isTableRow(line) && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
        var table = [line, lines[i + 1]];
        i += 2;
        while (i < lines.length && isTableRow(lines[i])) {
          table.push(lines[i]);
          i += 1;
        }
        html.push(renderTable(table));
        continue;
      }

      if (/^\s*[-*]\s+/.test(line)) {
        var list = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
          list.push(lines[i]);
          i += 1;
        }
        html.push(renderList(list));
        continue;
      }

      var paragraph = [line.trim()];
      i += 1;
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,3})\s+/.test(lines[i]) &&
        !/^```/.test(lines[i].trim()) &&
        !/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(lines[i]) &&
        !/^\s*>\s?/.test(lines[i]) &&
        !isTableRow(lines[i]) &&
        !/^\s*[-*]\s+/.test(lines[i])
      ) {
        paragraph.push(lines[i].trim());
        i += 1;
      }
      html.push("<p>" + renderInline(paragraph.join(" ")) + "</p>");
    }

    return html.join("");
  }

  window.FENOTYPER_MARKDOWN = {
    render: function (markdown, options) {
      linkBase = (options && options.base) || "";
      var html = renderBlocks(markdown);
      return html || "<p class=\"md-empty\">The markdown template is empty.</p>";
    }
  };
})();
