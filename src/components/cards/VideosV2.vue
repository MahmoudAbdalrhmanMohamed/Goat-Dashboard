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
          placeholder="Search requests..."
        />
      </div>
      <!-- Toolbar -->
      <div class="card-toolbar">
        <div
          v-if="!selectedIds.length"
          class="d-flex justify-content-end"
          data-kt-customer-table-toolbar="base"
        >
          <!-- Additional toolbar buttons can go here -->
        </div>
        <div
          v-else
          class="d-flex justify-content-end align-items-center"
          data-kt-customer-table-toolbar="selected"
        >
          <!-- <div class="fw-bold me-5">
            <span class="me-2">{{ selectedIds.length }}</span>
            Selected
          </div>
          <button type="button" class="btn btn-danger" @click="multiDelete">
            Delete Selected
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
        ref="requestsTable"
        :totalPages="totalPages"
        @page-change="fetchRequests"
        :loading="loading"
      >
        <!-- Player Name Column -->
        <template v-slot:player_name="{ row: request }">
          <span class="fw-bold d-block fs-6">{{ request.player_name }}</span>
        </template>

        <!-- Sport Name Column -->
        <template v-slot:sport_name="{ row: request }">
          <span class="fw-semibold d-block fs-7">
            {{ request.sport_name || "N/A" }}
          </span>
        </template>

        <!-- Position Column -->
        <template v-slot:position="{ row: request }">
          <span class="fw-semibold d-block fs-7">
            {{ request.position || "N/A" }}
          </span>
        </template>

        <!-- Money Column -->
        <template v-slot:money="{ row: request }">
          <span class="fw-semibold d-block fs-7">
            ${{ request.money.toLocaleString() }}
          </span>
        </template>

        <!-- Status Column -->
        <template v-slot:status="{ row: request }">
          <span
            class="badge"
            :class="{
              'badge-light-success': request.status === 'accepted',
              'badge-light-danger': request.status === 'rejected',
              'badge-light-warning': request.status === 'pending',
            }"
          >
            {{ request.status }}
          </span>
        </template>

        <!-- Time to Meet Column -->
        <template v-slot:time_to_meet="{ row: request }">
          <span class="fw-semibold d-block fs-7">
            {{ formatDateTime(request.time_to_meet) }}
          </span>
        </template>

        <!-- Video Column -->
        <!-- <template v-slot:video_url="{ row: request }">
          <button
            v-if="request.video_url"
            class="btn btn-sm btn-icon btn-light-primary"
            @click="playVideo(request)"
          >
            <i class="fas fa-play fs-4"></i>
          </button>
          <span v-else class="text-muted">N/A</span>
        </template> -->

        <!-- Actions Column -->
        <template v-slot:actions="{ row: request }">
          <a
            href="#"
            class="btn btn-sm btn-light btn-active-light-primary"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            {{ $t("Actions") }}
            <KTIcon icon-name="down" icon-class="fs-5 m-0" />
          </a>
          <div
            class="dropdown-menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-600 menu-state-bg-light-primary fw-semibold fs-7 w-125px py-4"
            aria-labelledby="dropdownMenuButton"
          >
            <div class="menu-item px-3">
              <a
                href="#"
                @click.prevent="viewDetails(request)"
                class="menu-link px-3 w-full"
              >
                {{ $t("View Details") }}
              </a>
            </div>
            <div class="menu-item px-3" v-if="request.status === 'pending'">
              <a
                href="#"
                @click.prevent="updateStatus(request.id, 'accepted')"
                class="menu-link px-3 w-full"
              >
                {{ $t("Accept") }}
              </a>
            </div>
            <div class="menu-item px-3" v-if="request.status === 'pending'">
              <a
                href="#"
                @click.prevent="updateStatus(request.id, 'rejected')"
                class="menu-link px-3 w-full"
              >
                {{ $t("Reject") }}
              </a>
            </div>
            <div class="menu-item px-3">
              <a
                @click.prevent="deleteRequest(request.id)"
                class="menu-link px-3 w-full text-danger"
              >
                {{ $t("Delete") }}
              </a>
            </div>
          </div>
        </template>
      </Datatable>
    </div>

    <!-- Video Player Modal -->

    <!-- Request Details Modal -->
    <div
      class="modal fade"
      id="requestDetailsModal"
      tabindex="1"
      aria-hidden="true"
    >
      <div class="modal-dialog modal-dialog-centered mw-650px">
        <div class="modal-content">
          <div class="modal-header">
            <h2 class="fw-bold">{{ $t("Request Details") }}</h2>
            <div
              class="btn btn-sm btn-icon btn-active-color-primary"
              data-bs-dismiss="modal"
            >
              <KTIcon icon-name="cross" icon-class="fs-1" />
            </div>
          </div>
          <div class="modal-body">
            <div class="row mb-5">
              <div class="col-md-6">
                <div class="fw-bold mb-2">{{ $t("Player Name:") }}</div>
                <div>{{ currentRequest.player_name }}</div>
              </div>
              <div class="col-md-6">
                <div class="fw-bold mb-2">{{ $t("Sport:") }}</div>
                <div>{{ currentRequest.sport_name }}</div>
              </div>
            </div>

            <div class="row mb-5">
              <div class="col-md-6">
                <div class="fw-bold mb-2">{{ $t("Position:") }}</div>
                <div>{{ currentRequest.position }}</div>
              </div>
              <div class="col-md-6">
                <div class="fw-bold mb-2">Request Amount:</div>
                <div>${{ currentRequest.money?.toLocaleString() }}</div>
              </div>
            </div>

            <div class="row mb-5">
              <div class="col-md-6">
                <div class="fw-bold mb-2">{{ $t("Status:") }}</div>
                <div>
                  <span
                    class="badge"
                    :class="{
                      'badge-light-success':
                        currentRequest.status === 'accepted',
                      'badge-light-danger':
                        currentRequest.status === 'rejected',
                      'badge-light-warning':
                        currentRequest.status === 'pending',
                    }"
                  >
                    {{ currentRequest.status }}
                  </span>
                </div>
              </div>
              <div class="col-md-6">
                <div class="fw-bold mb-2">Meeting Time:</div>
                <div>{{ formatDateTime(currentRequest.time_to_meet) }}</div>
              </div>
            </div>

            <div>
              <div class="video-container ratio ratio-16x9">
                <video
                  v-if="currentRequest?.video_url"
                  :src="currentRequest.video_url"
                  controls
                  class="w-100"
                ></video>
                <div
                  v-else
                  class="d-flex align-items-center justify-content-center bg-light"
                  style="height: 300px"
                >
                  No video available
                </div>
              </div>
              <div class="mt-5">
                <div
                  class="d-flex align-items-center"
                  v-if="currentVideo.player_name"
                >
                  <span class="me-2 fw-bold">
                    {{ currentVideo.player_name }}
                  </span>
                  <span class="text-muted">
                    {{ currentVideo.position }} ({{ currentVideo.sport_name }})
                  </span>
                </div>
              </div>
            </div>

            <div class="d-flex justify-content-end">
              <button
                type="button"
                class="btn btn-light me-3"
                data-bs-dismiss="modal"
              >
                {{ $t("Close") }}
              </button>
              <button
                v-if="currentRequest.status === 'pending'"
                type="button"
                class="btn btn-primary me-3"
                @click="updateStatus(currentRequest.id, 'accepted')"
              >
                {{ $t("Accept") }}
              </button>
              <button
                v-if="currentRequest.status === 'pending'"
                type="button"
                class="btn btn-danger"
                @click="updateStatus(currentRequest.id, 'rejected')"
              >
                {{ $t("Reject") }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import Datatable from "@/components/kt-datatable/KTDataTableV2.vue";
import debounce from "lodash.debounce";
import Swal from "sweetalert2";
import { Modal } from "bootstrap";
import hlsPlayer from "@/components/HlsPlayer.vue";

const loading = ref(false);
const search = ref("");
const tableData = ref([]);
const selectedIds = ref([]);
const currentRequest = ref({});
const totalPages = ref(1);

let videoPlayerModal = null;
let requestDetailsModal = null;

const currentVideo = ref({
  player_name: "",
  position: "",
  sport_name: "",
  video_url: "",
});

// Table headers
const tableHeader = ref([
  {
    columnName: "player_name",
    columnLabel: "player_name",
    sortEnabled: true,
  },
  {
    columnName: "sport_name",
    columnLabel: "sport_name",
    sortEnabled: true,
  },
  {
    columnName: "position",
    columnLabel: "position",
    sortEnabled: true,
  },
  {
    columnName: "money",
    columnLabel: "money",
    sortEnabled: true,
  },
  {
    columnName: "status",
    columnLabel: "status",
    sortEnabled: true,
  },
  {
    columnName: "time_to_meet",
    columnLabel: "time_to_meet",
    sortEnabled: true,
  },
  // {
  //   columnName: "video_url",
  //   columnLabel: "video_url",
  //   sortEnabled: false,
  // },
  {
    columnName: "actions",
    columnLabel: "actions",
    sortEnabled: false,
    columnWidth: 125,
  },
]);

// Initialize modals
onMounted(() => {
  videoPlayerModal = new Modal(document.getElementById("videoPlayerModal"), {
    keyboard: false,
    backdrop: "static",
  });
  requestDetailsModal = new Modal(
    document.getElementById("requestDetailsModal"),
    {
      keyboard: false,
      backdrop: "static",
    },
  );
  fetchRequests();
});

// Format date and time
const formatDateTime = (dateString) => {
  if (!dateString) return "N/A";
  const options = {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  return new Date(dateString).toLocaleDateString(undefined, options);
};

// Search with debounce
const debouncedSearch = debounce(async () => {
  await fetchRequests(1, search.value);
}, 300);

// Handle item selection
const onItemSelect = (selectedItems) => {
  selectedIds.value = selectedItems;
};

// Sort table data
const sort = ({ label, order }) => {
  tableData.value.sort((a, b) => {
    const valueA = a[label] || "";
    const valueB = b[label] || "";
    const reverse = order === "desc" ? -1 : 1;

    // Special handling for money (numeric) and dates
    if (label === "money") {
      return (valueA - valueB) * reverse;
    }
    if (label === "time_to_meet") {
      return (new Date(valueA) - new Date(valueB)) * reverse;
    }

    return valueA.localeCompare(valueB) * reverse;
  });
};

// Play video
const playVideo = (request) => {
  currentVideo.value = { ...request }; // Create a copy of the request
  videoPlayerModal.show();

  // Hide the details modal if it's open
  if (requestDetailsModal) {
    requestDetailsModal.hide();
  }
};

// View request details
const viewDetails = (request) => {
  currentRequest.value = request;
  requestDetailsModal.show();
};

// Update request status
const updateStatus = async (id, status) => {
  try {
    loading.value = true;
    // Here you would call your API to update the status
    // const response = await fetch(`/api/requests/${id}/status`, {
    //   method: 'PUT',
    //   headers: {
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({ status })
    // });

    // Mock update for demonstration
    const index = tableData.value.findIndex((item) => item.id === id);
    if (index !== -1) {
      tableData.value[index].status = status;
    }

    Swal.fire({
      title: "Success",
      text: `Request has been ${status}`,
      icon: "success",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-primary" },
    });

    requestDetailsModal.hide();
  } catch (error) {
    Swal.fire({
      title: "Error",
      text: error.message || "Failed to update status",
      icon: "error",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-primary" },
    });
  } finally {
    loading.value = false;
  }
};

// Delete request
const deleteRequest = async (id) => {
  const confirmResult = await Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, delete it!",
    cancelButtonText: "Cancel",
    customClass: {
      confirmButton: "btn btn-danger",
      cancelButton: "btn btn-secondary",
    },
  });

  if (confirmResult.isConfirmed) {
    try {
      loading.value = true;
      // Here you would call your API to delete the request
      // await fetch(`/api/requests/${id}`, { method: 'DELETE' });

      // Mock delete for demonstration
      tableData.value = tableData.value.filter((item) => item.id !== id);

      Swal.fire({
        title: "Deleted!",
        text: "The request has been deleted.",
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } catch (error) {
      Swal.fire({
        title: "Error",
        text: error.message || "Failed to delete request",
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } finally {
      loading.value = false;
    }
  }
};

// Multi delete requests
const multiDelete = async () => {
  if (!selectedIds.value.length) return;

  const confirmResult = await Swal.fire({
    title: "Are you sure?",
    text: `You are about to delete ${selectedIds.value.length} requests`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, delete them!",
    cancelButtonText: "Cancel",
    customClass: {
      confirmButton: "btn btn-danger",
      cancelButton: "btn btn-secondary",
    },
  });

  if (confirmResult.isConfirmed) {
    try {
      loading.value = true;
      // Here you would call your API to delete multiple requests
      // await fetch('/api/requests/bulk-delete', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify({ ids: selectedIds.value })
      // });

      // Mock delete for demonstration
      tableData.value = tableData.value.filter(
        (item) => !selectedIds.value.includes(item.id),
      );
      selectedIds.value = [];

      Swal.fire({
        title: "Deleted!",
        text: "The selected requests have been deleted.",
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } catch (error) {
      Swal.fire({
        title: "Error",
        text: error.message || "Failed to delete requests",
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } finally {
      loading.value = false;
    }
  }
};

// Fetch requests from API
const fetchRequests = async (page = 1, searchQuery = "") => {
  try {
    loading.value = true;
    // Here you would call your actual API
    // const response = await fetch(`/api/requests?page=${page}&search=${searchQuery}`);
    // const data = await response.json();
    // tableData.value = data.requests;
    // totalPages.value = data.totalPages;

    // Mock data for demonstration
    const mockData = [
      {
        id: 1,
        player_name: "John Doe",
        sport_name: "Football",
        position: "Striker",
        money: 50000,
        status: "pending",
        time_to_meet: "2023-12-15T14:30:00",
        video_url:
          "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      },
      {
        id: 2,
        player_name: "Jane Smith",
        sport_name: "Basketball",
        position: "Point Guard",
        money: 75000,
        status: "accepted",
        time_to_meet: "2023-12-10T10:00:00",
        video_url: "https://example.com/video2.mp4",
      },
      {
        id: 3,
        player_name: "Mike Johnson",
        sport_name: "Tennis",
        position: "Singles",
        money: 35000,
        status: "rejected",
        time_to_meet: "2023-12-05T16:45:00",
        video_url: null,
      },
      // Add more mock data as needed
    ];

    // Filter if search query exists
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      tableData.value = mockData.filter(
        (item) =>
          item.player_name.toLowerCase().includes(query) ||
          item.sport_name.toLowerCase().includes(query) ||
          item.position.toLowerCase().includes(query),
      );
    } else {
      tableData.value = mockData;
    }

    totalPages.value = 1; // Mock pagination
  } catch (error) {
    Swal.fire({
      title: "Error",
      text: error.message || "Failed to fetch requests",
      icon: "error",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-primary" },
    });
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.video-container {
  background-color: #000;
  border-radius: 0.5rem;
  overflow: hidden;
}

.video-container video {
  width: 100%;
  height: auto;
  max-height: 500px;
  display: block;
}

.badge-light-success {
  background-color: #e8fff3;
  color: #50cd89;
}

.badge-light-danger {
  background-color: #fff5f8;
  color: #f1416c;
}

.badge-light-warning {
  background-color: #fff8dd;
  color: #ffc700;
}
</style>
