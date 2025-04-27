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
          :placeholder="$t('searchReels')"
        />
      </div>
    </div>

    <!-- Toolbar -->
    <div class="card-toolbar">
      <div
        v-if="!selectedIds.length"
        class="d-flex justify-content-end"
        data-kt-customer-table-toolbar="base"
      ></div>
      <div
        v-else
        class="d-flex justify-content-end align-items-center"
        data-kt-customer-table-toolbar="selected"
      >
        <div class="fw-bold me-5">
          <span class="me-2">{{ selectedIds.length }}</span>
          {{ $t("selected") }}
        </div>
        <button type="button" class="btn btn-danger" @click="multiDelete">
          {{ $t("deleteSelected") }}
        </button>
      </div>
    </div>

    <!-- Table -->
    <div class="card-body pt-0">
      <Datatable
        @on-items-select="onItemSelect"
        @on-sort="sort"
        :data="filteredData"
        :header="tableHeader"
        :checkbox-enabled="true"
        ref="usersTable"
        :totalPages="Number(dataVal)"
        @page-change="fetchUsers"
        :loading="load"
      >
        <!-- Photo Column -->
        <template v-slot:video="{ row: user }">
          <video
            ref="test"
            src="https://youtu.be/37zZQzjM0O4?si=bEFta009SfpatdHb"
            class="w-[100px] h-[100px]"
            loop
            preload="metadata"
            loading="eager"
            fetchpriority="high"
          ></video>
          <!-- <iframe
            width="100"
            height="100"
            src="https://www.youtube.com/embed/37zZQzjM0O4?list=RD37zZQzjM0O4"
            frameborder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen
          ></iframe> -->
        </template>
        <!-- Name Column -->
        <template v-slot:thumbnail="{ row: user }">
          {{ user.thumbnail }}
        </template>
        <!-- Email Column -->
        <template v-slot:created_at="{ row: user }">
          {{ user.created_at }}
        </template>
        <template v-slot:owner="{ row: user }">
          {{ user.type === "user" ? user.user.username : user.club.name }}
        </template>

        <template v-slot:actions="{ row: user }">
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
              <router-link
                class="menu-link px-3 w-full"
                :to="`/reels/one/${user.id}`"
              >
                {{ $t("view") }}
              </router-link>
            </div>
            <div class="menu-item px-3">
              <a
                @click.prevent="deleteUser(user.id)"
                class="menu-link px-3 w-full"
              >
                {{ $t("delete") }}
              </a>
            </div>
          </div>
        </template>
      </Datatable>
    </div>

    <!-- <hls-player src="https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8" /> -->

    <!-- Edit Modal -->
    <EditUserModal
      :user="currentUser"
      @close="currentUser = null"
      @update-user="updateUser"
    />
  </div>
</template>

<script setup>
import HlsPlayer from "@/components/HlsPlayer.vue";
import { ref, watch, computed } from "vue";
import Datatable from "@/components/kt-datatable/KTDataTableV2.vue";
import debounce from "lodash.debounce";
import Swal from "sweetalert2";
import EditUserModal from "@/components/modals/forms/EditUserModal.vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";

const router = useRouter();
const { locale } = useI18n();

// State management
const load = ref(false);
const search = ref("");
const tableData = ref([]);
const selectedIds = ref([]);
const filteredData = ref([]);
const currentUser = ref(null);
const dataVal = ref();
const initaialdataVal = ref();

// Sorting state
const sortField = ref("");
const sortOrder = ref(""); // 'asc' or 'desc'

// Table headers configuration
const tableHeader = ref([
  {
    columnName: "video",
    columnLabel: "video",
    sortEnabled: false,
    columnWidth: 135,
  },
  {
    columnName: "thumbnail",
    columnLabel: "thumbnail",
    sortEnabled: true,
    columnWidth: 200,
  },
  {
    columnName: "created_at",
    columnLabel: "created_at",
    sortEnabled: true,
    columnWidth: 200,
  },
  {
    columnName: "owner",
    columnLabel: "owner",
    sortEnabled: true,
    columnWidth: 150,
  },

  {
    columnName: "Actions",
    columnLabel: "actions",
    sortEnabled: false,
    columnWidth: 150,
  },
]);

// Watch for changes in search, sortField, or sortOrder
watch([search, sortField, sortOrder, locale], () => {
  fetchUsers(1); // Reset to first page when any filter/sort changes
});

// Handle sorting
const sort = async ({ label, order }) => {
  sortField.value = label;
  sortOrder.value = order;
};

// Debounced search handler
const debouncedSearch = debounce(() => {
  fetchUsers(1); // Reset to first page when searching
}, 300);

// Fetch users with pagination, search, and sorting
const fetchUsers = async (page = 1) => {
  try {
    load.value = true;

    // Build the API URL with query parameters
    let url = `${import.meta.env.VITE_APP_API_URL_NEW}/reels?page=${page}`;

    // Add search parameter if search term exists
    if (search.value.length > 0) {
      url += `&name=${encodeURIComponent(search.value.toLowerCase())}`;
    }

    // Add sorting parameters if sort is active
    if (sortField.value && sortOrder.value) {
      url += `&ordertype=${sortField.value}&order=${sortOrder.value}`;
    }

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "X-localization": locale.value,
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error response:", response.status, errorData);
      if (response.status === 401) {
        localStorage.removeItem("authToken");
        router.replace("/");
      }
      throw new Error(errorData.message || "Failed to fetch reels");
    }

    const result = await response.json();
    if (result.status) {
      tableData.value = [...result.data.data];

      filteredData.value = [...tableData.value];
      dataVal.value = result.data.meta.total;
      initaialdataVal.value = dataVal.value;
    }
    load.value = false;
  } catch (error) {
    load.value = false;
    console.error("Failed to fetch reels:", error);
    Swal.fire({
      title: "Error!",
      text: error.message || "Failed to fetch reels",
      icon: "error",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-primary" },
    });
  }
};

// Handle item selection
const onItemSelect = (selectedItems) => {
  selectedIds.value = selectedItems;
};

// Delete a single user
const deleteUser = async (id) => {
  const confirmResult = await Swal.fire({
    title: "Are you sure?",
    text: "You are about to delete this reels.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, delete it!",
    cancelButtonText: "No, cancel!",
    customClass: {
      confirmButton: "btn btn-danger",
      cancelButton: "btn btn-secondary",
    },
  });

  if (confirmResult.isConfirmed) {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/reels/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      );

      const result = await response.json();

      if (result.status) {
        // Refresh the table after deletion
        await fetchUsers();

        Swal.fire({
          title: "Deleted!",
          text: "The reels has been deleted successfully.",
          icon: "success",
          confirmButtonText: "OK",
          customClass: { confirmButton: "btn btn-primary" },
        });
      } else {
        throw new Error(result.message || "Failed to delete the reels");
      }
    } catch (error) {
      console.error("Failed to delete reels:", error);
      Swal.fire({
        title: "Error!",
        text: error.message || "Failed to delete the reels",
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-danger" },
      });
    }
  }
};

// Delete multiple users
const multiDelete = async () => {
  if (!selectedIds.value.length) return;

  const confirmResult = await Swal.fire({
    title: "Are you sure?",
    text: `You are about to delete ${selectedIds.value.length} reels.`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, delete them!",
    cancelButtonText: "No, cancel!",
    customClass: {
      confirmButton: "btn btn-danger",
      cancelButton: "btn btn-secondary",
    },
  });

  if (confirmResult.isConfirmed) {
    try {
      // Delete all selected users in parallel
      const deletePromises = selectedIds.value.map((id) =>
        fetch(`${import.meta.env.VITE_APP_API_URL_NEW}/reels/${id}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        }),
      );

      const responses = await Promise.all(deletePromises);

      // Check if any deletion failed
      const failedDeletions = responses.filter((response) => !response.ok);
      if (failedDeletions.length > 0) {
        const errorData = await failedDeletions[0].json();
        throw new Error(errorData.message || "Failed to delete some reels");
      }

      // Refresh the table after deletion
      await fetchUsers();

      // Clear the selected IDs
      selectedIds.value = [];

      Swal.fire({
        title: "Deleted!",
        text: "The selected reels have been deleted successfully.",
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } catch (error) {
      console.error("Failed to delete reels:", error);
      Swal.fire({
        title: "Error!",
        text: error.message || "Failed to delete some reels",
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-danger" },
      });
    }
  }
};

// Edit user
const editUser = (user) => {
  currentUser.value = { ...user };
};

// Update user
const updateUser = (updatedUser) => {
  const index = tableData.value.findIndex((item) => item.id === updatedUser.id);
  if (index !== -1) {
    tableData.value[index] = { ...updatedUser };
    filteredData.value = [...tableData.value];
  }
  currentUser.value = null;
};

// Fetch initial data
fetchUsers();
</script>

<style scoped>
.badge-success {
  background-color: #28a745;
}

.badge-secondary {
  background-color: #6c757d;
}

.rounded-circle {
  border-radius: 50%;
  width: 40px;
  height: 40px;
  object-fit: cover;
}
</style>
