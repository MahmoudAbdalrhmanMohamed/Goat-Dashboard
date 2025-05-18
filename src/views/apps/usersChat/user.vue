<template>
  <!--begin::Layout-->
  <div class="flex flex-col">
    <!--begin::Sidebar-->
    <div v-if="dataToShow" class="flex-column flex-lg-row-auto w-full mb-10">
      <!--begin::Card-->
      <div class="card mb-5 mb-xl-8">
        <!--begin::Card body-->
        <div class="card-body pt-15">
          <!--begin::Summary-->
          <div class="d-flex flex-center flex-column mb-5">
            <!--begin::Avatar-->
            <div class="symbol symbol-100px symbol-circle mb-7">
              <img
                :src="'/media/temp.webp'"
                alt="image"
                class="rounded-full w-[100px] h-[100px]"
              />
            </div>
            <!--end::Avatar-->

            <!--begin::Name-->
            <a
              href="#"
              class="fs-3 text-gray-800 text-hover-primary fw-bold mb-1"
            >
              {{ dataToShow.username }}
            </a>
          </div>
          <!--end::Summary-->

          <!--begin::Details toggle-->
          <div class="d-flex flex-stack fs-4 py-3">
            <div
              class="fw-bold rotate collapsible"
              role="button"
              @click="toggleDetails"
            >
              {{ $t("details") }}
              <span class="ms-2" :class="{ 'rotate-180': isDetailsOpen }">
                <KTIcon icon-name="down" icon-class="fs-3" />
              </span>
            </div>
          </div>
          <!--end::Details toggle-->

          <!--begin::Details content-->
          <div v-if="isDetailsOpen" id="kt_comic_user_details">
            <div class="py-5 fs-6">
              <!--begin::Badge-->

              <!--end::Badge-->

              <div class="fw-bold mt-5">{{ $t("account_id") }}</div>
              <div class="text-gray-600">ID-{{ dataToShow.id }}</div>

              <div class="fw-bold mt-5">{{ $t("phone") }}</div>
              <div class="text-gray-600">
                {{ dataToShow?.phone || $t("noData") }}
              </div>

              <div class="fw-bold mt-5">{{ $t("birthday") }}</div>
              <div class="text-gray-600">
                {{ dataToShow?.birthday || $t("noData") }}
              </div>

              <div class="fw-bold mt-5">{{ $t("current_team") }}</div>
              <div class="text-gray-600">
                {{ dataToShow?.current_team || $t("noData") }}
              </div>
              <div class="fw-bold mt-5">{{ $t("position") }}</div>
              <div class="text-gray-600">
                {{ dataToShow?.position?.name || $t("noData") }}
              </div>
              <div class="fw-bold mt-5">{{ $t("sport") }}</div>
              <div class="text-gray-600">
                {{ dataToShow?.position?.sport?.name || $t("noData") }}
              </div>
              <div class="fw-bold mt-5">{{ $t("email") }}</div>
              <div class="text-gray-600">
                {{ dataToShow?.email || $t("noData") }}
              </div>
            </div>
          </div>
        </div>
        <!--end::Card body-->
      </div>
      <div v-if="dataToShow" class="flex-lg-row-fluid">
        <ul class="nav nav-tabs nav-line-tabs nav-line-tabs-2x mb-5 fs-6">
          <li class="nav-item">
            <a
              class="nav-link active"
              data-bs-toggle="tab"
              href="#kt_club_followers_tab"
              >{{ $t("followers") }}</a
            >
          </li>
          <li class="nav-item">
            <a
              class="nav-link"
              data-bs-toggle="tab"
              href="#kt_club_videos_tab"
              >{{ $t("Videos") }}</a
            >
          </li>
        </ul>

        <div class="tab-content" id="myTabContent">
          <!--begin::Followers Tab-->
          <div
            class="tab-pane fade show active"
            id="kt_club_followers_tab"
            role="tabpanel"
          >
            <!-- :club-id="dataToShow.id" -->
            <Followers />
          </div>
          <div class="tab-pane fade" id="kt_club_videos_tab" role="tabpanel">
            <Videos />
          </div>
        </div>
      </div>

      <!--end::Card-->
    </div>
  </div>
</template>

<script setup>
import Followers from "@/components/cards/FollowersUsers.vue";
import Videos from "@/components/cards/VideosUsers.vue";

import { useI18n } from "vue-i18n";
// Reactive state for collapsible details
const isDetailsOpen = ref(true);

// Toggle details visibility
const toggleDetails = () => {
  isDetailsOpen.value = !isDetailsOpen.value;
};

import { useFetch } from "@vueuse/core";
import { useRoute } from "vue-router";
import { ref, watch } from "vue";
const route = useRoute();

const { locale } = useI18n();
const dataToShow = ref();

// Fetch customers
const fetching = async () => {
  try {
    const { data } = await useFetch(
      `${import.meta.env.VITE_APP_API_URL_MEGATRON}/users/${route.params.id}`,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    ).json();
    dataToShow.value = data?.value?.data || {}; // Fallback to an empty object
  } catch (error) {
    console.error("Error fetching data:", error);
    dataToShow.value = null; // Set to null on error to avoid further issues
  }
};

fetching();

watch(locale, fetching);
</script>

<style scoped>
/* Club logo styling */
.symbol img {
  object-fit: cover;
  border: 3px solid #f5f5f5;
}

/* Details section animation */
.collapsible {
  transition: all 0.3s ease;
}

.rotate-180 {
  transform: rotate(180deg);
}

/* Badge styling */
.badge-light-success {
  background-color: #e8fff3;
  color: #50cd89;
}

.badge-light-danger {
  background-color: #fff5f8;
  color: #f1416c;
}

/* Tab styling */
.nav-link {
  padding: 0.75rem 1.5rem;
  font-weight: 600;
  color: #5e6278;
  border-bottom: 3px solid transparent;
  transition: all 0.3s ease;
}

.nav-link:hover,
.nav-link.active {
  color: #009ef7;
  border-bottom-color: #009ef7;
}

/* Loading spinner */
.loader {
  width: 48px;
  height: 48px;
  border: 5px solid #f3f3f3;
  border-top: 5px solid #009ef7;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>
