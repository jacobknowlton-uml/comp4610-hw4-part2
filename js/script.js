// File: script.js
// GUI Assignment: Using the jQuery Plugin/UI with Your Dynamic Table - HW4
// Jacob Knowlton, UMass Lowell Computer Science, jacob_knowlton@student.uml.edu
// June 15, 2026
// Validates inputs, connects sliders, creates tables, and controls table tabs.
// Sources:
// https://jqueryvalidation.org/
// https://api.jqueryui.com/slider/
// https://api.jqueryui.com/tabs/

var tableNumber = 0;

$(document).ready(function() {

  // Creates tabs.
  $("#tabs").tabs();

  // Checks if value is a whole number.
  $.validator.addMethod("wholeNumber", function(value, element) {
    return this.optional(element) || /^-?\d+$/.test(value);
  }, "Enter a whole number.");

  // Checks if a minimum is not larger than its maximum.
  $.validator.addMethod("lessThanOrEqual", function(value, element, otherField) {
    var otherValue = $(otherField).val();

    if (this.optional(element) || otherValue === "" ||
        isNaN(Number(otherValue))) {
      return true;
    }

    return Number(value) <= Number(otherValue);
  }, "The minimum cannot be larger than the maximum.");

  // Checks if a maximum is not smaller than its minimum.
  $.validator.addMethod("greaterThanOrEqual", function(value, element, otherField) {
    var otherValue = $(otherField).val();

    if (this.optional(element) || otherValue === "" ||
        isNaN(Number(otherValue))) {
      return true;
    }

    return Number(value) >= Number(otherValue);
  }, "The maximum cannot be smaller than the minimum.");

  // Applies validation to form.
  $("#tableForm").validate({
    rules: {
      minCol: {
        required: true,
        number: true,
        wholeNumber: true,
        range: [-50, 50],
        lessThanOrEqual: "#maxCol"
      },
      maxCol: {
        required: true,
        number: true,
        wholeNumber: true,
        range: [-50, 50],
        greaterThanOrEqual: "#minCol"
      },
      minRow: {
        required: true,
        number: true,
        wholeNumber: true,
        range: [-50, 50],
        lessThanOrEqual: "#maxRow"
      },
      maxRow: {
        required: true,
        number: true,
        wholeNumber: true,
        range: [-50, 50],
        greaterThanOrEqual: "#minRow"
      }
    },

    messages: {
      minCol: {
        required: "Enter a minimum column value.",
        number: "The column value must be a number.",
        wholeNumber: "Use a whole number with no decimals.",
        range: "Enter number between -50 to 50.",
        lessThanOrEqual: "Minimum column must be less than or equal to maximum column value."
      },
      maxCol: {
        required: "Enter a maximum column value.",
        number: "The column value must be a number.",
        wholeNumber: "Use a whole number with no decimals.",
        range: "Enter number between -50 to 50.",
        greaterThanOrEqual: "Maximum column must be greater than or equal to minimum column value."
      },
      minRow: {
        required: "Enter a minimum row value.",
        number: "The row value must be a number.",
        wholeNumber: "Use a whole number with no decimals.",
        range: "Enter number between -50 to 50.",
        lessThanOrEqual: "Minimum row must be less than or equal to maximum row value."
      },
      maxRow: {
        required: "Enter a maximum row value.",
        number: "The row value must be a number.",
        wholeNumber: "Use a whole number with no decimals.",
        range: "Enter number between -50 to 50.",
        greaterThanOrEqual: "Maximum row must be greater than or equal to minimum row value."
      }
    },

    errorElement: "span",

    errorPlacement: function(error, element) {
      error.insertAfter(element);
    },

    highlight: function(element) {
      $(element).addClass("badInput");
    },

    unhighlight: function(element) {
      $(element).removeClass("badInput");
    },

    // Creates new saved table tab when form is valid.
    submitHandler: function() {
      createTableTab();
      return false;
    }
  });

  // Connects each input to slider.
  setupSlider("minCol", "minColSlider");
  setupSlider("maxCol", "maxColSlider");
  setupSlider("minRow", "minRowSlider");
  setupSlider("maxRow", "maxRowSlider");

  // Updates slider after user types input.
  $(".tableInput").on("input", function() {
    var inputId = this.id;
    var valueText = $(this).val();
    var valueNumber = Number(valueText);

    if (valueText !== "" &&
        !isNaN(valueNumber) &&
        Math.floor(valueNumber) === valueNumber &&
        valueNumber >= -50 &&
        valueNumber <= 50) {

      $("#" + inputId + "Slider").slider("value", valueNumber);
    }

    validateMatchingInputs(inputId);
    updateLiveTable();
  });

  // Deletes table tab.
  $("#tabs").on("click", ".deleteOne", function() {
    var panelId = $(this).attr("data-panel");

    removeTableTab(panelId, false);

    $("#tabs").tabs("refresh");
    $("#tabs").tabs("option", "active", 0);
  });

  // Deletes checked table tab.
  $("#deleteSelected").on("click", function() {
    var selectedTabs = $("#tabChecklist input:checked");

    if (selectedTabs.length === 0) {
      $("#deleteMessage").text("Select at least one table tab.");
      return;
    }

    selectedTabs.each(function() {
      removeTableTab($(this).val(), false);
    });

    $("#tabs").tabs("refresh");
    $("#tabs").tabs("option", "active", 0);
    $("#deleteMessage").text("Selected tabs were deleted.");
  });

  // Shows preview.
  updateLiveTable();
});

// Creates slider and connects to an input.
function setupSlider(inputId, sliderId) {
  var startingValue = Number($("#" + inputId).val());

  $("#" + sliderId).slider({
    min: -50,
    max: 50,
    step: 1,
    value: startingValue,

    slide: function(event, ui) {
      $("#" + inputId).val(ui.value);
      validateMatchingInputs(inputId);
      updateLiveTable();
    }
  });
}

// Rechecks minimum and maximum.
function validateMatchingInputs(inputId) {
  if (inputId === "minCol" || inputId === "maxCol") {
    $("#minCol").valid();
    $("#maxCol").valid();
  }

  if (inputId === "minRow" || inputId === "maxRow") {
    $("#minRow").valid();
    $("#maxRow").valid();
  }
}

// Gets current table values.
function getTableValues() {
  return {
    minCol: Number($("#minCol").val()),
    maxCol: Number($("#maxCol").val()),
    minRow: Number($("#minRow").val()),
    maxRow: Number($("#maxRow").val())
  };
}

// Updates preview when form is valid.
function updateLiveTable() {
  if (!$("#tableForm").valid()) {
    return;
  }

  var values = getTableValues();

  $("#liveTableArea").html(
    makeTable(
      values.minCol,
      values.maxCol,
      values.minRow,
      values.maxRow
    )
  );
}

// Creates a tab for the current table.
function createTableTab() {
  var values = getTableValues();

  tableNumber++;

  var panelId = "table-" + tableNumber;

  var tabName =
    "Column: " + values.minCol + " to " + values.maxCol +
    " | Row: " + values.minRow + " to " + values.maxRow;

  // Creates tab heading.
  var tabItem = $("<li></li>");

  var tabLink = $("<a></a>", {
    href: "#" + panelId,
    text: tabName
  });

  tabItem.append(tabLink);
  $("#tabs > ul").append(tabItem);

  // Creates tab content.
  var panel = $("<div></div>", {
    id: panelId
  });

  panel.append("<h2>Saved Multiplication Table</h2>");

  panel.append(
    makeTable(
      values.minCol,
      values.maxCol,
      values.minRow,
      values.maxRow
    )
  );

  var deleteButton = $("<button></button>", {
    type: "button",
    "class": "deleteOne",
    "data-panel": panelId,
    text: "Delete This Tab"
  });

  panel.append(deleteButton);
  $("#tabs").append(panel);

  // Adds the tab to the delete checklist.
  addTabChoice(panelId, tabName);

  // Updates new tab.
  $("#tabs").tabs("refresh");

  var lastTab = $("#tabs > ul > li").length - 1;

  $("#tabs").tabs("option", "active", lastTab);
  $("#deleteMessage").text("");
}

// Adds checkbox for deleting multiple tabs.
function addTabChoice(panelId, tabName) {
  if ($("#tabChecklist input").length === 0) {
    $("#tabChecklist").empty();
  }

  var checkboxId = "check-" + panelId;

  var checkbox = $("<input>", {
    type: "checkbox",
    id: checkboxId,
    value: panelId
  });

  var choiceLabel = $("<label></label>", {
    "class": "tabChoice",
    "for": checkboxId
  });

  choiceLabel.append(checkbox);
  choiceLabel.append(document.createTextNode(" " + tabName));

  $("#tabChecklist").append(choiceLabel);
}

// Removes one table tab.
function removeTableTab(panelId, refreshTabs) {
  $("#tabs > ul a").filter(function() {
    return $(this).attr("href") === "#" + panelId;
  }).closest("li").remove();

  $("#" + panelId).remove();

  $("#tabChecklist input").filter(function() {
    return $(this).val() === panelId;
  }).closest("label").remove();

  updateTabChecklist();

  if (refreshTabs !== false) {
    $("#tabs").tabs("refresh");
  }
}

// Shows message when all saved tabs are gone.
function updateTabChecklist() {
  if ($("#tabChecklist input").length === 0) {
    $("#tabChecklist").html("<p>No saved table tabs yet.</p>");
  }
}

// Builds/returns multiplication table.
function makeTable(minCol, maxCol, minRow, maxRow) {
  var html = "<div class='tableBox'>";
  html += "<table>";

  html += "<tr>";
  html += "<th></th>";

  for (var col = minCol; col <= maxCol; col++) {
    html += "<th>" + col + "</th>";
  }

  html += "</tr>";

  for (var row = minRow; row <= maxRow; row++) {
    html += "<tr>";
    html += "<th class='rowHeader'>" + row + "</th>";

    for (var col2 = minCol; col2 <= maxCol; col2++) {
      html += "<td>" + (row * col2) + "</td>";
    }

    html += "</tr>";
  }

  html += "</table>";
  html += "</div>";

  return html;
}