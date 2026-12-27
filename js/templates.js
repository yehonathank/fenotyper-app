/* Blank FenotyperQuery markdown for a definition the human writes by hand.
   Existing A–H examples load from examples/ as committed files. */
(function () {
  function queryMarkdown(fields) {
    var exclusions = fields.exclusion && fields.exclusion.length
      ? fields.exclusion.map(function (row) {
          return "| " + row.id + " | " + row.criterion + " | " + row.status + " |";
        }).join("\n")
      : "| — | none | locked |";
    var inclusions = (fields.inclusion || []).map(function (row) {
      return "| " + row.id + " | " + row.criterion + " | " + row.status + " |";
    }).join("\n");
    return [
      "# FenotyperQuery — " + (fields.name || "Untitled"),
      "",
      "**Status:** draft — written by hand",
      "",
      "> Human and AI edit this Case template. Write inclusion and exclusion here. Add the matching CQL Case library below.",
      "",
      "---",
      "",
      "## Case (required)",
      "",
      "| Field | Cardinality | Value |",
      "|-------|-------------|--------|",
      "| `id` | 1..1 | `" + (fields.id || "TBD — human") + "` |",
      "| `name` | 1..1 | " + (fields.name || "TBD — human") + " |",
      "| `narrative` | 1..1 | " + (fields.narrative || "TBD — human") + " |",
      "| `population_context` | 1..1 | Patient |",
      "| `entry_definition` | 1..1 | `Case` |",
      "| `boolean_meaning` | 1..1 | All `inclusion` and none of `exclusion` |",
      "",
      "### `Case.inclusion` (1..*)",
      "",
      "| id | criterion | status |",
      "|----|-----------|--------|",
      inclusions || "| I1 | TBD — human | open |",
      "",
      "### `Case.exclusion` (0..*)",
      "",
      "| id | criterion | status |",
      "|----|-----------|--------|",
      exclusions,
      "",
      "### Case sketch",
      "",
      "```",
      "Case := all(inclusion) AND NOT any(exclusion)",
      "```",
      "",
      "## HumanReviewer",
      "",
      "Resolve every `TBD — human` item, then write the CQL Case library for this definition.",
      ""
    ].join("\n");
  }

  window.FENOTYPER_QUERY_MARKDOWN = queryMarkdown;
  window.FENOTYPER_TEMPLATES = [
    {
      key: "blank",
      label: "Blank Case",
      markdown: queryMarkdown({
        id: "",
        name: "",
        narrative: "",
        inclusion: [{ id: "I1", criterion: "TBD — human", status: "open" }],
        exclusion: []
      })
    }
  ];
})();
