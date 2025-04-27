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
          :placeholder="$t('searchAsks')"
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

        <!-- Name Column -->
        <template v-slot:name="{ row: user }">
          {{ user.name }}
        </template>
        <!-- Email Column -->
        <template v-slot:rank="{ row: user }">
          {{ user.rank }}
        </template>
        <!-- Role Column -->
        <template v-slot:language_code="{ row: user }">
          {{ user.language_code }}
        </template>
        <template v-slot:user="{ row: user }">
          <router-link
            class="transition-all duration-300 hover:text-blue-500"
            :to="`/users/${user.user.id}`"
          >
            {{ user.user.username }}
          </router-link>
        </template>
        <template v-slot:push="{ row: user }">
          <button
            type="button"
            @click="push(user.id)"
            class="bg-blue-500 px-3 py-2 rounded-md text-white capitalize"
          >
            {{ $t("pushNotifications") }}
          </button>
        </template>
        <!-- Status Column -->

        <!-- Actions Column -->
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
                :to="`/apps/users/ask-requests/${user.id}`"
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
  </div>
</template>

<script setup>
import { ref, watch, computed } from "vue";
import Datatable from "@/components/kt-datatable/KTDataTableV2.vue";
import debounce from "lodash.debounce";
import Swal from "sweetalert2";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";

const router = useRouter();
const { locale } = useI18n();

// State management
const load = ref(false);
const search = ref("");
const tableData = ref([]);
const filteredData = ref([]);
const selectedIds = ref([]);
const dataVal = ref();
const initaialdataVal = ref();

// Sorting state
const sortField = ref("");
const sortOrder = ref(""); // 'asc' or 'desc'

// Table headers configuration
const tableHeader = ref([
  {
    columnName: "name",
    columnLabel: "name",
    sortEnabled: true,
    columnWidth: 150,
  },
  {
    columnName: "rank",
    columnLabel: "rank",
    sortEnabled: true,
    columnWidth: 50,
  },
  {
    columnName: "language_code",
    columnLabel: "language_code",
    sortEnabled: true,
    columnWidth: 150,
  },
  {
    columnName: "user",
    columnLabel: "user",
    sortEnabled: true,
    columnWidth: 150,
  },
  {
    columnName: "pushNotifications",
    columnLabel: "push",
    sortEnabled: false,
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

// Fetch ask requests with pagination, search, and sorting
const fetchUsers = async (page = 1) => {
  try {
    load.value = true;

    // Build the API URL with query parameters
    let url = `${import.meta.env.VITE_APP_API_URL_NEW}/ask-requests?page=${page}`;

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
      throw new Error(errorData.message || "Failed to fetch ask requests");
    }

    const result = await response.json();
    if (result.status) {
      tableData.value = result.data.data.map((user) => ({
        id: user.id,
        name: user.name,
        rank: user.rank,
        language_code: user.language_code,
        user: user.user,
      }));
      filteredData.value = [...tableData.value];
      dataVal.value = result.data.meta.total;
      initaialdataVal.value = dataVal.value;
    }
    load.value = false;
  } catch (error) {
    load.value = false;
    console.error("Failed to fetch ask requests:", error);
    Swal.fire({
      title: "Error!",
      text: error.message || "Failed to fetch ask requests",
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

// Delete a single ask request
const deleteUser = async (id) => {
  const confirmResult = await Swal.fire({
    title: "Are you sure?",
    text: "You are about to delete this ask request.",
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
        `${import.meta.env.VITE_APP_API_URL_NEW}/ask-requests/${id}`,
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
          text: "The ask request has been deleted successfully.",
          icon: "success",
          confirmButtonText: "OK",
          customClass: { confirmButton: "btn btn-primary" },
        });
      } else {
        throw new Error(result.message || "Failed to delete the ask request");
      }
    } catch (error) {
      console.error("Failed to delete ask request:", error);
      Swal.fire({
        title: "Error!",
        text: error.message || "Failed to delete the ask request",
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-danger" },
      });
    }
  }
};

const push = async (id) => {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/ask-requests/${id}/push-notification`,
      {
        method: "PATCH",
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
        title: "done!",
        text: result.message || "The ask request has been pushed successfully.",
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } else {
      throw new Error(result.message || "Failed to push the ask request");
    }
  } catch (error) {
    console.error("Failed to delete ask request:", error);
    Swal.fire({
      title: "Error!",
      text: error.message || "Failed to delete the ask request",
      icon: "error",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-danger" },
    });
  }
};

// Delete multiple ask requests
const multiDelete = async () => {
  if (!selectedIds.value.length) return;

  const confirmResult = await Swal.fire({
    title: "Are you sure?",
    text: `You are about to delete ${selectedIds.value.length} ask requests.`,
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
      // Delete all selected ask requests in parallel
      const deletePromises = selectedIds.value.map((id) =>
        fetch(`${import.meta.env.VITE_APP_API_URL_NEW}/ask-requests/${id}`, {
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
        throw new Error(
          errorData.message || "Failed to delete some ask requests",
        );
      }

      // Refresh the table after deletion
      await fetchUsers();

      // Clear the selected IDs
      selectedIds.value = [];

      Swal.fire({
        title: "Deleted!",
        text: "The selected ask requests have been deleted successfully.",
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } catch (error) {
      console.error("Failed to delete ask requests:", error);
      Swal.fire({
        title: "Error!",
        text: error.message || "Failed to delete some ask requests",
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-danger" },
      });
    }
  }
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
</style>
