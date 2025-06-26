<template>
  <!--begin::Layout-->
  <div class="flex flex-col">
    <!--begin::Sidebar-->
    <div v-if="clubData" class="flex-column flex-lg-row-auto w-full mb-10">
      <!--begin::Card-->
      <div class="card mb-5 mb-xl-8">
        <!--begin::Card body-->
        <div class="card-body pt-15">
          <!--begin::Summary-->
          <div class="d-flex flex-center flex-column mb-5">
            <!--begin::Avatar-->
            <div class="symbol symbol-100px symbol-circle mb-7">
              <img
                :src="clubData.logo || '/media/avatars/blank.png'"
                alt="Club Logo"
                @error="clubData.logo = '/media/avatars/blank.png'"
                class="rounded-full w-[100px] h-[100px]"
              />
            </div>
            <!--end::Avatar-->

            <!--begin::Name-->
            <a
              href="#"
              class="fs-3 text-gray-800 text-hover-primary fw-bold mb-1"
            >
              {{ clubData.name }}
            </a>
            <!--end::Name-->

            <!--begin::Location-->
            <div class="text-muted fs-6 mb-3">
              <KTIcon icon-name="location" icon-class="fs-4 me-1" />
              {{ clubData.location }}
            </div>
            <!--end::Location-->

            <!--begin::Status-->
            <span
              :class="`badge badge-light-${clubData.status === 'active' ? 'success' : 'danger'}`"
            >
              {{ clubData.status }}
            </span>
            <!--end::Status-->
          </div>
          <!--end::Summary-->

          <!--begin::Details toggle-->
          <div class="d-flex flex-stack fs-4 py-3">
            <div
              class="fw-bold rotate collapsible"
              role="button"
              @click="toggleDetails"
            >
              {{ $t("clubDetails") }}
              <span class="ms-2" :class="{ 'rotate-180': isDetailsOpen }">
                <KTIcon icon-name="down" icon-class="fs-3" />
              </span>
            </div>
          </div>
          <!--end::Details toggle-->

          <!--begin::Details content-->
          <div v-if="isDetailsOpen" id="kt_club_details">
            <div class="py-5 fs-6">
              <!--begin::Info Items-->
              <div class="d-flex flex-column gap-5">
                <!-- <div>
                  <div class="fw-bold">{{ $t("established") }}</div>
                  <div class="text-gray-600">
                    {{ formatDate(clubData.established_date) }}
                  </div>
                </div> -->
                <div>
                  <div class="fw-bold">{{ $t("email") }}</div>
                  <div class="text-gray-600">
                    {{ clubData.email }}
                  </div>
                </div>
                <div>
                  <div class="fw-bold">{{ $t("verified_is") }}</div>
                  <div class="text-gray-600">
                    {{ clubData.verified_is ? $t('verified') : $t('notVerified') }}
                  </div>
                </div>

                <!-- <div>
                  <div class="fw-bold">{{ $t("membersCount") }}</div>
                  <div class="text-gray-600">
                    {{ clubData.members_count || 0 }}
                  </div>
                </div> -->

                <div>
                  <div class="fw-bold">{{ $t("facilities") }}</div>
                  <div class="text-gray-600">
                    {{ clubData.facilities || $t("noFacilities") }}
                  </div>
                </div>

                <div>
                  <div class="fw-bold">{{ $t("description") }}</div>
                  <div class="text-gray-600">
                    {{ clubData.description }}
                  </div>
                </div>
              </div>
              <!--end::Info Items-->
            </div>
          </div>
          <!--end::Details content-->
        </div>
        <!--end::Card body-->
      </div>
      <!--end::Card-->
    </div>
    <!--end::Sidebar-->

    <!-- Loading state -->
    <div v-else class="w-full h-screen grid place-items-center">
      <span class="loader"></span>
    </div>

    <!--begin::Main Content-->
    <div v-if="clubData" class="flex-lg-row-fluid">
      <!--begin::Tabs-->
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
          <a class="nav-link" data-bs-toggle="tab" href="#kt_club_videos_tab">{{
            $t("reels")
          }}</a>
        </li>
        <li class="nav-item">
          <a
            class="nav-link"
            data-bs-toggle="tab"
            href="#kt_club_coaches_tab"
            >{{ $t("coaches") }}</a
          >
        </li>
        <li class="nav-item">
          <a
            class="nav-link"
            data-bs-toggle="tab"
            href="#kt_club_editors_tab"
            >{{ $t("editors") }}</a
          >
        </li>
        <li class="nav-item">
          <a
            class="nav-link"
            data-bs-toggle="tab"
            href="#kt_club_poistions_tab"
            >{{ $t("sports") }}</a
          >
        </li>
        <li class="nav-item">
          <a
            class="nav-link"
            data-bs-toggle="tab"
            href="#kt_club_videos_tabV2"
            >{{ $t("videos") }}</a
          >
        </li>
      </ul>
      <!--end::Tabs-->

      <!--begin::Tab Content-->
      <div class="tab-content" id="myTabContent">
        <!--begin::Followers Tab-->
        <div
          class="tab-pane fade show active"
          id="kt_club_followers_tab"
          role="tabpanel"
        >
          <Followers :club-id="clubData.id" />
        </div>
        <!--end::Followers Tab-->

        <!--begin::Videos Tab-->
        <div class="tab-pane fade" id="kt_club_videos_tab" role="tabpanel">
          <Videos :club-id="clubData.id" />
        </div>
        <!--end::Videos Tab-->

        <!--begin::Coaches Tab-->
        <div class="tab-pane fade" id="kt_club_coaches_tab" role="tabpanel">
          <Coaches :club-id="clubData.id" />
        </div>
        <div class="tab-pane fade" id="kt_club_editors_tab" role="tabpanel">
          <Editors :club-id="clubData.id" />
        </div>
        <div class="tab-pane fade" id="kt_club_poistions_tab" role="tabpanel">
          <Poistions :club-id="clubData.id" />
        </div>
        <div class="tab-pane fade" id="kt_club_videos_tabV2" role="tabpanel">
          <VideosV2 :club-id="clubData.id" />
        </div>

        <!--end::Coaches Tab-->
      </div>
      <!--end::Tab Content-->
    </div>
    <!--end::Main Content-->
  </div>
  <!--end::Layout-->
</template>

<script setup>
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import Videos from "@/components/cards/Videos.vue";
import VideosV2 from "@/components/cards/VideosV2.vue";
import Followers from "@/components/cards/Followers.vue";
import Coaches from "@/components/cards/Coaches.vue";
import Editors from "@/components/cards/Editors.vue";
import Poistions from "@/components/cards/Poistions.vue";
import KTIcon from "@/core/helpers/kt-icon/KTIcon.vue";

const { t, locale } = useI18n();
const route = useRoute();

// Reactive state
const isDetailsOpen = ref(true);
const clubData = ref(null);
const loading = ref(false);

// Toggle details visibility
const toggleDetails = () => {
  isDetailsOpen.value = !isDetailsOpen.value;
};

// Format date
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString(locale.value);
};

// Fetch club data
const fetchClubData = async () => {
  try {
    loading.value = true;

    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}`,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );

    if (!response.ok) {
      throw new Error(t("failedToLoadClubData"));
    }

    const data = await response.json();
    clubData.value = data.data;
  } catch (error) {
    console.error("Error fetching club data:", error);
    // Show error message to user
  } finally {
    loading.value = false;
  }
};

// Fetch initial data
fetchClubData();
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
