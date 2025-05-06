import type { MenuItem } from "@/layouts/default-layout/config/types";

const MainMenuConfig: Array<MenuItem> = [
  {
    heading: "dashboard",
    route: "/dashboard",
    keenthemesIcon: "abstract-31",
    bootstrapIcon: "abstract-31",
  },
  {
    sectionTitle: "apps",
    route: "/apps",
    keenthemesIcon: "abstract-30",
    bootstrapIcon: "abstract-30",
    pages: [
      {
        sectionTitle: "sports",
        route: "/sports",
        keenthemesIcon: "abstract-29",
        bootstrapIcon: "abstract-29",
        sub: [
          {
            heading: "sports",
            route: "/apps/sports/all",
          },
          {
            heading: "addSports",
            route: "/apps/sports/addSports",
          },
        ],
      },
      {
        sectionTitle: "positions",
        route: "/positions",
        keenthemesIcon: "basket",
        bootstrapIcon: "bi-arrow-right",
        sub: [
          {
            heading: "positions",
            route: "/apps/positions/all",
          },
          {
            heading: "add",
            route: "/apps/positions/add",
          },
        ],
      },
      {
        sectionTitle: "clubs",
        route: "/clubs",
        keenthemesIcon: "calendar-8",
        bootstrapIcon: "bi-arrow-right",
        sub: [
          {
            heading: "clubs",
            route: "/apps/clubs/all",
          },
          {
            heading: "add",
            route: "/apps/clubs/add",
          },
        ],
      },
      {
        sectionTitle: "reels",
        route: "/reels",
        keenthemesIcon: "message-text-2",
        bootstrapIcon: "bi-arrow-right",
        sub: [
          {
            heading: "reels",
            route: "/reels/reels",
          },
        ],
      },
    ],
  },
  {
    heading: "users",
    route: "/users/users",
    keenthemesIcon: "abstract-28",
    bootstrapIcon: "abstract-27",
    sub: [
      {
        heading: "Users",
        route: "/users/users",
      },
    ],
  },
];

export default MainMenuConfig;
