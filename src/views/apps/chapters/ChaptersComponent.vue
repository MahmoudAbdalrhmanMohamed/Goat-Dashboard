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
          :placeholder="$t('searchChapters')"
        />
      </div>
      <!-- Toolbar -->
      <div class="card-toolbar">
        <div
          v-if="!selectedIds.length"
          class="d-flex justify-content-end"
          data-kt-customer-table-toolbar="base"
        >
          <router-link
            :to="{ name: 'comic-chapters-AddSelect' }"
            class="btn btn-primary"
          >
            <KTIcon icon-name="plus" icon-class="fs-2" />
            {{ $t("Add Chapter") }}
          </router-link>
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
          <button type="button" class="btn btn-danger" @click="multiDelete">
            {{ $t("deleteSelected") }}
          </button>
        </div>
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
        ref="comicsTable"
        :loading="load"
        :totalPages="Number(dataVal)"
        @page-change="fetching"
      >
        <!-- Image Column -->

        <!-- Name Column -->
        <template v-slot:image="{ row: comic }">
          {{ comic.image }}
        </template>
        <!-- Year Column -->
        <template v-slot:full_name="{ row: comic }">
          {{ comic.full_name }}
        </template>
        <!-- Chapters Column -->
        <template v-slot:rank="{ row: comic }">
          <Stars :value="Number(comic.rank) || 0" />
        </template>
        <!-- Language Column -->
        <template v-slot:language_code="{ row: comic }">
          {{ $t(comic.language_code) }}
        </template>
        <!-- Publisher Column -->
        <template v-slot:visitor="{ row: comic }">
          {{ comic.visitor }}
        </template>

        <!-- Actions Column -->
        <template v-slot:actions="{ row: comic }">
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
                :to="`/chapters/chapter/${comic.id}`"
              >
                {{ $t("view") }}
              </router-link>
            </div>
            <div class="menu-item px-3">
              <a
                @click.prevent="deleteComic(comic.id)"
                class="menu-link px-3 w-full"
              >
                {{ $t("delete") }}
              </a>
            </div>
            <!-- <div class="menu-item px-3">
              <router-link
                :to="`/comics/comics/updateComic/${comic.id}`"
                class="menu-link px-3 w-full"
              >
                {{ $t("edit") }}
              </router-link>
            </div> -->
          </div>
        </template>
      </Datatable>
    </div>
  </div>
</template>
<script setup>
import { computed, ref, watch } from "vue";
import Datatable from "@/components/kt-datatable/KTDataTableV2.vue";
import debounce from "lodash.debounce";
import Swal from "sweetalert2";
import Stars from "@/components/StarsWithoutText.vue";
import { useI18n } from "vue-i18n";

const load = ref(false);
const dataVal = ref();
const initaialdataVal = ref();
const { locale } = useI18n();

// Sorting state
const sortField = ref("");
const sortOrder = ref(""); // 'asc' or 'desc'

const languages = {
  ar: { lang: "arabic", code: "ar" },
  en: { lang: "english", code: "en" },
  zh: { lang: "chinese", code: "zh" },
  hi: { lang: "indian", code: "hi" },
  it: { lang: "italian", code: "it" },
  es: { lang: "spanish", code: "es" },
  ru: { lang: "russian", code: "ru" },
  tr: { lang: "turkish", code: "tr" },
  fr: { lang: "french", code: "fr" },
  de: { lang: "german", code: "de" },
};

const search = ref("");
const tableData = ref([]);
const selectedIds = ref([]);
const filteredData = ref([]);

// Table headers
const tableHeader = ref([
  {
    columnName: "image",
    columnLabel: "image",
    sortEnabled: false,
    columnWidth: 135,
  },
  {
    columnName: "full_name",
    columnLabel: "full_name",
    sortEnabled: true,
    columnWidth: 200,
  },
  {
    columnName: "rank",
    columnLabel: "rank",
    sortEnabled: false,
    columnWidth: 135,
  },
  {
    columnName: "language_code",
    columnLabel: "language_code",
    sortEnabled: false,
    columnWidth: 150,
  },
  {
    columnName: "visitor",
    columnLabel: "visitor",
    sortEnabled: true,
    columnWidth: 120,
  },
  {
    columnName: "Actions",
    columnLabel: "actions",
    sortEnabled: false,
    columnWidth: 150,
  },
]);

// Watch for changes in search, sortField, or sortOrder
watch([search, sortField, sortOrder], () => {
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

// Handle item selection
const onItemSelect = (selectedItems) => {
  selectedIds.value = selectedItems;
};

const fetching = async (page = 1) => {
  try {
    load.value = true;

    // Build the API URL with query parameters
    let url = `${import.meta.env.VITE_APP_API_URL_NEW}/language-chapters?page=${page}`;

    // Add search parameter if search term exists
    if (search.value.length > 2) {
      url += `&name=${encodeURIComponent(search.value.toLowerCase())}`;
    }

    // Add sorting parameters if sort is active
    if (sortField.value && sortOrder.value) {
      // Handle special cases for certain fields if needed
      let apiSortField = sortField.value;

      url += `&ordertype=${apiSortField}&order=${sortOrder.value}`;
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
      throw new Error(errorData.message || "Failed to fetch chapters");
    }

    const data = await response.json();
    tableData.value = [...data.data.data];
    filteredData.value = [...tableData.value];
    dataVal.value = data.data.meta.total;
    initaialdataVal.value = dataVal.value;

    load.value = false;
  } catch (error) {
    load.value = false;
    console.error("Error fetching data:", error);
    Swal.fire({
      title: "Error!",
      text: error.message || "Failed to fetch chapters",
      icon: "error",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-primary" },
    });
  }
};

const deleteComic = async (id) => {
  const confirmResult = await Swal.fire({
    title: "Are you sure?",
    text: "You are about to delete this chapter.",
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
        `${import.meta.env.VITE_APP_API_URL_NEW}/language-chapters/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to delete chapter.");
      }

      // Refresh the table after deletion
      await fetching();

      Swal.fire({
        title: "Deleted!",
        text: "The chapter has been deleted successfully.",
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } catch (error) {
      Swal.fire({
        title: "Error!",
        text: error.message || "Something went wrong.",
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    }
  }
};

const multiDelete = async () => {
  if (!selectedIds.value.length) return;

  const confirmResult = await Swal.fire({
    title: "Are you sure?",
    text: `You are about to delete ${selectedIds.value.length} chapters.`,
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
      // Delete all selected chapters in parallel
      const deletePromises = selectedIds.value.map((id) =>
        fetch(
          `${import.meta.env.VITE_APP_API_URL_NEW}/language-chapters/${id}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${localStorage.getItem("authToken")}`,
            },
          },
        ),
      );

      const responses = await Promise.all(deletePromises);

      // Check if any deletion failed
      const failedDeletions = responses.filter((response) => !response.ok);
      if (failedDeletions.length > 0) {
        const errorData = await failedDeletions[0].json();
        throw new Error(errorData.message || "Failed to delete some chapters.");
      }

      // Refresh the table after deletion
      await fetching();

      // Clear the selected IDs
      selectedIds.value = [];

      Swal.fire({
        title: "Deleted!",
        text: "The selected chapters have been deleted successfully.",
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } catch (error) {
      Swal.fire({
        title: "Error!",
        text: error.message || "Something went wrong while deleting chapters.",
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    }
  }
};

// Fetch initial data
fetching();
</script>

<style scoped>
.badge-success {
  background-color: #28a745;
}

.badge-secondary {
  background-color: #6c757d;
}
</style>
