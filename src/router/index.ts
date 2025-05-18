import {
  createRouter,
  createWebHistory,
  type RouteRecordRaw,
} from "vue-router";

const routes: Array<RouteRecordRaw> = [
  {
    path: "/",
    redirect: "/dashboard",
    component: () => import("@/layouts/default-layout/DefaultLayout.vue"),
    meta: {
      middleware: "auth",
    },
    children: [
      {
        path: "/dashboard",
        name: "dashboard",
        component: () => import("@/views/Dashboard.vue"),
        meta: {
          pageTitle: "Dashboard",
          breadcrumbs: ["Dashboards"],
        },
      },
      {
        path: "/builder",
        name: "builder",
        component: () => import("@/views/LayoutBuilder.vue"),
        meta: {
          pageTitle: "Layout Builder",
          breadcrumbs: ["Layout"],
        },
      },
      {
        path: "/crafted/pages/profile",
        name: "profile",
        component: () => import("@/components/page-layouts/Profile.vue"),
        meta: {
          breadcrumbs: ["Pages", "Profile"],
        },
        children: [
          {
            path: "overview",
            name: "profile-overview",
            component: () =>
              import("@/views/crafted/pages/profile/Overview.vue"),
            meta: {
              pageTitle: "Overview",
            },
          },
          {
            path: "projects",
            name: "profile-projects",
            component: () =>
              import("@/views/crafted/pages/profile/Projects.vue"),
            meta: {
              pageTitle: "Projects",
            },
          },
          {
            path: "campaigns",
            name: "profile-campaigns",
            component: () =>
              import("@/views/crafted/pages/profile/Campaigns.vue"),
            meta: {
              pageTitle: "Campaigns",
            },
          },
          {
            path: "documents",
            name: "profile-documents",
            component: () =>
              import("@/views/crafted/pages/profile/Documents.vue"),
            meta: {
              pageTitle: "Documents",
            },
          },
          {
            path: "connections",
            name: "profile-connections",
            component: () =>
              import("@/views/crafted/pages/profile/Connections.vue"),
            meta: {
              pageTitle: "Connections",
            },
          },
          {
            path: "activity",
            name: "profile-activity",
            component: () =>
              import("@/views/crafted/pages/profile/Activity.vue"),
            meta: {
              pageTitle: "Activity",
            },
          },
        ],
      },
      {
        path: "/crafted/pages/wizards/horizontal",
        name: "horizontal-wizard",
        component: () =>
          import("@/views/crafted/pages/wizards/HorizontalWizardPage.vue"),
        meta: {
          pageTitle: "Horizontal",
          breadcrumbs: ["Pages", "Wizard"],
        },
      },
      {
        path: "/crafted/pages/wizards/vertical",
        name: "vertical-wizard",
        component: () =>
          import("@/views/crafted/pages/wizards/VerticalWizardPage.vue"),
        meta: {
          pageTitle: "Vertical",
          breadcrumbs: ["Pages", "Wizard"],
        },
      },
      {
        path: "/crafted/account",
        name: "account",
        component: () => import("@/views/crafted/account/Account.vue"),
        meta: {
          breadcrumbs: ["Crafted", "Account"],
        },
        children: [
          {
            path: "overview",
            name: "account-overview",
            component: () => import("@/views/crafted/account/Overview.vue"),
            meta: {
              pageTitle: "Overview",
            },
          },
          {
            path: "settings",
            name: "account-settings",
            component: () => import("@/views/crafted/account/Settings.vue"),
            meta: {
              pageTitle: "Settings",
            },
          },
        ],
      },
      {
        path: "/apps/customers/getting-started",
        name: "apps-customers-getting-started",
        component: () => import("@/views/apps/customers/GettingStarted.vue"),
        meta: {
          pageTitle: "Getting Started",
          breadcrumbs: ["Apps", "Customers"],
        },
      },
      {
        path: "/apps/customers/customers-listing",
        name: "apps-customers-listing",
        component: () => import("@/views/apps/customers/CustomersListing.vue"),
        meta: {
          pageTitle: "Customers Listing",
          breadcrumbs: ["Apps", "Customers"],
        },
      },
      {
        path: "/apps/customers/customer-details",
        name: "apps-customers-details",
        component: () => import("@/views/apps/customers/CustomerDetails.vue"),
        meta: {
          pageTitle: "Customers Details",
          breadcrumbs: ["Apps", "Customers"],
        },
      },
      {
        path: "/apps/subscriptions/getting-started",
        name: "apps-subscriptions-getting-started",
        component: () =>
          import("@/views/apps/subscriptions/GettingStarted.vue"),
        meta: {
          pageTitle: "Getting Started",
          breadcrumbs: ["Apps", "Subscriptions"],
        },
      },
      {
        path: "/apps/subscriptions/subscription-list",
        name: "apps-subscriptions-subscription-list",
        component: () =>
          import("@/views/apps/subscriptions/SubscriptionList.vue"),
        meta: {
          pageTitle: "Getting Started",
          breadcrumbs: ["Apps", "Subscriptions"],
        },
      },
      {
        path: "/apps/subscriptions/add-subscription",
        name: "apps-subscriptions-add-subscription",
        component: () =>
          import("@/views/apps/subscriptions/AddSubscription.vue"),
        meta: {
          pageTitle: "Add Subscription",
          breadcrumbs: ["Apps", "Subscriptions"],
        },
      },
      {
        path: "/apps/subscriptions/view-subscription",
        name: "apps-subscriptions-view-subscription",
        component: () =>
          import("@/views/apps/subscriptions/ViewSubscription.vue"),
        meta: {
          pageTitle: "View Subscription",
          breadcrumbs: ["Apps", "Subscriptions"],
        },
      },
      {
        path: "/apps/calendar",
        name: "apps-calendar",
        component: () => import("@/views/apps/Calendar.vue"),
        meta: {
          pageTitle: "Calendar",
          breadcrumbs: ["Apps"],
        },
      },
      // {
      //   path: "/apps/chat/private-chat",
      //   name: "apps-private-chat",
      //   component: () => import("@/views/apps/chat/Chat.vue"),
      //   meta: {
      //     pageTitle: "Private Chat",
      //     breadcrumbs: ["Apps", "Chat"],
      //   },
      // },
      // {
      //   path: "/apps/chat/group-chat",
      //   name: "apps-group-chat",
      //   component: () => import("@/views/apps/chat/Chat.vue"),
      //   meta: {
      //     pageTitle: "Group Chat",
      //     breadcrumbs: ["Apps", "Chat"],
      //   },
      // },
      // {
      //   path: "/apps/chat/drawer-chat",
      //   name: "apps-drawer-chat",
      //   component: () => import("@/views/apps/chat/DrawerChat.vue"),
      //   meta: {
      //     pageTitle: "Drawer Chat",
      //     breadcrumbs: ["Apps", "Chat"],
      //   },
      // },
      {
        path: "/crafted/modals/general/invite-friends",
        name: "modals-general-invite-friends",
        component: () =>
          import("@/views/crafted/modals/general/InviteFriends.vue"),
        meta: {
          pageTitle: "Invite Friends",
          breadcrumbs: ["Crafted", "Modals", "General"],
        },
      },
      {
        path: "/crafted/modals/general/view-user",
        name: "modals-general-view-user",
        component: () => import("@/views/crafted/modals/general/ViewUsers.vue"),
        meta: {
          pageTitle: "View User",
          breadcrumbs: ["Crafted", "Modals", "General"],
        },
      },
      {
        path: "/crafted/modals/general/upgrade-plan",
        name: "modals-general-upgrade-plan",
        component: () =>
          import("@/views/crafted/modals/general/UpgradePlan.vue"),
        meta: {
          pageTitle: "Upgrade Plan",
          breadcrumbs: ["Crafted", "Modals", "General"],
        },
      },
      {
        path: "/crafted/modals/general/share-and-earn",
        name: "modals-general-share-and-earn",
        component: () =>
          import("@/views/crafted/modals/general/ShareAndEarn.vue"),
        meta: {
          pageTitle: "Share And Earn",
          breadcrumbs: ["Crafted", "Modals", "General"],
        },
      },
      {
        path: "/crafted/modals/forms/new-target",
        name: "modals-forms-new-target",
        component: () => import("@/views/crafted/modals/forms/NewTarget.vue"),
        meta: {
          pageTitle: "New Target",
          breadcrumbs: ["Crafted", "Modals", "Forms"],
        },
      },
      {
        path: "/crafted/modals/forms/new-card",
        name: "modals-forms-new-card",
        component: () => import("@/views/crafted/modals/forms/NewCard.vue"),
        meta: {
          pageTitle: "New Card",
          breadcrumbs: ["Crafted", "Modals", "Forms"],
        },
      },
      {
        path: "/crafted/modals/forms/new-address",
        name: "modals-forms-new-address",
        component: () => import("@/views/crafted/modals/forms/NewAddress.vue"),
        meta: {
          pageTitle: "New Address",
          breadcrumbs: ["Crafted", "Modals", "Forms"],
        },
      },
      {
        path: "/crafted/modals/forms/create-api-key",
        name: "modals-forms-create-api-key",
        component: () =>
          import("@/views/crafted/modals/forms/CreateApiKey.vue"),
        meta: {
          pageTitle: "Create Api Key",
          breadcrumbs: ["Crafted", "Modals", "Forms"],
        },
      },
      {
        path: "/crafted/modals/wizards/two-factor-auth",
        name: "modals-wizards-two-factor-auth",
        component: () =>
          import("@/views/crafted/modals/wizards/TwoFactorAuth.vue"),
        meta: {
          pageTitle: "Two Factory Auth",
          breadcrumbs: ["Crafted", "Modals", "Wizards"],
        },
      },
      {
        path: "/crafted/modals/wizards/create-app",
        name: "modals-wizards-create-app",
        component: () => import("@/views/crafted/modals/wizards/CreateApp.vue"),
        meta: {
          pageTitle: "Create App",
          breadcrumbs: ["Crafted", "Modals", "Wizards"],
        },
      },
      {
        path: "/crafted/modals/wizards/create-account",
        name: "modals-wizards-create-account",
        component: () =>
          import("@/views/crafted/modals/wizards/CreateAccount.vue"),
        meta: {
          pageTitle: "Create Account",
          breadcrumbs: ["Crafted", "Modals", "Wizards"],
        },
      },
      {
        path: "/crafted/widgets/lists",
        name: "widgets-list",
        component: () => import("@/views/crafted/widgets/Lists.vue"),
        meta: {
          pageTitle: "Lists",
          breadcrumbs: ["Crafted", "Widgets"],
        },
      },
      {
        path: "/crafted/widgets/statistics",
        name: "widgets-statistics",
        component: () => import("@/views/crafted/widgets/Statistics.vue"),
        meta: {
          pageTitle: "Statistics",
          breadcrumbs: ["Crafted", "Widgets"],
        },
      },
      {
        path: "/crafted/widgets/charts",
        name: "widgets-charts",
        component: () => import("@/views/crafted/widgets/Charts.vue"),
        meta: {
          pageTitle: "Charts",
          breadcrumbs: ["Crafted", "Widgets"],
        },
      },
      {
        path: "/crafted/widgets/mixed",
        name: "widgets-mixed",
        component: () => import("@/views/crafted/widgets/Mixed.vue"),
        meta: {
          pageTitle: "Mixed",
          breadcrumbs: ["Crafted", "Widgets"],
        },
      },
      {
        path: "/crafted/widgets/tables",
        name: "widgets-tables",
        component: () => import("@/views/crafted/widgets/Tables.vue"),
        meta: {
          pageTitle: "Tables",
          breadcrumbs: ["Crafted", "Widgets"],
        },
      },
      {
        path: "/crafted/widgets/feeds",
        name: "widgets-feeds",
        component: () => import("@/views/crafted/widgets/Feeds.vue"),
        meta: {
          pageTitle: "Feeds",
          breadcrumbs: ["Crafted", "Widgets"],
        },
      },

      {
        path: "/apps/messages/all",
        name: "apps-messages",
        component: () => import("@/views/apps/messages/show.vue"),
        meta: {
          pageTitle: "messages",
          breadcrumbs: ["forms", "messages"],
        },
      },
      {
        path: "/apps/reports/all",
        name: "apps-contacts",
        component: () =>
          import("@/views/apps/contacts/PublishersComponent.vue"),
        meta: {
          pageTitle: "contacts",
          breadcrumbs: ["forms", "contacts"],
        },
      },
      {
        path: "/forms/contacts/:id",
        name: "apps-contacts-one",
        component: () => import("@/views/apps/contacts/ContactUser.vue"),
        meta: {
          pageTitle: "contacts",
          breadcrumbs: ["forms", "contacts", "one"],
        },
      },

      {
        path: "/apps/messages/:id",
        name: "apps-messages-one",
        component: () => import("@/views/apps/messages/one.vue"),
        meta: {
          pageTitle: "messages",
          breadcrumbs: ["Apps", "messages", "one"],
        },
      },
      {
        path: "/apps/reports/:id",
        name: "apps-reports-one",
        component: () => import("@/views/apps/report/ReportOne.vue"),
        meta: {
          pageTitle: "reports",
          breadcrumbs: ["Apps", "reports", "one"],
        },
      },
      {
        path: "/apps/reports",
        name: "apps-reports",
        component: () => import("@/views/apps/report/ReportsComponent.vue"),
        meta: {
          pageTitle: "reports",
          breadcrumbs: ["Apps", "reports"],
        },
      },
      {
        path: "/apps/admins/addAdmins",
        name: "apps-admins-add",
        component: () => import("@/views/apps/admins/addAdmin.vue"),
        meta: {
          pageTitle: "addAdmins",
          breadcrumbs: ["Apps", "Admins", "Add Admins"],
        },
      },
      {
        path: "/apps/admins/all",
        name: "apps-admins-all",
        component: () => import("@/views/apps/admins/AdminsComponent.vue"),
        meta: {
          pageTitle: "Admins",
          breadcrumbs: ["Apps", "Admins"],
        },
      },
      {
        path: "/apps/roles/all",
        name: "apps-roles-all",
        component: () => import("@/views/apps/admins/RolesComponent.vue"),
        meta: {
          pageTitle: "Roles",
          breadcrumbs: ["Apps", "Admins"],
        },
      },
      {
        path: "/apps/admins/addRole",
        name: "apps-admins-addRole",
        component: () => import("@/views/apps/admins/AddRole.vue"),
        meta: {
          pageTitle: "addRole",
          breadcrumbs: ["Apps", "Admins", "Add Role"],
        },
      },
      {
        path: "/apps/admins/updateRole/:updateRole",
        name: "apps-admins-updateRole",
        component: () => import("@/views/apps/admins/UpdateRole.vue"),
        meta: {
          pageTitle: "updateRole",
          breadcrumbs: ["Apps", "Admins", "Update Role"],
        },
      },
      {
        path: "/apps/admins/updateName",
        name: "apps-admins-updateName",
        component: () => import("@/views/apps/admins/UpdateName.vue"),
        meta: {
          pageTitle: "updateName",
          breadcrumbs: ["Apps", "Admins", "Update Name"],
        },
      },
      {
        path: "/apps/admins/updatePassword",
        name: "apps-admins-updatePassword",
        component: () => import("@/views/apps/admins/UpdatePasword.vue"),
        meta: {
          pageTitle: "updatePassword",
          breadcrumbs: ["Apps", "Admins", "Update Password"],
        },
      },
      {
        path: "/apps/admins/updateImage",
        name: "apps-admins-updateImage",
        component: () => import("@/views/apps/admins/UpdateImage.vue"),
        meta: {
          pageTitle: "updateImage",
          breadcrumbs: ["Apps", "Admins", "Update Image"],
        },
      },
      {
        path: "/apps/admins/updateAdmins/:updateAdmin",
        name: "apps-admins",
        component: () => import("@/views/apps/admins/UpdateAdmin.vue"),
        meta: {
          pageTitle: "updateAdmin",
          breadcrumbs: ["Apps", "Admins", "Update Admins"],
        },
      },

      {
        path: "/apps/clubs/add",
        name: "apps-clubs-add",
        component: () => import("@/views/apps/clubs/add.vue"),
        meta: {
          pageTitle: "add",
          breadcrumbs: ["Apps", "clubs", "add"],
        },
      },
      {
        path: "/apps/clubs/update/:id",
        name: "apps-clubs-update",
        component: () => import("@/views/apps/clubs/update.vue"),
        meta: {
          pageTitle: "update",
          breadcrumbs: ["Apps", "clubs", "update"],
        },
      },
      {
        path: "/apps/clubs/all",
        name: "apps-clubs-all",
        component: () => import("@/views/apps/clubs/show.vue"),
        meta: {
          pageTitle: "clubs",
          breadcrumbs: ["Apps", "clubs"],
        },
      },

      {
        path: "/apps/clubs/:id",
        name: "apps-clubs-one",
        component: () => import("@/views/apps/clubs/one.vue"),
        meta: {
          pageTitle: "one",
          breadcrumbs: ["Apps", "clubs", "one"],
        },
      },

      {
        path: "/apps/request-clubs/all",
        name: "apps-request-clubs-all",
        component: () => import("@/views/apps/clubsRequests/show.vue"),
        meta: {
          pageTitle: "request-clubs",
          breadcrumbs: ["Apps", "request-clubs"],
        },
      },

      {
        path: "/apps/sports/addSports",
        name: "apps-sports-add",
        component: () => import("@/views/apps/sports/add.vue"),
        meta: {
          pageTitle: "addSports",
          breadcrumbs: ["Apps", "sports", "addSports"],
        },
      },
      {
        path: "/apps/sports/update/:id",
        name: "apps-sports-update",
        component: () => import("@/views/apps/sports/update.vue"),
        meta: {
          pageTitle: "update",
          breadcrumbs: ["Apps", "sports", "update"],
        },
      },
      {
        path: "/apps/sports/all",
        name: "apps-sports-all",
        component: () => import("@/views/apps/sports/show.vue"),
        meta: {
          pageTitle: "sports",
          breadcrumbs: ["Apps", "sports"],
        },
      },

      {
        path: "/apps/positions/add",
        name: "apps-positions-add",
        component: () => import("@/views/apps/positions/add.vue"),
        meta: {
          pageTitle: "add",
          breadcrumbs: ["Apps", "sports", "add"],
        },
      },
      {
        path: "/apps/positions/update/:id",
        name: "apps-positions-update",
        component: () => import("@/views/apps/positions/update.vue"),
        meta: {
          pageTitle: "update",
          breadcrumbs: ["Apps", "positions", "update"],
        },
      },
      {
        path: "/apps/positions/all",
        name: "apps-positions-all",
        component: () => import("@/views/apps/positions/show.vue"),
        meta: {
          pageTitle: "positions",
          breadcrumbs: ["Apps", "positions"],
        },
      },

      {
        path: "/users/one/:id",
        name: "users-user-one",
        component: () => import("@/views/apps/usersChat/user.vue"),
        meta: {
          pageTitle: "User",
          breadcrumbs: ["Users", "User"],
        },
      },

      {
        path: "/users/users",
        name: "users-users",
        component: () => import("@/views/apps/usersChat/ComicsUsers.vue"),
        meta: {
          pageTitle: "Users",
          breadcrumbs: ["Apps", "Users"],
        },
      },
      {
        path: "/reels/one/:id",
        name: "reels-reel-one",
        component: () => import("@/views/apps/reels/one.vue"),
        meta: {
          pageTitle: "reels",
          breadcrumbs: ["Users", "reels"],
        },
      },

      {
        path: "/reels/reels",
        name: "reels-reels",
        component: () => import("@/views/apps/reels/show.vue"),
        meta: {
          pageTitle: "reels",
          breadcrumbs: ["Apps", "reels"],
        },
      },
    ],
  },
  {
    path: "/",
    component: () => import("@/layouts/AuthLayout.vue"),
    children: [
      {
        path: "/sign-in",
        name: "sign-in",
        component: () =>
          import("@/views/crafted/authentication/basic-flow/SignIn.vue"),
        meta: {
          pageTitle: "Sign In",
        },
      },
      {
        path: "/sign-up",
        name: "sign-up",
        component: () =>
          import("@/views/crafted/authentication/basic-flow/SignUp.vue"),
        meta: {
          pageTitle: "Sign Up",
        },
      },
      {
        path: "/password-reset",
        name: "password-reset",
        component: () =>
          import("@/views/crafted/authentication/basic-flow/PasswordReset.vue"),
        meta: {
          pageTitle: "Password reset",
        },
      },
    ],
  },
  {
    path: "/",
    component: () => import("@/layouts/SystemLayout.vue"),
    children: [
      {
        // the 404 route, when none of the above matches
        path: "/404",
        name: "404",
        component: () => import("@/views/crafted/authentication/Error404.vue"),
        meta: {
          pageTitle: "Error 404",
        },
      },
      {
        path: "/500",
        name: "500",
        component: () => import("@/views/crafted/authentication/Error500.vue"),
        meta: {
          pageTitle: "Error 500",
        },
      },
    ],
  },
  {
    path: "/:pathMatch(.*)*",
    redirect: "/404",
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to) {
    if (to.hash) {
      return {
        el: to.hash,
        top: 80,
        behavior: "smooth",
      };
    } else {
      return {
        top: 0,
        left: 0,
        behavior: "smooth",
      };
    }
  },
});

router.beforeEach((to, from, next) => {
  document.title = `${to.meta.pageTitle} | GOAT`;

  const token = localStorage.getItem("authToken");
  const role = localStorage.getItem("role");

  const restrictedRoutes = new Set([
    "apps-admins-add",
    "apps-admins-all",
    "apps-roles-all",
    "apps-admins-addRole",
    "apps-admins-updateRole",
  ]);

  if (token) {
    // Prevent authenticated users from visiting the sign-in page
    if (to.name === "sign-in") {
      return next({ name: "dashboard" });
    }

    // Ensure to.name is a valid string before checking against the set
    if (
      to.name &&
      restrictedRoutes.has(to.name.toString()) &&
      role !== "superadmin"
    ) {
      return next({ name: "dashboard" });
    }

    return next(); // Proceed if no restrictions apply
  } else {
    // Avoid redirecting to sign-in if already there
    if (to.name === "sign-in") {
      return next();
    }
    return next({ name: "sign-in" }); // Redirect to sign-in for other routes
  }
});

export default router;
