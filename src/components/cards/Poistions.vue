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
          :placeholder="$t('search')"
        />
      </div>
      <!-- Toolbar -->
      <div class="card-toolbar">
        <div
          v-if="!selectedIds.length"
          class="d-flex justify-content-end"
          data-kt-customer-table-toolbar="base"
        >
          <button
            type="button"
            class="btn btn-primary"
            @click="openAddSportModal"
          >
            <KTIcon icon-name="plus" icon-class="fs-2" />
            {{ $t("addSport") }}
          </button>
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
        :data="tableData"
        :header="tableHeader"
        :checkbox-enabled="true"
        ref="sportsTable"
        :totalPages="Number(dataVal)"
        @page-change="fetchSports"
        :loading="load"
      >
        <!-- Name Column -->
        <template v-slot:name="{ row: sport }">
          <span class="fw-bold d-block fs-6">{{
            sport?.sport?.name || $t("noData")
          }}</span>
        </template>
        <template v-slot:time="{ row: sport }">
          <span class="fw-bold d-block fs-6">{{
            sport?.time || $t("noData")
          }}</span>
        </template>
        <template v-slot:cost="{ row: sport }">
          <span class="fw-bold d-block fs-6">{{
            sport?.cost || $t("noData")
          }}</span>
        </template>
        <template v-slot:status="{ row: sport }">
          <span class="badge" :class="statusClass(sport?.status)">
            {{ sport?.status || $t("noData") }}
          </span>
        </template>

        <!-- Actions Column -->
        <template v-slot:actions="{ row: sport }">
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
                @click.prevent="viewSport(sport)"
                class="menu-link px-3 w-full"
              >
                {{ $t("view") }}
              </a>
            </div>
            <div class="menu-item px-3">
              <a
                @click.prevent="deleteSport(sport.id)"
                class="menu-link px-3 w-full"
              >
                {{ $t("delete") }}
              </a>
            </div>
          </div>
        </template>
      </Datatable>
    </div>

    <!-- Sport Details Modal -->
    <div
      v-if="currentSport"
      class="modal fade"
      id="sportDetailsModal"
      tabindex="-1"
      aria-hidden="true"
    >
      <div class="modal-dialog modal-dialog-centered mw-650px">
        <div class="modal-content">
          <div class="modal-body">
            <div class="d-flex align-items-center mb-7">
              <div class="symbol symbol-100px me-5"></div>
              <div>
                <h3 class="fw-bold">
                  {{ currentSport?.sport?.name || $t("noData") }}
                </h3>
                <div class="text-muted">
                  {{ currentSport?.time || $t("noData") }}
                </div>
                <div class="text-muted">
                  {{ currentSport?.cost || $t("noData") }}
                </div>
              </div>
            </div>
            <div class="separator separator-dashed my-5"></div>
            <div class="row mb-5">
              <div class="col-md-6">
                <div class="fw-bold mb-2">{{ $t("status") }}:</div>
                <div class="text-muted">
                  <span
                    class="badge"
                    :class="statusClass(currentSport?.status)"
                  >
                    {{ currentSport?.status || $t("noData") }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add Sport Modal -->
    <div class="modal fade" id="addSportModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered mw-650px">
        <div class="modal-content">
          <div class="modal-header">
            <h2 class="fw-bold">{{ $t("addNewSport") }}</h2>
            <div
              class="btn btn-sm btn-icon btn-active-color-primary"
              data-bs-dismiss="modal"
            >
              <KTIcon icon-name="cross" icon-class="fs-1" />
            </div>
          </div>
          <div class="modal-body">
            <form @submit.prevent="saveSport">
              <div class="row mb-5">
                <div>
                  <label class="form-label">{{ $t("sport") }}</label>
                  <el-select
                    v-model="newSport.sport_id"
                    :placeholder="$t('select')"
                    size="large"
                    class="w-full"
                    filterable
                    remote
                    :remote-method="fetchSportsOptions"
                    :loading="loadingSports"
                  >
                    <el-option
                      v-for="sport in sportsOptions"
                      :key="sport.id"
                      :label="sport.name"
                      :value="sport.id"
                    />
                  </el-select>
                </div>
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
                  :disabled="saving"
                >
                  <span
                    v-if="saving"
                    class="spinner-border spinner-border-sm"
                  ></span>
                  {{ saving ? $t("saving") : $t("save") }}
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
import { ref, onMounted } from "vue";
import Datatable from "@/components/kt-datatable/KTDataTableV2.vue";
import debounce from "lodash.debounce";
import Swal from "sweetalert2";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import { Modal } from "bootstrap";

const load = ref(false);
const saving = ref(false);
const loadingSports = ref(false);
const route = useRoute();
const { t, locale } = useI18n();

const dataVal = ref();
const initialDataVal = ref();
const search = ref("");
const tableData = ref([]);
const selectedIds = ref([]);
const filteredData = ref([]);
const currentSport = ref({});
const sportsOptions = ref([]);
const newSport = ref({
  sport_id: "",
});

let sportDetailsModal = null;
let addSportModal = null;

// Table headers
const tableHeader = ref([
  {
    columnName: "name",
    columnLabel: "name",
    sortEnabled: false,
    columnWidth: 75,
  },
  {
    columnName: "time",
    columnLabel: "time",
    sortEnabled: true,
    columnWidth: 250,
  },
  {
    columnName: "cost",
    columnLabel: "cost",
    sortEnabled: true,
    columnWidth: 150,
  },
  {
    columnName: "status",
    columnLabel: "status",
    sortEnabled: true,
    columnWidth: 150,
  },
  {
    columnName: "actions",
    columnLabel: "actions",
    sortEnabled: false,
    columnWidth: 125,
  },
]);

// Status badge class
const statusClass = (status) => {
  return {
    "badge-light-success": status === "active",
    "badge-light-danger": status === "inactive",
    "badge-light-primary": !status,
  };
};

// Initialize modals
onMounted(() => {
  sportDetailsModal = new Modal(document.getElementById("sportDetailsModal"));
  addSportModal = new Modal(document.getElementById("addSportModal"));
  fetchSports();
});

const debouncedSearch = debounce(async () => {
  if (search.value.length > 2) {
    load.value = true;
    const lowerSearch = search.value.toLowerCase();
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/sports?search=${lowerSearch}`,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await response.json();
    tableData.value = [...data.data.sports];
    dataVal.value = data.data.meta.total;
    load.value = false;
  } else {
    tableData.value = [...filteredData.value];
    dataVal.value = initialDataVal.value;
  }
}, 500);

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

// View sport details
const viewSport = (sport) => {
  currentSport.value = sport;
  sportDetailsModal.show();
};

// Delete sport from club
const deleteSport = async (id) => {
  const confirmResult = await Swal.fire({
    title: t("areYouSure"),
    text: t("deleteSportConfirm"),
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
        `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/sports/${id}`,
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
        throw new Error(errorData.message || t("deleteSportFailed"));
      }

      // Remove the deleted sport from the table
      filteredData.value = filteredData.value.filter((item) => item.id !== id);
      tableData.value = tableData.value.filter((item) => item.id !== id);

      Swal.fire({
        title: t("deleted"),
        text: t("sportDeletedSuccess"),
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

const multiDelete = async () => {
  if (!selectedIds.value.length) return;

  const confirmResult = await Swal.fire({
    title: t("areYouSure"),
    text: t("deleteMultipleSportsConfirm", { count: selectedIds.value.length }),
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
      // Delete all selected sports in parallel
      const deletePromises = selectedIds.value.map((id) =>
        fetch(
          `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/sports/${id}`,
          {
            method: "DELETE",
            headers: {
              "X-localization": locale.value,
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
        throw new Error(errorData.message || t("deleteSomeSportsFailed"));
      }

      // Refresh the table after deletion
      await fetchSports();

      // Clear the selected IDs
      selectedIds.value = [];

      Swal.fire({
        title: t("deleted"),
        text: t("sportsDeletedSuccess"),
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } catch (error) {
      console.error("Error deleting selected sports:", error);
      Swal.fire({
        title: t("error"),
        text: error.message || t("somethingWentWrong"),
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-danger" },
      });
    }
  }
};

// Open add sport modal
const openAddSportModal = async () => {
  newSport.value = {
    sport_id: "",
  };

  // Fetch sports options when opening the modal
  addSportModal.show();
  await fetchSportsOptions();
};

// Save new sport to club
const saveSport = async () => {
  saving.value = true;

  try {
    const formData = {
      sport_id: newSport.value.sport_id,
    };

    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/sports`,
      {
        method: "POST",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      },
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || t("saveSportFailed"));
    }

    const data = await response.json();

    // Add new sport to the table
    fetchSports();

    addSportModal.hide();

    Swal.fire({
      title: t("success"),
      text: t("sportAddedSuccess"),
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
    saving.value = false;
  }
};

// Fetch sports for the club
const fetchSports = async (page = 1) => {
  try {
    load.value = true;

    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/clubs/${route.params.id}/sports?page=${page}`,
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
      throw new Error(errorData.message || t("fetchSportsFailed"));
    }

    const data = await response.json();
    tableData.value = [...data.data.sports];
    dataVal.value = data.data.meta.total;
    initialDataVal.value = dataVal.value;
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

// Fetch sports options for the select dropdown
const fetchSportsOptions = async (search = "") => {
  try {
    loadingSports.value = true;
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/sports?search=${search}`,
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
      throw new Error(errorData.message || t("fetchSportsOptionsFailed"));
    }

    const data = await response.json();
    sportsOptions.value = data.data.data;
  } catch (error) {
    console.error("Error fetching sports options:", error);
    sportsOptions.value = [];
  } finally {
    loadingSports.value = false;
  }
};
</script>

<style scoped>
.badge-light-success {
  background-color: #e8fff3;
  color: #50cd89;
}

.badge-light-danger {
  background-color: #fff5f8;
  color: #f1416c;
}

.badge-light-primary {
  background-color: #f1faff;
  color: #009ef7;
}

.symbol img {
  object-fit: cover;
}
</style>
