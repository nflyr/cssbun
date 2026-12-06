///
/// Updated: 20261206-1959
/// Agent/Model: Copilot SDK / configured model
/// Build an accessible, immutable-input explorer tree with js-vanilla JSX DOM nodes.
///

import { dom } from "@nflyr/js-vanilla";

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
   const svg = (
      <svg className="css-tree__icon" aria-hidden="true">
         <path d="M6 3.5 10.5 8 6 12.5Z" />
      </svg>
   ) as SVGSVGElement;
   svg.setAttribute("viewBox", "0 0 16 16");
   return svg;
}

function createInfoSvgIcon(): SVGSVGElement {
   const svg = (
      <svg className="css-tree__info-icon" aria-hidden="true">
         <circle cx="8" cy="8" r="6.25" />
         <path d="M8 7.15v4.1M8 4.7v.15" />
      </svg>
   ) as SVGSVGElement;
   svg.setAttribute("viewBox", "0 0 16 16");
   return svg;
}

function createRow(name: string, kind: TreeItemKind): HTMLDivElement {
   return (
      <div className="css-tree__row" data-css-tree-kind={kind}>
         <span className="css-tree__label">{name}</span>
      </div>
   ) as HTMLDivElement;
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

   const tooltipId = `css-tree-tooltip-${++tooltipSequence}`;
   const tooltip = (
      <span
         className="css-tree__tooltip"
         data-css-tree-tooltip={true}
         id={tooltipId}
         hidden={true}
         role="tooltip"
      >
         {element.description}
      </span>
   ) as HTMLSpanElement;
   const button = (
      <button
         className="css-tree__info"
         type="button"
         data-css-tree-info={true}
         aria-expanded="false"
         aria-label={`More information about ${element.name}`}
         aria-controls={tooltipId}
         onClick={(event: MouseEvent) => {
            event.stopPropagation();
            const opening = button.getAttribute("aria-expanded") !== "true";
            closeTooltips(root, button);
            button.setAttribute("aria-expanded", String(opening));
            if (opening) button.setAttribute("aria-describedby", tooltipId);
            else button.removeAttribute("aria-describedby");
            tooltip.hidden = !opening;
         }}
      >
         {createInfoSvgIcon()}
      </button>
   ) as HTMLButtonElement;

   row.classList.add("css-tree__row--described");
   dom.append(row, [button, tooltip]);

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
   toggle.setAttribute(
      "aria-label",
      `${expanded ? "Contract" : "Expand"} ${node.dataset.cssTreeName ?? "node"}`,
   );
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

   let item: HTMLLIElement;
   const row = createRow(node.name, "node");
   let group: HTMLUListElement | undefined;

   if (isRoot) {
      row.classList.add("css-tree__row--root");
   }

   if (node.children.length > 0) {
      if (!isRoot) {
         const toggle = (
            <button
               className="css-tree__toggle"
               type="button"
               tabindex={-1}
               data-css-tree-toggle={true}
               aria-label={`Expand ${node.name}`}
               onClick={(event: MouseEvent) => {
                  event.stopPropagation();
                  setFocusedItem(root, item);
                  toggleNode(item);
               }}
            >
               {createSvgIcon()}
            </button>
         ) as HTMLButtonElement;
         row.prepend(toggle);
         row.addEventListener("click", () => {
            setFocusedItem(root, item);
            toggleNode(item);
         });
      }

      group = (
         <ul
            className="css-tree__group"
            data-css-tree-group={true}
            role="group"
            hidden={!isRoot}
         >
            {node.children.map((child) => renderElement(child, root, activeAncestors))}
         </ul>
      ) as HTMLUListElement;
   } else {
      row.classList.add("css-tree__row--leaf", "css-tree__row--empty");
   }

   item = (
      <li
         className={`css-tree__item css-tree__item--node${isRoot ? " css-tree__item--root" : ""}`}
         data-css-tree-item={true}
         data-css-tree-type="node"
         data-css-tree-name={node.name}
         data-css-tree-root={isRoot ? true : undefined}
         role="treeitem"
         tabindex={-1}
         aria-expanded={node.children.length > 0 ? String(isRoot) : undefined}
      >
         {row}
         {group}
      </li>
   ) as HTMLLIElement;

   addDescription(root, row, node);
   activeAncestors.delete(node);
   return item;
}

function renderLink(link: TreeLink, root: HTMLElement): HTMLLIElement {
   const control =
      "href" in link && link.href !== undefined
         ? (
            <a
               className="css-tree__link"
               href={link.href}
               tabindex={-1}
               target={link.pop ? "_blank" : undefined}
               rel={link.pop ? "noopener noreferrer" : undefined}
            >
               <span className="css-tree__label">{link.name}</span>
            </a>
           )
         : (
            <button
               className="css-tree__link"
               type="button"
               tabindex={-1}
               onClick={(event: MouseEvent) => link.fn(event)}
            >
               {link.name}
            </button>
           );
   const row = (
      <div className="css-tree__row css-tree__row--leaf">{control}</div>
   ) as HTMLDivElement;
   const item = (
      <li
         className="css-tree__item css-tree__item--link"
         data-css-tree-item={true}
         data-css-tree-type="link"
         data-css-tree-name={link.name}
         role="treeitem"
         tabindex={-1}
      >
         {row}
      </li>
   ) as HTMLLIElement;

   addDescription(root, row, link);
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

   const root = (
      <ul
         className="css-tree"
         role="tree"
         aria-label={normalized.name}
         onKeyDown={(event: KeyboardEvent) => handleKeydown(root, event)}
         onFocusIn={(event: FocusEvent) => {
            const target = event.target as Element;
            if (target.closest("[data-css-tree-info]")) return;
            const item = target.closest<HTMLElement>(TREE_ITEM_SELECTOR);
            if (item) setFocusedItem(root, item);
         }}
         onClick={(event: MouseEvent) => {
            const target = event.target as Element;
            if (!target.closest("[data-css-tree-info], [data-css-tree-tooltip]")) closeTooltips(root);
         }}
      />
   ) as HTMLUListElement;
   dom.append(root, renderNode(normalized, root, new WeakSet(), true));

   const firstItem = root.querySelector<HTMLElement>(TREE_ITEM_SELECTOR);
   if (firstItem) firstItem.tabIndex = 0;
   return root;
}
