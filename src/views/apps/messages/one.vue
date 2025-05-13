<template>
  <!--begin::Layout-->
  <div class="flex flex-col">
    <!--begin::Sidebar-->
    <div v-if="dataToShow" class="flex-column flex-lg-row-auto w-full mb-10">
      <h1 class="text-4xl text-center">{{ dataToShow.month }}</h1>
      <div
        class="grid mt-8 grid-cols-1 sm:grid-cols-2 gap-5 xl:gap-10 mb-5 xl:mb-10"
      >
        <Widget11V2
          :usersCount="dataToShow.user.username"
          :description="$t('username')"
          bgColor="#1f6f78"
          className="h-full pb-24"
          tanslated="translated"
        />
        <Widget11
          :usersCount="dataToShow.last_message.message"
          :description="$t('last_message')"
          tanslated="translated"
          bgColor="#430f58"
          className="h-full pb-24"
        />
        <!-- Card 3 -->
        <Widget1
          :usersCount="dataToShow.last_message.sender_type"
          :description="$t('sender_type')"
          bgColor="#F1416C"
          :bgImage="getAssetPath('media/patterns/vector-1.png')"
          className="h-full pb-24"
        />
        <!-- Card 4 -->
        <!-- <Widget111
          :usersCount="dataToShow.status"
          :description="$t('status')"
          className="h-full pb-24"
        />
        <Widget112
          :usersCount="dataToShow.created_at"
          :description="$t('created_at')"
          className="h-full pb-24"
        /> -->
      </div>
      <div class="card">
        <div class="card-body">
          <div class="">{{ $t("chat") }}</div>

          <div class="app-navbar-item mt-2">
            <!--begin::Menu wrapper-->
            <div
              class="btn btn-icon btn-custom btn-icon-muted btn-active-light btn-active-color-primary w-35px h-35px position-relative"
              id="kt_drawer_chat_toggle"
            >
              <KTIcon icon-name="message-text-2" icon-class="fs-2" />
              <span
                class="bullet bullet-dot bg-success h-6px w-6px position-absolute translate-middle top-0 start-50 animation-blink"
              ></span>
            </div>
            <!--end::Menu wrapper-->
          </div>
        </div>
      </div>
    </div>

    <!--begin::Main Content-->
    <div v-else class="w-full h-screen grid place-items-center">
      <span class="loader"></span>
    </div>
  </div>
  <KTMessengerDrawer />
</template>

<script setup>
import KTMessengerDrawer from "@/layouts/default-layout/components/extras/MessengerDrawer.vue";
import { getAssetPath } from "@/core/helpers/assets";
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import Swal from "sweetalert2";
import { useRoute, useRouter } from "vue-router";
import Widget11V2 from "@/components/dashboard-default-widgets/Widget1Progress2.vue";
import Widget1 from "@/components/dashboard-default-widgets/Widget1 copy.vue";
import Widget111 from "@/components/dashboard-default-widgets/Widget111.vue";
import Widget112 from "@/components/dashboard-default-widgets/Widget112.vue";
import Widget11 from "@/components/dashboard-default-widgets/Widget1Progress.vue";

const router = useRouter();

const { locale } = useI18n();

// Reactive state for collapsible details
const isDetailsOpen = ref(true);

// Toggle details visibility
const toggleDetails = () => {
  isDetailsOpen.value = !isDetailsOpen.value;
};
const dataToShow = ref();

const route = useRoute();

// Fetch data from API
const fetchData = async () => {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/conversations/${route.params.id}`,
      {
        headers: {
          "X-localization": locale.value, // or use locale.value if you have i18n setup
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );

    if (!response.ok) {
      throw new Error("Failed to fetch data");
    }

    const result = await response.json();
    if (result.status && result.data) {
      dataToShow.value = result.data;
    }
  } catch (error) {
    console.error("Error fetching data:", error);
  }
};

//test
fetchData();
</script>

<style scoped>
/* Base button styles */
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

/* Pulse animation for icons */
@keyframes pulse {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
  100% {
    transform: scale(1);
  }
}

.pulse-icon {
  animation: pulse 1.5s infinite;
}
</style>
