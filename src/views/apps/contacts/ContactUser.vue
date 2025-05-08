<template>
  <!--begin::Layout-->
  <div class="flex flex-col">
    <!--begin::Sidebar-->
    <div v-if="dataToShow" class="flex-column flex-lg-row-auto w-full mb-10">
      <!--begin::Card-->
      <div class="card mb-5 mb-xl-8">
        <!--begin::Card body-->
        <div class="card-body pt-15">
          <!--begin::Actions-->
          <div class="d-flex justify-end mb-5">
            <button
              @click="generatePDF"
              class="btn btn-primary d-flex align-items-center"
            >
              <KTIcon icon-name="file-download" icon-class="fs-2 me-2" />
              {{ $t("download_pdf") }}
            </button>
          </div>
          <!--end::Actions-->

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
              {{ dataToShow.name }}
            </a>
            <!--end::Name-->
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
              <!--begin::Suffix-->
              <div class="fw-bold mt-5">{{ $t("email") }}</div>
              <div class="text-gray-600">{{ dataToShow.email }}</div>
              <!--end::Suffix-->

              <!--begin::Email-->
              <div class="fw-bold mt-5">{{ $t("phone") }}</div>
              <div class="text-gray-600">{{ dataToShow.phone }}</div>
              <!--end::Email-->

              <!--begin::Phone-->
              <div class="fw-bold mt-5">{{ $t("company") }}</div>
              <div class="text-gray-600">{{ dataToShow.company }}</div>
              <!--end::Phone-->
              <!--begin::Phone-->
              <div class="fw-bold mt-5">{{ $t("city") }}</div>
              <div class="text-gray-600">{{ dataToShow.city }}</div>
              <!--end::Phone-->
              <!--begin::Phone-->
              <div class="fw-bold mt-5">{{ $t("message") }}</div>
              <div class="text-gray-600">{{ dataToShow.message }}</div>
              <!--end::Phone-->
            </div>
          </div>
        </div>
        <!--end::Card body-->
      </div>
      <!--end::Card-->
    </div>

    <!--begin::Loading State-->
    <div v-else class="w-full h-screen grid place-items-center">
      <span class="loader"></span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import Swal from "sweetalert2";
import { useRoute } from "vue-router";
import html2pdf from "html2pdf.js";
import logo from "/logo.webp";

const { locale, t } = useI18n();
const route = useRoute();

// Reactive state
const isDetailsOpen = ref(true);
const dataToShow = ref(null);
const loading = ref(false);

// Toggle details visibility
const toggleDetails = () => {
  isDetailsOpen.value = !isDetailsOpen.value;
};

// Fetch data from the backend
const fetchData = async () => {
  try {
    loading.value = true;
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/contacts/${route.params.id}`,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );

    if (!response.ok) {
      throw new Error("Failed to fetch data");
    }

    const data = await response.json();
    if (data.status && data.data) {
      dataToShow.value = data.data;
    } else {
      throw new Error("Invalid data format");
    }
  } catch (error) {
    console.error("Error fetching data:", error);
    Swal.fire({
      title: "Error!",
      text: "Failed to fetch contact details. Please try again.",
      icon: "error",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-primary" },
    });
  } finally {
    loading.value = false;
  }
};

// Generate PDF
const generatePDF = () => {
  loading.value = true;

  // Create HTML content for PDF
  const element = document.createElement("div");
  const isRTL = locale.value === "ar";

  element.innerHTML = `
    <div dir="${isRTL ? "ltr" : "ltr"}" style="font-family: 'Arial', sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; color: #333;">
      <!-- Header -->
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #eee; padding-bottom: 15px; margin-bottom: 30px;">
        <div>
          <h1 style="color: #3699FF; margin: 0; font-size: 24px;">${t("contact_details")}</h1>
          <p style="margin: 5px 0 0; color: #666; font-size: 14px;">${new Date().toLocaleDateString()}</p>
        </div>
        <img src="${logo}" style="width: 100px;height: 100px;background-color: #000000;padding:10px;border-radius:50%;" alt="Logo">
      </div>
      
      <!-- Main Content -->
      <div style="margin-bottom: 30px;">
        <div style="text-align: center; margin-bottom: 25px;">
          
         
        </div>
        
        <!-- Details Table -->
        <table style="width: 100%; border-collapse: collapse;">
          <tr style="border-bottom: 1px solid #eee;">
            <td style="padding: 12px 0; font-weight: bold; width: 30%;">${"name"}:</td>
            <td style="padding: 12px 0;">${dataToShow.value.name}</td>
          </tr>
          <tr style="border-bottom: 1px solid #eee;">
            <td style="padding: 12px 0; font-weight: bold; width: 30%;">${"email"}:</td>
            <td style="padding: 12px 0;">${dataToShow.value.email}</td>
          </tr>
          <tr style="border-bottom: 1px solid #eee;">
            <td style="padding: 12px 0; font-weight: bold;">${"phone"}:</td>
            <td style="padding: 12px 0;">${dataToShow.value.phone}</td>
          </tr>
          <tr style="border-bottom: 1px solid #eee;">
            <td style="padding: 12px 0; font-weight: bold;">${"company"}:</td>
            <td style="padding: 12px 0;">${dataToShow.value.company}</td>
          </tr>
          <tr style="border-bottom: 1px solid #eee;">
            <td style="padding: 12px 0; font-weight: bold;">${"city"}:</td>
            <td style="padding: 12px 0;">${dataToShow.value.city}</td>
          </tr>
         
          <tr>
            <td style="padding: 12px 0; font-weight: bold; vertical-align: top;">${"message"}:</td>
            <td style="padding: 12px 0;">${dataToShow.value.message}</td>
          </tr>
        </table>
      </div>
      
      
    </div>
  `;

  /*
   <img src="/media/temp.webp" style="width: 100%; height: 100%; object-fit: cover;" alt="Profile">
   <tr style="border-bottom: 1px solid #eee;">
            <td style="padding: 12px 0; font-weight: bold;">${t("status")}:</td>
            <td style="padding: 12px 0;">
              <span style="background-color: ${getStatusColor(dataToShow.value.status)};color: white; padding: 4px 8px; border-radius: 4px; font-size: 12px;padding-bottom:12px">
                ${dataToShow.value.status}
              </span>
            </td>
          </tr>
          <!-- Footer -->
      <div style="border-top: 1px solid #eee; padding-top: 15px; text-align: center; color: #666; font-size: 12px;">
        <p>${t("generated_by")} ${"Megatron" || "System"} • ${t("confidential")}</p>
      </div>
  */
  // PDF options
  const opt = {
    margin: 10,
    filename: `contact_${dataToShow.value.name}_${new Date().toISOString().split("T")[0]}.pdf`,
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: { scale: 2 },
    jsPDF: {
      unit: "mm",
      format: "a4",
      orientation: "portrait",
      compress: true,
    },
  };

  // Generate PDF
  html2pdf()
    .set(opt)
    .from(element)
    .save()
    .then(() => {
      loading.value = false;
    })
    .catch((error) => {
      console.error("PDF generation error:", error);
      loading.value = false;
      Swal.fire({
        title: t("error"),
        text: t("pdf_generation_failed"),
        icon: "error",
        confirmButtonText: t("ok"),
      });
    });
};

// Helper function to get status color
const getStatusColor = (status) => {
  const statusColors = {
    pending: "#FFC107",
    approved: "#28A745",
    rejected: "#DC3545",
    completed: "#17A2B8",
    new: "#6C757D",
  };
  return statusColors[status] || "#6C757D";
};

// Fetch data on component mount
onMounted(() => {
  fetchData();
});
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

/* PDF Download button specific styles */
.btn-primary {
  background: linear-gradient(135deg, #3699ff, #187de4);
  color: white;
  box-shadow: 0 4px 6px rgba(54, 153, 255, 0.2);
}

.btn-primary:hover {
  background: linear-gradient(135deg, #187de4, #3699ff);
  box-shadow: 0 6px 12px rgba(54, 153, 255, 0.3);
  transform: translateY(-2px);
}

.btn-primary:active {
  transform: translateY(0);
  box-shadow: 0 4px 6px rgba(54, 153, 255, 0.2);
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

/* Icon styles */
.btn i {
  font-size: 16px;
  transition:
    transform 0.3s ease,
    color 0.3s ease;
  color: white;
  text-shadow: 0 0 8px rgba(255, 255, 255, 0.5);
}

.btn:hover i {
  transform: scale(1.2);
  text-shadow: 0 0 12px rgba(255, 255, 255, 0.8);
}

/* RTL support */
[dir="rtl"] .btn i {
  margin-right: 0;
  margin-left: 8px;
}
</style>
