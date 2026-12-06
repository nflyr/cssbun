///
/// Updated: 20261206-1959
/// Agent/Model: Copilot SDK / configured model
/// Exercise JSX rendering, links, disclosure, keyboard navigation, and input immutability.
///

import { buildTree } from "/src/component/tree/tree.js";

const results = [];

function assert(condition, message) {
   if (!condition) throw new Error(message);
}

function equal(actual, expected, message) {
   assert(actual === expected, `${message}: expected ${String(expected)}, received ${String(actual)}`);
}

function test(name, run) {
   try {
      run();
      results.push({ name, passed: true });
   } catch (error) {
      results.push({ name, passed: false, message: error instanceof Error ? error.message : String(error) });
   }
}

function itemNamed(root, name) {
   return Array.from(root.querySelectorAll("[data-css-tree-item]")).find(
      (item) => item.dataset.cssTreeName === name,
   );
}

function key(item, value) {
   item.dispatchEvent(new KeyboardEvent("keydown", { key: value, bubbles: true }));
}

let actionEvents = 0;
const action = (event) => {
   assert(event instanceof MouseEvent, "Action callback should receive a MouseEvent");
   actionEvents += 1;
};
const source = {
   type: "node",
   name: "Workspace root",
   description: "The root of this navigator.",
   children: [
      {
         type: "node",
         name: "Nested folder",
         description: "A branch containing navigation links.",
         children: [
            {
               type: "link",
               name: "Local <item>",
               description: "A local link with literal markup characters.",
               href: "/local",
            },
            { type: "link", name: "External item", href: "https://example.com", pop: true },
         ],
      },
      { type: "node", name: "Empty folder", children: [] },
      { type: "link", name: "Run action", fn: action },
   ],
};
const originalSnapshot = JSON.stringify(source, (_key, value) => (typeof value === "function" ? "[fn]" : value));
const root = buildTree(source);
const host = document.querySelector("#test-host");
host.append(root);

test("renders a recursive accessible tree in source order", () => {
   equal(root.getAttribute("role"), "tree", "Root role");
   const names = Array.from(root.querySelectorAll("[data-css-tree-item]"), (item) => item.dataset.cssTreeName);
   equal(
      names.join("|"),
      "Workspace root|Nested folder|Local <item>|External item|Empty folder|Run action",
      "Tree order",
   );
});

test("renders names as text and preserves spaces", () => {
   assert(itemNamed(root, "Workspace root"), "Root with spaces should exist");
   assert(root.textContent.includes("Local <item>"), "Literal link name should be visible");
   equal(root.querySelector("item"), null, "Markup in names must not create elements");
});

test("renders real namespaced DOM nodes with JSX", () => {
   assert(root instanceof HTMLUListElement, "Tree root should be a real HTML list");
   assert(itemNamed(root, "Nested folder") instanceof HTMLLIElement, "Items should be real list nodes");
   const icon = itemNamed(root, "Nested folder").querySelector("svg");
   assert(icon instanceof SVGSVGElement, "Disclosure icon should be a real SVG node");
   equal(icon.namespaceURI, "http://www.w3.org/2000/svg", "SVG namespace");
   equal(icon.getAttribute("viewBox"), "0 0 16 16", "SVG view box");
   assert(icon.firstElementChild instanceof SVGElement, "SVG child should be a real SVG element");
   equal(itemNamed(root, "Nested folder").querySelector("[data-css-tree-toggle]").tabIndex, -1, "Toggle tab stop");
});

test("keeps the root expanded and starts branch nodes collapsed", () => {
   const workspace = itemNamed(root, "Workspace root");
   equal(workspace.getAttribute("aria-expanded"), "true", "Root state");
   assert(
      workspace.querySelector(":scope > .css-tree__row [data-css-tree-toggle]") === null,
      "Root toggle",
   );
   equal(workspace.querySelector(":scope > [data-css-tree-group]").hidden, false, "Visible root group");
   equal(itemNamed(root, "Nested folder").getAttribute("aria-expanded"), "false", "Nested state");
   assert(itemNamed(root, "Empty folder").querySelector("[data-css-tree-toggle]") === null, "Leaf node toggle");
   assert(itemNamed(root, "Empty folder").querySelector(".css-tree__row--empty"), "Empty node style hook");
   assert(itemNamed(root, "Empty folder").querySelector("svg") === null, "Empty node SVG");
   assert(
      itemNamed(root, "Local <item>").querySelector(".css-tree__row--empty") === null,
      "Link empty-node style hook",
   );
   assert(itemNamed(root, "Nested folder").querySelector(":scope > [data-css-tree-group]").hidden, "Hidden group");
});

test("renders navigation and pop-out link attributes", () => {
   const local = itemNamed(root, "Local <item>").querySelector("a");
   const external = itemNamed(root, "External item").querySelector("a");
   equal(local.getAttribute("href"), "/local", "Local href");
   equal(local.getAttribute("target"), null, "Normal target");
   equal(external.getAttribute("target"), "_blank", "Pop target");
   equal(external.getAttribute("rel"), "noopener noreferrer", "Pop relation");
});

test("shows element descriptions from accessible SVG buttons", () => {
   const rootItem = itemNamed(root, "Workspace root");
   const rootButton = rootItem.querySelector(":scope > .css-tree__row [data-css-tree-info]");
   const rootTooltip = rootItem.querySelector(":scope > .css-tree__row [data-css-tree-tooltip]");
   equal(rootTooltip.hidden, true, "Initially hidden tooltip");
   assert(rootButton.querySelector("svg.css-tree__info-icon"), "Info SVG");
   rootButton.click();
   equal(rootButton.getAttribute("aria-expanded"), "true", "Open info state");
   equal(rootTooltip.hidden, false, "Visible root tooltip");
   equal(rootTooltip.textContent, "The root of this navigator.", "Tooltip text");

   const branch = itemNamed(root, "Nested folder");
   const branchButton = branch.querySelector(":scope > .css-tree__row [data-css-tree-info]");
   rootButton.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: branchButton }));
   equal(rootTooltip.hidden, false, "Tooltip remains open when its row loses focus");
   rootItem.querySelector(":scope > .css-tree__row").dispatchEvent(
      new MouseEvent("mouseout", { bubbles: true, relatedTarget: branch }),
   );
   equal(rootTooltip.hidden, true, "Tooltip closes when mouse leaves the row");
   equal(rootButton.getAttribute("aria-expanded"), "false", "Mouseout aria state");
   branchButton.click();
   equal(branch.getAttribute("aria-expanded"), "false", "Info click does not expand branch");
   key(branchButton, "Escape");
   equal(branchButton.getAttribute("aria-expanded"), "false", "Escape closes tooltip");

   const undescribed = itemNamed(root, "External item");
   equal(undescribed.querySelector("[data-css-tree-info]"), null, "No icon without description");
});

test("expands and contracts using the SVG control", () => {
   const branch = itemNamed(root, "Nested folder");
   const toggle = branch.querySelector("[data-css-tree-toggle]");
   assert(toggle.querySelector("svg"), "Disclosure should use SVG");
   toggle.click();
   equal(branch.getAttribute("aria-expanded"), "true", "Expanded state");
   equal(branch.querySelector(":scope > [data-css-tree-group]").hidden, false, "Visible group");
   toggle.click();
   equal(branch.getAttribute("aria-expanded"), "false", "Contracted state");
});

test("supports visible-item arrow, Home, and End navigation", () => {
   const workspace = itemNamed(root, "Workspace root");
   workspace.focus();

   key(workspace, "ArrowDown");
   equal(document.activeElement, itemNamed(root, "Nested folder"), "ArrowDown focus");
   key(document.activeElement, "ArrowRight");
   key(document.activeElement, "ArrowDown");
   equal(document.activeElement, itemNamed(root, "Local <item>"), "Expanded child focus");
   key(document.activeElement, "End");
   equal(document.activeElement, itemNamed(root, "Run action"), "End focus");
   key(document.activeElement, "Home");
   equal(document.activeElement, workspace, "Home focus");
   key(workspace, "ArrowLeft");
   equal(workspace.getAttribute("aria-expanded"), "true", "Root cannot collapse");
});

test("activates action links from pointer and keyboard", () => {
   const actionItem = itemNamed(root, "Run action");
   actionItem.querySelector(".css-tree__link").click();
   equal(actionEvents, 1, "Pointer action");
   key(actionItem, "Enter");
   equal(actionEvents, 2, "Keyboard action");
});

test("does not mutate the client input object", () => {
   equal(
      JSON.stringify(source, (_key, value) => (typeof value === "function" ? "[fn]" : value)),
      originalSnapshot,
      "Input snapshot",
   );
});

const failed = results.filter((result) => !result.passed);
const output = document.querySelector("#test-results");
output.dataset.result = failed.length === 0 ? "passed" : "failed";
output.textContent = `${results.length - failed.length}/${results.length} tree tests passed.${
   failed.length > 0 ? `\n${failed.map((result) => `${result.name}: ${result.message}`).join("\n")}` : ""
}`;
