<template>
  <!--begin::Mixed Widget 14-->
  <div
    :class="widgetClasses"
    class="card theme-dark-bg-body"
    :style="`background-color: ${widgetColor}`"
  >
    <!--begin::Body-->
    <div class="card-body d-flex flex-column">
      <!--begin::Wrapper-->
      <div class="d-flex flex-column mb-7">
        <!--begin::Title-->
        <a href="#" class="text-gray-900 text-hover-primary fw-bold fs-3">{{
          $t("Summary")
        }}</a>
        <!--end::Title-->
      </div>
      <!--end::Wrapper-->

      <!--begin::Row-->
      <div class="row g-0">
        <!--begin::Col-->
        <div class="col-6">
          <div class="d-flex align-items-center mb-9 me-2">
            <!--begin::Symbol-->
            <div class="symbol symbol-40px me-3">
              <div class="symbol-label bg-body bg-opacity-50">
                <KTIcon
                  icon-name="abstract-42"
                  icon-class="fs-1 text-gray-900"
                />
              </div>
            </div>
            <!--end::Symbol-->

            <!--begin::Title-->
            <div>
              <div class="fs-5 fw-bold lh-1">
                {{ formatNumber(Number(data.usersCount)) }}
              </div>
              <div class="fs-7 text-gray-600 fw-semibold">
                {{ $t("usersCount") }}
              </div>
            </div>
            <!--end::Title-->
          </div>
        </div>
        <!--end::Col-->

        <!--begin::Col-->
        <div class="col-6">
          <div class="d-flex align-items-center mb-9 ms-2">
            <!--begin::Symbol-->
            <div class="symbol symbol-40px me-3">
              <div class="symbol-label bg-body bg-opacity-50">
                <KTIcon
                  icon-name="abstract-45"
                  icon-class="fs-1 text-gray-900"
                />
              </div>
            </div>
            <!--end::Symbol-->

            <!--begin::Title-->
            <div>
              <div class="fs-5 fw-bold lh-1">
                {{ formatNumber(Number(data.sportsCount)) }}
              </div>
              <div class="fs-7 text-gray-600 fw-semibold">
                {{ $t("sportsCount") }}
              </div>
            </div>
            <!--end::Title-->
          </div>
        </div>
        <!--end::Col-->

        <!--begin::Col-->
        <div class="col-6">
          <div class="d-flex align-items-center me-2">
            <!--begin::Symbol-->
            <div class="symbol symbol-40px me-3">
              <div class="symbol-label bg-body bg-opacity-50">
                <KTIcon
                  icon-name="abstract-21"
                  icon-class="fs-1 text-gray-900"
                />
              </div>
            </div>
            <!--end::Symbol-->

            <!--begin::Title-->
            <div>
              <div class="fs-5 fw-bold lh-1">
                {{ formatNumber(Number(data.clubsCount)) }}
              </div>
              <div class="fs-7 text-gray-600 fw-semibold">
                {{ $t("clubsCount") }}
              </div>
            </div>
            <!--end::Title-->
          </div>
        </div>
        <!--end::Col-->

        <!--begin::Col-->
        <div class="col-6">
          <div class="d-flex align-items-center ms-2">
            <!--begin::Symbol-->
            <div class="symbol symbol-40px me-3">
              <div class="symbol-label bg-body bg-opacity-50">
                <KTIcon
                  icon-name="abstract-44"
                  icon-class="fs-1 text-gray-900"
                />
              </div>
            </div>
            <!--end::Symbol-->

            <!--begin::Title-->
            <div>
              <div class="fs-5 fw-bold lh-1">
                {{ formatNumber(Number(data.positionsCount)) }}
              </div>
              <div class="fs-7 text-gray-600 fw-semibold">
                {{ $t("positionsCount") }}
              </div>
            </div>
            <!--end::Title-->
          </div>
        </div>
        <!--end::Col-->
      </div>
      <!--end::Row-->
    </div>
  </div>
  <!--end::Mixed Widget 14-->
</template>

<script setup>
const props = defineProps({
  widgetClasses: String,
  widgetColor: String,
  data: Object,
});
function formatNumber(num) {
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  } else if (num >= 1_000) {
    return (num / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
  } else {
    return num.toString();
  }
}
</script>
