<template>
  <!-- Modern User Profile Layout -->
  <div class="flex flex-col w-full">
    <!-- Profile Card Container -->
    <div v-if="dataToShow" class="w-full mb-10">
      <div class="card shadow-sm rounded-lg overflow-hidden">
        <!-- Profile Header -->
        <div
          class="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white"
        >
          <div class="flex items-center space-x-4">
            <div class="flex-shrink-0">
              <div
                class="rounded-full border-4 border-white overflow-hidden w-24 h-24"
              >
                <img
                  :src="'/media/temp.webp'"
                  alt="Profile image"
                  class="w-full h-full object-cover"
                />
              </div>
            </div>
            <div>
              <p class="text-blue-100">
                •
                {{ dataToShow.sport?.name[locale] || "Sport not specified" }}
              </p>
            </div>
          </div>
        </div>

        <!-- Profile Details -->
        <div class="p-6">
          <!-- Details Toggle Button -->
          <div class="flex items-center justify-between border-b pb-3 mb-6">
            <h3 class="text-lg font-semibold text-gray-800">
              {{ $t("details") }}
            </h3>
            <button
              @click="toggleDetails"
              class="text-blue-600 hover:text-blue-800 transition-colors flex items-center"
            >
              <span class="mr-2">{{
                isDetailsOpen ? $t("hide") : $t("show")
              }}</span>
              <KTIcon
                icon-name="down"
                icon-class="h-5 w-5 transition-transform duration-300"
                :class="{ 'rotate-180': isDetailsOpen }"
              />
            </button>
          </div>

          <!-- Collapsible Details Content -->
          <div v-show="isDetailsOpen" class="transition-all mb-8 duration-300">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <!-- Profile Detail Item -->
              <div class="profile-detail-item">
                <div class="text-sm text-gray-500">{{ $t("account_id") }}</div>
                <div class="font-medium">ID-{{ dataToShow.id }}</div>
              </div>

              <div class="profile-detail-item">
                <div class="text-sm text-gray-500">
                  {{ $t("reelable_type") }}
                </div>
                <div class="font-medium">
                  {{ dataToShow.reelable_type || $t("not_provided") }}
                </div>
              </div>

              <div class="profile-detail-item">
                <div class="text-sm text-gray-500">{{ $t("video_url") }}</div>
                <div class="font-medium">
                  {{ dataToShow.video_url || $t("not_provided") }}
                </div>
              </div>

              <div class="profile-detail-item">
                <div class="text-sm text-gray-500">
                  {{ $t("description") }}
                </div>
                <div class="font-medium">
                  {{ dataToShow.description }}
                </div>
              </div>

              <div class="profile-detail-item">
                <div class="text-sm text-gray-500">{{ $t("likes_count") }}</div>
                <div class="font-medium">
                  {{ dataToShow.likes_count }}
                </div>
              </div>

              <div class="profile-detail-item">
                <div class="text-sm text-gray-500">
                  {{ $t("comments_count") }}
                </div>
                <div class="font-medium">
                  {{ dataToShow.comments_count }}
                </div>
              </div>
              <div class="profile-detail-item">
                <div class="text-sm text-gray-500">
                  {{ $t("views_count") }}
                </div>
                <div class="font-medium">
                  {{ dataToShow.views_count }}
                </div>
              </div>
              <div class="profile-detail-item">
                <div class="text-sm text-gray-500">
                  {{ $t("created_at") }}
                </div>
                <div class="font-medium">
                  {{ dataToShow.created_at }}
                </div>
              </div>
              <div class="profile-detail-item">
                <div class="text-sm text-gray-500">
                  {{ $t("reelable_user") }}
                </div>
                <div class="font-medium">
                  {{ dataToShow.reelable.username }}
                </div>
              </div>

              <div class="profile-detail-item">
                <div class="text-sm text-gray-500">
                  {{ $t("shares_count") }}
                </div>
                <div class="font-medium">
                  {{ dataToShow.shares_count }}
                </div>
              </div>
              <div class="profile-detail-item">
                <div class="text-sm text-gray-500">
                  {{ $t("sport") }}
                </div>
                <div class="font-medium">
                  {{ dataToShow.sport.name[locale] }}
                </div>
              </div>
              <div class="profile-detail-item">
                <div class="text-sm text-gray-500">
                  {{ $t("sport_status") }}
                </div>
                <div class="font-medium">
                  {{ dataToShow.sport.status }}
                </div>
              </div>
            </div>
          </div>
          <hls-player
            :src="
              dataToShow?.hls_url
                ? dataToShow.hls_url
                : `https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8`
            "
          />
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-else-if="isLoading" class="flex justify-center items-center py-20">
      <div
        class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"
      ></div>
    </div>

    <!-- Error State -->
    <div v-else class="text-center py-10">
      <div class="text-red-500 mb-4">
        <i class="bi bi-exclamation-circle text-4xl"></i>
      </div>
      <h3 class="text-lg font-medium">{{ $t("error_loading_data") }}</h3>
      <button @click="fetching" class="mt-4 text-blue-600 hover:underline">
        {{ $t("try_again") }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import { useFetch } from "@vueuse/core";
import { useRoute } from "vue-router";
import { ref, watch } from "vue";
import HlsPlayer from "@/components/HlsPlayer.vue";

const route = useRoute();
const { locale } = useI18n();

// Reactive state variables
const dataToShow = ref(null);
const isDetailsOpen = ref(true);
const isLoading = ref(true);

// Toggle details visibility with smooth animation
const toggleDetails = () => {
  isDetailsOpen.value = !isDetailsOpen.value;
};

// Fetch user data from API
const fetching = async () => {
  isLoading.value = true;

  try {
    const { data, error } = await useFetch(
      `${import.meta.env.VITE_APP_API_URL_MEGATRON}/reels/${route.params.id}`,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    ).json();

    if (error.value) throw new Error("API error");

    dataToShow.value = data.value.data;
  } catch (error) {
    console.error("Error fetching user data:", error);
    dataToShow.value = null;
  } finally {
    isLoading.value = false;
  }
};

// Initial data fetch
fetching();

// Re-fetch when language changes
watch(locale, fetching);
</script>

<style scoped>
/* Animation keyframes */
@keyframes fadeIn {
  0% {
    opacity: 0;
    transform: translateY(10px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

.fade-in {
  animation: fadeIn 0.3s ease-in-out;
}

.btn {
  padding: 12px 24px;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  position: relative;
  overflow: hidden;
}

/* Gradient animation */
.btn::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    45deg,
    transparent 50%,
    rgba(255, 255, 255, 0.2) 50%
  );
  background-size: 200% 200%;
  transition: background-position 0.5s ease;
  z-index: 1;
  border-radius: 12px;
}

.btn:hover::before {
  background-position: -100% -100%;
}

/* Accept button */
.btn-accept {
  background: linear-gradient(135deg, #4caf50, #81c784);
  color: white;
  box-shadow: 0 4px 6px rgba(76, 175, 80, 0.2);
  position: relative;
  z-index: 2;
}

.btn-accept:hover {
  background: linear-gradient(135deg, #81c784, #4caf50);
  box-shadow: 0 6px 12px rgba(76, 175, 80, 0.3);
  transform: translateY(-2px);
}

.btn-accept:active {
  transform: translateY(0);
  box-shadow: 0 4px 6px rgba(76, 175, 80, 0.2);
}

/* Reject button */
.btn-reject {
  background: linear-gradient(135deg, #f44336, #e57373);
  color: white;
  box-shadow: 0 4px 6px rgba(244, 67, 54, 0.2);
  position: relative;
  z-index: 2;
}

.btn-reject:hover {
  background: linear-gradient(135deg, #e57373, #f44336);
  box-shadow: 0 6px 12px rgba(244, 67, 54, 0.3);
  transform: translateY(-2px);
}

.btn-reject:active {
  transform: translateY(0);
  box-shadow: 0 4px 6px rgba(244, 67, 54, 0.2);
}

/* Icon styles */
.btn i {
  font-size: 16px;
  transition:
    transform 0.3s ease,
    color 0.3s ease;
  color: white; /* Set icon color to white */
  text-shadow: 0 0 8px rgba(255, 255, 255, 0.5); /* Add a subtle glow */
}

/* Icon animation on hover */
.btn:hover i {
  transform: scale(1.2);
  text-shadow: 0 0 12px rgba(255, 255, 255, 0.8); /* Increase glow on hover */
}
</style>
