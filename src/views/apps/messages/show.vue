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
          :placeholder="$t('searchConversations')"
        />
      </div>

      <!-- Toolbar for Bulk Delete -->
      <div class="card-toolbar">
        <div
          v-if="!selectedIds.length"
          class="d-flex justify-content-end"
          data-kt-customer-table-toolbar="base"
        >
          <!-- Add any additional buttons here if needed -->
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
            @click="deleteSelectedMessages"
          >
            {{ $t("deleteSelected") }}
          </button>
        </div>
      </div>
    </div>

    <!-- Table Footer -->
    <div v-if="tableData.length" class="card-body pt-0">
      <list :list="tableData" />
      <TableFooter
        @page-change="pageChange"
        :current-page="currentPage"
        v-model:itemsPerPage="itemsPerPage"
        :count="totalPages"
        :items-per-page-dropdown-enabled="false"
        @del="del"
      />
    </div>
    <div v-else class="w-full h-screen grid place-items-center">
      <span class="loader"></span>
    </div>
  </div>
</template>

<script setup>
import list from "@/components/widgets/lists/Widget2V2.vue";
import TableFooter from "@/components/kt-datatable/table-partials/TableFooterV2.vue";
import { ref, watch, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import debounce from "lodash.debounce";
import Swal from "sweetalert2";
import { useRouter } from "vue-router";

const router = useRouter();
const { t, locale } = useI18n();

// Pagination
const currentPage = ref(1);
const itemsPerPage = ref(10);
const totalPages = ref(0);
const totalItems = ref(0);

// Data
const tableData = ref([]);
const initMessages = ref([]);
const selectedIds = ref([]);
const search = ref("");

// Fetch support messages
const fetchMessages = async (page = 1) => {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/conversations?page=${page}`,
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
      if (response.status === 401) {
        localStorage.removeItem("authToken");
        router.replace("/");
      }
      throw new Error(errorData.message || "Failed to fetch support messages");
    }

    const data = await response.json();
    tableData.value = data.data.data;
    initMessages.value = [...tableData.value];
    totalPages.value = data.data.meta.last_page;
    totalItems.value = data.data.meta.total;
  } catch (error) {
    console.error("Error fetching support messages:", error);
    Swal.fire({
      title: t("error"),
      text: error.message || t("somethingWentWrong"),
      icon: "error",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-danger" },
    });
  }
};

// Handle page change
const pageChange = (page) => {
  currentPage.value = page;
  fetchMessages(page);
};

// Handle items per page change
watch(itemsPerPage, () => {
  currentPage.value = 1;
  fetchMessages(1);
});

// Search functionality
const debouncedSearch = debounce(async () => {
  if (search.value.length > 2) {
    const lowerSearch = search.value.toLowerCase();
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/conversations?search=${lowerSearch}`,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await response.json();
    tableData.value = data.data.data;
    totalPages.value = data.data.meta.last_page;
    totalItems.value = data.data.meta.total;
  } else {
    fetchMessages(currentPage.value);
  }
}, 500);

// Delete selected messages
const deleteSelectedMessages = async () => {
  if (!selectedIds.value.length) return;

  const confirmResult = await Swal.fire({
    title: t("areYouSure"),
    text: t("confirmDeleteMultipleMessages", {
      count: selectedIds.value.length,
    }),
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: t("yesDelete"),
    cancelButtonText: t("cancel"),
    customClass: {
      confirmButton: "btn btn-danger",
      cancelButton: "btn btn-secondary",
    },
  });

  if (!confirmResult.isConfirmed) return;

  try {
    await Promise.all(
      selectedIds.value.map((id) =>
        fetch(`${import.meta.env.VITE_APP_API_URL_NEW}/conversations/${id}`, {
          method: "DELETE",
          headers: {
            "X-localization": locale.value,
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        }),
      ),
    );

    // Refresh data after deletion
    fetchMessages(currentPage.value);
    selectedIds.value = [];

    Swal.fire({
      title: t("deleted"),
      text: t("messagesDeletedSuccess"),
      icon: "success",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-primary" },
    });
  } catch (error) {
    console.error("Error deleting messages:", error);
    Swal.fire({
      title: t("error"),
      text: error.message || t("somethingWentWrong"),
      icon: "error",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-danger" },
    });
  }
};

const del = async (id) => {
  const confirmResult = await Swal.fire({
    title: "Are you sure?",
    text: "You are about to delete this conversations.",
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
        `${import.meta.env.VITE_APP_API_URL_NEW}/conversations/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to delete conversations");
      }

      // Refresh the table after deletion
      await fetchMessages();

      Swal.fire({
        title: "Deleted!",
        text: "The conversations has been deleted successfully.",
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } catch (error) {
      console.error("Error deleting conversations:", error);
      Swal.fire({
        title: "Error!",
        text: error.message || "Failed to delete the conversations",
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-danger" },
      });
    }
  }
};

// Initialize
onMounted(() => {
  fetchMessages();
});

// Watch locale and refetch data on change
watch(locale, () => {
  fetchMessages(currentPage.value);
});
</script>
