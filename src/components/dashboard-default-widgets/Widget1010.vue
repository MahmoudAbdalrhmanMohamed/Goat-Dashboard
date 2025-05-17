<template>
  <div
    :class="widgetClasses"
    class="card theme-dark-bg-body"
    :style="`background-color: ${widgetColor}`"
  >
    <!--begin::Header-->
    <div class="card-header pt-7">
      <!--begin::Title-->
      <h3 class="card-title align-items-start flex-column">
        <span class="card-label fw-bold text-gray-600 light:text-black">{{
          $t("Number Of New users")
        }}</span>
      </h3>
    </div>
    <div class="card-body pt-6">
      <!--begin::Table container-->
      <div class="table-responsive">
        <!--begin::Table-->
        <table class="table table-row-dashed align-middle gs-0 gy-3 my-0">
          <!--begin::Table head-->
          <thead>
            <tr class="text-gray-500 light:text-black border-bottom-0">
              <th
                class="p-0 pb-3 min-w-175px px-6"
                :class="locale === 'en' ? 'text-start' : 'text-end'"
              >
                {{ $t("username") }}
              </th>
              <th
                class="p-0 pb-3 min-w-100px"
                :class="locale === 'en' ? 'text-start' : 'text-end'"
              >
                {{ $t("phone") }}
              </th>
              <th class="p-0 pb-3 min-w-100px">
                {{ $t("birthday") }}
              </th>
              <th class="p-0 pb-3 min-w-100px">
                {{ $t("current_team") }}
              </th>
              <th class="p-0 pb-3 min-w-100px">
                {{ $t("position") }}
              </th>
              <th class="p-0 pb-3 min-w-100px">
                {{ $t("sport") }}
              </th>

              <th class="p-0 pb-3 w-50px text-end">{{ $t("view") }}</th>
            </tr>
          </thead>

          <tbody>
            <template v-if="props.usersLatest.length">
              <template v-for="row in props.usersLatest" :key="row.id">
                <tr>
                  <td>
                    <div class="d-flex align-items-center">
                      <div class="d-flex justify-content-start flex-column">
                        <router-link
                          :to="`/users/one/${row.id}`"
                          class="text-gray-600 light:text-black mb-1"
                          >{{ row.username }}</router-link
                        >
                      </div>
                    </div>
                  </td>

                  <td class="px-0">
                    <span
                      :class="[
                        `badge py-3 fs-7 truncate`,
                        locale === 'en' ? '' : 'text-end',
                      ]"
                      >{{ row.phone }}</span
                    >
                  </td>
                  <td class="px-0">
                    <span
                      class="text-gray-600 light:text-black fw-bold fs-6 truncate"
                      :class="locale === 'en' ? '' : 'text-end'"
                    >
                      {{ format(row.birthday, "dd-MM-yyyy") }}
                    </span>
                  </td>

                  <td class="px-0">
                    <span
                      :class="[
                        `badge py-3 fs-7 truncate`,
                        locale === 'en' ? '' : 'text-end',
                      ]"
                      >{{ row?.current_team }}</span
                    >
                  </td>
                  <td class="p-0">
                    <span
                      :class="[
                        `badge py-3 fs-7 truncate`,
                        locale === 'en' ? '' : 'text-end',
                      ]"
                      >{{ row?.position?.name || $t("noData") }}</span
                    >
                  </td>
                  <td class="p-0">
                    <span
                      :class="[
                        `badge py-3 fs-7 truncate`,
                        locale === 'en' ? '' : 'text-end',
                      ]"
                    >
                      {{ row?.position?.sport?.name || $t("noData") }}</span
                    >
                  </td>

                  <td class="text-end">
                    <router-link
                      :to="`/users/one/${row.id}`"
                      class="btn btn-sm btn-icon btn-bg-light btn-active-color-primary w-30px h-30px"
                    >
                      <KTIcon
                        icon-name="black-right"
                        icon-class="fs-5 text-gray-700"
                      />
                    </router-link>
                  </td>
                </tr>
              </template>
            </template>
            <template v-else class="w-full h-full">
              {{ $t("noData") }}
            </template>
          </tbody>
          <!--end::Table body-->
        </table>
      </div>
      <!--end::Table-->
    </div>
    <!--end: Card Body-->
  </div>
</template>
<script setup>
import { getAssetPath } from "@/core/helpers/assets";
import { useI18n } from "vue-i18n";
const { locale } = useI18n();
import { format } from "date-fns";

const props = defineProps({
  widgetClasses: { type: String, required: false },
  widgetColor: { type: String, required: false },
  usersLatest: { required: false },
});
</script>
