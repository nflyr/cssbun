///
/// Updated: 20261205-2323
/// Agent/Model: Copilot SDK / configured model
/// Build an accessible, immutable-input explorer tree from typed node and link data.
///

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
const TREE_ITEM_SELECTOR = "[data-css-tree-item]";
let tooltipSequence = 0;

export type TreeNode = Readonly<{
   type: "node";
   name: string;
   description?: string;
   children: readonly TreeElement[];
}>;

type TreeNavigationLink = Readonly<{
   type: "link";
   name: string;
   description?: string;
   href: string;
   pop?: boolean;
   fn?: never;
}>;

type TreeActionLink = Readonly<{
   type: "link";
   name: string;
   description?: string;
   fn: (event: MouseEvent) => void;
   href?: never;
   pop?: never;
}>;

export type TreeLink = TreeNavigationLink | TreeActionLink;
export type TreeElement = TreeNode | TreeLink;

type TreeItemKind = "node" | "navigation" | "action";

function fail(message: string): never {
   throw new TypeError(`Invalid tree data: ${message}`);
}

function readName(value: unknown, path: string): string {
   if (typeof value !== "string") fail(`${path}.name must be a string`);
   return value;
}

function readElement(value: unknown, path: string, activeObjects = new WeakSet<object>()): TreeElement {
   if (!value || typeof value !== "object") fail(`${path} must be an object`);
   if (activeObjects.has(value)) fail(`${path} creates a cycle`);
   activeObjects.add(value);

   const candidate = value as Record<string, unknown>;
   const name = readName(candidate.name, path);
   if (candidate.description !== undefined && typeof candidate.description !== "string") {
      fail(`${path}.description must be a string when provided`);
   }
   const description = candidate.description as string | undefined;
   let result: TreeElement;

   if (candidate.type === "node") {
      if (!Array.isArray(candidate.children)) fail(`${path}.children must be an array`);
      result = {
         type: "node",
         name,
         description,
         children: candidate.children.map((child, index) =>
            readElement(child, `${path}.children[${index}]`, activeObjects),
         ),
      };
   } else {
      if (candidate.type !== "link") fail(`${path}.type must be "node" or "link"`);

      const hasHref = typeof candidate.href === "string";
      const hasFn = typeof candidate.fn === "function";
      if (hasHref === hasFn) fail(`${path} must contain exactly one of href or fn`);

      if (hasHref) {
         if (candidate.pop !== undefined && typeof candidate.pop !== "boolean") {
            fail(`${path}.pop must be a boolean when provided`);
         }
         result = {
            type: "link",
            name,
            description,
            href: candidate.href as string,
            pop: candidate.pop as boolean | undefined,
         };
      } else {
         if (candidate.pop !== undefined) fail(`${path}.pop is only valid with href`);
         result = {
            type: "link",
            name,
            description,
            fn: candidate.fn as (event: MouseEvent) => void,
         };
      }
   }

   activeObjects.delete(value);
   return result;
}

function createSvgIcon(): SVGSVGElement {
   const svg = document.createElementNS(SVG_NAMESPACE, "svg");
   const path = document.createElementNS(SVG_NAMESPACE, "path");

   svg.classList.add("css-tree__icon");
   svg.setAttribute("viewBox", "0 0 16 16");
   svg.setAttribute("aria-hidden", "true");
   path.setAttribute("d", "M6 3.5 10.5 8 6 12.5Z");
   svg.append(path);
   return svg;
}

function createInfoSvgIcon(): SVGSVGElement {
   const svg = document.createElementNS(SVG_NAMESPACE, "svg");
   const circle = document.createElementNS(SVG_NAMESPACE, "circle");
   const path = document.createElementNS(SVG_NAMESPACE, "path");

   svg.classList.add("css-tree__info-icon");
   svg.setAttribute("viewBox", "0 0 16 16");
   svg.setAttribute("aria-hidden", "true");
   circle.setAttribute("cx", "8");
   circle.setAttribute("cy", "8");
   circle.setAttribute("r", "6.25");
   path.setAttribute("d", "M8 7.15v4.1M8 4.7v.15");
   svg.append(circle, path);
   return svg;
}

function createRow(name: string, kind: TreeItemKind): HTMLDivElement {
   const row = document.createElement("div");
   row.className = "css-tree__row";
   row.dataset.cssTreeKind = kind;

   const label = document.createElement("span");
   label.className = "css-tree__label";
   label.textContent = name;
   row.append(label);
   return row;
}

function closeTooltips(root: HTMLElement, except?: HTMLButtonElement): void {
   for (const button of root.querySelectorAll<HTMLButtonElement>("[data-css-tree-info]")) {
      if (button === except) continue;
      button.setAttribute("aria-expanded", "false");
      button.removeAttribute("aria-describedby");
      const tooltip = button.parentElement?.querySelector<HTMLElement>("[data-css-tree-tooltip]");
      if (tooltip) tooltip.hidden = true;
   }
}

function addDescription(root: HTMLElement, row: HTMLElement, element: TreeElement): void {
   if (element.description === undefined) return;

   const button = document.createElement("button");
   const tooltip = document.createElement("span");
   button.className = "css-tree__info";
   button.type = "button";
   button.dataset.cssTreeInfo = "";
   button.setAttribute("aria-expanded", "false");
   button.setAttribute("aria-label", `More information about ${element.name}`);
   row.classList.add("css-tree__row--described");
   tooltip.className = "css-tree__tooltip";
   tooltip.dataset.cssTreeTooltip = "";
   tooltip.id = `css-tree-tooltip-${++tooltipSequence}`;
   tooltip.hidden = true;
   tooltip.setAttribute("role", "tooltip");
   tooltip.textContent = element.description;
   button.setAttribute("aria-controls", tooltip.id);
   button.append(createInfoSvgIcon());
   row.append(button, tooltip);

   button.addEventListener("click", (event) => {
      event.stopPropagation();
      const opening = button.getAttribute("aria-expanded") !== "true";
      closeTooltips(root, button);
      button.setAttribute("aria-expanded", String(opening));
      if (opening) button.setAttribute("aria-describedby", tooltip.id);
      else button.removeAttribute("aria-describedby");
      tooltip.hidden = !opening;
   });
   tooltip.addEventListener("click", (event) => event.stopPropagation());
   row.addEventListener("mouseout", (event) => {
      if (tooltip.hidden) return;
      const nextTarget = event.relatedTarget;
      if (nextTarget instanceof Node && row.contains(nextTarget)) return;
      button.setAttribute("aria-expanded", "false");
      button.removeAttribute("aria-describedby");
      tooltip.hidden = true;
   });
}

function setFocusedItem(root: HTMLElement, item: HTMLElement): void {
   for (const candidate of root.querySelectorAll<HTMLElement>(TREE_ITEM_SELECTOR)) {
      candidate.tabIndex = candidate === item ? 0 : -1;
   }
   item.focus();
}

function visibleItems(root: HTMLElement): HTMLElement[] {
   return Array.from(root.querySelectorAll<HTMLElement>(TREE_ITEM_SELECTOR)).filter(
      (item) => !item.closest<HTMLElement>("[data-css-tree-group][hidden]"),
   );
}

function setExpanded(node: HTMLElement, expanded: boolean): void {
   const group = node.querySelector<HTMLUListElement>(":scope > [data-css-tree-group]");
   const toggle = node.querySelector<HTMLButtonElement>(":scope > .css-tree__row [data-css-tree-toggle]");
   if (!group || !toggle) return;

   node.setAttribute("aria-expanded", String(expanded));
   group.hidden = !expanded;
   toggle.setAttribute("aria-label", `${expanded ? "Contract" : "Expand"} ${node.dataset.cssTreeName ?? "node"}`);
   toggle.dataset.cssTreeExpanded = String(expanded);
}

function toggleNode(node: HTMLElement): void {
   if (node.dataset.cssTreeRoot !== undefined) return;
   setExpanded(node, node.getAttribute("aria-expanded") !== "true");
}

function parentNodeItem(item: HTMLElement): HTMLElement | null {
   const parentGroup = item.parentElement?.closest<HTMLElement>("[data-css-tree-group]");
   return parentGroup?.parentElement?.closest<HTMLElement>(TREE_ITEM_SELECTOR) ?? null;
}

function activateItem(item: HTMLElement): void {
   if (item.dataset.cssTreeType === "node") {
      if (item.getAttribute("aria-expanded") !== null) toggleNode(item);
      return;
   }

   item.querySelector<HTMLElement>(".css-tree__link")?.click();
}

function handleKeydown(root: HTMLElement, event: KeyboardEvent): void {
   const infoButton = (event.target as Element).closest<HTMLButtonElement>("[data-css-tree-info]");
   if (infoButton) {
      if (event.key === "Escape") {
         event.preventDefault();
         closeTooltips(root);
         infoButton.focus();
      }
      return;
   }

   const item = (event.target as Element).closest<HTMLElement>(TREE_ITEM_SELECTOR);
   if (!item || !root.contains(item)) return;

   const items = visibleItems(root);
   const index = items.indexOf(item);
   let nextItem: HTMLElement | undefined;

   switch (event.key) {
      case "ArrowDown":
         nextItem = items[index + 1];
         break;
      case "ArrowUp":
         nextItem = items[index - 1];
         break;
      case "ArrowRight":
         if (item.dataset.cssTreeType === "node" && item.getAttribute("aria-expanded") === "false") {
            toggleNode(item);
         } else if (item.getAttribute("aria-expanded") === "true") {
            nextItem = items[index + 1];
         }
         break;
      case "ArrowLeft":
         if (item.dataset.cssTreeType === "node" && item.getAttribute("aria-expanded") === "true") {
            toggleNode(item);
         } else {
            nextItem = parentNodeItem(item) ?? undefined;
         }
         break;
      case "Home":
         nextItem = items[0];
         break;
      case "End":
         nextItem = items.at(-1);
         break;
      case "Enter":
      case " ":
         activateItem(item);
         break;
      default:
         return;
   }

   event.preventDefault();
   if (nextItem) setFocusedItem(root, nextItem);
}

function renderNode(
   node: TreeNode,
   root: HTMLElement,
   activeAncestors: WeakSet<object>,
   isRoot = false,
): HTMLLIElement {
   if (activeAncestors.has(node)) fail("node cycles are not supported");
   activeAncestors.add(node);

   const item = document.createElement("li");
   const row = createRow(node.name, "node");
   item.className = "css-tree__item css-tree__item--node";
   item.dataset.cssTreeItem = "";
   item.dataset.cssTreeType = "node";
   item.dataset.cssTreeName = node.name;
   item.setAttribute("role", "treeitem");
   item.tabIndex = -1;
   if (isRoot) {
      item.classList.add("css-tree__item--root");
      item.dataset.cssTreeRoot = "";
      row.classList.add("css-tree__row--root");
   }

   if (node.children.length > 0) {
      if (isRoot) {
         item.setAttribute("aria-expanded", "true");
      } else {
         const toggle = document.createElement("button");
         toggle.className = "css-tree__toggle";
         toggle.type = "button";
         toggle.tabIndex = -1;
         toggle.dataset.cssTreeToggle = "";
         toggle.setAttribute("aria-label", `Expand ${node.name}`);
         toggle.append(createSvgIcon());
         row.prepend(toggle);

         item.setAttribute("aria-expanded", "false");
         toggle.addEventListener("click", (event) => {
            event.stopPropagation();
            setFocusedItem(root, item);
            toggleNode(item);
         });
         row.addEventListener("click", () => {
            setFocusedItem(root, item);
            toggleNode(item);
         });
      }

      const group = document.createElement("ul");
      group.className = "css-tree__group";
      group.dataset.cssTreeGroup = "";
      group.setAttribute("role", "group");
      group.hidden = !isRoot;
      for (const child of node.children) group.append(renderElement(child, root, activeAncestors));

      item.append(row, group);
   } else {
      row.classList.add("css-tree__row--leaf", "css-tree__row--empty");
      item.append(row);
   }

   addDescription(root, row, node);
   activeAncestors.delete(node);
   return item;
}

function renderLink(link: TreeLink, root: HTMLElement): HTMLLIElement {
   const item = document.createElement("li");
   item.className = "css-tree__item css-tree__item--link";
   item.dataset.cssTreeItem = "";
   item.dataset.cssTreeType = "link";
   item.dataset.cssTreeName = link.name;
   item.setAttribute("role", "treeitem");
   item.tabIndex = -1;

   const row = createRow(link.name, "href" in link ? "navigation" : "action");
   row.classList.add("css-tree__row--leaf");
   row.removeAttribute("data-css-tree-kind");

   if ("href" in link && link.href !== undefined) {
      const anchor = document.createElement("a");
      anchor.className = "css-tree__link";
      anchor.href = link.href;
      anchor.tabIndex = -1;
      if (link.pop) {
         anchor.target = "_blank";
         anchor.rel = "noopener noreferrer";
      }
      row.replaceChildren(anchor);
      anchor.append(document.createElement("span"));
      const label = anchor.firstElementChild as HTMLSpanElement;
      label.className = "css-tree__label";
      label.textContent = link.name;
   } else {
      const button = document.createElement("button");
      button.className = "css-tree__link";
      button.type = "button";
      button.tabIndex = -1;
      button.addEventListener("click", (event) => link.fn(event));
      button.textContent = link.name;
      row.replaceChildren(button);
   }

   addDescription(root, row, link);
   item.append(row);
   return item;
}

function renderElement(
   element: TreeElement,
   root: HTMLElement,
   activeAncestors: WeakSet<object>,
): HTMLLIElement {
   return element.type === "node" ? renderNode(element, root, activeAncestors) : renderLink(element, root);
}

export function buildTree(tree: TreeNode): HTMLElement {
   const normalized = readElement(tree, "tree");
   if (normalized.type !== "node") fail("root element must be a node");

   const root = document.createElement("ul");
   root.className = "css-tree";
   root.setAttribute("role", "tree");
   root.setAttribute("aria-label", normalized.name);
   root.append(renderNode(normalized, root, new WeakSet(), true));

   const firstItem = root.querySelector<HTMLElement>(TREE_ITEM_SELECTOR);
   if (firstItem) firstItem.tabIndex = 0;

   root.addEventListener("keydown", (event) => handleKeydown(root, event));
   root.addEventListener("focusin", (event) => {
      const target = event.target as Element;
      if (target.closest("[data-css-tree-info]")) return;
      const item = target.closest<HTMLElement>(TREE_ITEM_SELECTOR);
      if (item) setFocusedItem(root, item);
   });
   root.addEventListener("click", (event) => {
      const target = event.target as Element;
      if (!target.closest("[data-css-tree-info], [data-css-tree-tooltip]")) closeTooltips(root);
   });
   return root;
}
