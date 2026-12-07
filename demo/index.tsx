import { dom } from "@nflyr/js-vanilla";
import { buildTree } from "../src/component/tree/index.ts";
import type { TreeNode } from "../src/component/tree/index.ts";

//
// Application Menu Tree
//

const appMenuTree: TreeNode = {
   type: "node",
   name: "Samples",
   description: "Available Samples",
   children: [
      {
         type: "node",
         name: "Base Layer",
         children: [
            {
               type: "link",
               name: "Fonts",
               description: "Font classes",
               href: "/todo/menu/fonts.ts",
            },
            {
               type: "link",
               name: "Colors",
               description: "Color scales",
               href: "/todo/menu/colors.ts",
            },
            {
               type: "link",
               name: "Spacers",
               description: "Spacer classes",
               href: "/todo/menu/spacers.ts",
            },
         ],
      },
      {
         type: "link",
         name: "Utility classes",
         description: "Shows utility classes",
         href: "/todo/menu/utility.ts",
         pop: true,
      },
      {
         type: "node",
         name: "Layouts",
         children: [
            {
               type: "link",
               name: "Basic",
               description: "Basic layout",
               href: "/todo/menu/layout-basic.ts",
            },
            {
               type: "link",
               name: "Flex cluster",
               description: "Wrappable cluster of elements",
               href: "/todo/menu/layout-flexCluster.ts",
            },
            {
               type: "link",
               name: "Grid cluster",
               description: "Wrappable cluster of elements",
               href: "/todo/menu/layout-gridCluster.ts",
            },
            {
               type: "link",
               name: "Grid reel",
               description: "Inline scrollable list of elements",
               href: "/todo/menu/layout-gridReel.ts",
            },
            {
               type: "link",
               name: "Promo Buttons",
               description: "Another example of using Grid Cluster",
               href: "/todo/menu/layout-promoButtons.ts",
            },
            {
               type: "link",
               name: "Main and Sidebar",
               description: "Tpical Main and Sidebar",
               href: "/todo/menu/layout-mainAndSidebar.ts",
            },
         ],
      },
      {
         type: "link",
         name: "Run action",
         fn: (event) => {
            console.log("Action activated", event);
         },
      },
   ],
};

//
// Page initialization
//

const loadMenuTree = () => {
   const treeParent = dom.byId("appMenuTree");
   if (treeParent) dom.replace(treeParent, buildTree(appMenuTree));
};

dom.onLoad(loadMenuTree);
