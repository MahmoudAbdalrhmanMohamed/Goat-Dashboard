<template>
  <div class="card">
    <div class="card-header border-0 pt-6">
      <!-- Search Bar -->
      <div
        :class="locale === 'ar' ? 'flex-row-reverse' : ''"
        class="d-flex align-items-center position-relative my-1"
      >
        <KTIcon
          icon-name="magnifier"
          icon-class="fs-1 position-absolute ms-6"
        />
        <input
          type="text"
          v-model="search"
          @input="debouncedSearch"
          class="form-control form-control-solid w-250px ps-15"
          :placeholder="$t('searchClubs')"
        />
      </div>

      <!-- Toolbar -->
      <div class="card-toolbar">
        <div
          v-if="!selectedIds.length"
          class="d-flex justify-content-end"
          data-kt-customer-table-toolbar="base"
        >
          <!-- <router-link :to="{ name: 'apps-clubs-add' }" class="btn btn-primary">
            <KTIcon icon-name="plus" icon-class="fs-2" />
            {{ $t("add") }}
          </router-link> -->
        </div>
        <div
          v-else
          class="d-flex justify-content-end align-items-center"
          data-kt-customer-table-toolbar="selected"
        >
          <div class="fw-bold me-5">
            <span class="me-2">{{ selectedIds.length }}</span>
            {{ $t("selected") }}
          </div>
          <button
            type="button"
            class="btn btn-danger"
            @click="deleteSelectedPublishers"
          >
            {{ $t("deleteSelected") }}
          </button>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="card-body pt-0">
      <Datatable
        @on-sort="sort"
        @on-items-select="onItemSelect"
        :data="tableData"
        :header="tableHeader"
        :enable-items-per-page-dropdown="false"
        :checkbox-enabled="true"
        checkbox-label="id"
        ref="pdfTable"
        :loading="load"
        :totalPages="Number(dataVal)"
        @page-change="fetching"
      >
        <!-- Username Column -->
        <template v-slot:name="{ row: publisher }">{{
          publisher.name
        }}</template>

        <template v-slot:email="{ row: publisher }">{{
          publisher.email
        }}</template>
        <!-- Year Column -->
        <!-- <template v-slot:image="{ row: publisher }">
          <img
            :src="publisher.image || '/media/avatars/blank.png'"
            :alt="publisher.name"
            @error="
              console.log('test');
              publisher.image = '/media/avatars/blank.png';
            "
            class="w-40 h-40 rounded-full"
          />
        </template> -->
        <template v-slot:file_path="{ row: publisher }">
          <a
            :href="publisher.file_path"
            traget="_blank"
            class="block bg-blue-500 rounded-lg px-3 py-2 text-white hover:bg-yellow-500 transition-all duration-300 w-fit"
            >{{ $t("file") }}</a
          >
        </template>
        <!-- Actions Column -->
        <template v-slot:actions="{ row: publisher }">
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
                :to="`/apps/clubs/update/${publisher.id}`"
              >
                {{ $t("edit") }}
              </router-link>
            </div>
            <!-- <div class="menu-item px-3">
              <router-link
                class="menu-link px-3 w-full"
                :to="`/apps/clubs/${publisher.id}`"
              >
                {{ $t("view") }}
              </router-link>
            </div> -->
            <div class="menu-item px-3">
              <a
                @click="deletePublisher(publisher.id)"
                class="menu-link px-3"
                >{{ $t("delete") }}</a
              >
            </div>
          </div>
        </template>
      </Datatable>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, computed } from "vue";
import { Dropdown } from "bootstrap";
import { useI18n } from "vue-i18n";
import { useFetch } from "@vueuse/core";
import debounce from "lodash.debounce";
import Swal from "sweetalert2";
import Datatable from "@/components/kt-datatable/KTDataTableV2.vue";
import Stars from "@/components/StarsWithoutText.vue";
import { useRouter } from "vue-router";

const router = useRouter();
const load = ref(false);
const selectedIds = ref([]);
const search = ref("");
const tableData = ref([]);
const initPublishers = ref([]);
const { locale } = useI18n();
const dataVal = ref();
const initaialdataVal = ref();

// Sorting state
const sortField = ref("");
const sortOrder = ref(""); // 'asc' or 'desc'

// Table header configuration
const tableHeader = ref([
  // {
  //   columnName: "image",
  //   columnLabel: "image",
  //   sortEnabled: false,
  //   columnWidth: 175,
  // },
  {
    columnName: "name",
    columnLabel: "name",
    sortEnabled: true,
    columnWidth: 175,
  },
  {
    columnName: "email",
    columnLabel: "email",
    sortEnabled: false,
    columnWidth: 175,
  },
  {
    columnName: "file_path",
    columnLabel: "file_path",
    sortEnabled: true,
    columnWidth: 175,
  },

  {
    columnName: "actions",
    columnLabel: "actions",
    sortEnabled: false,
    columnWidth: 150,
  },
]);

// Watch for changes in search, sortField, or sortOrder
watch([search, sortField, sortOrder, locale], () => {
  fetching(1); // Reset to first page when any filter/sort changes
});

// Handle sorting
const sort = async ({ label, order }) => {
  sortField.value = label;
  sortOrder.value = order;
};

// Debounced search handler
const debouncedSearch = debounce(() => {
  fetching(1); // Reset to first page when searching
}, 500);

// Fetch publishers with pagination, search, and sorting
const fetching = async (page = 1) => {
  try {
    load.value = true;

    // Build the API URL with query parameters
    let url = `${import.meta.env.VITE_APP_API_URL_NEW}/request-clubs?page=${page}`;

    // Add search parameter if search term exists
    if (search.value.length > 2) {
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
      throw new Error(errorData.message || "Failed to fetch clubs");
    }

    const data = await response.json();
    tableData.value = [...data.data.data];
    initPublishers.value = [...tableData.value];
    dataVal.value = data.data.meta.total;
    initaialdataVal.value = dataVal.value;

    load.value = false;
  } catch (error) {
    load.value = false;
    console.error("Error fetching data:", error);
    Swal.fire({
      title: "Error!",
      text: error.message || "Failed to fetch clubs",
      icon: "error",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-primary" },
    });
  }
};

// Delete a single publisher
const deletePublisher = async (id) => {
  const confirmResult = await Swal.fire({
    title: "Are you sure?",
    text: "You are about to delete this clubs.",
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
        `${import.meta.env.VITE_APP_API_URL_NEW}/request-clubs/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to delete clubs");
      }

      // Refresh the table after deletion
      await fetching();

      Swal.fire({
        title: "Deleted!",
        text: "The clubs has been deleted successfully.",
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } catch (error) {
      console.error("Error deleting clubs:", error);
      Swal.fire({
        title: "Error!",
        text: error.message || "Failed to delete the clubs",
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-danger" },
      });
    }
  }
};

// Delete multiple publishers
const deleteSelectedPublishers = async () => {
  if (!selectedIds.value.length) return;

  const confirmResult = await Swal.fire({
    title: "Are you sure?",
    text: `You are about to delete ${selectedIds.value.length} clubs.`,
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
      // Delete all selected publishers in parallel
      const deletePromises = selectedIds.value.map((id) =>
        fetch(`${import.meta.env.VITE_APP_API_URL_NEW}/request-clubs/${id}`, {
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
        throw new Error(errorData.message || "Failed to delete some clubs.");
      }

      // Refresh the table after deletion
      await fetching();

      // Clear the selected IDs
      selectedIds.value = [];

      Swal.fire({
        title: "Deleted!",
        text: "The selected clubs have been deleted successfully.",
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } catch (error) {
      console.error("Error deleting selected clubs:", error);
      Swal.fire({
        title: "Error!",
        text: error.message || "Failed to delete some clubs",
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-danger" },
      });
    }
  }
};

// Handle item selection
const onItemSelect = (selectedItems) => {
  selectedIds.value = selectedItems;
};

// Initialize dropdowns
onMounted(() => {
  const dropdownElements = document.querySelectorAll(
    '[data-bs-toggle="dropdown"]',
  );
  dropdownElements.forEach((element) => {
    new Dropdown(element);
  });

  // Fetch initial data
  fetching();
});
</script>
