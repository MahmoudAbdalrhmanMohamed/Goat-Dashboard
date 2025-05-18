<template>
  <div class="card">
    <div class="card-header border-0 pt-6">
      <!-- Search Bar -->
      <div class="d-flex align-items-center position-relative my-1">
        <KTIcon
          icon-name="magnifier"
          icon-class="fs-1 position-absolute ms-6"
        />
        <input
          type="text"
          v-model="search"
          @input="debouncedSearch"
          class="form-control form-control-solid w-250px ps-15"
          :placeholder="$t('searchreels')"
        />
      </div>
      <!-- Toolbar -->
      <div class="card-toolbar">
        <div
          v-if="!selectedIds.length"
          class="d-flex justify-content-end"
          data-kt-customer-table-toolbar="base"
        >
          <!-- <button
            type="button"
            class="btn btn-primary"
            @click="openUploadModal"
          >
            <KTIcon icon-name="plus" icon-class="fs-2" />
            {{ $t("uploadreel") }}
          </button> -->
        </div>
        <div
          v-else
          class="d-flex justify-content-end align-items-center"
          data-kt-customer-table-toolbar="selected"
        >
          <!-- <div class="fw-bold me-5">
            <span class="me-2">{{ selectedIds.length }}</span>
            {{ $t("selected") }}
          </div>
          <button type="button" class="btn btn-danger" @click="multiDelete">
            {{ $t("deleteSelected") }}
          </button> -->
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="card-body pt-0">
      <Datatable
        @on-items-select="onItemSelect"
        @on-sort="sort"
        :data="tableData"
        :header="tableHeader"
        :checkbox-enabled="true"
        ref="videosTable"
        :totalPages="Number(dataVal)"
        @page-change="fetchVideos"
        :loading="load"
      >
        <!-- Thumbnail Column -->
        <template v-slot:model_image="{ row: video }">
          <div class="symbol symbol-50px symbol-2by3">
            <img
              :src="video?.model_image || '/media/avatars/blank.png'"
              :alt="video.model_type"
              @error="video.model_image = '/media/avatars/blank.png'"
              class="w-100"
            />
          </div>
        </template>

        <!-- Title Column -->
        <template v-slot:model_type="{ row: video }">
          <span class="fw-bold d-block fs-6">{{ video.model_type }}</span>
        </template>

        <!-- Views Column -->
        <template v-slot:model_username="{ row: video }">
          <span class="fw-semibold d-block fs-7">
            {{ video.model_username || $t("noData") }}
          </span>
        </template>

        <!-- Upload Date Column -->
        <template v-slot:created_at="{ row: video }">
          <span class="fw-semibold d-block fs-7">
            {{ formatDate(video.created_at) }}
          </span>
        </template>

        <!-- Actions Column -->
        <template v-slot:actions="{ row: video }">
          <a
            href="#"
            class="btn btn-sm btn-light btn-active-light-primary"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            {{ $t("actions") }}
            <KTIcon icon-name="down" icon-class="fs-5 m-0" />
          </a>
          <div
            class="dropdown-menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-600 menu-state-bg-light-primary fw-semibold fs-7 w-125px py-4"
            aria-labelledby="dropdownMenuButton"
          >
            <div class="menu-item px-3">
              <a
                href="#"
                @click.prevent="playVideo(video)"
                class="menu-link px-3 w-full"
              >
                {{ $t("play") }}
              </a>
            </div>
            <!-- <div class="menu-item px-3">
              <a
                href="#"
                @click.prevent="editVideo(video)"
                class="menu-link px-3 w-full"
              >
                {{ $t("edit") }}
              </a>
            </div>
            <div class="menu-item px-3">
              <a
                @click.prevent="deleteVideo(video.id)"
                class="menu-link px-3 w-full"
              >
                {{ $t("delete") }}
              </a>
            </div> -->
          </div>
        </template>
      </Datatable>
    </div>

    <!-- Video Player Modal -->
    <div
      class="modal fade"
      id="videoPlayerModal"
      tabindex="-1"
      aria-hidden="true"
    >
      <div class="modal-dialog modal-dialog-centered mw-650px">
        <div class="modal-content">
          <div class="modal-header">
            <h2 class="fw-bold">{{ currentVideo.model_type }}</h2>
            <div
              class="btn btn-sm btn-icon btn-active-color-primary"
              data-bs-dismiss="modal"
            >
              <KTIcon icon-name="cross" icon-class="fs-1" />
            </div>
          </div>
          <div class="modal-body">
            <div class="video-container">
              <hlsPlayer
                :src="currentVideo?.thumbnail"
                class="w-100"
                v-if="currentVideo?.thumbnail"
              />
              <!-- <video controls class="w-100">
                <source :src="currentVideo.url" type="video/mp4" />
                Your browser does not support the video tag.
              </video> -->
            </div>
            <div class="mt-5">
              <div class="d-flex align-items-center">
                <span class="me-2">
                  {{ currentVideo.model_username }}
                </span>
                <span class="text-muted">
                  {{ formatDate(currentVideo.created_at) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Upload Video Modal -->
    <div
      class="modal fade"
      id="uploadVideoModal"
      tabindex="-1"
      aria-hidden="true"
    >
      <div class="modal-dialog modal-dialog-centered mw-650px">
        <div class="modal-content">
          <div class="modal-header">
            <h2 class="fw-bold">{{ $t("uploadNewVideo") }}</h2>
            <div
              class="btn btn-sm btn-icon btn-active-color-primary"
              data-bs-dismiss="modal"
            >
              <KTIcon icon-name="cross" icon-class="fs-1" />
            </div>
          </div>
          <div class="modal-body">
            <form @submit.prevent="uploadVideo">
              <div class="mb-5">
                <label class="form-label">{{ $t("videoTitle") }}</label>
                <input
                  type="text"
                  class="form-control"
                  v-model="newVideo.title"
                  required
                />
              </div>

              <div class="mb-5">
                <label class="form-label">{{ $t("description") }}</label>
                <textarea
                  class="form-control"
                  v-model="newVideo.description"
                  rows="3"
                ></textarea>
              </div>

              <div class="mb-5">
                <label class="form-label">{{ $t("videoFile") }}</label>
                <input
                  type="file"
                  class="form-control"
                  accept="video/*"
                  @change="handleFileUpload"
                  required
                />
              </div>

              <div class="mb-5">
                <label class="form-label">{{ $t("thumbnail") }}</label>
                <input
                  type="file"
                  class="form-control"
                  accept="image/*"
                  @change="handleThumbnailUpload"
                />
              </div>

              <div class="d-flex justify-content-end">
                <button
                  type="button"
                  class="btn btn-light me-3"
                  data-bs-dismiss="modal"
                >
                  {{ $t("cancel") }}
                </button>
                <button
                  type="submit"
                  class="btn btn-primary"
                  :disabled="uploading"
                >
                  <span
                    v-if="uploading"
                    class="spinner-border spinner-border-sm"
                  ></span>
                  {{ uploading ? $t("uploading") : $t("upload") }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from "vue";
import Datatable from "@/components/kt-datatable/KTDataTableV2.vue";
import debounce from "lodash.debounce";
import Swal from "sweetalert2";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import { Modal } from "bootstrap";
import hlsPlayer from "@/components/HlsPlayer.vue";

const load = ref(false);
const uploading = ref(false);
const route = useRoute();
const { t, locale } = useI18n();

const search = ref("");
const tableData = ref([]);
const selectedIds = ref([]);
const filteredData = ref([]);
const currentVideo = ref({});
const dataVal = ref();
const initaialdataVal = ref();
const newVideo = ref({
  title: "",
  description: "",
  file: null,
  thumbnail: null,
});

let videoPlayerModal = null;
let uploadVideoModal = null;

// Table headers
const tableHeader = ref([
  {
    columnName: "model_image",
    columnLabel: "model_image",
    sortEnabled: false,
    columnWidth: 120,
  },
  {
    columnName: "model_username",
    columnLabel: "model_username",
    sortEnabled: true,
    columnWidth: 300,
  },
  {
    columnName: "model_type",
    columnLabel: "model_type",
    sortEnabled: true,
    columnWidth: 100,
  },
  {
    columnName: "created_at",
    columnLabel: "created_at",
    sortEnabled: true,
    columnWidth: 150,
  },

  {
    columnName: "Actions",
    columnLabel: "actions",
    sortEnabled: false,
    columnWidth: 125,
  },
]);

// Initialize modals
onMounted(() => {
  videoPlayerModal = new Modal(document.getElementById("videoPlayerModal"));
  uploadVideoModal = new Modal(document.getElementById("uploadVideoModal"));
});

// Format duration (seconds to MM:SS)
const formatDuration = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
};

// Format date
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString(locale.value);
};

// Filter data based on search
// const debouncedSearch = debounce(async () => {
//   if (search.value.length > 2) {
//     const lowerSearch = search.value.toLowerCase();
//     filteredData.value = tableData.value.filter(
//       (video) =>
//         video.title.toLowerCase().includes(lowerSearch) ||
//         video.description.toLowerCase().includes(lowerSearch),
//     );
//   } else {
//     filteredData.value = [...tableData.value];
//   }
// }, 300);
const debouncedSearch = debounce(async () => {
  if (search.value.length > 2) {
    load.value = true;
    const lowerSearch = search.value.toLowerCase();
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/reels?search=${lowerSearch}`,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await response.json();
    tableData.value = [...data.data.data];
    dataVal.value = data.data.meta.total;
    load.value = false;
  } else {
    tableData.value = [...filteredData.value];
    dataVal.value = initaialdataVal.value;
  }
}, 100);

// Handle item selection
const onItemSelect = (selectedItems) => {
  selectedIds.value = selectedItems;
};

// Sort table data
const sort = ({ label, order }) => {
  const reverse = order === "desc";
  filteredData.value.sort((a, b) => {
    const valueA = a[label] || "";
    const valueB = b[label] || "";

    return reverse
      ? valueB.localeCompare(valueA)
      : valueA.localeCompare(valueB);
  });
};

// Play video
const playVideo = (video) => {
  currentVideo.value = video;
  videoPlayerModal.show();
};

// Edit video
const editVideo = (video) => {
  // Implement edit functionality
  console.log("Edit video:", video);
};

// Delete video
const deleteVideo = async (id) => {
  const confirmResult = await Swal.fire({
    title: t("areYouSure"),
    text: t("deleteVideoConfirm"),
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: t("yesDelete"),
    cancelButtonText: t("cancel"),
    customClass: {
      confirmButton: "btn btn-danger",
      cancelButton: "btn btn-secondary",
    },
  });

  if (confirmResult.isConfirmed) {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/reels/${id}`,
        {
          method: "DELETE",
          headers: {
            "X-localization": locale.value,
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || t("deleteVideoFailed"));
      }

      // Remove the deleted video from the table
      filteredData.value = filteredData.value.filter((item) => item.id !== id);
      tableData.value = tableData.value.filter((item) => item.id !== id);

      Swal.fire({
        title: t("deleted"),
        text: t("videoDeletedSuccess"),
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } catch (error) {
      Swal.fire({
        title: t("error"),
        text: error.message || t("somethingWentWrong"),
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    }
  }
};

// Multi delete videos
const multiDelete = async () => {
  if (!selectedIds.value.length) return;

  const confirmResult = await Swal.fire({
    title: t("areYouSure"),
    text: t("deleteMultipleVideosConfirm", { count: selectedIds.value.length }),
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: t("yesDelete"),
    cancelButtonText: t("cancel"),
    customClass: {
      confirmButton: "btn btn-danger",
      cancelButton: "btn btn-secondary",
    },
  });

  if (confirmResult.isConfirmed) {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/reels/bulk-delete`,
        {
          method: "POST",
          headers: {
            "X-localization": locale.value,
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
          body: JSON.stringify({ video_ids: selectedIds.value }),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || t("deleteVideosFailed"));
      }

      // Remove the deleted videos from the table
      filteredData.value = filteredData.value.filter(
        (item) => !selectedIds.value.includes(item.id),
      );
      tableData.value = tableData.value.filter(
        (item) => !selectedIds.value.includes(item.id),
      );

      // Clear the selected IDs
      selectedIds.value = [];

      Swal.fire({
        title: t("deleted"),
        text: t("videosDeletedSuccess"),
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } catch (error) {
      Swal.fire({
        title: t("error"),
        text: error.message || t("somethingWentWrong"),
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    }
  }
};

// Open upload modal
const openUploadModal = () => {
  newVideo.value = {
    title: "",
    description: "",
    file: null,
    thumbnail: null,
  };
  uploadVideoModal.show();
};

// Handle file upload
const handleFileUpload = (event) => {
  newVideo.value.file = event.target.files[0];
};

// Handle thumbnail upload
const handleThumbnailUpload = (event) => {
  newVideo.value.thumbnail = event.target.files[0];
};

// Upload new video
const uploadVideo = async () => {
  uploading.value = true;

  try {
    const formData = new FormData();
    formData.append("title", newVideo.value.title);
    formData.append("description", newVideo.value.description);
    formData.append("video", newVideo.value.file);
    if (newVideo.value.thumbnail) {
      formData.append("thumbnail", newVideo.value.thumbnail);
    }

    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/reels`,
      {
        method: "POST",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: formData,
      },
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || t("uploadVideoFailed"));
    }

    const data = await response.json();

    // Add the new video to the table
    tableData.value.unshift(data.data);
    filteredData.value = [...tableData.value];

    uploadVideoModal.hide();

    Swal.fire({
      title: t("success"),
      text: t("videoUploadedSuccess"),
      icon: "success",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-primary" },
    });
  } catch (error) {
    Swal.fire({
      title: t("error"),
      text: error.message || t("somethingWentWrong"),
      icon: "error",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-primary" },
    });
  } finally {
    uploading.value = false;
  }
};

// Fetch club videos
const fetchVideos = async (page = 1) => {
  try {
    load.value = true;

    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/reels?page=${page}`,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || t("fetchVideosFailed"));
    }

    const data = await response.json();
    tableData.value = [...data.data.data];
    filteredData.value = [...tableData.value];

    load.value = false;
  } catch (error) {
    load.value = false;
    Swal.fire({
      title: t("error"),
      text: error.message || t("somethingWentWrong"),
      icon: "error",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-primary" },
    });
  }
};

// Fetch initial data
fetchVideos();
</script>

<style scoped>
.video-container {
  position: relative;
  padding-bottom: 56.25%; /* 16:9 aspect ratio */
  height: 0;
  overflow: hidden;
}

.video-container video {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.badge-light-success {
  background-color: #e8fff3;
  color: #50cd89;
}

.badge-light-warning {
  background-color: #fff8dd;
  color: #ffc700;
}

.badge-light-primary {
  background-color: #f1faff;
  color: #009ef7;
}
</style>
