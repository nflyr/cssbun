///
/// Updated: 20261205-2255
/// Agent/Model: Copilot SDK / configured model
/// Build the tree component demo from all supported client object variants.
///

import { buildTree } from "/src/component/tree/tree.js";

const output = document.querySelector("#action-output");
const tree = buildTree({
   type: "node",
   name: "Workspace",
   description: "The root of the cssbun demonstration workspace.",
   children: [
      {
         type: "node",
         name: "src folder",
         description: "Component source and reusable library assets.",
         children: [
            {
               type: "node",
               name: "component",
               children: [
                  {
                     type: "link",
                     name: "Tree documentation",
                     description: "Read the public tree component API and usage examples.",
                     href: "/src/component/tree/tree-readme.md",
                  },
                  {
                     type: "link",
                     name: "Tree tests",
                     href: "/src/component/tree/tests/tree.browser.test.html",
                     pop: true,
                  },
               ],
            },
            {
               type: "node",
               name: "Empty folder",
               children: [],
            },
         ],
      },
      {
         type: "link",
         name: "Basic layout",
         description: "Navigate to the basic layout demonstration.",
         href: "/demo/layout/1-basic.html",
      },
      {
         type: "link",
         name: "Show action result",
         fn: () => {
            output.textContent = `Action executed at ${new Date().toLocaleTimeString()}.`;
         },
      },
   ],
});

document.querySelector("#tree-demo").appendChild(tree);
