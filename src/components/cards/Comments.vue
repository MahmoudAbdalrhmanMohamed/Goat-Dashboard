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
          :placeholder="$t('searchVideos')"
        />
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
      >
        <!-- Name Column -->
        <template v-slot:image="{ row: comic }">
          {{ comic.image }}
        </template>
        <!-- Year Column -->
        <template v-slot:rate_clarity="{ row: comic }">
          <Stars :value="Number(comic.rate_clarity)" />
        </template>
        <!-- Chapters Column -->
        <template v-slot:rate_translation="{ row: comic }">
          <Stars :value="Number(comic.rate_translation)" />
        </template>
        <!-- Language Column -->
        <template v-slot:weighted_rating="{ row: comic }">
          <Stars :value="Number(comic.weighted_rating)" />
        </template>
        <!-- Publisher Column -->
        <template v-slot:user="{ row: comic }">
          {{ comic.user }}
        </template>
        <!-- Genres Column -->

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
            <!-- <div class="menu-item px-3">
              <router-link
                class="menu-link px-3 w-full"
                :to="`/apps/comics/comic/${comic.id}`"
              >
                {{ $t("view") }}
              </router-link>
            </div> -->
            <div class="menu-item px-3">
              <a
                @click.prevent="deleteComic(comic.id)"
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
import { computed, ref } from "vue";
import Datatable from "@/components/kt-datatable/KTDataTable.vue";
import debounce from "lodash.debounce";
import Swal from "sweetalert2";
import Stars from "@/components/StarsWithoutText.vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
const load = ref(false);
const dataVal = ref();

const route = useRoute();
const { locale } = useI18n();

const languages = {
  ar: { lang: "arabic", code: "ar" },
  en: { lang: "english", code: "en" },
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
    columnWidth: 100,
  },
  {
    columnName: "rate_clarity",
    columnLabel: "rate_clarity",
    sortEnabled: true,
    columnWidth: 200,
  },
  {
    columnName: "rate_translation",
    columnLabel: "rate_translation",
    sortEnabled: true,
    columnWidth: 100,
  },
  {
    columnName: "weighted_rating",
    columnLabel: "weighted_rating",
    sortEnabled: true,
    columnWidth: 100,
  },
  {
    columnName: "user",
    columnLabel: "user",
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

// Filter data based on search
const debouncedSearch = debounce(async () => {
  if (search.value.length > 2) {
    const lowerSearch = search.value.toLowerCase();
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/language-chapters/${route.params.id}/translated-chapters?name=${lowerSearch}`,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await response.json();
    tableData.value = [...data.data];
  } else {
    tableData.value = [...tableData.value];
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

const deleteComic = async (id) => {
  const confirmResult = await Swal.fire({
    title: "Are you sure?",
    text: "You are about to delete this comic.",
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
        `${import.meta.env.VITE_APP_API_URL_NEW}/translated-chapters/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to delete chapters.");
      }

      // Remove the deleted comic from the table
      filteredData.value = filteredData.value.filter((item) => item.id !== id);
      tableData.value = tableData.value.filter((item) => item.id !== id);

      Swal.fire({
        title: "Deleted!",
        text: "The chapters has been deleted successfully.",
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
      // Loop through selected IDs and delete each one
      for (const id of selectedIds.value) {
        const response = await fetch(
          `${import.meta.env.VITE_APP_API_URL_NEW}/translated-chapters/${id}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${localStorage.getItem("authToken")}`,
            },
          },
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "Failed to delete comic.");
        }
      }

      // Remove the deleted comics from the table
      filteredData.value = filteredData.value.filter(
        (item) => !selectedIds.value.includes(item.id),
      );
      tableData.value = tableData.value.filter(
        (item) => !selectedIds.value.includes(item.id),
      );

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
        text: error.message || "Something went wrong.",
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    }
  }
};

const fetching = async (page = 1) => {
  try {
    load.value = true;

    const response = await fetch(
      computed(
        () =>
          `${import.meta.env.VITE_APP_API_URL_NEW}/language-chapters/${route.params.id}/translated-chapters?page=${page}${search.value.length > 2 ? `&name=${search.value.toLowerCase()}` : ""}`,
      ).value,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );

    if (!response.ok) {
      const errorData = await response.json(); // Parse error response body
      console.error("Error response:", response.status, errorData);
      // if (response.status === 401) {
      //   localStorage.removeItem("authToken");
      //   router.replace("/");
      // }
    }

    const data = await response.json();
    tableData.value = [...data.data];
    filteredData.value = [...tableData.value];

    load.value = false;
  } catch (error) {
    load.value = false;
    console.error("Error fetching data:", error);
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
