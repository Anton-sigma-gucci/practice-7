"use strict";

/*
  Модульні перевірки чистих функцій з app.js.
  Не звертаються до DOM, localStorage, теми чи обраного.
  Якщо перевірка не пройшла, у Console з'явиться "Assertion failed".
*/

function runUnitTests() {
  /* ---------- validateInput ---------- */

  console.assert(validateInput("Laptop") === true,
    "validateInput: valid text should pass");

  console.assert(validateInput("") === false,
    "validateInput: empty string should fail");

  console.assert(validateInput("     ") === false,
    "validateInput: spaces only should fail");

  console.assert(validateInput(" \t\n ") === false,
    "validateInput: whitespace characters only should fail");

  console.assert(validateInput(null) === false && validateInput(123) === false,
    "validateInput: non-string values should fail");

  console.assert(validateInput("123456789", 10) === false,
    "validateInput: 9 characters should fail for minLength 10");

  console.assert(validateInput("1234567890", 10) === true,
    "validateInput: 10 characters should pass for minLength 10");

  console.assert(validateInput("  a  ", 2) === false,
    "validateInput: spaces must not count towards minLength");

  console.assert(validateInput("a".repeat(300)) === true,
    "validateInput: very long string should pass");

  /* ---------- formatTime ---------- */

  console.assert(formatTime(0) === "00:00",
    "formatTime: 0 seconds should be 00:00");

  console.assert(formatTime(59) === "00:59",
    "formatTime: 59 seconds should be 00:59");

  console.assert(formatTime(60) === "01:00",
    "formatTime: 60 seconds should be 01:00");

  console.assert(formatTime(125) === "02:05",
    "formatTime: 125 seconds should be 02:05");

  /* ---------- filterProducts ---------- */

  const sample = [
    { id: 1, name: "Nova X Smartphone", category: "Smartphones" },
    { id: 2, name: "Aero Pro Laptop", category: "Laptops" },
    { id: 3, name: "Studio Headphones", category: "Headphones" }
  ];

  console.assert(filterProducts(sample, "", "All").length === 3,
    "filterProducts: empty query and All should return every product");

  console.assert(filterProducts(sample, "   ", "All").length === 3,
    "filterProducts: spaces-only query should be ignored");

  console.assert(filterProducts(sample, "  NOVA ", "All").length === 1,
    "filterProducts: search should ignore case and outer spaces");

  console.assert(filterProducts(sample, "", "Laptops").length === 1,
    "filterProducts: category filter should work");

  console.assert(filterProducts(sample, "nova", "Laptops").length === 0,
    "filterProducts: query and category should combine");

  console.assert(filterProducts(sample, "<img src=x onerror=alert(1)>", "All").length === 0,
    "filterProducts: HTML in query should be treated as plain text");

  console.log("Unit tests finished: no 'Assertion failed' messages above means all checks passed.");
}

runUnitTests();