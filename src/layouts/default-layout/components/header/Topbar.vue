<template>
  <!--begin::Toolbar wrapper-->
  <div class="d-flex align-items-center flex-shrink-0">
    <div
      class="btn btn-icon btn-custom btn-icon-muted btn-active-light btn-active-color-primary w-35px h-35px"
      data-kt-menu-trigger="{default: 'click', lg: 'hover'}"
      data-kt-menu-attach="parent"
      data-kt-menu-placement="bottom-end"
      id="kt_menu_item_wow"
    >
      <KTIcon icon-name="notification-status" icon-class="fs-2" />
    </div>
    <KTNotificationMenu />
    <div class="d-flex align-items-center ms-3 ms-lg-4">
      <!--begin::Menu toggle-->
      <a
        href="#"
        class="btn btn-icon btn-color-gray-700 btn-active-color-primary btn-outline w-40px h-40px"
        data-kt-menu-trigger="{default:'click', lg: 'hover'}"
        data-kt-menu-attach="parent"
        data-kt-menu-placement="bottom-end"
      >
        <KTIcon
          icon-name="night-day"
          icon-class="theme-light-show fs-2 fs-md-1"
        />
        <KTIcon icon-name="moon" icon-class="theme-dark-show fs-2 fs-md-1" />
      </a>
      <!--begin::Menu toggle-->
      <KTThemeModeSwitcher></KTThemeModeSwitcher>
    </div>
    <!--end::Theme mode-->

    <div class="align-items-center ms-3 ms-lg-4 d-xxl-none lg:hidden flex">
      <button
        class="btn btn-icon btn-color-gray-700 btn-active-color-primary btn-outline w-40px h-40px2"
        id="kt_aside_toggle"
      >
        <KTIcon icon-name="setting-2" icon-class="fs-1" />
      </button>
    </div>
  </div>
  <!--end::Toolbar wrapper-->
</template>

<script lang="ts">
import { getAssetPath } from "@/core/helpers/assets";
import { defineComponent } from "vue";
import KTSearch from "@/layouts/default-layout/components/search/Search.vue";
import KTNotificationMenu from "@/layouts/default-layout/components/menus/NotificationsMenu.vue";
import KTThemeModeSwitcher from "@/layouts/default-layout/components/theme-mode/ThemeModeSwitcher.vue";

export default defineComponent({
  name: "layout-topbar",
  components: {
    KTSearch,
    KTThemeModeSwitcher,
    KTNotificationMenu,
  },
  setup() {
    return {
      getAssetPath,
    };
  },
});
</script>
