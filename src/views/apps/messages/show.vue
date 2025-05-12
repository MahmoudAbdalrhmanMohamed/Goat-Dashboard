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
          :placeholder="$t('searchSupportMessages')"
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
        <div
          v-if="selectedIds.length"
          class="d-flex justify-content-end ms-4 align-items-center"
          data-kt-customer-table-toolbar="selected"
        >
          <button
            type="button"
            class="btn btn-primary"
            @click="exportToExcel"
            :disabled="!selectedIds.length"
          >
            <KTIcon icon-name="exit-up" icon-class="fs-2" />
            {{ $t("exportToExcel") }}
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
        ref="supportTable"
        :loading="load"
        :totalPages="Number(dataVal)"
        @page-change="fetching"
      >
        <!-- User Column -->
        <template v-slot:user="{ row: message }">
          {{ message.user?.username || "N/A" }}
        </template>

        <!-- Subject Column -->
        <template v-slot:subject="{ row: message }">
          {{ message.subject }}
        </template>

        <!-- Message Column -->
        <template v-slot:message="{ row: message }">
          {{ message.message.substring(0, 50) }}...
        </template>

        <!-- Status Column -->
        <template v-slot:status="{ row: message }">
          <span :class="`badge badge-light-${getStatusColor(message.status)}`">
            {{ message.status }}
          </span>
        </template>

        <!-- Date Column -->
        <template v-slot:created_at="{ row: message }">
          {{ formatDate(message.created_at) }}
        </template>

        <!-- Actions Column -->
        <template v-slot:actions="{ row: message }">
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
            class="dropdown-menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-600 menu-state-bg-light-primary fw-semibold fs-7 w-150px py-4"
            aria-labelledby="dropdownMenuButton"
          >
            <div class="menu-item px-3">
              <a @click="viewMessageDetails(message)" class="menu-link px-3">
                {{ $t("viewDetails") }}
              </a>
            </div>
            <div class="menu-item px-3">
              <router-link
                class="menu-link px-3 w-full"
                :to="`/apps/messages/${message.id}`"
              >
                {{ $t("show") }}
              </router-link>
            </div>

            <div class="menu-item px-3">
              <a @click="deleteMessage(message.id)" class="menu-link px-3">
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
import { ref, watch, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { useFetch } from "@vueuse/core";
import debounce from "lodash.debounce";
import Swal from "sweetalert2";
import Datatable from "@/components/kt-datatable/KTDataTableV4.vue";
import { useRouter } from "vue-router";
import * as XLSX from "xlsx";

const initaialdataVal = ref();
const dataVal = ref();
const router = useRouter();
const load = ref(false);
const selectedIds = ref([]);
const search = ref("");
const tableData = ref([]);
const initMessages = ref([]);
const { t, locale } = useI18n();

// Table header configuration
const tableHeader = ref([
  {
    columnName: "user",
    columnLabel: "user",
    sortEnabled: true,
    columnWidth: 175,
  },
  {
    columnName: "subject",
    columnLabel: "subject",
    sortEnabled: true,
    columnWidth: 200,
  },
  {
    columnName: "message",
    columnLabel: "message",
    sortEnabled: false,
    columnWidth: 250,
  },
  {
    columnName: "status",
    columnLabel: "status",
    sortEnabled: true,
    columnWidth: 120,
  },
  {
    columnName: "created_at",
    columnLabel: "date",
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

// Fetch support messages
const fetching = async (page = 1) => {
  try {
    load.value = true;
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/messages?page=${page}`,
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
      console.error("Error response:", response.status, errorData);
      if (response.status === 401) {
        localStorage.removeItem("authToken");
        router.replace("/");
      }
      throw new Error(errorData.message || "Failed to fetch support messages");
    }

    const data = await response.json();
    tableData.value = [...data.data.data];
    initMessages.value = [...tableData.value];
    dataVal.value = data.data.meta.total;
    initaialdataVal.value = data.data.meta.total;
  } catch (error) {
    console.error("Error fetching support messages:", error);
    Swal.fire({
      title: t("error"),
      text: error.message || t("somethingWentWrong"),
      icon: "error",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-danger" },
    });
  } finally {
    load.value = false;
  }
};

// Format date
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString(locale.value, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Get status color
const getStatusColor = (status) => {
  switch (status.toLowerCase()) {
    case "resolved":
      return "success";
    case "pending":
      return "warning";
    case "closed":
      return "primary";
    default:
      return "secondary";
  }
};

// View message details
const viewMessageDetails = (message) => {
  Swal.fire({
    title: message.subject,
    html: `
      <div class="text-start">
        <p><strong>${t("from")}:</strong> ${message.user?.username || "N/A"}</p>
        <p><strong>${t("email")}:</strong> ${message.email || "N/A"}</p>
        <p><strong>${t("status")}:</strong> <span class="badge badge-light-${getStatusColor(message.status)}">${message.status}</span></p>
        <p><strong>${t("date")}:</strong> ${formatDate(message.created_at)}</p>
        <div class="mt-4 p-3 bg-light rounded">
          <p><strong>${t("message")}:</strong></p>
          <p>${message.message}</p>
        </div>
      </div>
    `,
    confirmButtonText: t("close"),
    customClass: { confirmButton: "btn btn-primary" },
    width: "700px",
  });
};

// Mark message as resolved

// Delete a single message
const deleteMessage = async (id) => {
  const confirmResult = await Swal.fire({
    title: t("areYouSure"),
    text: t("confirmDeleteMessage"),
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
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/messages/${id}`,
      {
        method: "DELETE",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );

    if (!response.ok) {
      throw new Error(t("deleteMessageFailed"));
    }

    tableData.value = tableData.value.filter((message) => message.id !== id);
    initMessages.value = initMessages.value.filter(
      (message) => message.id !== id,
    );

    Swal.fire({
      title: t("deleted"),
      text: t("messageDeletedSuccess"),
      icon: "success",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-primary" },
    });
  } catch (error) {
    console.error("Error deleting message:", error);
    Swal.fire({
      title: t("error"),
      text: error.message || t("somethingWentWrong"),
      icon: "error",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-danger" },
    });
  }
};

// Delete multiple messages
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
        fetch(`${import.meta.env.VITE_APP_API_URL_NEW}/messages/${id}`, {
          method: "DELETE",
          headers: {
            "X-localization": locale.value,
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        }),
      ),
    );

    tableData.value = tableData.value.filter(
      (message) => !selectedIds.value.includes(message.id),
    );
    initMessages.value = initMessages.value.filter(
      (message) => !selectedIds.value.includes(message.id),
    );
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

const exportToExcel = () => {
  if (!selectedIds.value.length) return;

  const excelData = selectedIds.value.map((product) => ({
    user: product.user.username,
    reporter: product.reporter.username,
    type: product.type,
    status: product.status,
    created_at: product.created_at,
  }));

  // Create worksheet
  const worksheet = XLSX.utils.json_to_sheet(excelData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "messages");

  // Generate Excel file
  const date = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `Messages_${date}.xlsx`);
};

const debouncedSearch = debounce(async () => {
  if (search.value.length > 2) {
    load.value = true;
    const lowerSearch = search.value.toLowerCase();
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/messages?search=${lowerSearch}`,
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
    tableData.value = [...initMessages.value];
    dataVal.value = initaialdataVal.value;
  }
}, 100);

// Debounced search
// const debouncedSearch = debounce(() => {
//   if (search.value) {
//     const lowerSearch = search.value.toLowerCase();
//     tableData.value = initMessages.value.filter((message) =>
//       Object.entries(message).some(([key, value]) => {
//         if (key === "user")
//           return value?.username?.toLowerCase().includes(lowerSearch);
//         if (typeof value === "string")
//           return value.toLowerCase().includes(lowerSearch);
//         return false;
//       }),
//     );
//   } else {
//     tableData.value = [...initMessages.value];
//   }
// }, 300);

// Handle item selection
const onItemSelect = (selectedItems) => {
  selectedIds.value = selectedItems;
};

// Sort table data
const sort = ({ label, order }) => {
  const reverse = order === "desc";
  tableData.value.sort((a, b) => {
    let valueA, valueB;

    // Handle nested user object
    if (label === "user") {
      valueA = a.user?.username || "";
      valueB = b.user?.username || "";
    } else {
      valueA = a[label] || "";
      valueB = b[label] || "";
    }

    return reverse
      ? valueB.localeCompare(valueA)
      : valueA.localeCompare(valueB);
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

// Fetch initial data
fetching();

// Watch locale and refetch data on change
watch(
  () => locale.value,
  () => fetching(),
);
</script>

<style scoped>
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

.badge-light-secondary {
  background-color: #f8f5ff;
  color: #7239ea;
}
</style>
