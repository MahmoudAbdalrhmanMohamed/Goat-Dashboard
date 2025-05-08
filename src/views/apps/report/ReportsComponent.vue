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
          :placeholder="$t('searchReport')"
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
        <template v-slot:month="{ row: publisher }">{{
          publisher.month
        }}</template>
        <template v-slot:expenses="{ row: publisher }">{{
          publisher.expenses
        }}</template>
        <template v-slot:supplies="{ row: publisher }">{{
          publisher.supplies
        }}</template>
        <template v-slot:sales_cash="{ row: publisher }">{{
          publisher.sales_cash
        }}</template>
        <template v-slot:sales_credit="{ row: publisher }">{{
          publisher.sales_credit
        }}</template>
        <template v-slot:credit_paid="{ row: publisher }">{{
          publisher.credit_paid
        }}</template>
        <template v-slot:profit="{ row: publisher }">{{
          publisher.profit
        }}</template>
        <template v-slot:orders_count="{ row: publisher }">{{
          publisher.orders_count
        }}</template>
        <template v-slot:clients_count="{ row: publisher }">{{
          publisher.clients_count
        }}</template>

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
                :to="`/apps/reports/${publisher.id}`"
              >
                {{ $t("view") }}
              </router-link>
            </div>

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
import { ref, watch, onMounted } from "vue";
import { Dropdown } from "bootstrap";
import { useI18n } from "vue-i18n";
import { useFetch } from "@vueuse/core";
import debounce from "lodash.debounce";
import Swal from "sweetalert2";
import Datatable from "@/components/kt-datatable/KTDataTableV2.vue";
import Stars from "@/components/StarsWithoutText.vue";
import { useRouter } from "vue-router";

const dataVal = ref();

const router = useRouter();

const load = ref(false);
const selectedIds = ref([]);
const search = ref("");
const tableData = ref([]);
const initPublishers = ref([]);
const { locale } = useI18n();
// const dataVal = ref();

// Fetch publishers
const fetching = async (page = 1) => {
  try {
    load.value = true;

    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/report-monthly?page=${page}`,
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
      if (response.status === 401) {
        localStorage.removeItem("authToken");
        router.replace("/");
      }
    }

    const data = await response.json();
    tableData.value = [...data.data.data];
    initPublishers.value = [...tableData.value];
    dataVal.value = data.data.meta.total;

    load.value = false;
  } catch (error) {
    load.value = false;
    console.error("Error fetching data:", error);
  }
};

// Fetch initial data
fetching();

// Watch locale and refetch data on change
watch(
  () => locale.value,
  () => fetching(),
);

// Table header configuration
const tableHeader = ref([
  {
    columnName: "month",
    columnLabel: "month",
    sortEnabled: true,
    columnWidth: 150,
  },
  {
    columnName: "expenses",
    columnLabel: "expenses",
    sortEnabled: true,
    columnWidth: 150,
  },

  {
    columnName: "supplies",
    columnLabel: "supplies",
    sortEnabled: true,
    columnWidth: 150,
  },
  {
    columnName: "sales_cash",
    columnLabel: "sales_cash",
    sortEnabled: true,
    columnWidth: 150,
  },
  {
    columnName: "sales_credit",
    columnLabel: "sales_credit",
    sortEnabled: true,
    columnWidth: 150,
  },
  {
    columnName: "credit_paid",
    columnLabel: "credit_paid",
    sortEnabled: true,
    columnWidth: 100,
  },
  {
    columnName: "profit",
    columnLabel: "profit",
    sortEnabled: true,
    columnWidth: 150,
  },
  {
    columnName: "orders_count",
    columnLabel: "orders_count",
    sortEnabled: true,
    columnWidth: 150,
  },
  {
    columnName: "clients_count",
    columnLabel: "clients_count",
    sortEnabled: true,
    columnWidth: 150,
  },

  {
    columnName: "actions",
    columnLabel: "actions",
    sortEnabled: false,
    columnWidth: 135,
  },
]);

// Delete a single publisher
const deletePublisher = async (id) => {
  const confirmResult = await Swal.fire({
    title: "Are you sure?",
    text: "You are about to delete this report.",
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
      await useFetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/report-monthly/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      );

      tableData.value = tableData.value.filter(
        (publisher) => publisher.id !== id,
      );
      initPublishers.value = initPublishers.value.filter(
        (publisher) => publisher.id !== id,
      );

      Swal.fire({
        title: "Deleted!",
        text: "The report has been deleted.",
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } catch (error) {
      console.error("Error deleting report:", error);
      Swal.fire({
        title: "Error!",
        text: "Failed to delete the report. Please try again.",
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
    text: `You are about to delete ${selectedIds.value.length} reports.`,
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
      await Promise.all(
        selectedIds.value.map((id) =>
          useFetch(
            `${import.meta.env.VITE_APP_API_URL_NEW}/report-monthly/${id}`,
            {
              method: "DELETE",
              headers: {
                Authorization: `Bearer ${localStorage.getItem("authToken")}`,
              },
            },
          ),
        ),
      );

      tableData.value = tableData.value.filter(
        (publisher) => !selectedIds.value.includes(publisher.id),
      );
      initPublishers.value = initPublishers.value.filter(
        (publisher) => !selectedIds.value.includes(publisher.id),
      );

      Swal.fire({
        title: "Deleted!",
        text: "The selected reports have been deleted.",
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
      selectedIds.value = [];
    } catch (error) {
      console.error("Error deleting selected reports:", error);
      Swal.fire({
        title: "Error!",
        text: "Failed to delete some reports. Please try again.",
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-danger" },
      });
    }
  }
};

// Debounced search
const debouncedSearch = debounce(() => {
  if (search.value) {
    const lowerSearch = search.value.toLowerCase();
    tableData.value = initPublishers.value.filter((item) =>
      Object.values(item).some(
        (field) =>
          typeof field === "string" &&
          field.toLowerCase().includes(lowerSearch),
      ),
    );
  } else {
    tableData.value = [...initPublishers.value];
  }
}, 300);

// Handle item selection
const onItemSelect = (selectedItems) => {
  selectedIds.value = selectedItems;
};

// Sort table data
const sort = ({ label, order }) => {
  const reverse = order === "desc";
  tableData.value.sort((a, b) => {
    const valueA = a[label] || ""; // Ensure there's a fallback if the label is undefined
    const valueB = b[label] || ""; // Ensure there's a fallback if the label is undefined
    if (label === "user") {
      return reverse
        ? valueB.username.localeCompare(valueA.username)
        : valueA.username.localeCompare(valueB.username);
    } else {
      return reverse
        ? valueB.localeCompare(valueA)
        : valueA.localeCompare(valueB);
    }
  });
};

// Initialize dropdowns
onMounted(() => {
  const dropdownElements = document.querySelectorAll(
    '[data-bs-toggle="dropdown"]',
  );
  dropdownElements.forEach((element) => {
    new Dropdown(element);
  });
});
</script>
